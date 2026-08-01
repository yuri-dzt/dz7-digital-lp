import { Reveal } from "@/components/ui/reveal";
import { Section, type AccentToken } from "@/components/ui/section";
import { SplitHeading } from "@/components/ui/split-heading";

export type AboutProps = {
  id: string;
  heading: AccentToken[];
  body: string[];
  pillars: { title: string; body: string }[];
};

export function About({ id, heading, body, pillars }: AboutProps) {
  return (
    <Section id={id}>
      <div className="grid grid-cols-12 gap-y-12 lg:gap-x-12">
        <div className="col-span-12 lg:col-span-7">
          <SplitHeading
            tokens={heading}
            className="text-heading font-light text-bone"
          />
        </div>

        <Reveal
          className="col-span-12 flex flex-col justify-end lg:col-span-4 lg:col-start-9"
          delay={0.12}
        >
          <div className="space-y-5 text-[0.9375rem] leading-[1.75] text-mute">
            {body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-y-10 md:mt-20 md:grid-cols-3 md:gap-x-12">
        {pillars.map((pillar, i) => (
          <Reveal
            key={pillar.title}
            delay={i * 0.09}
            className="border-t border-[color:var(--color-hairline)] pt-7"
          >
            <span aria-hidden className="mb-6 block h-px w-7 bg-gold" />
            <h3 className="text-[1.0625rem] font-medium tracking-[-0.01em] text-bone">
              {pillar.title}
            </h3>
            <p className="mt-3 max-w-[32ch] text-sm leading-[1.7] text-mute">
              {pillar.body}
            </p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
