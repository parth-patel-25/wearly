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
 * Order is load-bearing. The caption sits **above** the buttons because it is
 * the only child whose height changes: choosing Women / Men / Kids lengthens
 * the sentence by a line. With the buttons last, that extra line grows the
 * footer upward into the free space and the buttons stay anchored to the same
 * bottom edge. Putting the caption underneath (or reserving a guessed fixed
 * slot) meant the controls still moved whenever the sentence, the device width
 * or the user's font scale made it one line taller.
 */
export function OnboardingFooter({
  caption,
  onPrimaryPress,
  onSkipPress,
  primaryLabel,
}: OnboardingFooterProps) {
  return (
    <View className="gap-3">
      {caption ? (
        <View className="justify-center">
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
      <Button onPress={onSkipPress} size="lg" variant="ghost">
        Skip this
      </Button>
      <Button onPress={onPrimaryPress} size="lg">
        {primaryLabel}
      </Button>
    </View>
  );
}
