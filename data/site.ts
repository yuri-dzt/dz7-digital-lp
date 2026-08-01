/**
 * Every string and asset path the landing page renders lives here.
 * Swap the contents and the page re-brands without touching a component.
 */

/**
 * A rendered turntable: 90 frames of a full 360°, opening on the right-facing
 * profile, in constant 4° steps. Because the sweep closes the circle, the last
 * frame steps into the first exactly like any other pair — measured, the seam
 * sits at the same PSNR as its neighbours.
 *
 * Constant steps also mean no pacing table: the earlier eight AI frames were
 * unevenly spaced and had to be corrected with measured weights. See README
 * for the render pipeline.
 */
export const HERO_FRAME_COUNT = 90;

export const heroImages = Array.from(
  { length: HERO_FRAME_COUNT },
  (_, i) => `/hero/${i + 1}.webp`,
);

export const site = {
  name: "DZ7",
  suffix: "DIGITAL",
  tagline: "Branding e design para marcas que lideram categoria.",
  email: "contato@dz7.digital",
  phone: "+55 11 4000-0000",
  phoneHref: "tel:+551140000000",
  city: "São Paulo",
  scope: "Projetos no Brasil e na Europa",
  founded: 2016,
};

export const nav = [
  { label: "Quem somos", href: "#quem-somos" },
  { label: "Serviços", href: "#servicos" },
  { label: "Cases", href: "#cases" },
  { label: "Processo", href: "#processo" },
];

export const hero = {
  /** The serif accent lands on a single word. */
  titleLines: [
    [{ text: "Construímos" }],
    [{ text: "marcas que" }],
    [{ text: "dominam", accent: true }, { text: " mercados." }],
  ] as { text: string; accent?: boolean }[][],
  subtitle:
    "Estratégia, identidade e experiência digital para empresas que não competem por preço.",
  primaryCta: { label: "Iniciar um projeto", href: "#contato" },
  secondaryCta: { label: "Ver cases", href: "#cases" },
  meta: ["São Paulo", "Seis projetos por ano", `Desde ${site.founded}`],
  imageAlt:
    "Escultura de um cavalo de xadrez em ouro escovado, girando lentamente sob luz de estúdio.",
};

export const about = {
  id: "quem-somos",
  heading: [
    { text: "Marca não é estética." },
    { text: " É " },
    { text: "posição", accent: true },
    { text: "." },
  ] as { text: string; accent?: boolean }[],
  body: [
    "A DZ7 existe para colocar empresas onde o preço deixa de ser o argumento. Trabalhamos poucos projetos por ano, com profundidade de consultoria e execução de estúdio.",
    "O entregável nunca é um arquivo. É uma posição defensável, um sistema que o time consegue operar sozinho e um mercado que passa a comparar você com outra liga.",
  ],
  pillars: [
    {
      title: "Seis projetos por ano",
      body: "Agenda fechada por trimestre. Nenhum cliente divide atenção com outros doze.",
    },
    {
      title: "Sócios na execução",
      body: "Quem apresenta a proposta é quem conduz o projeto, do diagnóstico à entrega.",
    },
    {
      title: "Decisão com evidência",
      body: "Categoria, concorrência e pesquisa antes do primeiro traço. Sempre nessa ordem.",
    },
  ],
};

export const services = {
  id: "servicos",
  heading: [
    { text: "O que fazemos " },
    { text: "por inteiro", accent: true },
    { text: "." },
  ] as { text: string; accent?: boolean }[],
  intro:
    "Seis frentes que operam como uma só. Nenhuma delas é vendida como pacote isolado.",
  items: [
    {
      icon: "compass",
      title: "Estratégia de marca",
      body: "Posicionamento, arquitetura, narrativa e o território que ninguém mais pode ocupar.",
    },
    {
      icon: "gem",
      title: "Identidade visual",
      body: "Símbolo, tipografia, cor, sistema de aplicação e as regras que mantêm tudo de pé.",
    },
    {
      icon: "layers",
      title: "Design de produto",
      body: "Interfaces que convertem sem parecer que estão vendendo. Pesquisa, fluxo e protótipo.",
    },
    {
      icon: "globe",
      title: "Web e experiência",
      body: "Sites autorais, performance real e direção de arte que não se repete em lugar nenhum.",
    },
    {
      icon: "aperture",
      title: "Direção de arte",
      body: "Fotografia, 3D e linguagem visual consistente em todos os pontos de contato.",
    },
    {
      icon: "clapperboard",
      title: "Motion e lançamento",
      body: "Filme de marca, campanha de estreia e o plano dos primeiros noventa dias.",
    },
  ],
};

export type CaseStudy = {
  slug: string;
  client: string;
  sector: string;
  year: string;
  summary: string;
  scope: string[];
  image: string;
  alt: string;
  /** Grid weight on desktop. */
  span: "wide" | "narrow" | "full";
};

