import type { Variants } from "framer-motion";

/**
 * JS motion constants mirror `@wearly/design-tokens/motion.css`
 * (`--wearly-ease-out`, `--wearly-duration-*`). Change them together.
 *
 * One easing family and one engine: everything on the landing page runs on
 * these values through Framer Motion. The motion verb is "pass and settle".
 */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const DURATION = {
  base: 0.6,
  quick: 0.3,
  slow: 0.8,
} as const;

export const heroContainer: Variants = {
  hidden: {},
  show: {
    transition: { delayChildren: 0.05, staggerChildren: 0.08 },
  },
};

export const heroRise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    transition: { duration: DURATION.slow, ease: EASE_OUT },
    y: 0,
  },
};

export const heroPass: Variants = {
  hidden: { opacity: 0, x: 32 },
  show: {
    opacity: 1,
    transition: { duration: DURATION.slow, ease: EASE_OUT },
    x: 0,
  },
};
