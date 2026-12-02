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
import { STYLING_FOR, WEARS } from "@shared/constants/style-options";
import { Screen } from "@wearly/ui-native/screen";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

/**
 * Welcome.
 *
 * Three steps, and they are not three of the same thing.
 *
 * Step 1 is the fashion moment — a photograph, a headline, and a swipe to
 * continue. It is the only screen that asks nothing, which is what lets it be the
 * only screen that asks for a gesture. Steps 2 and 3 ask two questions, asked
 * like a conversation rather than a form, and they keep their tap buttons: a
 * drag gate on a screen offering four answers is hostile. Both are before any
 * account is requested, because the first thing a new user should feel is that
 * they are welcome, not that they are being onboarded.
 *
 * Picking an answer and moving on are deliberately **two** taps. Advancing in the
 * press handler would unmount the card on the same frame it was chosen, so the
 * selected state would never be seen — a choice that does not visibly register is
 * a choice the user is not sure they made, and they tap again.
 *
 * Each question opens with one answer already highlighted, so the flow can be
 * answered by simply moving on. That default is a *display* default only: it is
 * shown as chosen but never written to the session, so a user who taps straight
 * through has answered nothing and the footer keeps saying so. `Everyone` is the
 * default for the styling question because presuming a gender would be a worse
 * first impression than asking.
 *
 * The answers are stored but never used to gate anything. A prototype that
 * pretended to personalise a ranking it does not have would be exactly the fake
 * social proof the product spec forbids.
 */

type Step = "intro" | "stylingFor" | "wears";

type QuestionStep = Exclude<Step, "intro">;

/** Display order of the steps, for the pager. */
const STEPS: readonly Step[] = ["intro", "stylingFor", "wears"];

const TOTAL_STEPS = STEPS.length;

const DEFAULT_ANSWER: Record<QuestionStep, string> = {
  stylingFor: "Everyone",
  wears: "Casual",
};

export default function WelcomeScreen() {
  const router = useRouter();
  const { dispatch, state } = useSession();
  const [step, setStep] = useState<Step>("intro");
  const [finishing, setFinishing] = useState(false);

  const isIntro = step === "intro";
  const isWears = step === "wears";
  const field: QuestionStep = isWears ? "wears" : "stylingFor";

  /**
   * What the option grid highlights. A default stands in until the user picks for
   * themselves, so the screen is never in a state where nothing is selected.
   */
  const selected = state[field] ?? DEFAULT_ANSWER[field];

  /**
   * Welcome is never a destination for an account holder or a device that
   * already finished (or skipped) it. The splash normally makes this decision,
   * but a deep link, a restored navigation stack or a session that resolves
   * after the splash handover must not replay onboarding. This guard is the
   * last line of defence and lives with the screen, so the rule holds no matter
   * how Welcome was reached.
   */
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

  /** Records the answer and nothing else. Advancing is a separate, later tap. */
  const pick = (style: string) => {
    dispatch({ field, style, type: "personalise" });
  };

  /**
   * Persist the completed flag before leaving. It is what stops the welcome
   * flow from replaying on the next cold start, and it is written even when the
   * user skipped — skipping is a decision, not an unfinished boot state.
   */
  const finish = useCallback(async () => {
    if (finishing) {
      return;
    }
    setFinishing(true);
    await markOnboardingComplete().catch(() => undefined);
    router.replace(ROUTES.home);
  }, [finishing, router]);

  const advance = () => {
    if (isWears) {
      finish();
      return;
    }
    setStep("wears");
  };

  /**
   * Stable across renders, so the swipe gesture — which closes over it — is
   * built once and never rebuilt mid-drag. An inline arrow here would hand the
   * gesture a new identity on every render, and rebuilding a `Pan` while a
   * finger is down cancels the drag it was tracking.
   */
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
            onPrimaryPress={advance}
            onSelect={pick}
            onSkipPress={finish}
            options={STYLING_FOR}
            primaryLabel="Next"
            selected={selected}
            step={STEPS.indexOf(step) + 1}
            titleLines={["Who are we", "styling for?"]}
            totalSteps={TOTAL_STEPS}
          />
        ) : (
          <OnboardingQuestion
            icons={WEARS_ICONS}
            onPrimaryPress={advance}
            onSelect={pick}
            onSkipPress={finish}
            options={WEARS}
            primaryLabel="Start browsing"
            selected={selected}
            step={STEPS.indexOf(step) + 1}
            titleLines={["What do you", "usually wear?"]}
            totalSteps={TOTAL_STEPS}
          />
        )}
      </View>
    </Screen>
  );
}
