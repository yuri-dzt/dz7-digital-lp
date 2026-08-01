import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import type { AccentToken } from "@/components/ui/section";
import { SplitHeading } from "@/components/ui/split-heading";

export type CtaProps = {
  id: string;
  heading: AccentToken[];
  body: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  note?: string;
};

export function Cta({ id, heading, body, primary, secondary, note }: CtaProps) {
  return (
    <section
      id={id}
      className="relative overflow-hidden border-t border-[color:var(--color-hairline)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 70% at 50% 118%, rgba(245,196,0,0.13) 0%, rgba(245,196,0,0.03) 45%, transparent 75%)",
        }}
      />

      <div className="shell relative py-section text-center">
        <div className="mx-auto max-w-[52rem]">
          <SplitHeading
            tokens={heading}
            className="text-display font-light text-balance text-bone"
          />
        </div>

        <Reveal delay={0.1} className="mx-auto mt-8 max-w-[46ch]">
          <p className="text-lead text-mute">{body}</p>
        </Reveal>

        <Reveal
          delay={0.18}
          className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Button href={primary.href} size="lg">
            {primary.label}
            <ArrowRight
              className="size-4 transition-transform duration-500 ease-out-quint group-hover/btn:translate-x-1"
              strokeWidth={1.75}
            />
          </Button>
          <Button href={secondary.href} variant="outline" size="lg">
            {secondary.label}
          </Button>
        </Reveal>

        {note && (
          <Reveal delay={0.26} className="mt-10">
            <p className="inline-flex items-center gap-3 text-[0.6875rem] tracking-[0.16em] text-faint uppercase">
              <span aria-hidden className="size-[3px] rounded-full bg-gold" />
              {note}
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