export const cases = {
  id: "cases",
  heading: [
    { text: "Trabalho " },
    { text: "sob reserva", accent: true },
    { text: "." },
  ] as { text: string; accent?: boolean }[],
  intro:
    "A maior parte do que fazemos é confidencial até o lançamento. Estes são os projetos que podemos mostrar.",
  cta: { label: "Solicitar apresentação", href: "#contato" },
  items: [
    {
      slug: "aurum",
      client: "Aurum Capital",
      sector: "Gestão de patrimônio",
      year: "2025",
      summary:
        "Reposicionamento completo de uma gestora que era vista como boutique regional e passou a disputar mandatos internacionais.",
      scope: ["Estratégia", "Identidade", "Digital"],
      image: "/cases/aurum.webp",
      alt: "Escadaria de concreto em luz rasante dentro de um edifício escuro.",
      span: "wide",
    },
    {
      slug: "vellare",
      client: "Vellare",
      sector: "Perfumaria de autor",
      year: "2024",
      summary:
        "Uma casa de perfumaria construída do nome ao frasco, lançada em doze pontos de venda selecionados.",
      scope: ["Naming", "Identidade", "Embalagem"],
      image: "/cases/vellare.webp",
      alt: "Frasco de perfume de vidro isolado sobre superfície reflexiva escura.",
      span: "narrow",
    },
    {
      slug: "meridian",
      client: "Meridian",
      sector: "Manufatura de precisão",
      year: "2024",
      summary:
        "Cento e quarenta anos de história traduzidos em um sistema que o time comercial usa como argumento todos os dias.",
      scope: ["Estratégia", "Identidade", "Direção de arte"],
      image: "/cases/meridian.webp",
      alt: "Mecanismo de relógio em latão fotografado em macro.",
      span: "narrow",
    },
    {
      slug: "noir-atelier",
      client: "Noir Atelier",
      sector: "Moda autoral",
      year: "2025",
      summary:
        "Direção de arte e plataforma digital para uma marca que vende exclusivamente por convite.",
      scope: ["Direção de arte", "Web", "Motion"],
      image: "/cases/noir.webp",
      alt: "Figura vestida de preto contra fundo escuro, em luz de estúdio dura.",
      span: "wide",
    },
    {
      slug: "obsidian",
      client: "Obsidian",
      sector: "Incorporação de alto padrão",
      year: "2023",
      summary:
        "Marca-mãe e sistema de submarcas para um portfólio de sete empreendimentos em três cidades.",
      scope: ["Arquitetura de marca", "Identidade", "Lançamento"],
      image: "/cases/obsidian.webp",
      alt: "Fachada escura de um edifício modernista em ritmo vertical.",
      span: "full",
    },
  ] satisfies CaseStudy[],
};

export const process = {
  id: "processo",
  heading: [
    { text: "Quatro etapas. " },
    { text: "Nenhum improviso", accent: true },
    { text: "." },
  ] as { text: string; accent?: boolean }[],
  intro: "Doze a dezesseis semanas, do primeiro diagnóstico ao lançamento.",
  steps: [
    {
      index: "01",
      title: "Imersão",
      duration: "Semanas 1–3",
      body: "Entramos no negócio. Dados, entrevistas com o time, clientes perdidos e a categoria inteira mapeada.",
    },
    {
      index: "02",
      title: "Estratégia",
      duration: "Semanas 4–6",
      body: "Definimos a posição que a marca vai ocupar e por que ela é difícil de copiar. É aqui que o projeto se decide.",
    },
    {
      index: "03",
      title: "Design",
      duration: "Semanas 7–13",
      body: "Sistema visual e verbal completo, testado em aplicação real antes de qualquer aprovação.",
    },
    {
      index: "04",
      title: "Lançamento",
      duration: "Semanas 14–16",
      body: "Entrega, treinamento do time interno e acompanhamento do primeiro ciclo de campanha.",
    },
  ],
};

export const testimonials = {
  id: "depoimentos",
  items: [
    {
      quote:
        "Trocamos de patamar. Passamos a ser comparados com gestoras globais, não com o concorrente da esquina.",
      author: "Helena Vasconcelos",
      role: "CEO, Aurum Capital",
    },
    {
      quote:
        "A DZ7 não entregou um logotipo. Entregou um argumento comercial que o time de vendas usa todos os dias.",
      author: "Rodrigo Sampaio",
      role: "Sócio, Meridian",
    },
    {
      quote:
        "Foi o único fornecedor que discordou de nós na primeira reunião. E estava certo.",
      author: "Camila Duarte",
      role: "Diretora de Marketing, Obsidian",
    },
  ],
};

export const finalCta = {
  id: "contato",
  heading: [
    { text: "Vamos construir a marca que o seu mercado vai " },
    { text: "copiar", accent: true },
    { text: "." },
  ] as { text: string; accent?: boolean }[],
  body: "Diagnóstico inicial sem custo. Respondemos em até 24 horas úteis.",
  primary: { label: "Iniciar um projeto", href: `mailto:${site.email}` },
  secondary: { label: site.email, href: `mailto:${site.email}` },
  note: "Agenda de 2026 com duas vagas restantes.",
};

export const footer = {
  columns: [
    {
      title: "Estúdio",
      links: [
        { label: "Quem somos", href: "#quem-somos" },
        { label: "Serviços", href: "#servicos" },
        { label: "Processo", href: "#processo" },
      ],
    },
    {
      title: "Trabalho",
      links: [
        { label: "Cases", href: "#cases" },
        { label: "Depoimentos", href: "#depoimentos" },
      ],
    },
  ],
  social: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "LinkedIn", href: "https://linkedin.com" },
    { label: "Behance", href: "https://behance.net" },
  ],
  legal: "Todos os direitos reservados.",
};
