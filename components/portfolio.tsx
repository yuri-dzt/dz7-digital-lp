import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CaseStudy } from "@/data/site";
import { ParallaxMedia } from "@/components/ui/parallax-media";
import { Reveal } from "@/components/ui/reveal";
import { Section, type AccentToken } from "@/components/ui/section";
import { SplitHeading } from "@/components/ui/split-heading";
import { cn } from "@/lib/utils";

export type PortfolioProps = {
  id: string;
  heading: AccentToken[];
  intro: string;
  cta: { label: string; href: string };
  items: CaseStudy[];
};

const SPAN: Record<CaseStudy["span"], string> = {
  wide: "md:col-span-7",
  narrow: "md:col-span-5",
  full: "md:col-span-12",
};

/* Landscape only once there is width for it. At lg the square pairs with the
   16:11 at almost the same height, so the two shapes differ without the row
   looking accidental. */
const RATIO: Record<CaseStudy["span"], string> = {
  wide: "aspect-[4/5] lg:aspect-[16/11]",
  narrow: "aspect-[3/4] lg:aspect-square",
  full: "aspect-[4/5] md:aspect-[16/9] lg:aspect-[21/8]",
};

const SIZES: Record<CaseStudy["span"], string> = {
  wide: "(min-width: 768px) 58vw, 100vw",
  narrow: "(min-width: 768px) 42vw, 100vw",
  full: "100vw",
};

export function Portfolio({ id, heading, intro, cta, items }: PortfolioProps) {
  return (
    <Section id={id}>
      <div className="grid grid-cols-12 items-end gap-y-8">
        <div className="col-span-12 lg:col-span-8">
          <SplitHeading
            tokens={heading}
            className="text-heading font-light text-bone"
          />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-[46ch] text-lead text-mute">{intro}</p>
          </Reveal>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-4 md:mt-20 md:grid-cols-12 md:items-end md:gap-5">
        {items.map((item, i) => (
          <Reveal
            key={item.slug}
            delay={(i % 2) * 0.1}
            y={26}
            blur={0}
            amount={0.15}
            className={cn("col-span-1", SPAN[item.span])}
          >
            <Link
              href={cta.href}
              aria-label={`${item.client} — ${cta.label}`}
              className="group relative block overflow-hidden rounded-[3px] bg-ink-raised outline-offset-4"
            >
              <div
                className={cn(
                  "relative w-full min-h-[23rem]",
                  RATIO[item.span],
                )}
              >
                <ParallaxMedia strength={6} className="absolute inset-0">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes={SIZES[item.span]}
                    className="scale-[1.02] object-cover brightness-[0.42] saturate-[0.9] transition-[transform,filter] duration-[1600ms] ease-out-expo pointer-fine:brightness-[0.58] group-hover:scale-[1.07] group-hover:brightness-[0.3] group-focus-visible:scale-[1.07] group-focus-visible:brightness-[0.3]"
                  />
                </ParallaxMedia>
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(9,9,9,0.92) 0%, rgba(9,9,9,0.42) 42%, rgba(9,9,9,0.05) 78%)",
                  }}
                />
              </div>

              <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 lg:p-10">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-subheading font-light tracking-[-0.015em] text-bone">
                    {item.client}
                  </h3>
                  <span className="shrink-0 text-[0.75rem] tabular-nums text-faint transition-colors duration-700 group-hover:text-gold group-focus-visible:text-gold">
                    {item.year}
                  </span>
                </div>

                <p className="mt-2 text-[0.6875rem] tracking-[0.18em] text-mute uppercase">
                  {item.sector}
                </p>

                {/* Space is reserved at rest, so nothing shifts on hover, and a
                    fixed floor keeps every client name on the same baseline.
                    Devices without a pointer never hide it — there is no hover
                    to discover it with. */}
                <div className="mt-5 transition-[opacity,transform] delay-100 duration-[1000ms] ease-out-expo pointer-fine:translate-y-3 pointer-fine:opacity-0 lg:min-h-[9rem] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <p className="max-w-[46ch] text-sm leading-[1.7] text-bone/75">
                    {item.summary}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6875rem] tracking-[0.12em] text-faint uppercase">
                      {item.scope.map((entry) => (
                        <li key={entry}>{entry}</li>
                      ))}
                    </ul>
                    <span className="ml-auto inline-flex items-center gap-1.5 text-[0.8125rem] text-gold">
                      {cta.label}
                      <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
