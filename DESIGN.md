# Design

Sistema visual da landing page da DZ7 DIGITAL. Os valores canônicos vivem em
`app/globals.css`, dentro de `@theme`; este documento explica as decisões.

## Theme

Escuro, sem alternativa clara. A página é uma vitrine noturna: um objeto
dourado sob luz de estúdio, cercado de preto. Um modo claro destruiria o único
gesto da identidade. `color-scheme: dark` está declarado; não há toggle.

Estratégia de cor: **contida**. Uma superfície quase preta, uma família de
cinzas e um único acento dourado que nunca ocupa mais que uma palavra por
título, um botão por dobra e alguns filetes de 1 px.

## Color

| token | valor | papel | contraste sobre `--color-ink` |
| --- | --- | --- | --- |
| `--color-ink` | `#090909` | fundo da página | — |
| `--color-ink-raised` | `#0E0E0E` | fundo de card antes da imagem carregar | — |
| `--color-ink-sunken` | `#050505` | rodapé | — |
| `--color-bone` | `#F5F5F5` | texto principal | 18,6:1 |
| `--color-mute` | `#A3A3A3` | texto secundário, parágrafos de apoio | 7,9:1 |
| `--color-faint` | `#7C7C7C` | micro-labels, metadados, legendas | 4,8:1 |
| `--color-ash` | `#5B5B5B` | **só** filetes, marcas e traços | 2,9:1 — nunca texto |
| `--color-gold` | `#F5C400` | acento, botão primário, palavra em serifa | 12,1:1 |
| `--color-gold-deep` | `#B88A00` | acento profundo, estados de foco alternativos | 5,6:1 |

Filetes: `--color-hairline` (`bone` a 8%), `--color-hairline-strong` (16%) e
`--color-hairline-gold` (`gold` a 28%). São a única forma de divisão de seção —
não há caixas, bordas de card nem sombras decorativas.

O `#5B5B5B` do briefing original reprova como texto (2,9:1). Ele permaneceu na
paleta como cor estrutural, e `#7C7C7C` entrou para tudo que precisa ser lido.
A diferença é imperceptível na composição e resolve a acessibilidade.

## Typography

Duas famílias, em eixos opostos: uma grotesca neutra e uma serifa didone
italiana.

- **Inter** — todo o corpo, títulos, labels e interface. Pesos 300 (display),
  400 (corpo) e 500 (botões, nomes).
- **Cormorant Garamond Italic** — a classe `.accent`. Aparece uma vez por
  título, na palavra que carrega o argumento: *dominam*, *posição*,
  *sob reserva*, *copiar*. Nunca em parágrafo, nunca em label.

Escala fluida com `clamp()`, razão ≥ 1,25 entre degraus:

| token | mínimo → máximo | line-height | tracking |
| --- | --- | --- | --- |
| `--text-display` | 2,5rem → 5,5rem | 1,06 | −0,03em |
| `--text-heading` | 2rem → 3,75rem | 1,08 | −0,025em |
| `--text-subheading` | 1,375rem → 1,875rem | 1,2 | −0,015em |
| `--text-lead` | 1,0625rem → 1,25rem | 1,65 | — |
| `--text-quote` | 1,5rem → 2,75rem | 1,3 | — |

Corpo em 15–16 px com `line-height` 1,7–1,75 — texto claro sobre fundo escuro
lê mais leve e precisa de mais respiro. Medida travada em 30–52ch conforme o
contexto. `text-wrap: balance` em h1–h3, `pretty` nos parágrafos.

**O título do Hero é a exceção: ele se dimensiona pela altura também.**

```css
.hero-title { font-size: clamp(2.5rem, min(4.4vw, 9vh), 5.5rem); }
```

Largura sozinha é o input errado ali. Um notebook 1080p a 125% de escala do
Windows entrega ~700 px de altura útil, e três linhas de display mais o lead
mais os botões entram direto na navbar. Medindo dez viewports, a versão que só
olhava para `vw` colidia em oito deles — inclusive em 1440×900. Com `min(vw, vh)`
o conjunto cabe em todos, e o mesmo raciocínio vale para o ritmo vertical:
`.hero-lead` e `.hero-actions` usam margens em `vh`, e abaixo de 700 px de
altura a barra de metadados some.

Micro-labels em 11 px, `uppercase`, `tracking` 0,16–0,18em. Usados como
metadado (setor, ano, semanas do processo), **nunca** como eyebrow acima de
título de seção.

## Layout

- `.shell` — largura máxima 88rem, `padding-inline: var(--spacing-gutter)`
  (1,25rem → 4,5rem fluido).
