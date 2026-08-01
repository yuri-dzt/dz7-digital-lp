"use client";

import { Fragment, useEffect, useRef } from "react";
import type { AccentToken } from "@/components/ui/section";
import { cn } from "@/lib/utils";

type Segment = { text: string; accent?: boolean; isSpace: boolean };

/** Splits the token list into words while preserving the exact whitespace. */
function toSegments(tokens: AccentToken[]): Segment[] {
  const segments: Segment[] = [];
  for (const token of tokens) {
    for (const part of token.text.split(/(\s+)/)) {
      if (!part) continue;
      segments.push({
        text: part,
        accent: token.accent,
        isSpace: /^\s+$/.test(part),
      });
    }
  }
  return segments;
}

export type SplitHeadingProps = {
  tokens: AccentToken[];
  className?: string;
  /** Milliseconds between words. */
  stagger?: number;
  as?: "h1" | "h2" | "h3";
};

/**
 * A heading that arrives one word at a time.
 *
 * The words render fully visible in the markup — the hidden state is written
 * by script before the first paint, so a reader without JavaScript, or with
 * reduced motion, gets the finished heading rather than an empty box.
 */
export function SplitHeading({
  tokens,
  className,
  stagger: staggerMs = 55,
  as: Tag = "h2",
}: SplitHeadingProps) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const segments = toSegments(tokens);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const words = Array.from(
      root.querySelectorAll<HTMLElement>("[data-word]"),
    );
    if (!words.length) return;

    for (const word of words) {
      word.style.opacity = "0";
      word.style.transform = "translateY(0.5em)";
      word.style.filter = "blur(8px)";
    }

    let cancelled = false;
    let observer: IntersectionObserver | undefined;

    (async () => {
      const { animate, stagger } = await import("animejs");
      if (cancelled) return;

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          animate(words, {
            opacity: [0, 1],
            translateY: ["0.5em", "0em"],
            filter: ["blur(8px)", "blur(0px)"],
            duration: 900,
            delay: stagger(staggerMs),
            ease: "outExpo",
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
      );
      observer.observe(root);
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      for (const word of words) {
        word.style.opacity = "";
        word.style.transform = "";
        word.style.filter = "";
      }
    };
  }, [staggerMs]);

  return (
    <Tag ref={rootRef} className={className}>
      {segments.map((segment, i) =>
        segment.isSpace ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span
            key={i}
            data-word
            className={cn(
              "inline-block",
              segment.accent && "accent text-gold",
            )}
          >
            {segment.text}
          </span>
        ),
      )}
    </Tag>
  );
}
