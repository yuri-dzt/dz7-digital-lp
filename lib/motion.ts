import type { Transition } from "framer-motion";

/**
 * Exponential ease-out curves only. No spring, no bounce, no elastic —
 * the brand moves like a camera, not like a toy.
 */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_OUT_QUINT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT_SOFT = [0.65, 0, 0.35, 1] as const;

export const revealTransition = (delay = 0): Transition => ({
  duration: 0.95,
  ease: EASE_OUT_EXPO,
  delay,
});

export const swapTransition: Transition = {
  duration: 1.1,
  ease: EASE_IN_OUT_SOFT,
};

/** Interval between siblings in a staggered group. Kept small and even. */
export const STAGGER = 0.08;
