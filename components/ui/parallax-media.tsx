"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ParallaxMediaProps = {
  children: ReactNode;
  /** Travel as a percentage of the media's own height, in each direction. */
  strength?: number;
  className?: string;
};

/**
 * Moves media against the page as it passes through the viewport. The inner
 * layer is inset past the frame by the travel distance, so nothing ever
 * uncovers an edge, and the frame itself keeps the rounding and the clip.
 *
 * Deliberately a wrapper rather than a transform on the image: the image
 * already carries a hover scale, and two owners writing `transform` on one
 * element is a fight neither wins.
 */
export function ParallaxMedia({
  children,
  strength = 7,
  className,
}: ParallaxMediaProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const tween = gsap.fromTo(
        layer,
        { yPercent: -strength },
        {
          yPercent: strength,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );

      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(layer, { clearProps: "transform" });
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [strength]);

  return (
    <div ref={frameRef} className={cn("overflow-hidden", className)}>
      <div
        ref={layerRef}
        className="absolute"
        style={{ inset: `-${strength}% 0`, willChange: "transform" }}
      >
        {children}
      </div>
    </div>
  );
}
