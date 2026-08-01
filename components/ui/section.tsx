import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AccentToken = { text: string; accent?: boolean };

/**
 * Renders a headline where a single word carries the serif. The serif is the
 * brand's stress mark — it never runs longer than one word or two.
 */
export function Accented({
  tokens,
  accentClassName = "text-gold",
}: {
  tokens: AccentToken[];
  accentClassName?: string;
}) {
  return (
    <>
      {tokens.map((token, i) =>
        token.accent ? (
          <span key={i} className={cn("accent", accentClassName)}>
            {token.text}
          </span>
        ) : (
          <span key={i}>{token.text}</span>
        ),
      )}
    </>
  );
}

export function Section({
  id,
  children,
  className,
  contained = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Set false when the section bleeds to the viewport edge. */
  contained?: boolean;
}) {
  return (
    <section id={id} className={cn("relative py-section", className)}>
      {contained ? <div className="shell">{children}</div> : children}
    </section>
  );
}

/** Hairline that separates one section's world from the next. */
export function Hairline({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("h-px w-full bg-[color:var(--color-hairline)]", className)}
    />
  );
}
