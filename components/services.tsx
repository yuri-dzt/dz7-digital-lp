import {
  Aperture,
  Clapperboard,
  Compass,
  Gem,
  Globe,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Section, type AccentToken } from "@/components/ui/section";
import { SplitHeading } from "@/components/ui/split-heading";

const ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  gem: Gem,
  layers: Layers,
  globe: Globe,
  aperture: Aperture,
  clapperboard: Clapperboard,
};

export type ServicesProps = {
  id: string;
  heading: AccentToken[];
  intro: string;
  items: { icon: string; title: string; body: string }[];
};

export function Services({ id, heading, intro, items }: ServicesProps) {
  return (
    <Section id={id}>
      <div className="max-w-[46rem]">
        <SplitHeading
          tokens={heading}
          className="text-heading font-light text-bone"
        />
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[44ch] text-lead text-mute">{intro}</p>
        </Reveal>
      </div>

      <div className="mt-16 md:mt-24">
        {items.map((item, i) => {
          const Icon = ICONS[item.icon] ?? Compass;
          return (
            <Reveal key={item.title} delay={i * 0.05} y={16} blur={4}>
              <article className="group relative border-t border-[color:var(--color-hairline)] py-8 md:py-10">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-[900ms] ease-out-expo group-hover:scale-x-100"
                />
                <div className="grid grid-cols-12 items-start gap-x-5 gap-y-3">
                  <div className="col-span-12 flex items-center gap-5 md:col-span-5 lg:col-span-4">
                    <Icon
                      className="size-[1.125rem] shrink-0 text-faint transition-colors duration-700 ease-out-quint group-hover:text-gold"
                      strokeWidth={1.25}
                      aria-hidden
                    />
                    <h3 className="text-subheading font-light tracking-[-0.015em] text-bone transition-transform duration-700 ease-out-quint group-hover:translate-x-1.5">
                      {item.title}
                    </h3>
                  </div>
                  <p className="col-span-12 max-w-[52ch] pl-[2.375rem] text-sm leading-[1.75] text-mute transition-colors duration-700 md:col-span-7 md:col-start-6 md:pl-0 lg:col-span-6 lg:col-start-6 group-hover:text-bone/80">
                    {item.body}
                  </p>
                </div>
              </article>
            </Reveal>
          );
        })}
        <div
          aria-hidden
          className="h-px w-full bg-[color:var(--color-hairline)]"
        />
      </div>
    </Section>
  );
}
