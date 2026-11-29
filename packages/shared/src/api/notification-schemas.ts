import { z } from "zod";
import {
  NOTIFICATION_CATEGORY_VALUES,
  NOTIFICATION_PRIORITY_VALUES,
  NOTIFICATION_TYPE_VALUES,
  PUSH_PLATFORM_VALUES,
} from "../enums/index.js";

const clockSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Use a 24-hour time like 22:00");

const pushTokenSchema = z.string().trim().min(10).max(512);

/** `POST /api/notifications/devices` — register or refresh one install. */
export const registerDeviceSchema = z.object({
  appVersion: z.string().trim().max(40).optional(),
  platform: z.enum(PUSH_PLATFORM_VALUES),
  timezone: z.string().trim().max(64).optional(),
  token: pushTokenSchema,
});
export type RegisterDeviceInput = z.infer<typeof registerDeviceSchema>;

/** `POST /api/notifications/devices/revoke` — sign-out or permission revoked. */
export const revokeDeviceSchema = z.object({
  /** Omitted means "revoke every token on this account". */
  token: pushTokenSchema.optional(),
});
export type RevokeDeviceInput = z.infer<typeof revokeDeviceSchema>;

/** `PATCH /api/notifications/preferences`. Every field is optional. */
export const updateNotificationPreferencesSchema = z.object({
  categoryToggles: z
    .record(z.enum(NOTIFICATION_TYPE_VALUES), z.boolean())
    .optional(),
  quietHoursEnabled: z.boolean().optional(),
  quietHoursEnd: clockSchema.optional(),
  quietHoursStart: clockSchema.optional(),
  retentionEnabled: z.boolean().optional(),
  transactionalEnabled: z.boolean().optional(),
});
export type UpdateNotificationPreferencesInput = z.infer<
  typeof updateNotificationPreferencesSchema
>;

export const notificationPreferencesSchema = z.object({
  categoryToggles: z.record(z.string(), z.boolean()),
  quietHoursEnabled: z.boolean(),
  quietHoursEnd: z.string(),
  quietHoursStart: z.string(),
  retentionEnabled: z.boolean(),
  transactionalEnabled: z.boolean(),
});
export type NotificationPreferences = z.infer<
  typeof notificationPreferencesSchema
>;

/** `GET /api/notifications` — the inbox read model. */
export const listNotificationsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ListNotificationsQuery = z.infer<
  typeof listNotificationsQuerySchema
>;

export const notificationInboxItemSchema = z.object({
  body: z.string(),
  category: z.enum(NOTIFICATION_CATEGORY_VALUES),
  /** ISO timestamp; the row renders relative time from it. */
  createdAt: z.iso.datetime(),
  data: z.record(z.string(), z.unknown()),
  deepLink: z.string(),
  id: z.uuid(),
  priority: z.enum(NOTIFICATION_PRIORITY_VALUES),
  readAt: z.iso.datetime().nullable(),
  title: z.string(),
  type: z.enum(NOTIFICATION_TYPE_VALUES),
});
export type NotificationInboxItem = z.infer<typeof notificationInboxItemSchema>;

export const listNotificationsResponseSchema = z.object({
  items: z.array(notificationInboxItemSchema),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  unreadCount: z.number().int().nonnegative(),
});
export type ListNotificationsResponse = z.infer<
  typeof listNotificationsResponseSchema
>;

/** `POST /api/notifications/:id/opened` (and the action variant). */
export const reportNotificationInteractionSchema = z.object({
  /** e.g. `booking_detail`; free-form so a later screen can report its own. */
  action: z.string().trim().max(64).optional(),
});
export type ReportNotificationInteractionInput = z.infer<
  typeof reportNotificationInteractionSchema
>;

/** Result of one scheduler tick. Counts only; no user data. */
export const notificationTickResponseSchema = z.object({
  cancelled: z.number().int().nonnegative(),
  claimed: z.number().int().nonnegative(),
  deferred: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  receiptsPolled: z.number().int().nonnegative(),
  retried: z.number().int().nonnegative(),
  sent: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
});
export type NotificationTickResponse = z.infer<
  typeof notificationTickResponseSchema
>;

/** Dev-only `POST /api/internal/notifications/test`. */
export const testNotificationSchema = z.object({
  rentalId: z.uuid(),
  type: z.enum(NOTIFICATION_TYPE_VALUES),
});
export type TestNotificationInput = z.infer<typeof testNotificationSchema>;
