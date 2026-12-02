import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { rentalEvents, rentals } from "@wearly/db/schema/rentals";
import { RENTAL_ACTIONS, RENTAL_STATUSES } from "@wearly/shared/enums";
import { and, eq, lt, lte } from "drizzle-orm";
import { RentalNotificationEventsService } from "../notifications/rental-notification-events.service.js";
import { RentalPaymentService } from "./rental-payments.service.js";

/**
 * Lazy lifecycle maintenance.
 *
 * The two time-based transitions run when a rental list or detail is read, and
 * the scheduler covers the same ground for rentals nobody opened. They are
 * idempotent and status-guarded, so both paths can run without a double
 * transition or a duplicate notification.
 */
@Injectable()
export class RentalMaintenanceService {
  /** At most one pass per instance in this window. */
  private static readonly WINDOW_MS = 15_000;
  private lastRunAt = 0;
  private inFlight: Promise<void> | null = null;

  constructor(
    private readonly notifications: RentalNotificationEventsService,
    private readonly payments: RentalPaymentService
  ) {}

  /**
   * Both list reads and detail reads call this, and every call used to scan
   * for stale requests and due returns before answering the user's request.
   * The scan is idempotent and the scheduler covers the same ground, so a
   * short per-instance window removes that repeated work from the hot path
   * without delaying a transition by more than a few seconds.
   */
  run(): Promise<void> {
    if (this.inFlight) {
      return this.inFlight;
    }
    const now = Date.now();
    if (now - this.lastRunAt < RentalMaintenanceService.WINDOW_MS) {
      return Promise.resolve();
    }
    this.lastRunAt = now;
    this.inFlight = Promise.all([
      this.expireStaleRequests(),
      this.flagDueReturns(),
    ])
      .then(() => undefined)
      .finally(() => {
        this.inFlight = null;
      });
    return this.inFlight;
  }

  /** Expiry also releases a real authorization; the placeholder is a no-op. */
  private async expireStaleRequests(): Promise<void> {
    const stale = await db
      .select()
      .from(rentals)
      .where(
        and(
          eq(rentals.status, RENTAL_STATUSES.REQUESTED),
          lt(rentals.respondByAt, new Date())
        )
      )
      .limit(50);

    const notificationIds: string[] = [];
    await Promise.all(
      stale.map(async (row) => {
        const paymentPatch = await this.payments.void(row);
        await db.transaction(async (tx) => {
          const [updated] = await tx
            .update(rentals)
            .set({
              ...paymentPatch,
              status: RENTAL_STATUSES.EXPIRED,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(rentals.id, row.id),
                eq(rentals.status, RENTAL_STATUSES.REQUESTED)
              )
            )
            .returning();

          if (!updated) {
            return;
          }

          await tx.insert(rentalEvents).values({
            fromStatus: RENTAL_STATUSES.REQUESTED,
            metadata: { reason: "lender did not respond in time" },
            rentalId: row.id,
            toStatus: RENTAL_STATUSES.EXPIRED,
            type: RENTAL_ACTIONS.EXPIRE,
          });

          notificationIds.push(
            ...(await this.notifications.onRequestExpired(tx, updated))
          );
        });
      })
    );

    await this.notifications.dispatch(notificationIds);
  }

  private async flagDueReturns(): Promise<void> {
    let notificationIds: string[] = [];

    await db.transaction(async (tx) => {
      const due = await tx
        .update(rentals)
        .set({ status: RENTAL_STATUSES.RETURN_PENDING, updatedAt: new Date() })
        .where(
          and(
            eq(rentals.status, RENTAL_STATUSES.ACTIVE),
            lte(rentals.returnDueAt, new Date())
          )
        )
        .returning();

      if (due.length === 0) {
        return;
      }

      await tx.insert(rentalEvents).values(
        due.map(({ id }) => ({
          fromStatus: RENTAL_STATUSES.ACTIVE,
          metadata: { reason: "return date reached" },
          rentalId: id,
          toStatus: RENTAL_STATUSES.RETURN_PENDING,
          type: RENTAL_ACTIONS.RETURN_DUE,
        }))
      );

      notificationIds = await this.notifications.onReturnsFlagged(tx, due);
    });

    await this.notifications.dispatch(notificationIds);
  }
}
