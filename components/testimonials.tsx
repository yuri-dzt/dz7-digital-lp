"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Section } from "@/components/ui/section";
import { EASE_OUT_EXPO } from "@/lib/motion";

export type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

export type TestimonialsProps = {
  id: string;
  items: Testimonial[];
  /** ms between automatic advances. */
  intervalMs?: number;
};

export function Testimonials({
  id,
  items,
  intervalMs = 8000,
}: TestimonialsProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  const go = useCallback(
    (delta: number) => {
      setIndex((current) => (current + delta + items.length) % items.length);
    },
    [items.length],
  );

  useEffect(() => {
    if (paused || reduced || items.length < 2) return;
    const timer = window.setInterval(() => go(1), intervalMs);
    return () => window.clearInterval(timer);
  }, [go, intervalMs, items.length, paused, reduced]);

  const current = items[index];

  return (
    <Section id={id} className="overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 60% at 18% 30%, rgba(245,196,0,0.07) 0%, transparent 70%)",
        }}
      />

      <div
        className="relative grid grid-cols-12"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div className="col-span-12 lg:col-span-10 lg:col-start-2">
          <span
            aria-hidden
            className="accent block text-[5rem] leading-[0.5] text-gold select-none md:text-[7rem]"
          >
            &ldquo;
          </span>

          <div
            className="mt-8 min-h-[16rem] sm:min-h-[14rem] md:min-h-[15rem]"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.blockquote
                key={index}
                initial={reduced ? false : { opacity: 0, y: 14, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? undefined : { opacity: 0, y: -10, filter: "blur(5px)" }}
                transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
              >
                <p className="max-w-[30ch] text-quote font-light tracking-[-0.02em] text-bone">
                  {current.quote}
                </p>
                <footer className="mt-9 flex items-center gap-4">
                  <span aria-hidden className="h-px w-8 bg-gold" />
                  <span className="text-sm text-bone">{current.author}</span>
                  <span className="text-sm text-faint">{current.role}</span>
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          {items.length > 1 && (
            <div className="mt-12 flex items-center gap-6 border-t border-[color:var(--color-hairline)] pt-6">
              <span className="text-[0.75rem] tabular-nums text-faint">
                <span className="text-bone">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {" / "}
                {String(items.length).padStart(2, "0")}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Depoimento anterior"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-[color:var(--color-hairline-strong)] text-mute transition-colors duration-500 ease-out-quint hover:border-gold hover:text-gold"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Próximo depoimento"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-[color:var(--color-hairline-strong)] text-mute transition-colors duration-500 ease-out-quint hover:border-gold hover:text-gold"
                >
                  <ArrowRight className="size-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
