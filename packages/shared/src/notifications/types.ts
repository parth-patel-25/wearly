import type {
  NotificationCategory,
  NotificationChannel,
  NotificationPriority,
  NotificationType,
} from "../enums/index.js";

/** What the business layer emits. No copy, no provider, no routing. */
export interface NotificationEventInput {
  /** Who caused it, when there is a person behind the change. */
  actorId?: string;
  category: NotificationCategory;
  channels: NotificationChannel[];
  /** Stable identity of the event; the database rejects a duplicate. */
  dedupeKey: string;
  /** When the event becomes eligible. Omitted means "now". */
  dueAt?: Date;
  entityId: string;
  entityType: "listing" | "rental";
  /** Template inputs only — ids, names, times. Never an address or free text. */
  payload?: Record<string, unknown>;
  priority: NotificationPriority;
  type: NotificationType;
  /** Recipient. */
  userId: string;
}

/** What a template receives when it renders. */
export interface NotificationTemplateContext {
  entityId: string;
  entityType: "listing" | "rental";
  payload: Record<string, unknown>;
  /** Recipient timezone (IANA), used to format times in the copy. */
  timeZone: string;
  userId: string;
}

export interface NotificationTemplateVariant {
  body: string;
  /** Short id stored on the delivery, so a future A/B test is data. */
  id: string;
  title: string;
}

export interface NotificationTemplate {
  category: NotificationCategory;
  data: (context: NotificationTemplateContext) => Record<string, unknown>;
  deepLink: (context: NotificationTemplateContext) => string;
  priority: NotificationPriority;
  title: string;
  variants: readonly NotificationTemplateVariant[];
}

export interface RenderedNotification {
  body: string;
  data: Record<string, unknown>;
  deepLink: string;
  templateId: string;
  title: string;
  variant: string;
}

export type DecisionReason =
  | "daily_cap"
  | "min_gap"
  | "quiet_hours"
  | "transactional_recent";

export type NotificationDecision =
  | { send: true; deliverAt: Date }
  | { send: false; reason: DecisionReason; retryAt?: Date };

/** The configurable half of the decision. Read from env once, never inline. */
export interface NotificationPolicyConfig {
  /** Delivered notifications allowed per user in a rolling 24 hours. */
  dailyCap: number;
  /** MEDIUM defers during quiet hours; HIGH never does. */
  deferMediumDuringQuietHours: boolean;
  /** Minimum spacing between two retention sends. */
  minRetentionGapMinutes: number;
  quietHoursEnd: string;
  quietHoursStart: string;
  /** Retention is suppressed for this long after a transactional send. */
  retentionSuppressionMinutes: number;
}

export interface QuietHours {
  enabled: boolean;
  end: string;
  start: string;
}

export interface SendPolicyInput {
  category: NotificationCategory;
  config: NotificationPolicyConfig;
  /**
   * Whether a push is actually possible (a device exists and the provider is
   * configured). Inbox-only notifications are never delayed by quiet hours or
   * capped: they do not interrupt anyone.
   */
  hasPush: boolean;
  lastRetentionSentAt: Date | null;
  lastTransactionalSentAt: Date | null;
  now: Date;
  priority: NotificationPriority;
  quietHours: QuietHours;
  /** Deliveries for this user in the last 24 hours. */
  sentLast24Hours: number;
  timeZone: string;
}
