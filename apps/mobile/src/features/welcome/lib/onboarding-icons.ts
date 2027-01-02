import type { OptionIconName } from "@features/welcome/components/option-card";
import {
  STYLING_FOR,
  type StylingFor,
  WEARS,
  type Wears,
} from "@wearly/shared/enums";

/**
 * Glyphs for the two onboarding questions.
 *
 * Kept beside the options rather than inside the screen so the question
 * vocabulary and its illustration stay one unit, and the screen stays focused
 * on the flow state machine.
 */
export const STYLING_FOR_ICONS: Record<StylingFor, OptionIconName> = {
  [STYLING_FOR.EVERYONE]: {
    family: "material-community",
    name: "account-group",
  },
  [STYLING_FOR.KIDS]: { family: "fontawesome6", name: "child-reaching" },
  [STYLING_FOR.MEN]: { family: "material-community", name: "face-man" },
  [STYLING_FOR.WOMEN]: { family: "material-community", name: "face-woman" },
};

export const WEARS_ICONS: Record<Wears, OptionIconName> = {
  [WEARS.CASUAL]: { family: "material-community", name: "tshirt-crew" },
  [WEARS.FORMAL]: { family: "material-community", name: "tie" },
  [WEARS.MINIMAL]: { family: "material-community", name: "hanger" },
  [WEARS.PARTY]: { family: "material-community", name: "party-popper" },
  [WEARS.STREETWEAR]: { family: "material-community", name: "shoe-sneaker" },
  [WEARS.TRADITIONAL]: { family: "material-community", name: "flower-outline" },
};
