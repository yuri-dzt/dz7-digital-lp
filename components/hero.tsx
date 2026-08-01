"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { GoldParticles } from "@/components/gold-particles";
import { ImageSequence, type CameraConfig } from "@/components/image-sequence";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

type TitleToken = { text: string; accent?: boolean };

export type HeroProps = {
  /** The only thing the background animation depends on. */
  images: string[];
  /**
   * Relative visual distance between consecutive frames. Renders are rarely
   * evenly spaced in rotation; without this, equal scroll buys unequal
   * movement and the sequence reads as stuttering.
   */
  imageWeights?: number[];
  titleLines: TitleToken[][];
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  meta?: string[];
  imageAlt?: string;
  camera?: CameraConfig | false;
};

const HERO_CAMERA: CameraConfig = {
  scaleFrom: 1,
  scaleTo: 1.03,
  translateY: -10,
  durationMs: 20_000,
};

/** Extra viewports of scroll the pinned frame is held for. */
const PIN_LENGTH = { mobile: 1, desktop: 1.2 };

/**
 * The copy holds through the first half of the pin, then clears the frame so
 * the sculpture finishes its turn alone.
 */
const COPY_EXIT = { start: 0.5, span: 0.3, end: 0.8 };

/** How far the copy rises on its way out. Small: it drifts toward the navbar. */
const COPY_DRIFT_PX = 40;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The hero is a pinned scroll stage: the frame is held in place by
 * ScrollTrigger while the page scrolls past it, and that scroll progress turns
 * the sculpture from its first angle to its last.
 *
 * Pinning rather than `position: sticky` is not a preference — sticky does not
 * survive inside ScrollSmoother's transformed content, and the smoothing is
 * what keeps a wheel notch from arriving as a jump.
 *
 * Because the pin releases on the same (smoothed) scroll position that drives
 * the sequence, reaching the end of the stage and completing the turn are the
 * same event. No scroll clamp is needed to guarantee the whole animation is
 * seen — the structure guarantees it.
 */