- `--spacing-section` — 4rem → 7rem fluido. Aplicado no topo **e** na base de
  cada seção, então o vão entre duas delas é o dobro: trate o token como
  meio-vão. Foi o erro original — 12,5rem virava 400 px de vazio entre seções e
  a página parecia furada. Medido depois do ajuste: 222–265 px entre seções no
  desktop, 128–161 px no mobile.
- Grade de 12 colunas nas seções; o ritmo muda a cada uma de propósito
  (título à esquerda + texto à direita; título e intro empilhados; título
  largo com intro estreita) para que a página não pareça um formulário.
- Cases em grade assimétrica: 7+5 colunas, invertida na linha seguinte, e um
  card de largura total no fim. No `lg` o card estreito é quadrado e o largo é
  16:11 — alturas quase iguais, formatos diferentes, alinhados pela base.
- Raios: 3 px em cards e imagens (arquitetônico), pílula completa em botões.
  Nada entre os dois.

## Components

- **Button** — `gold` (sólido, texto `ink`), `outline` (filete que vira
  dourado no hover) e `ghost`. Alturas 36/44/52 px.
- **Reveal** — a única entrada da página: sobe 22 px, desfoca 6 px e assenta em
  0,95 s com `ease-out-expo`. Escalona 0,05–0,1 s entre irmãos de uma mesma
  lista. Tem piso em CSS para `prefers-reduced-motion` e para navegação sem JS.
- **Section / Accented / Hairline** — casca com `py-section`, renderizador do
  token de serifa e o filete divisor.
- **SplitHeading** — título de seção que chega palavra a palavra (anime.js,
  55 ms de intervalo, `outExpo`). As palavras vêm visíveis no HTML; o estado
  escondido é escrito por script antes da primeira pintura, então sem
  JavaScript ou com reduced-motion o título aparece pronto.
- **ParallaxMedia** — moldura que desloca a mídia contra o scroll (GSAP, ±6%).
  É um wrapper, e não um transform na imagem, porque a imagem já carrega o
  `scale` de hover — dois donos escrevendo `transform` no mesmo elemento é uma
  briga que ninguém ganha.
- **ImageSequence** — motor do Hero: uma sequência de frames varrida por um
  `MotionValue` externo. Documentado no README.
- **`.hero-figure`** — enquadramento da escultura. O quadro carrega a proporção
  da fonte (1100/950), então `--figure-height`, `--figure-left` e
  `--figure-top` são controles diretos, iguais em todos os breakpoints. As
  bordas são dissolvidas por máscara como seguro; o que resolveu a caixa
  visível foi renderizar com o fundo `#090909` da página em vez de preto puro.
- **GoldParticles** — 16 partículas em canvas, opacidade 0,08–0,22, subindo a
  1–4 px/s. Pausam fora da tela e não existem em reduced-motion.

## Motion

Somente `ease-out` exponencial. Sem bounce, sem spring elástico, sem overshoot.

| token | curva | uso |
| --- | --- | --- |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | entradas, revelações |
| `--ease-out-quint` | `cubic-bezier(0.22, 1, 0.36, 1)` | hover, transições de cor |
| `--ease-in-out-soft` | `cubic-bezier(0.65, 0, 0.35, 1)` | ciclos, câmera |

Durações: 0,5 s em hover de interface, 0,8–1,1 s em revelações e trocas de
depoimento, 1,4–1,6 s nas imagens de case, 20 s na respiração da câmera do Hero.

O Hero é um palco de scroll: o quadro é pinado pelo ScrollTrigger por 1,2
viewport extra e o progresso varre a rotação da escultura. A suavização vem do
ScrollSmoother, que interpola a própria posição de scroll — um clique de roda
deixa de chegar como salto. A copy sai entre 50% e 80% do pin.

Nada disso passa pelo `style` de nenhuma biblioteca: a coreografia da copy vira
custom properties no quadro pinado e é consumida por CSS, de modo que as
animações de entrada dos filhos nunca disputem as mesmas declarações.

O scroll é o único driver da escultura — a peça não responde ao cursor.

Divisão entre as três bibliotecas: **GSAP** para tudo dirigido por scroll,
**anime.js** para a revelação de títulos palavra a palavra, **Framer Motion**
para o que é estado de React (`AnimatePresence`, entrada no mount).

Toda animação tem alternativa em `prefers-reduced-motion: reduce`, e a regra
global `[data-reveal] { opacity: 1 !important }` garante que nada fique
invisível.

## Z-index

Escala semântica em `:root`, nunca valores arbitrários:
`--z-base: 0`, `--z-raised: 10`, `--z-sticky: 20`, `--z-overlay: 30`,
`--z-modal: 40`, `--z-toast: 50`.
