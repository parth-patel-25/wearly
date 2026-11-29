import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationDevices } from "@wearly/db/schema/notification-devices";
import type {
  RegisterDeviceInput,
  RevokeDeviceInput,
} from "@wearly/shared/api/types";
import { and, eq, isNull } from "drizzle-orm";

export interface ActiveDevice {
  id: string;
  platform: string;
  timezone: string;
  token: string;
}

/**
 * Device tokens, never deleted on failure.
 *
 * A token is the identity of an install, so registering refreshes in place and
 * a shared device moves to whoever signed in last. Invalidation records Expo's
 * `DeviceNotRegistered` instead of erasing the row the delivery history points
 * at.
 */
@Injectable()
export class NotificationDevicesService {
  async register(userId: string, input: RegisterDeviceInput): Promise<void> {
    const now = new Date();
    await db
      .insert(notificationDevices)
      .values({
        appVersion: input.appVersion ?? null,
        lastSeenAt: now,
        platform: input.platform,
        timezone: input.timezone ?? "UTC",
        token: input.token,
        userId,
      })
      .onConflictDoUpdate({
        set: {
          appVersion: input.appVersion ?? null,
          invalidatedAt: null,
          lastSeenAt: now,
          platform: input.platform,
          timezone: input.timezone ?? "UTC",
          updatedAt: now,
          userId,
        },
        target: notificationDevices.token,
      });
  }

  async revoke(userId: string, input: RevokeDeviceInput): Promise<void> {
    const where = input.token
      ? and(
          eq(notificationDevices.userId, userId),
          eq(notificationDevices.token, input.token)
        )
      : eq(notificationDevices.userId, userId);

    await db
      .update(notificationDevices)
      .set({ invalidatedAt: new Date(), updatedAt: new Date() })
      .where(where);
  }

  async activeForUser(userId: string): Promise<ActiveDevice[]> {
    const rows = await db
      .select({
        id: notificationDevices.id,
        platform: notificationDevices.platform,
        timezone: notificationDevices.timezone,
        token: notificationDevices.token,
      })
      .from(notificationDevices)
      .where(
        and(
          eq(notificationDevices.userId, userId),
          isNull(notificationDevices.invalidatedAt)
        )
      );

    return rows;
  }

  /** The recipient's timezone for quiet hours and copy, from any live device. */
  async timeZoneFor(userId: string, fallback = "UTC"): Promise<string> {
    const [row] = await db
      .select({ timezone: notificationDevices.timezone })
      .from(notificationDevices)
      .where(
        and(
          eq(notificationDevices.userId, userId),
          isNull(notificationDevices.invalidatedAt)
        )
      )
      .limit(1);

    return row?.timezone || fallback;
  }

  async invalidateToken(token: string): Promise<void> {
    await db
      .update(notificationDevices)
      .set({ invalidatedAt: new Date(), updatedAt: new Date() })
      .where(eq(notificationDevices.token, token));
  }
}
