/**
 * Splash choreography, in one place.
 *
 * Milliseconds from the moment the splash mounts. The full performance runs
 * ~2950ms: a clean background beat, a slow left-to-right fabric wipe over
 * the mark, the flourish settling last, then the wordmark and tagline
 * arriving quietly. The composed mark is held until the handover, and the
 * route transition performs the fade — the logo is never faded to nothing
 * first, which is what used to leave a blank screen before Home appeared.
 *
 * Feature-level numbers, not design tokens — they choreograph one screen.
 * The curve still comes from the shared ease-out token at the call site.
 */

export const SPLASH_TIMING = {
  /** Vivid flourish settling into place. */
  flourishDelay: 1800,
  flourishDuration: 300,
  /** Veil wipe revealing the W + lower leaf, left -> center -> right. */
  markRevealDelay: 200,
  markRevealDuration: 1600,
  /** Barely-there settle once the whole mark is visible (critically damped). */
  settleDelay: 1950,
  /** Tagline whispering in last. */
  taglineDelay: 2450,
  taglineDuration: 350,
  /** Wordmark rising beneath the symbol. */
  wordmarkDelay: 2150,
  wordmarkDuration: 350,
} as const;

/**
 * Handover moment: the composed mark, wordmark and tagline are all settled
 * (the tagline lands at 2800ms) and stay on screen through the transition.
 */
export const SPLASH_TOTAL_MS = 2950;

/**
 * Reduced-motion path: background, composed mark fade, wordmark, home.
 */
export const SPLASH_REDUCED_MS = 500;
