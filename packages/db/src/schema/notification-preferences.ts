import { boolean, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth.js";

/**
 * Per-user notification preferences.
 *
 * A missing row means every default. The API returns defaults merged with the
 * row, so the mobile app never has to seed one and a new user is never "off"
 * by accident.
 */
export const notificationPreferences = pgTable("notification_preferences", {
  categoryToggles: jsonb("category_toggles")
    .$type<Record<string, boolean>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  quietHoursEnabled: boolean("quiet_hours_enabled").notNull().default(true),
  quietHoursEnd: text("quiet_hours_end").notNull().default("08:00"),
  quietHoursStart: text("quiet_hours_start").notNull().default("22:00"),
  retentionEnabled: boolean("retention_enabled").notNull().default(true),
  timezone: text("timezone").notNull().default("UTC"),
  transactionalEnabled: boolean("transactional_enabled")
    .notNull()
    .default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
});

export type NotificationPreferencesRow =
  typeof notificationPreferences.$inferSelect;
export type NewNotificationPreferences =
  typeof notificationPreferences.$inferInsert;
