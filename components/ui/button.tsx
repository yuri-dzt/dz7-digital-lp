import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "gold" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2.5 rounded-full font-medium " +
  "whitespace-nowrap transition-[color,background-color,border-color,transform] duration-500 " +
  "ease-out-quint active:translate-y-px disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-ink hover:bg-[#ffd51f]",
  outline:
    "border border-[color:var(--color-hairline-strong)] text-bone hover:border-[color:var(--color-gold)] hover:text-gold",
  ghost: "text-mute hover:text-bone",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[0.8125rem] tracking-[-0.005em]",
  md: "h-11 px-6 text-sm",
  lg: "h-[3.25rem] px-8 text-[0.9375rem]",
};

export type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Renders an anchor instead of a button. */
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  onClick?: MouseEventHandler<HTMLElement>;
  "aria-label"?: string;
};

export function Button({
  children,
  variant = "gold",
  size = "md",
  className,
  href,
  target,
  rel,
  type = "button",
  onClick,
  "aria-label": ariaLabel,
}: ButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (href) {
    return (
      <Link
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        aria-label={ariaLabel}
        className={classes}
      >
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} aria-label={ariaLabel} className={classes}>
      {children}
    </button>
  );
}
