import { useSession } from "@core/providers/session-provider";
import { OptionGrid } from "@features/welcome/components/option-grid";
import {
  STYLING_FOR_ICONS,
  WEARS_ICONS,
} from "@features/welcome/lib/onboarding-icons";
import {
  STYLING_FOR,
  type StylingFor,
  WEARS,
  type Wears,
} from "@shared/constants/style-options";
import { BottomSheet } from "@wearly/ui-native/bottom-sheet";
import { Button } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { useEffect, useState } from "react";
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
 * Selections are held locally and written once on close. Dispatching on every
 * tap would update the session context and re-render the whole tab tree while
 * the sheet is open, which is what made a tap feel late. The trade-off is that
 * progress moves when the sheet closes, not mid-selection.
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
  const [stylingFor, setStylingFor] = useState<StylingFor | null>(null);
  const [wears, setWears] = useState<Wears | null>(null);

  // Every open starts from the answers the session actually holds. A value
  // outside the current vocabulary reads as unanswered instead of being cast.
  useEffect(() => {
    if (!open) {
      return;
    }
    setStylingFor(
      STYLING_FOR.find((option) => option === state.stylingFor) ?? null
    );
    setWears(WEARS.find((option) => option === state.wears) ?? null);
  }, [open, state.stylingFor, state.wears]);

  /** Write the draft once, then let the parent dismiss the sheet. */
  const close = () => {
    if (stylingFor !== null && stylingFor !== state.stylingFor) {
      dispatch({ field: "stylingFor", style: stylingFor, type: "personalise" });
    }
    if (wears !== null && wears !== state.wears) {
      dispatch({ field: "wears", style: wears, type: "personalise" });
    }
    onClose();
  };

  return (
    <BottomSheet
      footer={
        <Button onPress={close} size="lg">
          Done
        </Button>
      }
      onClose={close}
      open={open}
      title="Your style"
    >
      <View className="gap-6">
        <View className="gap-3">
          <Text variant="headingSm">Who are we styling for?</Text>
          <OptionGrid
            icons={STYLING_FOR_ICONS}
            onSelect={setStylingFor}
            options={STYLING_FOR}
            selected={stylingFor}
          />
        </View>

        <View className="gap-3">
          <Text variant="headingSm">What do you usually wear?</Text>
          <OptionGrid
            icons={WEARS_ICONS}
            onSelect={setWears}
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
