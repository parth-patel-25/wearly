/**
 * Style onboarding vocabulary.
 *
 * One vocabulary for welcome, profile, the persisted account preference and the
 * API contract, so a stored answer can never drift from the options the user
 * was shown.
 */
export const STYLING_FOR = {
  EVERYONE: "Everyone",
  KIDS: "Kids",
  MEN: "Men",
  WOMEN: "Women",
} as const;

/** Every styling option, in display order. The tuple yields `StylingFor`. */
export const STYLING_FOR_VALUES = [
  STYLING_FOR.WOMEN,
  STYLING_FOR.MEN,
  STYLING_FOR.KIDS,
  STYLING_FOR.EVERYONE,
] as const;

export type StylingFor = (typeof STYLING_FOR_VALUES)[number];

export const WEARS = {
  CASUAL: "Casual",
  FORMAL: "Formal",
  MINIMAL: "Minimal",
  PARTY: "Party",
  STREETWEAR: "Streetwear",
  TRADITIONAL: "Traditional",
} as const;

/** Every wear option, in display order. The tuple yields `Wears`. */
export const WEARS_VALUES = [
  WEARS.CASUAL,
  WEARS.TRADITIONAL,
  WEARS.PARTY,
  WEARS.FORMAL,
  WEARS.STREETWEAR,
  WEARS.MINIMAL,
] as const;

export type Wears = (typeof WEARS_VALUES)[number];