export function Hero({
  images,
  imageWeights,
  titleLines,
  subtitle,
  primaryCta,
  secondaryCta,
  meta = [],
  imageAlt = "",
  camera = HERO_CAMERA,
}: HeroProps) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);

  const readProgress = useCallback(() => scrollRef.current, []);

  /**
   * The copy choreography is written as custom properties on the pinned frame
   * and consumed by plain CSS. Keeping it out of any library's `style` prop
   * means the entrance animations on the children can never fight it for the
   * same declarations, and it is one property write per frame on one element.
   */
  const applyCopyPosition = useCallback((p: number) => {
    const el = frameRef.current;
    if (!el) return;
    const fade = clamp01((p - COPY_EXIT.start) / COPY_EXIT.span);
    el.style.setProperty("--hero-copy-opacity", (1 - fade).toFixed(3));
    el.style.setProperty("--hero-copy-blur", `${(fade * 9).toFixed(2)}px`);
    el.style.setProperty(
      "--hero-copy-y",
      `${(clamp01(p / COPY_EXIT.end) * -COPY_DRIFT_PX).toFixed(2)}px`,
    );
    el.style.setProperty("--hero-meta-opacity", (1 - clamp01(p / 0.14)).toFixed(3));
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame || reduced) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => {
          const factor =
            window.matchMedia("(min-width: 768px)").matches
              ? PIN_LENGTH.desktop
              : PIN_LENGTH.mobile;
          return `+=${Math.round(window.innerHeight * factor)}`;
        },
        pin: frame,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress;
          applyCopyPosition(self.progress);
        },
      });

      cleanup = () => trigger.kill();
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reduced, applyCopyPosition]);

  const line = (i: number) =>
    reduced
      ? {}
      : {
          initial: { y: "110%" },
          animate: { y: "0%" },
          transition: {
            duration: 1.15,
            delay: 0.15 + i * 0.11,
            ease: EASE_OUT_EXPO,
          },
        };

  const fadeUp = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 18, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 1, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <section id="inicio" ref={sectionRef} className="relative">
      <div
        ref={frameRef}
        className="relative isolate w-full overflow-hidden"
        style={{ height: "100svh", minHeight: "36rem" }}
      >
        <ImageSequence
          images={images}
          weights={imageWeights}
          alt={imageAlt}
          progress={reduced ? undefined : readProgress}
          camera={camera}
          className="absolute inset-0 h-full w-full"
          /* Fit, scale and horizontal placement all live in `.hero-figure`
             (globals.css) — they have to change together per breakpoint. */
          imageClassName="hero-figure"
        />

        {/* Protects the navbar wherever the sculpture catches the light. */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-32"
          style={{
            background:
              "linear-gradient(to bottom, rgba(9,9,9,0.72) 0%, rgba(9,9,9,0.28) 55%, transparent 100%)",
          }}
        />

        {/* Specified black wash. */}
        <div aria-hidden className="absolute inset-0 bg-black/45" />

        {/* Gold light, barely there — you should feel it, not see it. */}
        <div aria-hidden className="hero-light absolute inset-0" />

        {/* Scrim behind the type, and the fade that hands off to the page. */}
        <div
          aria-hidden
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(to left, rgba(9,9,9,0.9) 0%, rgba(9,9,9,0.6) 30%, rgba(9,9,9,0.1) 62%, transparent 78%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(9,9,9,0.95) 8%, rgba(9,9,9,0.78) 34%, rgba(9,9,9,0.2) 64%, transparent 88%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(125% 100% at 50% 45%, transparent 42%, rgba(0,0,0,0.5) 100%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-40"
          style={{
            background: "linear-gradient(to top, #090909 0%, transparent 100%)",
          }}
        />

        <GoldParticles count={16} className="z-[1]" />

        <div className="shell relative z-10 flex h-full flex-col">
          {/* The navbar is fixed and opaque once you scroll, so its height is
              reserved here — centring has to happen in the space below it. */}
          <div className="hero-copy flex flex-1 items-end pt-[4.5rem] pb-14 lg:items-center lg:pt-20 lg:pb-0">
            <div className="grid w-full grid-cols-12">
              <div className="col-span-12 lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
                <h1 className="hero-title font-light text-bone">
                  {titleLines.map((tokens, i) => (
                    <span
                      key={i}
                      className="block overflow-hidden pb-[0.1em] -mb-[0.1em]"
                    >
                      <motion.span className="block" {...line(i)}>
                        {tokens.map((token, j) =>
                          token.accent ? (
                            <span key={j} className="accent text-gold">
                              {token.text}
                            </span>
                          ) : (
                            <span key={j}>{token.text}</span>
                          ),
                        )}
                      </motion.span>
                    </span>
                  ))}
                </h1>

                <motion.p
                  className="hero-lead max-w-[34rem] text-lead text-mute"
                  {...fadeUp(0.62)}
                >
                  {subtitle}
                </motion.p>

                <motion.div
                  className="hero-actions flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
                  {...fadeUp(0.76)}
                >
                  <Button href={primaryCta.href} size="lg">
                    {primaryCta.label}
                    <ArrowRight
                      className="size-4 transition-transform duration-500 ease-out-quint group-hover/btn:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </Button>
                  <Button href={secondaryCta.href} variant="outline" size="lg">
                    {secondaryCta.label}
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Two layers: scroll owns the outer opacity via CSS, the page-load
              entrance owns the inner one. Neither can overwrite the other. */}
          <div className="hero-meta">
            <motion.div
              className="flex items-center justify-between gap-6 border-t border-[color:var(--color-hairline)] py-6"
              {...fadeUp(0.95)}
            >
              <div className="scroll-cue hidden shrink-0 sm:block" aria-hidden />
              <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.6875rem] tracking-[0.16em] text-mute uppercase sm:ml-auto sm:justify-end">
                {meta.map((item, i) => (
                  <li key={item} className="flex items-center gap-3">
                    {i > 0 && (
                      <span
                        aria-hidden
                        className={cn("size-[3px] rounded-full bg-gold/70")}
                      />
                    )}
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
