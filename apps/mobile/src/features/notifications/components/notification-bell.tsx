import { IconButton } from "@wearly/ui-native/button";
import { Icon } from "@wearly/ui-native/icon";
import { Text } from "@wearly/ui-native/text";
import { Pressable, View } from "react-native";

/**
 * The Home bell and its unread count.
 *
 * The count is a flex sibling of the glyph inside one pill rather than an
 * absolutely positioned dot, so the control grows to fit and never depends on
 * a hand-measured offset. With nothing unread it collapses back to the standard
 * square icon button, so the header does not reserve space for a badge that is
 * not there.
 */

const MAX_COUNT = 9;

export interface NotificationBellProps {
  count: number;
  onPress: () => void;
}

export function NotificationBell({ count, onPress }: NotificationBellProps) {
  if (count <= 0) {
    return (
      <IconButton
        accessibilityLabel="Notifications"
        icon="bell"
        onPress={onPress}
        variant="outline"
      />
    );
  }

  const label = `Notifications, ${count} unread`;
  const display = count > MAX_COUNT ? `${MAX_COUNT}+` : String(count);

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      className="h-12 flex-row items-center gap-1.5 rounded-pill border border-border bg-card px-3"
      onPress={onPress}
    >
      <Icon name="bell" />
      <View className="min-w-5 items-center justify-center rounded-pill bg-primary px-1 py-0.5">
        <Text tone="primary-foreground" variant="caption">
          {display}
        </Text>
      </View>
    </Pressable>
  );
}
