/**
 * Notification priority.
 *
 * Priority is the product's promise, not a provider hint: `high` reaches the
 * user through quiet hours, `medium` is a useful reminder, `low` is engagement.
 * Transactional events are `high`/`medium`; retention is always `low`.
 */
export const NOTIFICATION_PRIORITIES = {
  HIGH: "high",
  LOW: "low",
  MEDIUM: "medium",
} as const;

export const NOTIFICATION_PRIORITY_VALUES = Object.values(
  NOTIFICATION_PRIORITIES
) as [
  (typeof NOTIFICATION_PRIORITIES)[keyof typeof NOTIFICATION_PRIORITIES],
  ...(typeof NOTIFICATION_PRIORITIES)[keyof typeof NOTIFICATION_PRIORITIES][],
];

export type NotificationPriority =
  (typeof NOTIFICATION_PRIORITY_VALUES)[number];
