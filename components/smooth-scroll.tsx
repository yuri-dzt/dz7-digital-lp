"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Interpolated page scrolling.
 *
 * A wheel notch moves the native scroll position in one instant jump. On a
 * page whose hero is scrubbed by scroll position, those jumps are exactly what
 * reads as stutter. ScrollSmoother replaces the jump with an interpolated
 * position, so anything driven by scroll — the sequence, the pins, the
 * parallax — receives a continuous value instead of a staircase.
 *
 * The navbar stays outside this wrapper on purpose: `position: fixed` does not
 * survive inside the transformed content, and neither does `position: sticky`,
 * which is why the hero is pinned by ScrollTrigger rather than by CSS.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }, { ScrollSmoother }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/ScrollSmoother"),
        ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

      const smoother = ScrollSmoother.create({
        wrapper,
        content,
        smooth: 1,
        // Touch scrolling is already interpolated by the OS; smoothing it
        // again only adds lag and fights momentum.
        smoothTouch: 0,
        normalizeScroll: true,
        ignoreMobileResize: true,
      });

      // Native hash links jump; route them through the smoother instead.
      const onClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const anchor = (event.target as HTMLElement | null)?.closest?.("a");
        const href = anchor?.getAttribute("href");
        if (!href || !href.startsWith("#") || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        smoother.scrollTo(target, true, "top top");
      };
      document.addEventListener("click", onClick);

      cleanup = () => {
        document.removeEventListener("click", onClick);
        smoother.kill();
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div id="smooth-wrapper" ref={wrapperRef}>
      <div id="smooth-content" ref={contentRef}>
        {children}
      </div>
    </div>
  );
}
