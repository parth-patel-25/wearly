/**
 * Notification category.
 *
 * `transactional` is caused by a real change in the user's rental journey.
 * `retention` is a reason to return; it is suppressed whenever a transactional
 * notification is pending or recent, and it is the only category quiet hours
 * defer by default.
 */
export const NOTIFICATION_CATEGORIES = {
  RETENTION: "retention",
  TRANSACTIONAL: "transactional",
} as const;

export const NOTIFICATION_CATEGORY_VALUES = Object.values(
  NOTIFICATION_CATEGORIES
) as [
  (typeof NOTIFICATION_CATEGORIES)[keyof typeof NOTIFICATION_CATEGORIES],
  ...(typeof NOTIFICATION_CATEGORIES)[keyof typeof NOTIFICATION_CATEGORIES][],
];

export type NotificationCategory =
  (typeof NOTIFICATION_CATEGORY_VALUES)[number];
