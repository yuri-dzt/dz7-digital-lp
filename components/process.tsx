"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { Reveal } from "@/components/ui/reveal";
import { Section, type AccentToken } from "@/components/ui/section";
import { SplitHeading } from "@/components/ui/split-heading";

export type ProcessProps = {
  id: string;
  heading: AccentToken[];
  intro: string;
  steps: { index: string; title: string; duration: string; body: string }[];
};

/**
 * The one place on the page where numbers are not decoration: these steps are
 * an actual sequence, and the gold rule tracks how far through it you are.
 */
export function Process({ id, heading, intro, steps }: ProcessProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 82%", "end 65%"],
  });

  // Overdamped: it follows the scroll without ever overshooting it.
  const progress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 30,
    mass: 0.6,
    restDelta: 0.001,
  });

  return (
    <Section id={id}>
      <div className="grid grid-cols-12 items-end gap-y-6">
        <SplitHeading
          tokens={heading}
          className="col-span-12 text-heading font-light text-bone lg:col-span-7"
        />
        <Reveal
          delay={0.2}
          className="col-span-12 lg:col-span-4 lg:col-start-9"
        >
          <p className="max-w-[36ch] text-lead text-mute">{intro}</p>
        </Reveal>
      </div>

      <div ref={trackRef} className="relative mt-16 md:mt-24">
        {/* Horizontal track (md and up) */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 hidden h-px bg-[color:var(--color-hairline)] md:block"
        />
        <motion.div
          aria-hidden
          className="absolute inset-x-0 top-0 hidden h-px origin-left bg-gold md:block"
          style={{ scaleX: reduced ? 1 : progress }}
        />

        {/* Vertical track (below md) */}
        <div
          aria-hidden
          className="absolute top-0 bottom-0 left-0 w-px bg-[color:var(--color-hairline)] md:hidden"
        />
        <motion.div
          aria-hidden
          className="absolute top-0 bottom-0 left-0 w-px origin-top bg-gold md:hidden"
          style={{ scaleY: reduced ? 1 : progress }}
        />

        <ol className="grid grid-cols-1 gap-y-12 pl-8 md:grid-cols-2 md:gap-x-10 md:pt-10 md:pl-0 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal key={step.index} delay={i * 0.08} y={18} blur={4}>
              <li className="list-none">
                <div className="flex items-baseline gap-4">
                  <span className="text-[0.8125rem] tabular-nums text-gold">
                    {step.index}
                  </span>
                  <span className="text-[0.6875rem] tracking-[0.16em] text-faint uppercase">
                    {step.duration}
                  </span>
                </div>
                <h3 className="mt-5 text-subheading font-light tracking-[-0.015em] text-bone">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[34ch] text-sm leading-[1.75] text-mute">
                  {step.body}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}
