import { About } from "@/components/about";
import { Cta } from "@/components/cta";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { Navbar } from "@/components/navbar";
import { Portfolio } from "@/components/portfolio";
import { Process } from "@/components/process";
import { Services } from "@/components/services";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Testimonials } from "@/components/testimonials";
import {
  about,
  cases,
  finalCta,
  footer,
  hero,
  heroImages,
  nav,
  process,
  services,
  site,
  testimonials,
} from "@/data/site";

export default function Home() {
  return (
    <>
      <a
        href="#quem-somos"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-gold focus:px-5 focus:py-2.5 focus:text-sm focus:text-ink"
      >
        Pular para o conteúdo
      </a>

      <Navbar
        items={nav}
        brand={{ name: site.name, suffix: site.suffix }}
        cta={{ label: "Falar com a DZ7", href: finalCta.primary.href }}
        contact={{ email: site.email, city: site.city }}
      />

      <SmoothScroll>
        <main>
          <Hero
            images={heroImages}
            titleLines={hero.titleLines}
            subtitle={hero.subtitle}
            primaryCta={hero.primaryCta}
            secondaryCta={hero.secondaryCta}
            meta={hero.meta}
            imageAlt={hero.imageAlt}
          />

          <About
            id={about.id}
            heading={about.heading}
            body={about.body}
            pillars={about.pillars}
          />

          <Services
            id={services.id}
            heading={services.heading}
            intro={services.intro}
            items={services.items}
          />

          <Portfolio
            id={cases.id}
            heading={cases.heading}
            intro={cases.intro}
            cta={cases.cta}
            items={cases.items}
          />

          <Process
            id={process.id}
            heading={process.heading}
            intro={process.intro}
            steps={process.steps}
          />

          <Testimonials id={testimonials.id} items={testimonials.items} />

          <Cta
            id={finalCta.id}
            heading={finalCta.heading}
            body={finalCta.body}
            primary={finalCta.primary}
            secondary={finalCta.secondary}
            note={finalCta.note}
          />
        </main>

        <Footer
          brand={{ name: site.name, suffix: site.suffix }}
          tagline={site.tagline}
          contact={{
            email: site.email,
            phone: site.phone,
            phoneHref: site.phoneHref,
            city: site.city,
            scope: site.scope,
          }}
          columns={footer.columns}
          social={footer.social}
          legal={footer.legal}
        />
      </SmoothScroll>
    </>
  );
}
