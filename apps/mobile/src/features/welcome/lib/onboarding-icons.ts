import type { OptionIconName } from "@features/welcome/components/option-card";
import type { StylingFor, Wears } from "@shared/constants/style-options";

/**
 * Glyphs for the two onboarding questions.
 *
 * Kept beside the options rather than inside the screen so the question
 * vocabulary and its illustration stay one unit, and the screen stays focused
 * on the flow state machine.
 */
export const STYLING_FOR_ICONS: Record<StylingFor, OptionIconName> = {
  Everyone: { family: "material-community", name: "account-group" },
  Kids: { family: "fontawesome6", name: "child-reaching" },
  Men: { family: "material-community", name: "face-man" },
  Women: { family: "material-community", name: "face-woman" },
};

export const WEARS_ICONS: Record<Wears, OptionIconName> = {
  Casual: { family: "material-community", name: "tshirt-crew" },
  Formal: { family: "material-community", name: "tie" },
  Minimal: { family: "material-community", name: "hanger" },
  Party: { family: "material-community", name: "party-popper" },
  Streetwear: { family: "material-community", name: "shoe-sneaker" },
  Traditional: { family: "material-community", name: "flower-outline" },
};
