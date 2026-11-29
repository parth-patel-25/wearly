import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.js";
import { notificationEvents } from "./notification-events.js";

/**
 * The rendered message.
 *
 * One delivery per event (unique `event_id`), holding the copy that was actually
 * sent and the funnel timestamps the product measures. `channel` is `inbox` or
 * `push`: an inbox-only notification has no provider ticket, and a push delivery
 * still appears in the inbox.
 */
export const notificationDeliveries = pgTable(
  "notification_deliveries",
  {
    actionTaken: text("action_taken"),
    actionTakenAt: timestamp("action_taken_at", { withTimezone: true }),
    body: text("body").notNull(),
    category: text("category").notNull(),
    channel: text("channel").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    data: jsonb("data").$type<Record<string, unknown>>().notNull(),
    deepLink: text("deep_link").notNull(),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    eventId: uuid("event_id")
      .notNull()
      .unique()
      .references(() => notificationEvents.id, { onDelete: "cascade" }),
    failureReason: text("failure_reason"),
    id: uuid("id").defaultRandom().primaryKey(),
    openedAt: timestamp("opened_at", { withTimezone: true }),
    priority: text("priority").notNull(),
    /** Expo tickets, one per device token; null for inbox-only delivery. */
    providerTickets:
      jsonb("provider_tickets").$type<{ ticket: string; token: string }[]>(),
    readAt: timestamp("read_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    status: text("status").notNull().default("queued"),
    templateId: text("template_id").notNull(),
    title: text("title").notNull(),
    type: text("type").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    variant: text("variant").notNull(),
  },
  (table) => [
    index("notification_deliveries_user_created_idx").on(
      table.userId,
      table.createdAt
    ),
    index("notification_deliveries_user_read_idx").on(
      table.userId,
      table.readAt
    ),
    index("notification_deliveries_sent_idx").on(table.sentAt),
  ]
);

export type NotificationDelivery = typeof notificationDeliveries.$inferSelect;
export type NewNotificationDelivery =
  typeof notificationDeliveries.$inferInsert;
