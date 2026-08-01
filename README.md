# DZ7 DIGITAL — landing page

Landing page de agência de branding. Next.js 15, React 19, TypeScript,
TailwindCSS 4 e Lucide.

Três bibliotecas de animação, cada uma no que faz melhor:

| | usada em |
| --- | --- |
| **GSAP** (ScrollSmoother, ScrollTrigger) | tudo que é dirigido por scroll: o scroll interpolado da página, o pin do Hero, o parallax dos cases |
| **anime.js** | revelação dos títulos de seção, palavra a palavra |
| **Framer Motion** | estado em React: entrada do Hero, `AnimatePresence` nos depoimentos e no menu mobile, revelações de bloco |

Vale registrar o custo: são três runtimes de animação. GSAP e Framer Motion se
sobrepõem bastante, e consolidar tudo em GSAP deixaria o bundle menor e o
código mais uniforme — é uma troca que vale considerar antes de ir para
produção.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run start
```

## Estrutura

```
app/
  layout.tsx        fontes, metadata, favicon, fallback sem JS
  page.tsx          composição da página — só monta as seções
  globals.css       design tokens (@theme), escala tipográfica, keyframes
  icon.svg          favicon
components/
  smooth-scroll.tsx   scroll interpolado (GSAP ScrollSmoother) + links de âncora
  navbar.tsx          transparente → preto + blur no scroll; painel mobile
  hero.tsx            quadro pinado por ScrollTrigger, sequência, copy e CTAs
  image-sequence.tsx  motor de crossfade + câmera (reutilizável, sem paths fixos)
  gold-particles.tsx  poeira dourada em canvas
  about.tsx  services.tsx  portfolio.tsx  process.tsx
  testimonials.tsx  cta.tsx  footer.tsx
  ui/
    button.tsx  reveal.tsx  section.tsx
    parallax-media.tsx  mídia que desliza contra o scroll (GSAP)
    split-heading.tsx   título revelado palavra a palavra (anime.js)
