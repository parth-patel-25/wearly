import Constants from "expo-constants";
import { isDevice } from "expo-device";
import {
  AndroidImportance,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { Linking, Platform } from "react-native";

/**
 * The only place the OS notification APIs are called.
 *
 * Every function degrades to a fact rather than an exception: a simulator, a
 * missing project id, a denied permission or a build without push credentials
 * must leave the rest of the app untouched. Callers read the returned state.
 */

export const NOTIFICATION_CHANNEL_ID = "wearly-updates";

export type NotificationPermissionState =
  | "granted"
  | "denied"
  | "undetermined"
  | "unavailable";

/** Android 8+ requires the channel to exist before a notification arrives. */
export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }
  try {
    // Do not pass `sound: "default"`: Android treats every string here as a
    // custom raw resource name, so it logs a "Custom sound not found" error.
    // Omitting `sound` is what selects the system default notification sound.
    await setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      description: "Booking updates, meetups and return reminders.",
      importance: AndroidImportance.DEFAULT,
      lightColor: "#C54B75",
      name: "Rental updates",
      vibrationPattern: [0, 250, 250, 250],
    });
  } catch {
    // A channel failure must not stop the app from starting.
  }
}

export async function readPermissionState(): Promise<NotificationPermissionState> {
  if (Platform.OS === "web") {
    return "unavailable";
  }
  try {
    const status = await getPermissionsAsync();
    if (status.granted) {
      return "granted";
    }
    return status.status === "denied" ? "denied" : "undetermined";
  } catch {
    return "unavailable";
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (Platform.OS === "web") {
    return "unavailable";
  }
  try {
    const status = await requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    if (status.granted) {
      return "granted";
    }
    return status.status === "denied" ? "denied" : "undetermined";
  } catch {
    return "denied";
  }
}

export async function openSystemSettings(): Promise<boolean> {
  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}

function projectId(): string | undefined {
  const extra = Constants.expoConfig?.extra as
    | { eas?: { projectId?: string } }
    | undefined;
  return extra?.eas?.projectId;
}

/**
 * An Expo token, or null when push is impossible here.
 *
 * Push requires a development/production build: Expo Go has no Android push
 * since SDK 53, and a simulator has no APNs/FCM token. Returning null is the
 * honest answer and the inbox keeps working.
 */
export async function getPushToken(): Promise<{
  platform: "android" | "ios";
  token: string;
} | null> {
  if (Platform.OS !== "android" && Platform.OS !== "ios") {
    return null;
  }
  if (!isDevice) {
    return null;
  }

  try {
    const id = projectId();
    const result = await getExpoPushTokenAsync(
      id ? { projectId: id } : undefined
    );
    const token = result.data.trim();
    if (!token) {
      return null;
    }
    return { platform: Platform.OS, token };
  } catch {
    return null;
  }
}

/** IANA zone used for quiet hours and copy. */
export function currentTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function appVersion(): string | undefined {
  return Constants.expoConfig?.version ?? undefined;
}
