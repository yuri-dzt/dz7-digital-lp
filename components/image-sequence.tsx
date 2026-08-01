"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

export type CameraConfig = {
  /** Starting scale of the breathing camera. */
  scaleFrom: number;
  /** Peak scale of the breathing camera. */
  scaleTo: number;
  /** Peak vertical drift, in pixels. Negative values rise. */
  translateY: number;
  /** Time to travel from rest to peak, in ms. The return trip takes the same. */
  durationMs: number;
};

export type ImageSequenceProps = {
  /** Ordered frames. Every behaviour below derives from this array alone. */
  images: string[];
  /**
   * External driver, normalised 0 → 1, read once per frame. Supply scroll
   * progress and the sequence is scrubbed by it instead of playing on its own.
   * Deliberately a plain getter so the component stays agnostic about which
   * animation library is driving it.
   */
  progress?: () => number;
  /**
   * Relative visual distance of each consecutive pair — `images.length - 1`
   * numbers. Only needed when the frames are unevenly spaced; a real turntable
   * is uniform and needs nothing.
   */
  weights?: number[];
  /**
   * Below this viewport width the sequence is subsampled by `stride`. Sixty
   * decoded frames is a quarter of a gigabyte of bitmap; phones get a shorter
   * sequence instead of a swap file.
   */
  strideBelow?: number;
  stride?: number;
  /**
   * Blend between neighbouring frames instead of snapping to the nearest one.
   *
   * Only worth it when the frames are far apart. A dense turntable sits about
   * three degrees between frames, and blending two views three degrees apart
   * is a faint double image on every hard edge — the snap is both sharper and
   * cheaper. Defaults on only for short sequences.
   */
  crossfade?: boolean;
  /** Duration of a single crossfade when playing on its own, in ms. */
  fadeMs?: number;
  /** Time a frame sits at full opacity between crossfades, in ms. */
  holdMs?: number;
  /** Play 1→N→1 instead of looping 1→N, 1→N. Ignored when `progress` is set. */
  pingPong?: boolean;
  /** Camera drift, or `false` to hold the frame perfectly still. */
  camera?: CameraConfig | false;
  /** Announced to assistive tech; the canvas is otherwise opaque to it. */
  alt?: string;
  className?: string;
  /** Applied to the canvas — sizing, masking, placement. */
  imageClassName?: string;
};

const DEFAULT_CAMERA: CameraConfig = {
  scaleFrom: 1,
  scaleTo: 1.03,
  translateY: -10,
  durationMs: 20_000,
};

/** Sine ease — the camera never arrives, it only turns around. */
const breathe = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * A still-image sequence scrubbed by an external progress value — hand it
 * scroll progress and the subject turns as the page moves. Frames crossfade;
 * they never cut. With no driver it plays a slow cinematic loop on its own.
 *
 * Drawn to a single canvas rather than a stack of `<img>`. At sixty frames the
 * stack is the wrong shape: every frame the browser paints has to stay decoded,
 * and 1100×950×4 bytes each adds up to roughly a quarter of a gigabyte. One
 * canvas holds one composited surface, and the frames are plain `Image`
 * objects the browser is free to manage.
 *
 * The component never re-renders while playing: one requestAnimationFrame loop
 * owns the canvas and the camera transform.
 */
