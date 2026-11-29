import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationPreferences } from "@wearly/db/schema/notification-preferences";
import type {
  NotificationPreferences,
  UpdateNotificationPreferencesInput,
} from "@wearly/shared/api/types";
import { eq } from "drizzle-orm";
import { NotificationConfig } from "./notification-config.js";

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  categoryToggles: {},
  quietHoursEnabled: true,
  quietHoursEnd: "08:00",
  quietHoursStart: "22:00",
  retentionEnabled: true,
  transactionalEnabled: true,
};

export interface StoredPreferences extends NotificationPreferences {
  timezone: string;
}

/**
 * Defaults are the product decision; a row only records a deviation.
 *
 * A new account has no row, and must still receive booking updates, so every
 * read merges the row over `DEFAULT_PREFERENCES` instead of treating absence as
 * "everything off".
 */
@Injectable()
export class NotificationPreferencesService {
  constructor(private readonly config: NotificationConfig) {}

  async get(userId: string): Promise<StoredPreferences> {
    const [row] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId))
      .limit(1);

    if (!row) {
      // No row yet: the deployment defaults apply, so changing the env quiet
      // window actually changes behaviour for every account that never opened
      // settings.
      return {
        ...DEFAULT_PREFERENCES,
        quietHoursEnd: this.config.quietHoursEnd,
        quietHoursStart: this.config.quietHoursStart,
        timezone: "UTC",
      };
    }

    return {
      categoryToggles: {
        ...DEFAULT_PREFERENCES.categoryToggles,
        ...row.categoryToggles,
      },
      quietHoursEnabled: row.quietHoursEnabled,
      quietHoursEnd: row.quietHoursEnd,
      quietHoursStart: row.quietHoursStart,
      retentionEnabled: row.retentionEnabled,
      timezone: row.timezone,
      transactionalEnabled: row.transactionalEnabled,
    };
  }

  async update(
    userId: string,
    input: UpdateNotificationPreferencesInput
  ): Promise<StoredPreferences> {
    const current = await this.get(userId);
    const now = new Date();

    const next = {
      categoryToggles: {
        ...current.categoryToggles,
        ...(input.categoryToggles ?? {}),
      },
      quietHoursEnabled: input.quietHoursEnabled ?? current.quietHoursEnabled,
      quietHoursEnd: input.quietHoursEnd ?? current.quietHoursEnd,
      quietHoursStart: input.quietHoursStart ?? current.quietHoursStart,
      retentionEnabled: input.retentionEnabled ?? current.retentionEnabled,
      transactionalEnabled:
        input.transactionalEnabled ?? current.transactionalEnabled,
    };

    await db
      .insert(notificationPreferences)
      .values({ ...next, timezone: current.timezone, userId })
      .onConflictDoUpdate({
        set: { ...next, updatedAt: now },
        target: notificationPreferences.userId,
      });

    return { ...next, timezone: current.timezone };
  }

  /** Called when the app reports a timezone, so quiet hours follow the device. */
  async setTimeZone(userId: string, timeZone: string): Promise<void> {
    await db
      .insert(notificationPreferences)
      .values({ timezone: timeZone, userId })
      .onConflictDoUpdate({
        set: { timezone: timeZone, updatedAt: new Date() },
        target: notificationPreferences.userId,
      });
  }
}
