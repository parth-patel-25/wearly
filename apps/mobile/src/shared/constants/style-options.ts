/**
 * The two pre-auth style questions, in one place.
 *
 * Welcome asks them once and Profile can ask them again if they were skipped.
 * Keeping the options here means the two surfaces can never drift apart — the
 * stored answer always belongs to the same vocabulary the account was shown.
 */

export const STYLING_FOR = ["Women", "Men", "Kids", "Everyone"] as const;
export const WEARS = [
  "Casual",
  "Traditional",
  "Party",
  "Formal",
  "Streetwear",
  "Minimal",
] as const;

export type StylingFor = (typeof STYLING_FOR)[number];
export type Wears = (typeof WEARS)[number];
