import { Text } from "@wearly/ui-native/text";
import { Pressable, Switch, View } from "react-native";
import { useCSSVariable, useUniwind } from "uniwind";

/**
 * One preference row.
 *
 * The switch saves the moment it is toggled — a settings screen that needs a
 * Save button for three switches is a screen people leave without saving. The
 * row's own copy is static; the screen decides what the change means.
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
  const { theme } = useUniwind();
  const trackOn = String(useCSSVariable("--wearly-primary") ?? "");
  const trackOff = String(useCSSVariable("--wearly-border") ?? "");
  const thumb = String(
    useCSSVariable(
      theme === "dark" ? "--wearly-card-foreground" : "--wearly-card"
    ) ?? ""
  );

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
        accessibilityLabel={label}
        disabled={disabled}
        ios_backgroundColor={trackOff}
        onValueChange={onValueChange}
        thumbColor={thumb}
        trackColor={{ false: trackOff, true: trackOn }}
        value={value}
      />
    </Pressable>
  );
}