export function ImageSequence({
  images,
  progress,
  weights,
  strideBelow = 768,
  stride = 2,
  crossfade,
  fadeMs = 1000,
  holdMs = 0,
  pingPong = true,
  camera = DEFAULT_CAMERA,
  alt = "",
  className,
  imageClassName,
}: ImageSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const originRef = useRef(0);
  const elapsedRef = useRef(0);

  const sources = useMemo(() => images, [images]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root || !sources.length) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const narrow =
      strideBelow > 0 &&
      stride > 1 &&
      window.matchMedia(`(max-width: ${strideBelow - 1}px)`).matches;

    const frames = narrow
      ? sources.filter((_, i) => i % stride === 0 || i === sources.length - 1)
      : sources;

    const count = frames.length;
    const last = count - 1;
    const blend = crossfade ?? count <= 16;

    /* Cumulative visual distance, normalised. Inverting it turns "how far
       through the scroll am I" into "which frame should be showing", paced by
       how much actually changes between frames. Skipped when the frames are
       evenly spaced, which is the normal case for a rendered turntable. */
    const stops = (() => {
      if (narrow || !weights || weights.length !== count - 1 || count < 2)
        return null;
      const total = weights.reduce((sum, w) => sum + Math.max(0, w), 0);
      if (total <= 0) return null;
      const table = [0];
      let running = 0;
      for (const w of weights) {
        running += Math.max(0, w);
        table.push(running / total);
      }
      return table;
    })();

    const paced = (p: number) => {
      if (!stops) return p * last;
      for (let i = 1; i < stops.length; i += 1) {
        if (p <= stops[i]) {
          const span = stops[i] - stops[i - 1];
          return span <= 0 ? i - 1 : i - 1 + (p - stops[i - 1]) / span;
        }
      }
      return last;
    };

    const bitmaps: HTMLImageElement[] = [];
    const loaded: boolean[] = new Array(count).fill(false);
    let anyLoaded = false;

    frames.forEach((src, i) => {
      const img = new Image();
      img.decoding = "async";
      if (i === 0) img.fetchPriority = "high";
      img.onload = () => {
        loaded[i] = true;
        anyLoaded = true;
      };
      img.src = src;
      bitmaps[i] = img;
    });

    /* Falls back to the nearest frame that has arrived, so a slow connection
       shows the sculpture at a slightly stale angle rather than nothing. */
    const nearestLoaded = (i: number) => {
      if (loaded[i]) return bitmaps[i];
      for (let d = 1; d <= count; d += 1) {
        if (i - d >= 0 && loaded[i - d]) return bitmaps[i - d];
        if (i + d < count && loaded[i + d]) return bitmaps[i + d];
      }
      return null;
    };

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const stepMs = Math.max(1, holdMs + fadeMs);
    const selfPeriod = pingPong ? stepMs * Math.max(1, last) * 2 : stepMs * count;

    const framePosition = (now: number) => {
      if (reduceMotion) return 0;
      if (progress) return paced(clamp01(progress()));
      const phase = ((now - originRef.current) % selfPeriod) / selfPeriod;
      if (!pingPong) return paced(phase);
      return paced(phase < 0.5 ? phase * 2 : 2 - phase * 2);
    };

    const paint = (now: number) => {
      if (!anyLoaded || !width || !height) return;

      const pos = Math.min(Math.max(framePosition(now), 0), last);

      // The frame box carries the source aspect ratio, so a plain full-bleed
      // draw is already the equivalent of `object-fit: cover`.
      if (!blend) {
        const only = nearestLoaded(Math.round(pos));
        if (only) ctx.drawImage(only, 0, 0, width, height);
      } else {
        const from = Math.min(Math.floor(pos), last);
        const to = Math.min(from + 1, last);
        const mix = pos - from;

        const base = nearestLoaded(from);
        if (base) ctx.drawImage(base, 0, 0, width, height);

        if (to !== from && mix > 0.001) {
          const next = nearestLoaded(to);
          if (next) {
            ctx.globalAlpha = mix;
            ctx.drawImage(next, 0, 0, width, height);
            ctx.globalAlpha = 1;
          }
        }
      }

      if (camera && cameraRef.current && !reduceMotion) {
        const phase =
          ((now - originRef.current) % (camera.durationMs * 2)) /
          camera.durationMs;
        const eased = breathe(phase > 1 ? 2 - phase : phase);
        const scale =
          camera.scaleFrom + (camera.scaleTo - camera.scaleFrom) * eased;
        const y = camera.translateY * eased;
        cameraRef.current.style.transform = `translate3d(0, ${y.toFixed(3)}px, 0) scale(${scale.toFixed(5)})`;
      }
    };

    const tick = (now: number) => {
      elapsedRef.current = now;
      paint(now);
      rafRef.current = requestAnimationFrame(tick);
    };

    const start = () => {
      if (rafRef.current !== null) return;
      originRef.current += performance.now() - elapsedRef.current;
      rafRef.current = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (rafRef.current === null) return;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };

    let onScreen = true;
    let visible = !document.hidden;
    const sync = () => (onScreen && visible ? start() : stop());

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    observer.observe(root);

    const onVisibility = () => {
      visible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      paint(performance.now());
    });
    resizeObserver.observe(canvas);

    const bootstrap = performance.now();
    originRef.current = bootstrap;
    elapsedRef.current = bootstrap;
    resize();
    sync();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      for (const img of bitmaps) img.src = "";
    };
  }, [
    camera,
    crossfade,
    fadeMs,
    holdMs,
    pingPong,
    progress,
    sources,
    stride,
    strideBelow,
    weights,
  ]);

  return (
    <div
      ref={rootRef}
      className={cn("relative overflow-hidden bg-ink", className)}
    >
      <div
        ref={cameraRef}
        className="frame-in absolute inset-0 origin-center"
        style={{ willChange: "transform" }}
      >
        <canvas
          ref={canvasRef}
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className={cn("pointer-events-none select-none", imageClassName)}
        />
      </div>
    </div>
  );
}
