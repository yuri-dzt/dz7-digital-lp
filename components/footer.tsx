import Link from "next/link";

export type FooterProps = {
  brand: { name: string; suffix: string };
  tagline: string;
  contact: { email: string; phone: string; phoneHref: string; city: string; scope: string };
  columns: { title: string; links: { label: string; href: string }[] }[];
  social: { label: string; href: string }[];
  legal: string;
};

export function Footer({
  brand,
  tagline,
  contact,
  columns,
  social,
  legal,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[color:var(--color-hairline)] bg-ink-sunken">
      <div className="shell py-16 md:py-24">
        <div className="grid grid-cols-12 gap-y-14 md:gap-x-10">
          <div className="col-span-12 md:col-span-5">
            <Link href="#inicio" className="group inline-flex items-baseline gap-2.5">
              <span className="text-[1.0625rem] font-medium tracking-[-0.02em] text-bone">
                {brand.name}
              </span>
              <span
                aria-hidden
                className="h-1 w-1 translate-y-[-0.15em] rounded-full bg-gold transition-transform duration-500 ease-out-quint group-hover:scale-150"
              />
              <span className="text-[0.625rem] tracking-[0.34em] text-faint">
                {brand.suffix}
              </span>
            </Link>
            <p className="mt-6 max-w-[32ch] text-sm leading-[1.75] text-mute">
              {tagline}
            </p>
            <p className="mt-8 text-[0.6875rem] tracking-[0.16em] text-faint uppercase">
              {contact.city} — {contact.scope}
            </p>
          </div>

          {columns.map((column) => (
            <nav
              key={column.title}
              aria-label={column.title}
              className="col-span-6 md:col-span-2"
            >
              <h2 className="text-[0.6875rem] tracking-[0.18em] text-faint uppercase">
                {column.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-mute transition-colors duration-500 ease-out-quint hover:text-bone"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-12 md:col-span-3">
            <h2 className="text-[0.6875rem] tracking-[0.18em] text-faint uppercase">
              Contato
            </h2>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-sm text-bone transition-colors duration-500 ease-out-quint hover:text-gold"
                >
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={contact.phoneHref}
                  className="text-sm text-mute transition-colors duration-500 ease-out-quint hover:text-bone"
                >
                  {contact.phone}
                </a>
              </li>
            </ul>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
              {social.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-[0.8125rem] text-mute transition-colors duration-500 ease-out-quint hover:text-bone"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-[color:var(--color-hairline)] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.75rem] text-faint">
            © {year} {brand.name} {brand.suffix}. {legal}
          </p>
          <p className="text-[0.75rem] text-faint">
            Feito em {contact.city}.
          </p>
        </div>
      </div>
    </footer>
  );
}
