/**
 * Event and delivery lifecycle.
 *
 * An event is the intent; a delivery is the rendered message. They fail
 * independently: an event can be `skipped` with no delivery, and a delivery can
 * be `failed` after its event was accepted.
 */
export const NOTIFICATION_EVENT_STATUSES = {
  CANCELLED: "cancelled",
  FAILED: "failed",
  PENDING: "pending",
  PROCESSING: "processing",
  SENT: "sent",
  SKIPPED: "skipped",
} as const;

export const NOTIFICATION_EVENT_STATUS_VALUES = Object.values(
  NOTIFICATION_EVENT_STATUSES
) as [
  (typeof NOTIFICATION_EVENT_STATUSES)[keyof typeof NOTIFICATION_EVENT_STATUSES],
  ...(typeof NOTIFICATION_EVENT_STATUSES)[keyof typeof NOTIFICATION_EVENT_STATUSES][],
];

export type NotificationEventStatus =
  (typeof NOTIFICATION_EVENT_STATUS_VALUES)[number];

export const NOTIFICATION_DELIVERY_STATUSES = {
  DELIVERED: "delivered",
  FAILED: "failed",
  QUEUED: "queued",
  SENT: "sent",
} as const;

export const NOTIFICATION_DELIVERY_STATUS_VALUES = Object.values(
  NOTIFICATION_DELIVERY_STATUSES
) as [
  (typeof NOTIFICATION_DELIVERY_STATUSES)[keyof typeof NOTIFICATION_DELIVERY_STATUSES],
  ...(typeof NOTIFICATION_DELIVERY_STATUSES)[keyof typeof NOTIFICATION_DELIVERY_STATUSES][],
];

export type NotificationDeliveryStatus =
  (typeof NOTIFICATION_DELIVERY_STATUS_VALUES)[number];
