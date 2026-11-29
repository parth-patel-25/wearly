import type { NotificationInboxItem } from "@wearly/shared/api/types";
import { Card } from "@wearly/ui-native/card";
import { Icon } from "@wearly/ui-native/icon";
import { Text } from "@wearly/ui-native/text";
import { Pressable, View } from "react-native";
import { iconForNotification } from "../lib/notification-icons";
import { relativeTime } from "../lib/relative-time";

/**
 * One inbox row.
 *
 * Content, not an alert: the unread state is a dot beside the time and nothing
 * else changes. A read row keeps full contrast, so accessibility never depends
 * on noticing a dimmed title. The whole card is one press target.
 */
export interface NotificationRowProps {
  item: NotificationInboxItem;
  onPress: (item: NotificationInboxItem) => void;
}

export function NotificationRow({ item, onPress }: NotificationRowProps) {
  const unread = item.readAt === null;

  return (
    <Pressable
      accessibilityHint="Opens the rental or item this update is about"
      accessibilityLabel={`${item.title}. ${item.body}. ${unread ? "Unread." : "Read."}`}
      accessibilityRole="button"
      className="active:opacity-90"
      onPress={() => onPress(item)}
    >
      <Card className="flex-row items-start gap-3 p-4">
        <View className="size-10 items-center justify-center rounded-pill bg-muted">
          <Icon
            name={iconForNotification(item.type)}
            size="sm"
            tone="muted-foreground"
          />
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-medium" numberOfLines={2} variant="bodyMd">
            {item.title}
          </Text>
          <Text numberOfLines={1} tone="muted-foreground" variant="bodySm">
            {item.body}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text tone="muted-foreground" variant="caption">
              {relativeTime(item.createdAt)}
            </Text>
            {unread ? (
              <View
                accessibilityElementsHidden
                className="size-1.5 rounded-pill bg-primary"
              />
            ) : null}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
