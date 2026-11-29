import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationEvents } from "@wearly/db/schema/notification-events";
import { NOTIFICATION_EVENT_STATUSES } from "@wearly/shared/enums";
import type { NotificationEventInput } from "@wearly/shared/notifications/types";
import { and, eq, inArray, like, lte } from "drizzle-orm";
import type {
  NotificationExecutor,
  NotificationTx,
} from "./notification-db.js";

type EventRow = typeof notificationEvents.$inferSelect;
interface EmittedEvent {
  dueAt: Date;
  id: string;
}

/**
 * Writes the intent to notify.
 *
 * Every insert is deduplicated by `dedupeKey`, so a repeated request, a double
 * tap, or two overlapping scheduler runs cannot create a second notification.
 * Cancelling is an update, never a delete: the event history stays auditable.
 */
@Injectable()
export class NotificationEventsService {
  async emit(
    tx: NotificationExecutor,
    input: NotificationEventInput
  ): Promise<EmittedEvent | null> {
    const [row] = await tx
      .insert(notificationEvents)
      .values({
        actorId: input.actorId,
        category: input.category,
        channels: input.channels,
        dedupeKey: input.dedupeKey,
        dueAt: input.dueAt ?? new Date(),
        entityId: input.entityId,
        entityType: input.entityType,
        payload: input.payload,
        priority: input.priority,
        type: input.type,
        userId: input.userId,
      })
      .onConflictDoNothing({ target: notificationEvents.dedupeKey })
      .returning({
        dueAt: notificationEvents.dueAt,
        id: notificationEvents.id,
      });

    return row ?? null;
  }

  async emitMany(
    tx: NotificationExecutor,
    inputs: NotificationEventInput[]
  ): Promise<EmittedEvent[]> {
    const rows: EmittedEvent[] = [];
    for (const input of inputs) {
      // biome-ignore lint/performance/noAwaitInLoops: inserts share one transaction, so they must stay sequential and in emission order.
      const row = await this.emit(tx, input);
      if (row) {
        rows.push(row);
      }
    }
    return rows;
  }

  async cancel(tx: NotificationExecutor, dedupeKey: string): Promise<void> {
    await tx
      .update(notificationEvents)
      .set({ status: NOTIFICATION_EVENT_STATUSES.CANCELLED })
      .where(
        and(
          eq(notificationEvents.dedupeKey, dedupeKey),
          eq(notificationEvents.status, NOTIFICATION_EVENT_STATUSES.PENDING)
        )
      );
  }

  /** Cancels every pending reminder that shares a prefix, e.g. a whole rental. */
  async cancelByPrefix(
    tx: NotificationExecutor,
    prefix: string
  ): Promise<void> {
    await tx
      .update(notificationEvents)
      .set({ status: NOTIFICATION_EVENT_STATUSES.CANCELLED })
      .where(
        and(
          like(notificationEvents.dedupeKey, `${prefix}%`),
          eq(notificationEvents.status, NOTIFICATION_EVENT_STATUSES.PENDING)
        )
      );
  }

  /**
   * Claims one event for immediate dispatch after a business transaction.
   * Returns null when the scheduler already took it, which makes the two paths
   * safe to run at the same time.
   */
  async claimOne(id: string): Promise<EventRow | null> {
    const [row] = await db
      .update(notificationEvents)
      .set({ status: NOTIFICATION_EVENT_STATUSES.PROCESSING })
      .where(
        and(
          eq(notificationEvents.id, id),
          eq(notificationEvents.status, NOTIFICATION_EVENT_STATUSES.PENDING)
        )
      )
      .returning();
    return row ?? null;
  }

  /** Claims a due batch with `FOR UPDATE SKIP LOCKED`; the scheduler's queue. */
  async claimDue(tx: NotificationTx, limit: number): Promise<EventRow[]> {
    const rows = await tx
      .select()
      .from(notificationEvents)
      .where(
        and(
          eq(notificationEvents.status, NOTIFICATION_EVENT_STATUSES.PENDING),
          lte(notificationEvents.dueAt, new Date())
        )
      )
      .orderBy(notificationEvents.dueAt)
      .limit(limit)
      .for("update", { skipLocked: true });

    if (rows.length === 0) {
      return [];
    }

    await tx
      .update(notificationEvents)
      .set({ status: NOTIFICATION_EVENT_STATUSES.PROCESSING })
      .where(
        inArray(
          notificationEvents.id,
          rows.map((row) => row.id)
        )
      );

    return rows;
  }

  async markSent(id: string): Promise<void> {
    await db
      .update(notificationEvents)
      .set({
        attempts: 0,
        lastError: null,
        sentAt: new Date(),
        status: NOTIFICATION_EVENT_STATUSES.SENT,
      })
      .where(eq(notificationEvents.id, id));
  }

  async markSkipped(id: string, reason: string): Promise<void> {
    await db
      .update(notificationEvents)
      .set({ lastError: reason, status: NOTIFICATION_EVENT_STATUSES.SKIPPED })
      .where(eq(notificationEvents.id, id));
  }

  async markCancelled(id: string, reason: string): Promise<void> {
    await db
      .update(notificationEvents)
      .set({
        lastError: reason,
        status: NOTIFICATION_EVENT_STATUSES.CANCELLED,
      })
      .where(eq(notificationEvents.id, id));
  }

  /** Reschedules without counting a failure (quiet hours, caps, backoff). */
  async reschedule(
    id: string,
    dueAt: Date,
    options: { attempt?: boolean; error?: string } = {}
  ): Promise<void> {
    const [row] = await db
      .select({ attempts: notificationEvents.attempts })
      .from(notificationEvents)
      .where(eq(notificationEvents.id, id))
      .limit(1);

    await db
      .update(notificationEvents)
      .set({
        attempts: options.attempt
          ? (row?.attempts ?? 0) + 1
          : (row?.attempts ?? 0),
        dueAt,
        lastError: options.error ?? null,
        status: NOTIFICATION_EVENT_STATUSES.PENDING,
      })
      .where(eq(notificationEvents.id, id));
  }

  async markFailed(id: string, reason: string): Promise<void> {
    await db
      .update(notificationEvents)
      .set({ lastError: reason, status: NOTIFICATION_EVENT_STATUSES.FAILED })
      .where(eq(notificationEvents.id, id));
  }

  /** Re-queues events stranded by a killed process. */
  async recoverStale(staleBefore: Date): Promise<void> {
    await db
      .update(notificationEvents)
      .set({ status: NOTIFICATION_EVENT_STATUSES.PENDING })
      .where(
        and(
          eq(notificationEvents.status, NOTIFICATION_EVENT_STATUSES.PROCESSING),
          lte(notificationEvents.dueAt, staleBefore)
        )
      );
  }
}
