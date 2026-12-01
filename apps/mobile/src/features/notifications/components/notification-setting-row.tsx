import { Switch } from "@wearly/ui-native/switch";
import { Text } from "@wearly/ui-native/text";
import { Pressable, View } from "react-native";

/**
 * One preference row.
 *
 * The switch saves the moment it is toggled — a settings screen that needs a
 * Save button for three switches is a screen people leave without saving. The
 * row's own copy is static; the screen decides what the change means.
 *
 * The control is the design system's animated `Switch`, not the platform one:
 * the fill and thumb travel together on the UI thread, so the tap reads as one
 * smooth state change rather than a snap.
 */

export interface NotificationSettingRowProps {
  detail: string;
  disabled?: boolean;
  label: string;
  onValueChange: (value: boolean) => void;
  value: boolean;
}

export function NotificationSettingRow({
  detail,
  disabled = false,
  label,
  onValueChange,
  value,
}: NotificationSettingRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      className="flex-row items-center gap-3 px-4 py-3.5"
      disabled={disabled}
      onPress={() => onValueChange(!value)}
    >
      <View className="flex-1 gap-1">
        <Text variant="bodyMd">{label}</Text>
        <Text tone="muted-foreground" variant="caption">
          {detail}
        </Text>
      </View>
      <Switch
        disabled={disabled}
        label={label}
        onValueChange={onValueChange}
        value={value}
      />
    </Pressable>
  );
}
