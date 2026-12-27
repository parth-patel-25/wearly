import { useNotificationsPermission } from "@core/providers/notification-provider";
import type { NotificationPermissionState } from "@features/notifications/lib/permission";
import { Button } from "@wearly/ui-native/button";
import { Card } from "@wearly/ui-native/card";
import { Icon } from "@wearly/ui-native/icon";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { useState } from "react";
import { View } from "react-native";

/**
 * The OS permission card.
 *
 * Product settings cannot grant a permission the system has denied, so this
 * card tells the truth about where the switch lives. Enabling asks the OS the
 * first time; once denied, the only honest action is a deep link to Settings.
 */

interface PermissionCopy {
  action?: "enable" | "settings";
  body: string;
  title: string;
}

const COPY: Record<NotificationPermissionState, PermissionCopy> = {
  denied: {
    action: "settings",
    body: "Notifications are blocked in your device settings. Turn them on there to get booking updates.",
    title: "Notifications are off",
  },
  granted: {
    action: "settings",
    body: "This device gets booking updates, meetups and return reminders. You can turn them off in device settings.",
    title: "Notifications are on",
  },
  unavailable: {
    body: "Push is not available on this device, but every update still arrives in your inbox.",
    title: "Inbox only on this device",
  },
  undetermined: {
    action: "enable",
    body: "Get booking updates, meetup changes and return reminders without checking the app.",
    title: "Turn on notifications",
  },
};

export function NotificationPermissionCard() {
  const toast = useToast();
  const { enableNotifications, openSettings, permission } =
    useNotificationsPermission();
  const [isEnabling, setIsEnabling] = useState(false);
  const copy = COPY[permission];

  const run = async () => {
    if (copy.action === "settings") {
      await openSettings();
      return;
    }
    if (copy.action !== "enable") {
      return;
    }

    setIsEnabling(true);
    const granted = await enableNotifications();
    setIsEnabling(false);
    toast.show(
      granted
        ? "Notifications turned on"
        : "You can allow notifications later in settings",
      granted ? "success" : "info"
    );
  };

  return (
    <Card className="flex-row items-start gap-3 p-4">
      <View className="size-10 items-center justify-center rounded-pill bg-accent">
        <Icon name="bell" size="sm" tone="accent-foreground" />
      </View>
      <View className="flex-1 gap-2">
        <Text variant="headingSm">{copy.title}</Text>
        <Text tone="muted-foreground" variant="bodySm">
          {copy.body}
        </Text>
        {copy.action ? (
          <Button
            className="mt-1 self-start"
            loading={isEnabling}
            onPress={run}
            size="sm"
            variant="outline"
          >
            {copy.action === "enable" ? "Allow notifications" : "Open settings"}
          </Button>
        ) : null}
      </View>
    </Card>
  );
}