data/site.ts        todo o conteúdo e todos os caminhos de imagem
lib/                cn() e curvas de easing
public/hero/1..8.webp
public/cases/*.webp
```

## O Hero

`<Hero>` não conhece nenhum caminho de imagem. Ele recebe o array e repassa
para `<ImageSequence>`:

```tsx
import { Hero } from "@/components/hero";

const heroImages = [
  "/hero/1.webp", "/hero/2.webp", "/hero/3.webp", "/hero/4.webp",
  "/hero/5.webp", "/hero/6.webp", "/hero/7.webp", "/hero/8.webp",
];

<Hero images={heroImages} titleLines={...} subtitle={...} ... />
```

Trocar, remover ou acrescentar itens no array é suficiente: a varredura pelo
scroll, o loop `1→N→1` de repouso e a troca de camadas são todos derivados do
tamanho do array.

### O 3D é o scroll

Padrão de scrollytelling da Apple. O quadro do Hero é **pinado pelo
ScrollTrigger** por 1,2 viewport extra (1,0 no mobile) enquanto a página rola
por baixo. Esse progresso é mapeado para uma posição **contínua** no array
(`0 … N-1`): os dois frames vizinhos ficam em crossfade e a fração entre eles é
a opacidade do de cima. Como as oito imagens são ângulos reais do mesmo objeto,
o resultado lê como rotação, não como troca de slide.

Pin em vez de `position: sticky` não é preferência: sticky não sobrevive dentro
do conteúdo transformado do ScrollSmoother.

A copy segura até 50% do pin, depois sai em `opacity`, `blur` e `translateY`
até 80%. Os últimos 20% são um plano fixo — só a escultura terminando a volta.

### Como os 60 frames foram gerados

A versão original tinha 8 imagens geradas por IA. Não dava: uma sequência de
scroll precisa de 60 a 150 frames, e entre dois dos oito o cavalo girava o
bastante para o crossfade ler como dissolve, não como rotação. Pior, os oito
não estavam igualmente espaçados — medindo o PSNR de cada par, os passos 3→5
mudavam quase metade do que mudavam 6→8, o que se sente como tranco.

Interpolar quadros intermediários (`ffmpeg minterpolate`, `mci`/`aobmc`/`vsbmc`)
foi testado e **não serve**: o deslocamento entre frames é grande demais para
optical flow e o quadro sintetizado derrete — crina duplicada, focinho fantasma.

A solução foi um turntable de verdade, renderizado. O pipeline está em
`scratchpad/turntable` e roda inteiro sem Blender:

1. **Modelo 3D** gerado no Meshy a partir dos renders originais, exportado em
   DXF (entidades `3DFACE` — geometria pura, sem textura, que é tudo que
   importa: o material é feito no render).
2. **`parse-dxf.mjs`** converte para buffers de posição e normal: 194.308
   triângulos, normais suavizadas por soldagem de vértices para a peça ler como
   metal fundido em vez de low-poly facetado. Centra e normaliza a altura.
3. **`index.html`** monta a cena em Three.js — ambiente de estúdio procedural
   (o que faz metal escovado parecer metal são os reflexos da sala, não os
   pontos de luz), material `MeshPhysicalMaterial` dourado, cópia espelhada
   fazendo as vezes de chão reflexivo, e fundo em `#090909` para casar com a
   página.
4. **`render.mjs`** abre a cena no Chrome via Playwright e exporta N frames por
   `toDataURL`. `START` define o ângulo do frame 1, `SWEEP` o quanto a peça
   gira.

Os frames atuais: **90 quadros de uma volta completa de 360°**, em passos
constantes de 4°, o que dispensa a tabela de compasso. 1100×950, WebP q60,
20 KB por frame, 1,8 MB no total.

```bash
cd scratchpad/turntable
node parse-dxf.mjs && node serve.mjs &
FRAMES=90 START=0.25 SWEEP=-1 OUT=final node render.mjs
```

`START=0.25` abre no perfil voltado à direita. **`SWEEP=-1`, e não `+1`, é uma
decisão de direção de arte**: girando nesse sentido a sequência é perfil
direito → frente → perfil esquerdo → costas. As vistas fortes caem enquanto o
título ainda está no ar, e a traseira da crina — a face menos interessante da
peça — chega aos 75% do pin, quando a copy já se dissolveu. No sentido oposto
as costas apareceriam logo aos 25%, com o título no auge.

Volta fechada divide por `FRAMES`; arco aberto divide por `FRAMES - 1`. Sem
isso o último quadro repete o primeiro — foi exatamente o que aconteceu na
primeira tentativa, e o PSNR entre 90 e 1 saiu `inf`. Hoje a emenda mede 24,8
dB, igual a qualquer par vizinho: o loop fecha sem costura.

**Scroll interpolado (ScrollSmoother)** completa a conta. Um clique de roda move
a posição nativa de scroll em um salto instantâneo; numa sequência varrida por
scroll, esses saltos *são* a travada. O ScrollSmoother entrega uma posição
contínua no lugar da escada.

O scroll é o **único** driver da escultura. Não há resposta ao cursor: uma
versão que girava a peça alguns graus na direção do mouse chegou a existir e
foi removida a pedido.

Essa coreografia é escrita como custom properties (`--hero-copy-opacity`,
`--hero-copy-blur`, `--hero-copy-y`, `--hero-meta-opacity`) no quadro sticky, e
consumida por CSS puro. Fica fora do `style` do Framer de propósito: as
animações de entrada dos filhos não conseguem disputar as mesmas declarações, e
é uma escrita de propriedade por frame em um único elemento.

Com `prefers-reduced-motion` o palco encolhe para 100svh — sem scroll morto — e
a sequência congela no primeiro frame.

### A garantia de ver a volta inteira

A página não passa do Hero antes de a escultura completar a volta — e isso
agora é **estrutural**, não um clamp de scroll.

O pin solta na mesma posição de scroll (já interpolada) que dirige a sequência.
Chegar ao fim do palco e completar a volta são, literalmente, o mesmo evento.
Não existe mais listener puxando ninguém para trás: o antigo clamp foi removido
junto com o `position: sticky`.

Verificado com rolagem violenta (12 × 900 px de roda): o último frame está em
`opacity: 1` já na primeira medição depois do gesto.

### API

`<ImageSequence>` é reutilizável sozinho. Entregue um getter normalizado em
`progress` e ele é varrido por esse valor; sem `progress`, roda o loop
cinematográfico por conta própria. O getter é uma função simples de propósito —
o componente não sabe qual biblioteca está dirigindo.

| prop | padrão | o que faz |
| --- | --- | --- |
| `images` | — | frames, na ordem |
| `progress` | — | `() => number` de 0 a 1, lido uma vez por frame |
| `crossfade` | `images.length <= 16` | mistura frames vizinhos em vez de trocar |
| `weights` | — | distância visual relativa de cada par; corrige renders desiguais |
| `strideBelow` / `stride` | `768` / `3` | subamostra a sequência em telas estreitas |
| `fadeMs` | `1000` | duração de um crossfade no loop automático |
| `holdMs` | `0` | tempo parado entre crossfades |
| `pingPong` | `true` | loop `1→N→1` em vez de `1→N`; ignorado com `progress` |
| `camera` | zoom `1 → 1.03` + `0 → -10px` em 20 s | `false` desliga |
| `imageClassName` | — | aplicada ao canvas: dimensão, máscara, posição |

Duas dessas merecem explicação, porque as duas foram descobertas na prática:

**`crossfade` desligado em sequências densas.** Com 60 frames, dois vizinhos
estão a 3° um do outro — misturar os dois produz uma imagem dupla tênue em toda
aresta dura. A troca seca é mais nítida *e* mais barata. O crossfade só ajuda
quando os frames são distantes, então liga sozinho apenas em sequências curtas.

**`stride` em telas estreitas.** Sessenta frames decodificados a 1100×950 são
~250 MB de bitmap. No celular a sequência é subamostrada de 3 em 3.

Para ajustar o ritmo do palco: a altura em `.scroll-stage` (`app/globals.css`)
define quanto scroll custa cada volta, `SCRUB` em `hero.tsx` define o peso da
mola e `COPY_EXIT` define quando o título sai.

### O tamanho e a posição da escultura

O quadro do canvas carrega a proporção da própria fonte (1100/950), então não
existe `cover` nem `contain` — o desenho é sempre exato e o controle é direto:

```css
.hero-figure {
  --figure-height: 68%;   /* quanto da altura da tela o quadro ocupa */
  --figure-left: 24%;     /* onde o centro da escultura fica */
  --figure-top: 50%;
}
```

Abaixe `--figure-height` para diminuir a peça. Abaixo de `lg` ela volta ao
centro e encolhe, virando fundo atrás da copy ancorada embaixo.

As quatro bordas são dissolvidas por `mask-image` como seguro, mas o que
resolveu de verdade foi renderizar com o fundo `#090909` da própria página em
vez de preto puro: a caixa deixou de existir na origem. Vale lembrar disso ao
trocar `--color-ink` — o fundo do render tem que acompanhar.

