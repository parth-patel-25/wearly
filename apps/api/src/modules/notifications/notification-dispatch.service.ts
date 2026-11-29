import { Inject, Injectable, Logger } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationDeliveries } from "@wearly/db/schema/notification-deliveries";
import { notificationEvents } from "@wearly/db/schema/notification-events";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_DELIVERY_STATUSES,
  type NotificationPriority,
} from "@wearly/shared/enums";
import type { RenderedNotification } from "@wearly/shared/notifications/types";
import { eq } from "drizzle-orm";
import { NotificationConfig } from "./notification-config.js";
import { NotificationDecisionService } from "./notification-decision.service.js";
import { NotificationEventsService } from "./notification-events.service.js";
import { NotificationTemplatesService } from "./notification-templates.service.js";
import { PUSH_PROVIDER, type PushProvider } from "./providers/push-provider.js";

type EventRow = typeof notificationEvents.$inferSelect;
type DeliveryRow = typeof notificationDeliveries.$inferSelect;

const BACKOFF_MINUTES = 5;
const MAX_ERROR_LENGTH = 300;

export type DeliveryOutcome =
  | "deferred"
  | "failed"
  | "retry"
  | "sent"
  | "skipped";

/**
 * Renders one event and delivers it.
 *
 * Push happens after the decision, never before, and the delivery row is
 * written before the network call so a crash leaves an auditable `queued`
 * message instead of a lost notification. The scheduler calls `deliver` for
 * claimed events; business code calls `dispatchNow` after commit.
 */
@Injectable()
export class NotificationDispatchService {
  private readonly logger = new Logger("Notifications");

  constructor(
    private readonly config: NotificationConfig,
    private readonly decision: NotificationDecisionService,
    private readonly events: NotificationEventsService,
    private readonly templates: NotificationTemplatesService,
    @Inject(PUSH_PROVIDER) private readonly push: PushProvider
  ) {}

  /** Immediate path: claim each just-written event, then deliver it. */
  async dispatchNow(eventIds: string[]): Promise<void> {
    if (!this.config.enabled) {
      return;
    }
    for (const id of eventIds) {
      // biome-ignore lint/performance/noAwaitInLoops: each event is claimed and delivered in order; parallelising would race the outbox claim and reorder retries.
      const event = await this.events.claimOne(id);
      if (!event) {
        continue;
      }
      try {
        await this.deliver(event);
      } catch (error) {
        await this.handleFailure(event, error);
      }
    }
  }

  async deliver(event: EventRow): Promise<DeliveryOutcome> {
    if (!this.config.enabled) {
      await this.events.markSkipped(event.id, "notifications disabled");
      return "skipped";
    }

    const evaluation = await this.decision.evaluate(event);
    if (evaluation.action === "skip") {
      await this.events.markSkipped(event.id, evaluation.reason);
      return "skipped";
    }
    if (evaluation.action === "defer") {
      await this.events.reschedule(event.id, evaluation.retryAt, {
        error: evaluation.reason,
      });
      return "deferred";
    }

    const rendered = this.templates.render(event, evaluation.timeZone);
    if (!rendered) {
      await this.events.markSkipped(event.id, "no template for type");
      return "skipped";
    }

    const push =
      evaluation.devices.length > 0 &&
      event.channels.includes(NOTIFICATION_CHANNELS.PUSH);
    const delivery = await this.saveDelivery(
      event,
      rendered,
      push ? NOTIFICATION_CHANNELS.PUSH : NOTIFICATION_CHANNELS.INBOX
    );

    if (!push) {
      await this.markDeliverySent(delivery.id, {});
      await this.events.markSent(event.id);
      return "sent";
    }

    try {
      const tickets = await this.push.send(
        evaluation.devices.map((device) => ({
          body: rendered.body,
          // The delivery id lets a tap report the exact inbox row it opened.
          // It is added here rather than in the template so every type gets it.
          data: { ...rendered.data, notificationId: delivery.id },
          priority: event.priority as NotificationPriority,
          title: rendered.title,
          token: device.token,
        }))
      );

      if (tickets.length === 0) {
        // Untokened or rejected tokens: the inbox row is still a real delivery.
        await this.markDeliverySent(delivery.id, {
          channel: NOTIFICATION_CHANNELS.INBOX,
          failureReason: "no deliverable push token",
        });
      } else {
        await this.markDeliverySent(delivery.id, { providerTickets: tickets });
      }

      await this.events.markSent(event.id);
      return "sent";
    } catch (error) {
      return this.handleFailure(event, error, delivery.id);
    }
  }

  private async saveDelivery(
    event: EventRow,
    rendered: RenderedNotification,
    channel: string
  ): Promise<DeliveryRow> {
    const values = {
      body: rendered.body,
      category: event.category,
      channel,
      data: rendered.data,
      deepLink: rendered.deepLink,
      eventId: event.id,
      failureReason: null,
      priority: event.priority,
      providerTickets: null,
      status: NOTIFICATION_DELIVERY_STATUSES.QUEUED,
      templateId: rendered.templateId,
      title: rendered.title,
      type: event.type,
      userId: event.userId,
      variant: rendered.variant,
    };

    const [row] = await db
      .insert(notificationDeliveries)
      .values(values)
      .onConflictDoUpdate({
        set: { ...values, sentAt: null, updatedAt: new Date() },
        target: notificationDeliveries.eventId,
      })
      .returning();

    if (!row) {
      throw new Error("Notification delivery could not be written");
    }
    return row;
  }

  private async markDeliverySent(
    id: string,
    patch: Partial<typeof notificationDeliveries.$inferInsert>
  ): Promise<void> {
    await db
      .update(notificationDeliveries)
      .set({
        ...patch,
        sentAt: new Date(),
        status: NOTIFICATION_DELIVERY_STATUSES.SENT,
        updatedAt: new Date(),
      })
      .where(eq(notificationDeliveries.id, id));
  }

  private async handleFailure(
    event: EventRow,
    error: unknown,
    deliveryId?: string
  ): Promise<DeliveryOutcome> {
    const message = (
      error instanceof Error ? error.message : "push delivery failed"
    ).slice(0, MAX_ERROR_LENGTH);
    const attempts = event.attempts + 1;

    this.logger.warn(
      `Notification ${event.id} (${event.type}) attempt ${attempts} failed: ${message}`
    );

    if (deliveryId) {
      await db
        .update(notificationDeliveries)
        .set({
          failureReason: message,
          status: NOTIFICATION_DELIVERY_STATUSES.QUEUED,
          updatedAt: new Date(),
        })
        .where(eq(notificationDeliveries.id, deliveryId));
    }

    if (attempts >= this.config.maxAttempts) {
      await this.events.markFailed(event.id, message);
      return "failed";
    }

    await this.events.reschedule(
      event.id,
      new Date(Date.now() + attempts * BACKOFF_MINUTES * 60_000),
      { attempt: true, error: message }
    );
    return "retry";
  }
}
