import { useSession } from "@core/providers/session-provider";
import { OptionGrid } from "@features/welcome/components/option-grid";
import {
  STYLING_FOR_ICONS,
  WEARS_ICONS,
} from "@features/welcome/lib/onboarding-icons";
import { STYLING_FOR, WEARS } from "@shared/constants/style-options";
import { BottomSheet } from "@wearly/ui-native/bottom-sheet";
import { Button } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { View } from "react-native";

/**
 * Answer the two style questions after onboarding.
 *
 * Welcome asks these before anyone has an account, and "Skip this" is a real
 * decision — but skipping used to leave the two steps permanently unchecked on
 * Profile, so completion could never reach 100%. This sheet reuses the same
 * options, glyphs and `personalise` action as Welcome, so the answers land in
 * the one place the progress panel already reads.
 *
 * The answers are session-local today, which is why the caption says so. When
 * account persistence lands, this sheet becomes the write surface as well; the
 * screen contract does not need to change.
 */
export interface StyleAnswersSheetProps {
  onClose: () => void;
  open: boolean;
}

export function StyleAnswersSheet({ onClose, open }: StyleAnswersSheetProps) {
  const { dispatch, state } = useSession();

  // Narrow the stored strings back to the option vocabulary instead of casting:
  // a value that no longer matches an option should simply read as unanswered.
  const stylingFor =
    STYLING_FOR.find((option) => option === state.stylingFor) ?? null;
  const wears = WEARS.find((option) => option === state.wears) ?? null;

  return (
    <BottomSheet
      footer={
        <Button onPress={onClose} size="lg">
          Done
        </Button>
      }
      onClose={onClose}
      open={open}
      title="Your style"
    >
      <View className="gap-6">
        <View className="gap-3">
          <Text variant="headingSm">Who are we styling for?</Text>
          <OptionGrid
            icons={STYLING_FOR_ICONS}
            onSelect={(style) =>
              dispatch({ field: "stylingFor", style, type: "personalise" })
            }
            options={STYLING_FOR}
            selected={stylingFor}
          />
        </View>

        <View className="gap-3">
          <Text variant="headingSm">What do you usually wear?</Text>
          <OptionGrid
            icons={WEARS_ICONS}
            onSelect={(style) =>
              dispatch({ field: "wears", style, type: "personalise" })
            }
            options={WEARS}
            selected={wears}
          />
        </View>

        <Text tone="muted-foreground" variant="caption">
          Answers stay on this device for now. Nothing here is shared with
          lenders or renters.
        </Text>
      </View>
    </BottomSheet>
  );
}
