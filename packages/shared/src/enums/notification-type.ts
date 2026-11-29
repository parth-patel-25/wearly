/**
 * Notification event vocabulary.
 *
 * Keys are the domain language; values are what the database stores. Payment
 * types are defined because the pipeline must not need a migration when a real
 * provider lands — but the placeholder provider never emits them. Chat is
 * deliberately absent: Wearly has no chat feature yet, and unused chat code is
 * not written "for later".
 */
export const NOTIFICATION_TYPES = {
  BOOKING_ACCEPTED: "booking_accepted",
  BOOKING_CANCELLED: "booking_cancelled",
  BOOKING_CONFIRMED: "booking_confirmed",
  BOOKING_REJECTED: "booking_rejected",
  BOOKING_REQUEST_RECEIVED: "booking_request_received",
  BOOKING_REQUEST_SENT: "booking_request_sent",
  MEETUP_CONFIRMED: "meetup_confirmed",
  MEETUP_PROPOSED: "meetup_proposed",
  MEETUP_REMINDER_SOON: "meetup_reminder_soon",
  MEETUP_REMINDER_TOMORROW: "meetup_reminder_tomorrow",
  PAYMENT_FAILED: "payment_failed",
  PAYMENT_REQUIRED: "payment_required",
  PAYMENT_SUCCESS: "payment_success",
  REFUND_ISSUED: "refund_issued",
  RENTAL_COMPLETED: "rental_completed",
  RENTAL_ENDING_TODAY: "rental_ending_today",
  RENTAL_ENDING_TOMORROW: "rental_ending_tomorrow",
  RENTAL_STARTED: "rental_started",
  RENTAL_STARTING: "rental_starting",
  REQUEST_AWAITING_RESPONSE: "request_awaiting_response",
  REQUEST_EXPIRED: "request_expired",
  RETURN_PENDING: "return_pending",
  RETURN_REMINDER: "return_reminder",
} as const;

export const NOTIFICATION_TYPE_VALUES = Object.values(NOTIFICATION_TYPES) as [
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES],
  ...(typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES][],
];

export type NotificationType = (typeof NOTIFICATION_TYPE_VALUES)[number];
