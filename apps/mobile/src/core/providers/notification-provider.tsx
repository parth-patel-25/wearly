import {
  hrefForRoute,
  notificationData,
  notificationIdFromData,
  routeFromData,
} from "@core/routing/deep-links";
import { NotificationPrimerSheet } from "@features/notifications/components/notification-primer-sheet";
import { notificationKeys } from "@features/notifications/lib/notification-keys";
import {
  appVersion,
  currentTimeZone,
  ensureAndroidChannel,
  getPushToken,
  type NotificationPermissionState,
  openSystemSettings,
  readPermissionState,
  requestNotificationPermission,
} from "@features/notifications/lib/permission";
import { notificationApi } from "@features/notifications/services/notification-api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import {
  addNotificationReceivedListener,
  addNotificationResponseReceivedListener,
  addPushTokenListener,
  getLastNotificationResponseAsync,
  type NotificationResponse,
} from "expo-notifications";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, Platform } from "react-native";

import { useSession } from "./session-provider";

/** Where the one-time primer dismissal is remembered. */
const PRIMER_KEY = "wearly.notifications.primer.v1";

export type DeviceStatus =
  | "idle"
  | "registering"
  | "registered"
  | "unavailable"
  | "error";

export interface NotificationApi {
  deviceStatus: DeviceStatus;
  dismissPrimer: () => Promise<void>;
  enableNotifications: () => Promise<boolean>;
  openSettings: () => Promise<void>;
  permission: NotificationPermissionState;
  primerOpen: boolean;
  /** Called by the request-sent screen. Never on cold start. */
  promptAfterFirstRequest: () => Promise<void>;
  refreshPermission: () => Promise<void>;
}

const NotificationContext = createContext<NotificationApi | null>(null);

/**
 * Device registration, permission state and notification routing.
 *
 * It sits inside `SessionProvider` because registration belongs to the signed-in
 * account, and it never blocks rendering: a missing project id, a simulator or a
 * denied permission only changes the state the settings screen displays. The
 * inbox keeps working in every one of those cases.
 */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { state } = useSession();
  const [permission, setPermission] =
    useState<NotificationPermissionState>("undetermined");
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>("idle");
  const [primerOpen, setPrimerOpen] = useState(false);
  const [isEnabling, setIsEnabling] = useState(false);
  const handled = useRef(new Set<string>());

  const refreshPermission = useCallback(async () => {
    setPermission(await readPermissionState());
  }, []);

  const syncDevice = useCallback(async () => {
    if (!state.isAuthenticated) {
      setDeviceStatus("idle");
      return;
    }
    const pushToken = await getPushToken();
    if (!pushToken) {
      setDeviceStatus("unavailable");
      return;
    }

    setDeviceStatus("registering");
    try {
      await notificationApi.registerDevice({
        appVersion: appVersion(),
        platform: pushToken.platform,
        timezone: currentTimeZone(),
        token: pushToken.token,
      });
      setDeviceStatus("registered");
    } catch {
      setDeviceStatus("error");
    }
  }, [state.isAuthenticated]);

  useEffect(() => {
    ensureAndroidChannel().catch(() => undefined);
    refreshPermission().catch(() => undefined);
  }, [refreshPermission]);

  useEffect(() => {
    if (permission === "granted") {
      syncDevice().catch(() => undefined);
    }
  }, [permission, syncDevice]);

  // Returning from system settings is the only way a denial becomes a grant.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") {
        refreshPermission().catch(() => undefined);
      }
    });
    return () => subscription.remove();
  }, [refreshPermission]);

  // A rotated FCM/APNs token must replace the stored one, not add a device.
  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }
    const subscription = addPushTokenListener(() => {
      syncDevice().catch(() => undefined);
    });
    return () => subscription.remove();
  }, [syncDevice]);

  // A foreground arrival updates the badge without waiting for a screen focus.
  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }
    const subscription = addNotificationReceivedListener(() => {
      queryClient
        .invalidateQueries({ queryKey: notificationKeys.all })
        .catch(() => undefined);
    });
    return () => subscription.remove();
  }, [queryClient]);

  useEffect(() => {
    if (!state.isAuthenticated) {
      setDeviceStatus("idle");
      queryClient.removeQueries({ queryKey: notificationKeys.all });
    }
  }, [state.isAuthenticated, queryClient]);

  const handleResponse = useCallback(
    (response: NotificationResponse) => {
      const { identifier } = response.notification.request;
      if (handled.current.has(identifier)) {
        return;
      }
      handled.current.add(identifier);

      const data = notificationData(response);
      const id = notificationIdFromData(data);
      if (id) {
        notificationApi.reportOpened(id).catch(() => undefined);
      }
      const route = routeFromData(data);
      if (route) {
        router.push(hrefForRoute(route));
      }
    },
    [router]
  );

  // Cold start: the tap that launched the app. Warm taps use the listener.
  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }
    let active = true;
    getLastNotificationResponseAsync()
      .then((response) => {
        if (active && response) {
          handleResponse(response);
        }
      })
      .catch(() => undefined);
    const subscription =
      addNotificationResponseReceivedListener(handleResponse);
    return () => {
      active = false;
      subscription.remove();
    };
  }, [handleResponse]);

  const markPrimerSeen = useCallback(async () => {
    await AsyncStorage.setItem(PRIMER_KEY, "seen").catch(() => undefined);
  }, []);

  const promptAfterFirstRequest = useCallback(async () => {
    if (Platform.OS === "web" || permission !== "undetermined") {
      return;
    }
    const seen = await AsyncStorage.getItem(PRIMER_KEY).catch(() => null);
    if (!seen) {
      setPrimerOpen(true);
    }
  }, [permission]);

  const dismissPrimer = useCallback(async () => {
    setPrimerOpen(false);
    await markPrimerSeen();
  }, [markPrimerSeen]);

  const enableNotifications = useCallback(async () => {
    setIsEnabling(true);
    try {
      await markPrimerSeen();
      setPrimerOpen(false);
      const next = await requestNotificationPermission();
      setPermission(next);
      return next === "granted";
    } finally {
      setIsEnabling(false);
    }
  }, [markPrimerSeen]);

  const openSettings = useCallback(async () => {
    await openSystemSettings();
  }, []);

  const api = useMemo<NotificationApi>(
    () => ({
      deviceStatus,
      dismissPrimer,
      enableNotifications,
      openSettings,
      permission,
      primerOpen,
      promptAfterFirstRequest,
      refreshPermission,
    }),
    [
      deviceStatus,
      dismissPrimer,
      enableNotifications,
      openSettings,
      permission,
      primerOpen,
      promptAfterFirstRequest,
      refreshPermission,
    ]
  );

  return (
    <NotificationContext.Provider value={api}>
      {children}
      <NotificationPrimerSheet
        isEnabling={isEnabling}
        onClose={() => {
          dismissPrimer().catch(() => undefined);
        }}
        onEnable={() => {
          enableNotifications().catch(() => undefined);
        }}
        open={primerOpen}
      />
    </NotificationContext.Provider>
  );
}

export function useNotificationsPermission(): NotificationApi {
  const api = useContext(NotificationContext);
  if (api === null) {
    throw new Error(
      "useNotificationsPermission must be used inside <NotificationProvider>"
    );
  }
  return api;
}
