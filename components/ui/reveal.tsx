"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds. */
  delay?: number;
  /** Travel distance in px. */
  y?: number;
  /** Entrance blur in px. Set to 0 for crisp elements like images. */
  blur?: number;
  duration?: number;
  /** Fraction of the element that must be in view before it plays. */
  amount?: number;
};

/**
 * The page's single entrance gesture: rise, focus, settle. Reduced-motion
 * users get the content immediately, and `data-reveal` lets the no-JS
 * stylesheet in the document head force everything visible.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  blur = 6,
  duration = 0.95,
  amount = 0.25,
}: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      data-reveal
      className={cn(className)}
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount, margin: "0px 0px -8% 0px" }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
