import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth.js";

/**
 * One row per install that can receive push.
 *
 * A user can have several devices. The token identifies the install, so a
 * refresh updates in place instead of accumulating rows. Invalidation is
 * recorded rather than deleted: the delivery history still points at a real
 * device row, and Expo's `DeviceNotRegistered` is a fact worth keeping.
 */
export const notificationDevices = pgTable(
  "notification_devices",
  {
    appVersion: text("app_version"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    id: uuid("id").defaultRandom().primaryKey(),
    invalidatedAt: timestamp("invalidated_at", { withTimezone: true }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    platform: text("platform").notNull(),
    /** IANA name used for quiet hours. Defaults to UTC when the app omits it. */
    timezone: text("timezone").notNull().default("UTC"),
    token: text("token").notNull().unique(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("notification_devices_user_idx").on(table.userId),
    index("notification_devices_active_idx").on(
      table.userId,
      table.invalidatedAt
    ),
  ]
);

/** Types inferred from the table, for services that pass rows around. */
export type NotificationDevice = typeof notificationDevices.$inferSelect;
export type NewNotificationDevice = typeof notificationDevices.$inferInsert;
