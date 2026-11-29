import { Inject, Injectable, Logger } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationDeliveries } from "@wearly/db/schema/notification-deliveries";
import { NOTIFICATION_DELIVERY_STATUSES } from "@wearly/shared/enums";
import { and, eq, isNotNull, isNull, lte } from "drizzle-orm";
import { NotificationConfig } from "./notification-config.js";
import { NotificationDevicesService } from "./notification-devices.service.js";
import { PUSH_PROVIDER, type PushProvider } from "./providers/push-provider.js";

const RECEIPT_BATCH = 50;

/**
 * Expo receipts close the delivery funnel.
 *
 * A ticket only says Expo accepted the message. The receipt says the device
 * actually received it, and `DeviceNotRegistered` is how a dead install is
 * discovered. Failures here never retry the notification itself — the message
 * was sent; only the report failed.
 */
@Injectable()
export class NotificationReceiptsService {
  private readonly logger = new Logger("Notifications");

  constructor(
    private readonly config: NotificationConfig,
    private readonly devices: NotificationDevicesService,
    @Inject(PUSH_PROVIDER) private readonly push: PushProvider
  ) {}

  async poll(): Promise<number> {
    if (!this.push.enabled) {
      return 0;
    }

    const cutoff = new Date(
      Date.now() - this.config.receiptDelayMinutes * 60_000
    );
    const rows = await db
      .select({
        id: notificationDeliveries.id,
        providerTickets: notificationDeliveries.providerTickets,
      })
      .from(notificationDeliveries)
      .where(
        and(
          eq(
            notificationDeliveries.status,
            NOTIFICATION_DELIVERY_STATUSES.SENT
          ),
          isNotNull(notificationDeliveries.providerTickets),
          isNull(notificationDeliveries.deliveredAt),
          lte(notificationDeliveries.sentAt, cutoff)
        )
      )
      .limit(RECEIPT_BATCH);

    const tickets = rows.flatMap((row) => row.providerTickets ?? []);
    if (tickets.length === 0) {
      return 0;
    }

    const receipts = await this.push.getReceipts(
      tickets.map((ticket) => ticket.ticket)
    );
    const byTicket = new Map(
      receipts.map((receipt) => [receipt.ticket, receipt])
    );

    for (const row of rows) {
      const results = (row.providerTickets ?? []).map((ticket) => ({
        ...ticket,
        receipt: byTicket.get(ticket.ticket),
      }));
      const delivered = results.some(
        (result) => result.receipt?.status === "ok"
      );
      const errors = results.filter(
        (result) => result.receipt?.status === "error"
      );

      for (const failure of errors) {
        if (failure.receipt?.error === "DeviceNotRegistered") {
          // biome-ignore lint/performance/noAwaitInLoops: token invalidation is a small, ordered write per failed receipt.
          await this.devices.invalidateToken(failure.token);
        }
      }

      if (delivered) {
        await db
          .update(notificationDeliveries)
          .set({ deliveredAt: new Date(), updatedAt: new Date() })
          .where(eq(notificationDeliveries.id, row.id));
      } else if (errors.length === results.length) {
        await db
          .update(notificationDeliveries)
          .set({
            failureReason: errors[0]?.receipt?.error ?? "push not delivered",
            status: NOTIFICATION_DELIVERY_STATUSES.FAILED,
            updatedAt: new Date(),
          })
          .where(eq(notificationDeliveries.id, row.id));
      }
    }

    this.logger.debug(`Polled ${receipts.length} push receipts`);
    return receipts.length;
  }
}
