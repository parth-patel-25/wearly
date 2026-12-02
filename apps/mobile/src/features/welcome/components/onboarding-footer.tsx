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
 *
 * The caption sits **below** the buttons in a slot reserved for two lines, so
 * the controls keep the same position when choosing Women / Men / Kids makes
 * the sentence longer. The slot is sized to the two-line caption rather than
 * left open: it reads as the footer's own breathing room, not as a gap that
 * appeared because something is missing.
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
        <View className="min-h-9 justify-center">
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