### Performance

- **Um canvas, não uma pilha de `<img>`.** Com 8 frames a pilha funcionava; com
  60 não. Cada frame que o browser pinta precisa ficar decodificado, e
  1100×950×4 bytes vezes 60 dá cerca de um quarto de gigabyte. O canvas guarda
  uma superfície composta e os frames são objetos `Image` que o browser
  gerencia como quiser.
- Um único `requestAnimationFrame` desenha o canvas e escreve o `transform` da
  câmera. O componente **não re-renderiza** durante a animação.
- Enquanto a sequência carrega, desenha o frame carregado mais próximo — numa
  conexão lenta a escultura aparece num ângulo levemente atrasado em vez de não
  aparecer.
- O loop pausa quando o Hero sai da viewport (`IntersectionObserver`) e quando
  a aba fica em segundo plano (`visibilitychange`), e retoma de onde parou.
- O primeiro frame tem `<link rel="preload">` no `<head>` e `fetchPriority="high"`.
- `body` usa `overflow-x: clip`, não `hidden` — `hidden` transformaria o body em
  contêiner de scroll e quebraria todo `position: sticky` da página.

## Conteúdo

`data/site.ts` concentra textos, links, dados dos cases e caminhos de imagem.
Nenhum componente tem string escrita no corpo.

**O conteúdo atual é de demonstração** e precisa ser substituído antes de ir ao
ar: nomes de clientes, depoimentos, e-mail (`contato@dz7.digital`), telefone e
os links de redes sociais são fictícios.

As imagens de `public/cases/` são fotos do Unsplash usadas como *placeholder*
até entrar o trabalho real do estúdio. IDs de origem:

| arquivo | Unsplash |
| --- | --- |
| `aurum.webp` | `photo-1472803828399-39d4ac53c6e5` |
| `vellare.webp` | `photo-1598634222670-87c5f558119c` |
| `meridian.webp` | `photo-1582043568452-86590c15107d` |
| `noir.webp` | `photo-1765064067331-75dd5588ac49` |
| `obsidian.webp` | `photo-1643175517006-4a1bd8ad37cb` |

Os 60 frames do Hero são um turntable renderizado (ver acima). Os PNGs
originais gerados por IA continuam em `images-home/` como referência de direção
de arte.

