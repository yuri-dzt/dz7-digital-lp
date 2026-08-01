"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type NavItem = { label: string; href: string };

export type NavbarProps = {
  items: NavItem[];
  brand: { name: string; suffix: string };
  cta: { label: string; href: string };
  /** Shown at the foot of the mobile panel, where the space would be dead. */
  contact?: { email: string; city: string };
};

export function Navbar({ items, brand, cta, contact }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  const reduced = useReducedMotion();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-20 transition-[background-color,backdrop-filter,border-color] duration-700 ease-out-quint",
          scrolled
            ? "border-b border-[color:var(--color-hairline)] bg-ink/75 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between gap-8 md:h-20">
          <Link
            href="#inicio"
            className="group flex items-baseline gap-2.5"
            aria-label={`${brand.name} ${brand.suffix} — início`}
          >
            <span className="text-[1.0625rem] font-medium tracking-[-0.02em] text-bone">
              {brand.name}
            </span>
            <span
              aria-hidden
              className="h-1 w-1 translate-y-[-0.15em] rounded-full bg-gold transition-transform duration-500 ease-out-quint group-hover:scale-150"
            />
            <span className="text-[0.625rem] tracking-[0.34em] text-faint transition-colors duration-500 group-hover:text-mute">
              {brand.suffix}
            </span>
          </Link>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Principal">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative py-1 text-[0.8125rem] text-mute transition-colors duration-500 ease-out-quint hover:text-bone"
              >
                {item.label}
                <span
                  aria-hidden
                  className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-out-quint group-hover:scale-x-100"
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button href={cta.href} size="sm" className="hidden sm:inline-flex">
              {cta.label}
            </Button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="-mr-2 inline-flex size-11 items-center justify-center text-bone lg:hidden"
              aria-label="Abrir menu"
              aria-expanded={open}
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-ink lg:hidden"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
          >
            <div className="shell flex h-[4.5rem] items-center justify-between md:h-20">
              <span className="flex items-baseline gap-2.5">
                <span className="text-[1.0625rem] font-medium tracking-[-0.02em] text-bone">
                  {brand.name}
                </span>
                <span
                  aria-hidden
                  className="h-1 w-1 translate-y-[-0.15em] rounded-full bg-gold"
                />
                <span className="text-[0.625rem] tracking-[0.34em] text-faint">
                  {brand.suffix}
                </span>
              </span>
              <button
                type="button"
                onClick={close}
                className="-mr-2 inline-flex size-11 items-center justify-center text-bone"
                aria-label="Fechar menu"
                autoFocus
              >
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>

            <nav
              className="shell mt-8 flex flex-col"
              aria-label="Principal (mobile)"
            >
              {items.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.06 + i * 0.06,
                    ease: EASE_OUT_EXPO,
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={close}
                    className="block border-b border-[color:var(--color-hairline)] py-5 text-subheading font-light text-bone"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                className="mt-10"
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.06 + items.length * 0.06,
                  ease: EASE_OUT_EXPO,
                }}
              >
                <Button href={cta.href} size="lg" onClick={close} className="w-full">
                  {cta.label}
                </Button>
                {contact && (
                  <div className="mt-10 space-y-2">
                    <a
                      href={`mailto:${contact.email}`}
                      className="block text-sm text-mute transition-colors duration-500 ease-out-quint hover:text-gold"
                    >
                      {contact.email}
                    </a>
                    <p className="text-[0.6875rem] tracking-[0.16em] text-faint uppercase">
                      {contact.city}
                    </p>
                  </div>
                )}
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
