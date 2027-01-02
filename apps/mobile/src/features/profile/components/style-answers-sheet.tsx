import { useSession } from "@core/providers/session-provider";
import type { StyleAnswersPatch } from "@core/providers/use-style-preferences";
import { OptionGrid } from "@features/welcome/components/option-grid";
import {
  STYLING_FOR_ICONS,
  WEARS_ICONS,
} from "@features/welcome/lib/onboarding-icons";
import {
  STYLING_FOR_VALUES,
  type StylingFor,
  WEARS_VALUES,
  type Wears,
} from "@wearly/shared/enums";
import { BottomSheet } from "@wearly/ui-native/bottom-sheet";
import { Button } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { useEffect, useState } from "react";
import { View } from "react-native";

/**
 * Answer or edit the two style questions after onboarding.
 *
 * Welcome asks these before anyone has an account, and "Skip this" is a real
 * decision — but skipping used to leave the two steps permanently unchecked on
 * Profile, so completion could never reach 100%. This sheet reuses the same
 * options, glyphs and persistence path as Welcome, so the answers land in the
 * one place the progress panel already reads.
 *
 * Selections are held locally and written once on close. Writing on every tap
 * would update the session context and re-render the whole tab tree while the
 * sheet is open, which is what made a tap feel late. The trade-off is that
 * progress moves when the sheet closes, not mid-selection.
 */
export interface StyleAnswersSheetProps {
  onClose: () => void;
  open: boolean;
}

export function StyleAnswersSheet({ onClose, open }: StyleAnswersSheetProps) {
  const { saveStyleAnswers, state } = useSession();
  const toast = useToast();
  const [stylingFor, setStylingFor] = useState<StylingFor | null>(null);
  const [wears, setWears] = useState<Wears | null>(null);
  const [saving, setSaving] = useState(false);

  // Every open starts from the answers the session actually holds. A value
  // outside the current vocabulary reads as unanswered instead of being cast.
  useEffect(() => {
    if (!open) {
      return;
    }
    setStylingFor(
      STYLING_FOR_VALUES.find((option) => option === state.stylingFor) ?? null
    );
    setWears(WEARS_VALUES.find((option) => option === state.wears) ?? null);
  }, [open, state.stylingFor, state.wears]);

  /** Write the draft once, then let the parent dismiss the sheet. */
  const close = async () => {
    if (saving) {
      return;
    }
    const patch: StyleAnswersPatch = {};
    if (stylingFor !== null && stylingFor !== state.stylingFor) {
      patch.stylingFor = stylingFor;
    }
    if (wears !== null && wears !== state.wears) {
      patch.wears = wears;
    }
    if (patch.stylingFor === undefined && patch.wears === undefined) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      await saveStyleAnswers(patch);
      onClose();
    } catch (error) {
      toast.show(
        error instanceof Error ? error.message : "Could not save your style",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      footer={
        <Button
          loading={saving}
          onPress={() => {
            close().catch(() => undefined);
          }}
          size="lg"
        >
          Done
        </Button>
      }
      onClose={() => {
        close().catch(() => undefined);
      }}
      open={open}
      title="Your style"
    >
      <View className="gap-6">
        <View className="gap-3">
          <Text variant="headingSm">Who are we styling for?</Text>
          <OptionGrid
            icons={STYLING_FOR_ICONS}
            onSelect={setStylingFor}
            options={STYLING_FOR_VALUES}
            selected={stylingFor}
          />
        </View>

        <View className="gap-3">
          <Text variant="headingSm">What do you usually wear?</Text>
          <OptionGrid
            icons={WEARS_ICONS}
            onSelect={setWears}
            options={WEARS_VALUES}
            selected={wears}
          />
        </View>

        <Text tone="muted-foreground" variant="caption">
          Saved to your account. Nothing here is shared with lenders or renters.
        </Text>
      </View>
    </BottomSheet>
  );
}
