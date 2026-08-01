import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Reserved for accent words. Italic is the only cut the page uses. */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["italic", "normal"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dz7.digital"),
  title: {
    default: `${site.name} ${site.suffix} — Branding e design de marcas`,
    template: `%s — ${site.name} ${site.suffix}`,
  },
  description:
    "Estratégia, identidade e experiência digital para empresas que não competem por preço. Seis projetos por ano, conduzidos pelos sócios.",
  keywords: [
    "branding",
    "identidade visual",
    "estratégia de marca",
    "design",
    "agência de branding",
    "São Paulo",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: `${site.name} ${site.suffix}`,
    title: `${site.name} ${site.suffix} — Construímos marcas que dominam mercados`,
    description:
      "Estratégia, identidade e experiência digital para empresas que não competem por preço.",
    images: [{ url: "/hero/1.webp", width: 1915, height: 821, alt: site.tagline }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} ${site.suffix}`,
    description: site.tagline,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${cormorant.variable}`}>
      <head>
        {/* The first frame decides how the page feels; fetch it with the document. */}
        <link rel="preload" as="image" href="/hero/1.webp" fetchPriority="high" />
        <noscript>
          {/* Reveals are an enhancement — without JS everything must still paint. */}
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
