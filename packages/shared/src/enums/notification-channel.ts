/**
 * Where a notification is delivered.
 *
 * The inbox is always available; push needs a registered device and working
 * Android/iOS credentials. Choosing channels is a decision, not a template
 * concern: `BOOKING_REQUEST_SENT` is inbox-only because the renter has just
 * seen the confirmation screen.
 */
export const NOTIFICATION_CHANNELS = {
  INBOX: "inbox",
  PUSH: "push",
} as const;

export const NOTIFICATION_CHANNEL_VALUES = Object.values(
  NOTIFICATION_CHANNELS
) as [
  (typeof NOTIFICATION_CHANNELS)[keyof typeof NOTIFICATION_CHANNELS],
  ...(typeof NOTIFICATION_CHANNELS)[keyof typeof NOTIFICATION_CHANNELS][],
];

export type NotificationChannel = (typeof NOTIFICATION_CHANNEL_VALUES)[number];
