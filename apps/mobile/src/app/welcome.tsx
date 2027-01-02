import { useSession } from "@core/providers/session-provider";
import { ROUTES } from "@core/routing/routes";
import { OnboardingHero } from "@features/welcome/components/onboarding-hero";
import { OnboardingQuestion } from "@features/welcome/components/onboarding-question";
import {
  STYLING_FOR_ICONS,
  WEARS_ICONS,
} from "@features/welcome/lib/onboarding-icons";
import {
  markOnboardingComplete,
  readOnboardingRecord,
} from "@features/welcome/lib/onboarding-storage";
import {
  STYLING_FOR,
  STYLING_FOR_VALUES,
  type StylingFor,
  WEARS,
  WEARS_VALUES,
  type Wears,
} from "@wearly/shared/enums";
import { Screen } from "@wearly/ui-native/screen";
import { useToast } from "@wearly/ui-native/toast";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

/**
 * Welcome.
 *
 * Three steps: a fashion moment, then two questions asked like a conversation.
 * Step 1 asks nothing and is the only gesture-driven screen; steps 2 and 3 stay
 * tap-driven because a drag gate on a grid of answers is hostile.
 *
 * Tapping an option only changes the highlight. The primary button commits the
 * displayed answer — which is why moving on and choosing stay two separate
 * taps — and only going through both primary buttons marks onboarding complete.
 * Skip saves nothing and leaves onboarding incomplete, so Profile keeps the
 * style steps pending. The highlighted defaults (`Everyone`, `Casual`) are
 * therefore real answers only when the user confirms them with Next / Start
 * browsing; skipping never writes them.
 */
type Step = "intro" | "stylingFor" | "wears";

/** Display order of the steps, for the pager. */
const STEPS: readonly Step[] = ["intro", "stylingFor", "wears"];
const TOTAL_STEPS = STEPS.length;

export default function WelcomeScreen() {
  const router = useRouter();
  const toast = useToast();
  const { saveStyleAnswers, state } = useSession();
  const [step, setStep] = useState<Step>("intro");
  const [busy, setBusy] = useState(false);
  const [stylingPick, setStylingPick] = useState<StylingFor | null>(null);
  const [wearsPick, setWearsPick] = useState<Wears | null>(null);
  const isIntro = step === "intro";
  const isWears = step === "wears";

  const selectedStyling =
    stylingPick ?? state.stylingFor ?? STYLING_FOR.EVERYONE;
  const selectedWears = wearsPick ?? state.wears ?? WEARS.CASUAL;

  // Account holders and devices that finished Welcome never replay it, even
  // through a deep link, a restored stack or a session that resolves late.
  useEffect(() => {
    if (state.sessionStatus === "authenticated") {
      markOnboardingComplete().catch(() => undefined);
      router.replace(ROUTES.home);
      return;
    }

    let active = true;
    readOnboardingRecord()
      .then((record) => {
        if (active && record.completed) {
          router.replace(ROUTES.home);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [router, state.sessionStatus]);

  /** Leaving via Skip saves nothing and does not mark Welcome complete. */
  const skip = useCallback(() => {
    if (busy) {
      return;
    }
    router.replace(ROUTES.home);
  }, [busy, router]);

  /** Commit the displayed answer, then advance or finish the flow. */
  const advance = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      if (isWears) {
        await saveStyleAnswers({ wears: selectedWears });
        await markOnboardingComplete().catch(() => undefined);
        router.replace(ROUTES.home);
        return;
      }
      await saveStyleAnswers({ stylingFor: selectedStyling });
      setStep("wears");
    } catch (error) {
      toast.show(
        error instanceof Error ? error.message : "Could not save your style",
        "error"
      );
    } finally {
      setBusy(false);
    }
  };

  /** Stable across renders so the swipe gesture is built once, never mid-drag. */
  const goToStyling = useCallback(() => setStep("stylingFor"), []);

  if (isIntro) {
    return (
      <Screen
        className="flex-1 bg-background"
        contentClassName="flex grow flex-col"
        edges={["left", "right"]}
        scrollable={false}
      >
        <OnboardingHero
          onSwipeComplete={goToStyling}
          step={STEPS.indexOf(step)}
          totalSteps={TOTAL_STEPS}
        />
      </Screen>
    );
  }

  const isStyling = step === "stylingFor";

  return (
    <Screen className="flex-1 bg-background" scrollable={false}>
      <View className="flex-1 gap-6 px-gutter pt-4 pb-6">
        {isStyling ? (
          <OnboardingQuestion
            caption={
              state.stylingFor === null
                ? "You can browse without an account."
                : `Styling for ${state.stylingFor}. You can browse without an account.`
            }
            icons={STYLING_FOR_ICONS}
            onPrimaryPress={() => {
              advance().catch(() => undefined);
            }}
            onSelect={setStylingPick}
            onSkipPress={skip}
            options={STYLING_FOR_VALUES}
            primaryLabel="Next"
            selected={selectedStyling}
            step={STEPS.indexOf(step) + 1}
            titleLines={["Who are we", "styling for?"]}
            totalSteps={TOTAL_STEPS}
          />
        ) : (
          <OnboardingQuestion
            icons={WEARS_ICONS}
            onPrimaryPress={() => {
              advance().catch(() => undefined);
            }}
            onSelect={setWearsPick}
            onSkipPress={skip}
            options={WEARS_VALUES}
            primaryLabel="Start browsing"
            selected={selectedWears}
            step={STEPS.indexOf(step) + 1}
            titleLines={["What do you", "usually wear?"]}
            totalSteps={TOTAL_STEPS}
          />
        )}
      </View>
    </Screen>
  );
}