Os cards de case apontam para `#contato`. Quando existirem páginas de case,
troque `cases.cta.href` em `data/site.ts` por um `href` por projeto.

## Design

Tokens em `app/globals.css`, dentro de `@theme`.

| token | valor | uso |
| --- | --- | --- |
| `--color-ink` | `#090909` | fundo |
| `--color-bone` | `#F5F5F5` | texto principal |
| `--color-mute` | `#A3A3A3` | texto secundário — 7,9:1 |
| `--color-faint` | `#7C7C7C` | micro-labels — 4,8:1 |
| `--color-ash` | `#5B5B5B` | **só** filetes e marcas — 2,9:1, nunca texto |
| `--color-gold` | `#F5C400` | acento — 12,1:1 |
| `--color-gold-deep` | `#B88A00` | acento profundo |

O cinza `#5B5B5B` da paleta original reprova em contraste como texto sobre
`#090909` (2,9:1). Ele ficou reservado para linhas e marcas; para legendas e
metadados entrou `#7C7C7C`, que passa em AA sem mudar a impressão visual.

Tipografia: Inter em toda a página, Cormorant Garamond *italic* apenas na
palavra que carrega o argumento de cada título (`.accent`). Escala fluida com
`clamp()`, teto de display em 5,5rem, `letter-spacing` mínimo de −0,03em.

Movimento: só `ease-out` exponencial (`--ease-out-expo`, `--ease-out-quint`).
Sem bounce, sem spring elástico. Toda animação tem alternativa em
`prefers-reduced-motion`, e um `<noscript>` no `<head>` garante que a página
apareça inteira mesmo sem JavaScript.

## Verificado

- `npm run build` e `npx eslint .` limpos.
- Sem scroll horizontal em 390, 834 e 1440 px.
- Contraste AA em todo o texto do corpo (7,9:1) e nos micro-labels (4,8:1).
- `prefers-reduced-motion`: nenhum elemento fica invisível, o Hero congela e o
  palco encolhe para 100svh (sem scroll morto).
- Varredura medida no browser percorrendo o palco inteiro, em desktop e mobile:
  `p=0` → frame 1, `p=0,5` → frames 4/5, `p=1` → frames 7/8, com o quadro
  sticky preso em `top: 0` o tempo todo e nenhum erro de console.
- Saída da copy medida no mesmo percurso: opacidade `1 → 1 → 0,83 → 0,40 → 0`
  em `p = 0,4 / 0,5 / 0,55 / 0,68 / 0,8`, monotônica, com blur acompanhando.
- ScrollSmoother ativo, quadro pinado (`heroHeight` 900 → 1980 px em 1440×900),
  zero erro de console e zero overflow horizontal em 1440, 834 e 390.
- Ritmo vertical medido entre todas as seções: 222–265 px no desktop,
  128–161 px no mobile, uniforme. O `--spacing-section` anterior (12,5rem)
  somava 400 px de vazio entre seções, porque incide em cima e embaixo.
- Fundo do render medido pixel a pixel: `9,9,9`, idêntico ao da página —
  nenhuma emenda entre o quadro da escultura e o fundo.
- Emenda do loop 360° medida: PSNR de 24,8 dB entre o frame 90 e o 1, igual a
  qualquer par vizinho — a volta fecha sem costura e sem quadro repetido.
- Cursor sem efeito nenhum sobre a sequência (delta de pixels 0 entre mouse à
  esquerda e à direita), enquanto o scroll continua movendo (delta 11307).
- Rolagem violenta (12 × 900 px de roda): último frame em `opacity: 1` já na
  primeira medição — a volta não é pulada.
- Clique de navegação com scroll interpolado chega em `#cases` com deslocamento
  de 0 px.
- `prefers-reduced-motion`: sem ScrollSmoother, sem pin (Hero volta a 900 px),
  sem transform no conteúdo, nenhum elemento invisível.
- Encaixe do Hero medido em dez viewports (1920×1080 até 390×844, incluindo
  1536×770 e 1366×640 — 1080p e 768p com escala de 125% do Windows): folga entre
  o topo do título e a navbar de 52 a 526 px, no repouso e no ponto de maior
  deriva. Nenhuma colisão.
- Bordas do quadro da escultura conferidas com contraste 3,6×: nenhuma emenda
  visível entre a renderização e o fundo da página.
- Duas camadas ativas por vez e câmera subindo de `scale(1)` continuamente.
