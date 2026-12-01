import { Button } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { View } from "react-native";

export interface OnboardingFooterProps {
  /** Supporting honest caption. Omit when there is nothing to say. */
  caption?: string;
  onPrimaryPress: () => void;
  onSkipPress: () => void;
  primaryLabel: string;
}

/**
 * Skip + primary + honest caption.
 *
 * Owns no flow logic — it only reports which button was tapped. The state
 * machine stays in the screen.
 */
export function OnboardingFooter({
  caption,
  onPrimaryPress,
  onSkipPress,
  primaryLabel,
}: OnboardingFooterProps) {
  return (
    <View className="gap-3">
      <Button onPress={onSkipPress} size="lg" variant="ghost">
        Skip this
      </Button>
      <Button onPress={onPrimaryPress} size="lg">
        {primaryLabel}
      </Button>
      {caption ? (
        // Reserved two-line slot: the styling question swaps the caption from
        // "You can browse without an account." to "Styling for Women. …", which
        // wraps on narrow screens. Without a fixed slot that extra line pushed
        // Skip and the primary button upward on every selection. The slot is
        // sized for the longest honest caption, so the buttons never move.
        <View className="min-h-10 justify-center">
          <Text
            className="text-center"
            numberOfLines={2}
            tone="muted-foreground"
            variant="caption"
          >
            {caption}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
