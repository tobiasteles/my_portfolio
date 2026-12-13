/**
 * Design system "Editorial Técnico & Laboratório": as cores (bh-*, que apontam para os tokens
 * de globals.css) e as fontes ficam no tailwind.config.ts; aqui ficam as receitas de componente.
 * Sem sombras nem brilhos: hierarquia só por bordas secas de 1px e cantos retos.
 *
 * Ritmo e hierarquia (home): seção py-24/py-32, card p-6/p-8, texto corrido em max-w-prose (65ch).
 * Níveis de texto, do mais forte ao mais discreto: título (flare) > subtítulo/lead > corpo (80–85%) >
 * meta (mute) — e a data/período em ember, para o olho achar o "quando" sem ler.
 */
const cardBase = "border bg-bh-surface p-6 transition-colors md:p-8";

export const ds = {
  /* ---------- ritmo vertical e largura ---------- */
  /** Seção comum da home. */
  section: "scroll-mt-14 border-t border-bh-line py-24 md:py-32",
  /** Seção de abertura (sem borda no topo, respiro menor em cima). */
  sectionHero: "scroll-mt-14 pb-24 pt-16 md:pb-32 md:pt-24",
  /** Coluna central do site. */
  container: "mx-auto w-[min(1120px,100%-2.5rem)]",
  /** Largura de leitura de texto corrido (65ch). */
  prose: "max-w-prose",

  /* ---------- hierarquia de texto ---------- */
  h1: "text-4xl text-bh-flare sm:text-6xl",
  h2: "text-3xl text-bh-flare sm:text-4xl",
  h3: "text-lg text-bh-flare sm:text-xl",
  /** Proposta de valor do hero (uma linha de impacto). */
  valueProp: "font-heading text-xl leading-snug text-bh-amber sm:text-2xl",
  /** Subtítulo de seção e subheadline do hero. */
  lead: "max-w-prose text-base leading-relaxed text-bh-text sm:text-lg",
  subtitle: "max-w-prose text-base leading-relaxed text-bh-mute sm:text-lg",
  /** Corpo de texto. */
  body: "max-w-prose text-[15px] leading-relaxed text-bh-text/85 [overflow-wrap:anywhere]",
  /** Metadado discreto (lugar, categoria, contagem). */
  meta: "font-code text-xs text-bh-mute",
  /** Metadado que deve ser achado rápido (datas, períodos). */
  metaAccent: "font-code text-xs text-bh-ember",

  /* ---------- superfícies ---------- */
  /** Superfície: papel/bancada com borda de 1px. */
  glass: "border border-bh-line bg-bh-surface",
  /** Card de conteúdo: respiro p-6/p-8, borda de 1px e hover só na borda. */
  card: `${cardBase} border-bh-line hover:border-bh-amber/60`,
  /** Card em destaque (ex.: ao vir de uma tecnologia). */
  cardActive: `${cardBase} border-bh-amber`,

  /** Rótulo pequeno em fonte de código, estilo comentário: // assim */
  eyebrow: "font-code text-[11px] uppercase tracking-[0.18em] text-bh-mute",

  /** Badge de tecnologia (não clicável). */
  tag: "border border-bh-line px-2.5 py-0.5 font-code text-xs text-bh-mute",

  /** Filtro/chip clicável, estilo [COLCHETE]. */
  chip:
    "shrink-0 border border-bh-line bg-transparent px-3.5 py-1.5 font-code text-xs text-bh-flare " +
    "transition hover:border-bh-amber aria-pressed:border-bh-amber aria-pressed:bg-bh-amber aria-pressed:text-bh-void",

  /** Botão principal: preenchido em verde-oliva, hover terracota. */
  btnPrimary:
    "inline-flex items-center gap-2 border border-bh-amber bg-bh-amber px-4 py-2 font-code text-sm " +
    "text-bh-void no-underline transition hover:border-bh-ember hover:bg-bh-ember",

  /** Botão secundário: contorno. */
  btnGhost:
    "inline-flex items-center gap-2 border border-bh-flare px-4 py-2 font-code text-sm text-bh-flare no-underline " +
    "transition hover:border-bh-amber hover:bg-bh-amber hover:text-bh-void",

  /** Ação discreta, em forma de link (ex.: "Detalhes"). */
  btnLink:
    "inline-flex items-center gap-1.5 bg-transparent p-0 font-code text-sm text-bh-amber underline " +
    "decoration-bh-amber/40 underline-offset-4 transition hover:decoration-bh-amber",

  /** Gatilho de revelação progressiva (<summary> de <details>). */
  disclosure:
    "flex w-fit cursor-pointer list-none items-center gap-2 font-code text-sm text-bh-amber marker:hidden " +
    "transition hover:text-bh-flare [&::-webkit-details-marker]:hidden",

  /** Campo de formulário. */
  field:
    "w-full border border-bh-line bg-bh-surface px-3 py-2 font-code text-sm text-bh-flare placeholder:text-bh-mute/60 " +
    "focus:border-bh-amber focus:outline-none aria-[invalid=true]:border-l-4 aria-[invalid=true]:border-bh-plasma",

  /** Link de texto dentro de painéis. */
  link: "text-bh-amber underline decoration-bh-amber/40 underline-offset-4 hover:decoration-bh-amber",

  /** Painel de conteúdo (Sobre, Tecnologias, Perguntas, Contato, Projeto). */
  panel:
    "pointer-events-auto max-h-[62dvh] overflow-y-auto p-5 sm:p-6 " +
    "sm:absolute sm:right-8 sm:top-1/2 sm:max-h-[78dvh] sm:w-[28rem] sm:-translate-y-1/2",
} as const;
