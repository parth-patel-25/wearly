import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth.js";

/**
 * Per-user profile preferences.
 *
 * A missing row means both style answers are still unanswered. Values are
 * constrained by the shared Zod schema at the API boundary; the columns stay
 * text so an older client never breaks the database on a vocabulary change.
 */
export const userPreferences = pgTable("user_preferences", {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  stylingFor: text("styling_for"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  wears: text("wears"),
});

export type UserPreferencesRow = typeof userPreferences.$inferSelect;
export type NewUserPreferences = typeof userPreferences.$inferInsert;
