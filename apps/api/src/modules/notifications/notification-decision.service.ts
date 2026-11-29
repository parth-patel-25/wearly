import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationDeliveries } from "@wearly/db/schema/notification-deliveries";
import { notificationEvents } from "@wearly/db/schema/notification-events";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  type NotificationCategory,
  type NotificationPriority,
} from "@wearly/shared/enums";
import { decideSend } from "@wearly/shared/notifications/decision";
import { and, eq, gte } from "drizzle-orm";
import { NotificationConfig } from "./notification-config.js";
import {
  type ActiveDevice,
  NotificationDevicesService,
} from "./notification-devices.service.js";
import {
  NotificationPreferencesService,
  type StoredPreferences,
} from "./notification-preferences.service.js";

type EventRow = typeof notificationEvents.$inferSelect;
const DAY_MS = 86_400_000;

export type Evaluation =
  | { action: "skip"; reason: string }
  | { action: "defer"; reason: string; retryAt: Date }
  | { action: "send"; devices: ActiveDevice[]; timeZone: string };

/**
 * The only place a "should this go out?" answer is produced.
 *
 * Preferences are absolute; caps and quiet hours only apply when a push is
 * actually possible. An inbox-only notification is recorded immediately because
 * it never interrupts anyone.
 */
@Injectable()
export class NotificationDecisionService {
  constructor(
    private readonly config: NotificationConfig,
    private readonly preferences: NotificationPreferencesService,
    private readonly devices: NotificationDevicesService
  ) {}

  async evaluate(event: EventRow): Promise<Evaluation> {
    const preferences = await this.preferences.get(event.userId);
    const disabled = this.disabledReason(event, preferences);
    if (disabled) {
      return { action: "skip", reason: disabled };
    }

    const devices = await this.devices.activeForUser(event.userId);
    const timeZone = devices[0]?.timezone || preferences.timezone || "UTC";
    const hasPush =
      this.config.enabled &&
      this.config.pushActive &&
      devices.length > 0 &&
      event.channels.includes(NOTIFICATION_CHANNELS.PUSH);

    const stats = await this.recentStats(event.userId);
    const decision = decideSend({
      category: event.category as NotificationCategory,
      config: this.config.policy,
      hasPush,
      lastRetentionSentAt: stats.lastRetentionSentAt,
      lastTransactionalSentAt: stats.lastTransactionalSentAt,
      now: new Date(),
      priority: event.priority as NotificationPriority,
      quietHours: {
        enabled: preferences.quietHoursEnabled,
        end: preferences.quietHoursEnd,
        start: preferences.quietHoursStart,
      },
      sentLast24Hours: stats.sentLast24Hours,
      timeZone,
    });

    if (!decision.send) {
      return decision.retryAt
        ? {
            action: "defer",
            reason: decision.reason,
            retryAt: decision.retryAt,
          }
        : { action: "skip", reason: decision.reason };
    }

    return { action: "send", devices: hasPush ? devices : [], timeZone };
  }

  private disabledReason(
    event: EventRow,
    preferences: StoredPreferences
  ): string | null {
    if (
      event.category === NOTIFICATION_CATEGORIES.TRANSACTIONAL &&
      !preferences.transactionalEnabled
    ) {
      return "transactional notifications disabled";
    }
    if (
      event.category === NOTIFICATION_CATEGORIES.RETENTION &&
      !preferences.retentionEnabled
    ) {
      return "retention notifications disabled";
    }
    if (preferences.categoryToggles[event.type] === false) {
      return `${event.type} disabled by preference`;
    }
    return null;
  }

  private async recentStats(userId: string): Promise<{
    lastRetentionSentAt: Date | null;
    lastTransactionalSentAt: Date | null;
    sentLast24Hours: number;
  }> {
    const rows = await db
      .select({
        category: notificationDeliveries.category,
        channel: notificationDeliveries.channel,
        sentAt: notificationDeliveries.sentAt,
      })
      .from(notificationDeliveries)
      .where(
        and(
          eq(notificationDeliveries.userId, userId),
          gte(notificationDeliveries.sentAt, new Date(Date.now() - DAY_MS))
        )
      );

    let lastRetentionSentAt: Date | null = null;
    let lastTransactionalSentAt: Date | null = null;

    for (const row of rows) {
      if (!row.sentAt) {
        continue;
      }
      if (row.category === NOTIFICATION_CATEGORIES.RETENTION) {
        if (!lastRetentionSentAt || row.sentAt > lastRetentionSentAt) {
          lastRetentionSentAt = row.sentAt;
        }
      } else if (
        !lastTransactionalSentAt ||
        row.sentAt > lastTransactionalSentAt
      ) {
        lastTransactionalSentAt = row.sentAt;
      }
    }

    return {
      lastRetentionSentAt,
      lastTransactionalSentAt,
      sentLast24Hours: rows.filter(
        (row) =>
          row.sentAt !== null && row.channel === NOTIFICATION_CHANNELS.PUSH
      ).length,
    };
  }
}
