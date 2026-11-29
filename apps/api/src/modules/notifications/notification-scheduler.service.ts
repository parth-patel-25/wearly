import { Injectable, Logger } from "@nestjs/common";
import { db } from "@wearly/db/client";
import type { NotificationTickResponse } from "@wearly/shared/api/types";
import { NotificationConfig } from "./notification-config.js";
import { NotificationDispatchService } from "./notification-dispatch.service.js";
import { NotificationEventsService } from "./notification-events.service.js";
import { NotificationReceiptsService } from "./notification-receipts.service.js";
import { NotificationRevalidationService } from "./notification-revalidation.service.js";

const STALE_PROCESSING_MS = 10 * 60_000;

const EMPTY_COUNTS: Omit<NotificationTickResponse, "receiptsPolled"> = {
  cancelled: 0,
  claimed: 0,
  deferred: 0,
  failed: 0,
  retried: 0,
  sent: 0,
  skipped: 0,
};

/**
 * The one scheduled entry point.
 *
 * No long-running worker: GitHub Actions calls the secret-guarded tick every ten
 * minutes. Each run is bounded (`batchSize`), idempotent (claims with
 * `FOR UPDATE SKIP LOCKED`), and resumable — a timed-out run leaves the rest of
 * the queue untouched for the next one.
 */
@Injectable()
export class NotificationSchedulerService {
  private readonly logger = new Logger("Notifications");

  constructor(
    private readonly config: NotificationConfig,
    private readonly dispatch: NotificationDispatchService,
    private readonly events: NotificationEventsService,
    private readonly receipts: NotificationReceiptsService,
    private readonly revalidation: NotificationRevalidationService
  ) {}

  async tick(): Promise<NotificationTickResponse> {
    if (!this.config.enabled) {
      return { ...EMPTY_COUNTS, receiptsPolled: 0 };
    }

    const receiptsPolled = await this.safePollReceipts();
    await this.events.recoverStale(new Date(Date.now() - STALE_PROCESSING_MS));

    const claimed = await db.transaction((tx) =>
      this.events.claimDue(tx, this.config.batchSize)
    );
    const counts = { ...EMPTY_COUNTS };

    for (const event of claimed) {
      // biome-ignore lint/performance/noAwaitInLoops: revalidation and delivery are per-event state machines; batching would hide which event failed.
      const stale = await this.revalidation.check(event);
      if (stale) {
        await this.events.markCancelled(event.id, stale);
        counts.cancelled += 1;
        continue;
      }

      try {
        const outcome = await this.dispatch.deliver(event);
        if (outcome === "retry") {
          counts.retried += 1;
        } else {
          counts[outcome] += 1;
        }
      } catch (error) {
        this.logger.error(
          `Notification ${event.id} (${event.type}) could not be dispatched`,
          error instanceof Error ? error.stack : String(error)
        );
        await this.events.markFailed(
          event.id,
          error instanceof Error
            ? error.message.slice(0, 300)
            : "dispatch failed"
        );
        counts.failed += 1;
      }
    }

    return { ...counts, claimed: claimed.length, receiptsPolled };
  }

  private async safePollReceipts(): Promise<number> {
    try {
      return await this.receipts.poll();
    } catch (error) {
      this.logger.warn(
        `Receipt poll failed: ${error instanceof Error ? error.message : String(error)}`
      );
      return 0;
    }
  }
}
