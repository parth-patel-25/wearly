import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.js";

/**
 * The intent to notify. Written by business code inside the transaction that
 * changed the rental, so the event and the state change commit together.
 *
 * `dedupeKey` is the idempotency contract: a retried request, a scheduler run
 * that overlaps, or two taps on the same button produce one event. `dueAt`
 * makes time-based reminders rows rather than timers.
 */
export const notificationEvents = pgTable(
  "notification_events",
  {
    actorId: text("actor_id").references(() => user.id, {
      onDelete: "set null",
    }),
    attempts: integer("attempts").notNull().default(0),
    category: text("category").notNull(),
    /** `push` and/or `inbox`; decided when the event is emitted. */
    channels: text("channels").array().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    /** Stable identity; a duplicate emit is a no-op. */
    dedupeKey: text("dedupe_key").notNull().unique(),
    dueAt: timestamp("due_at", { withTimezone: true }).defaultNow().notNull(),
    entityId: text("entity_id").notNull(),
    entityType: text("entity_type").notNull(),
    id: uuid("id").defaultRandom().primaryKey(),
    lastError: text("last_error"),
    payload: jsonb("payload").$type<Record<string, unknown>>(),
    priority: text("priority").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    /** pending → processing → sent | skipped | cancelled | failed */
    status: text("status").notNull().default("pending"),
    type: text("type").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("notification_events_user_created_idx").on(
      table.userId,
      table.createdAt
    ),
    index("notification_events_due_idx").on(table.status, table.dueAt),
    index("notification_events_dedupe_idx").on(table.dedupeKey),
  ]
);

export type NotificationEventRow = typeof notificationEvents.$inferSelect;
export type NewNotificationEvent = typeof notificationEvents.$inferInsert;
