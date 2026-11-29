import { setNotificationHandler } from "expo-notifications";

/**
 * Foreground presentation, registered once at module scope.
 *
 * This runs before any screen mounts, so a notification that arrives while the
 * app is open is shown as a banner instead of being silently swallowed. The
 * toggle is deliberately not reactive: whether a banner is shown is an OS
 * presentation detail, not product state, and the inbox is always the record.
 */
setNotificationHandler({
  handleNotification: () =>
    Promise.resolve({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
});
