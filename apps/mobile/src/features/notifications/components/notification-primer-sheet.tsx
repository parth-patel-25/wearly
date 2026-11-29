import { BottomSheet } from "@wearly/ui-native/bottom-sheet";
import { Button } from "@wearly/ui-native/button";
import { Icon } from "@wearly/ui-native/icon";
import { Text } from "@wearly/ui-native/text";
import { View } from "react-native";

/**
 * The permission primer.
 *
 * Shown once, after the first successful rental request — never on cold start.
 * It explains the value before the OS dialog exists, and "Not now" is a real
 * answer: the sheet records that it was seen and does not ask again, while the
 * settings row stays available.
 */
const VALUE_POINTS = [
  "When a request is accepted or declined",
  "Pickup, meetup and return reminders",
  "Changes to a booking you are part of",
] as const;

export interface NotificationPrimerSheetProps {
  isEnabling: boolean;
  onClose: () => void;
  onEnable: () => void;
  open: boolean;
}

export function NotificationPrimerSheet({
  isEnabling,
  onClose,
  onEnable,
  open,
}: NotificationPrimerSheetProps) {
  return (
    <BottomSheet
      footer={
        <View className="gap-2">
          <Button loading={isEnabling} onPress={onEnable} size="lg">
            Turn on notifications
          </Button>
          <Button
            disabled={isEnabling}
            onPress={onClose}
            size="sm"
            variant="ghost"
          >
            Not now
          </Button>
        </View>
      }
      onClose={onClose}
      open={open}
      title="Get rental updates"
    >
      <View className="gap-5 pb-2">
        <Text tone="muted-foreground" variant="bodyMd">
          Turn on notifications so you hear about the things you asked for —
          without checking the app.
        </Text>
        <View className="gap-3">
          {VALUE_POINTS.map((point) => (
            <View className="flex-row items-start gap-3" key={point}>
              <View className="size-6 items-center justify-center rounded-pill bg-accent">
                <Icon name="check" size="xs" tone="accent-foreground" />
              </View>
              <Text className="flex-1" variant="bodySm">
                {point}
              </Text>
            </View>
          ))}
        </View>
        <Text tone="muted-foreground" variant="caption">
          You can change this any time in notification settings. The inbox keeps
          every update either way.
        </Text>
      </View>
    </BottomSheet>
  );
}
