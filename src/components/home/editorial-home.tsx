"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Faq, Profile, Skill, TimelineEntry } from "@/db/schema";
import { SKILL_CATEGORIES, SKILL_CATEGORY_LABELS } from "@/lib/constants";
import type { OrbitProject } from "@/lib/orbit";
import { projectsUsing } from "@/lib/skill-match";
import { ContactForm } from "@/components/universo/contact-form";
import { ds } from "@/components/universo/ds";
import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/universo/icons";
import { RevealOnScroll as Reveal, stagger } from "@/components/universo/reveal-on-scroll";
import { ThemeToggle } from "@/components/universo/theme-toggle";
import { paragrafosCurtos, textoPlano, topicos } from "@/lib/texto";
import { Marca } from "@/lib/marca";

/* ------------------------------------------------------------------ */
/* Navegação                                                            */
/* ------------------------------------------------------------------ */
const NAV = [
  { id: "sobre", label: "Sobre" },
  { id: "tecnologias", label: "Tecnologias" },
  { id: "projetos", label: "Projetos" },
  { id: "trajetoria", label: "Trajetória" },
  { id: "perguntas", label: "Perguntas" },
  { id: "contato", label: "Contato" },
] as const;
type SecaoId = (typeof NAV)[number]["id"];

const COORD = "15°50'S 48°03'W";

type Props = {
  profile: Profile;
  skills: Skill[];
  faqs: Faq[];
  projects: OrbitProject[];
  timeline: TimelineEntry[];
  year: number;
};

export function EditorialHome({ profile, skills, faqs, projects, timeline, year }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLElement>(null);
  const ativoRef = useRef(0);
  const ocupado = useRef(false);
  const timers = useRef<number[]>([]);
  const [ativo, setAtivoState] = useState(0);
  const [menuAberto, setMenuAberto] = useState(false);
  const [destaque, setDestaque] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<OrbitProject | null>(null);
  const [todosProjetos, setTodosProjetos] = useState(false);
  const projetosVisiveis = todosProjetos ? projects : projects.slice(0, MAX_PROJETOS);

  // Resumo do Sobre: 1 frase de abertura (até 2 linhas) e o restante em parágrafos curtos, escondido.
  const paragrafos = paragrafosCurtos(profile.bio);
  const abertura = paragrafos[0] ?? "";
  const abreCompleta = abertura.length <= 150;
  const resto = abreCompleta ? paragrafos.slice(1) : paragrafos;
  const desde = skills.reduce<number | null>((m, k) => (k.since && (m === null || k.since < m) ? k.since : m), null);
  const metricas = [
    projects.length > 0 && { valor: String(projects.length), rotulo: projects.length === 1 ? "projeto publicado" : "projetos publicados" },
    skills.length > 0 && { valor: String(skills.length), rotulo: "tecnologias" },
    desde !== null && { valor: String(desde), rotulo: "stack em uso desde" },
  ].filter((m): m is { valor: string; rotulo: string } => m !== false);

  const setAtivo = useCallback((i: number) => {
    ativoRef.current = i;
    setAtivoState(i);
  }, []);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // Barra fina de progresso ligada à rolagem (CSS var --p lida pela barra do cabeçalho).
  useEffect(() => {
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      raiz.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0));
    };
    const aoRolar = () => {
      if (!raf) raf = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll spy: a seção que cruza a "faixa de leitura" no meio da tela vira a ativa.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (!e.isIntersecting || ocupado.current) return;
          const i = NAV.findIndex((n) => n.id === e.target.id);
          if (i >= 0) setAtivo(i);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [setAtivo]);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  // Clique no menu: o conteúdo atual desliza para um lado e a seção escolhida entra pelo lado oposto.
  const irPara = useCallback(
    (id: SecaoId | string, e?: { preventDefault: () => void }) => {
      e?.preventDefault();
      setMenuAberto(false);
      const alvo = document.getElementById(id);
      const i = NAV.findIndex((n) => n.id === id);
      if (!alvo) return;
      const el = palco.current;
      const de = ativoRef.current;
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pular = (comportamento: ScrollBehavior) => {
        if (i >= 0) setAtivo(i);
        alvo.scrollIntoView({ behavior: comportamento, block: "start" });
        window.history.replaceState(null, "", `#${id}`);
      };
      if (!el || ocupado.current || reduzido || i === de || i < 0) {
        pular(reduzido ? "auto" : "smooth");
        return;
      }
      const dir = i > de ? 1 : -1;
      const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
      const trans = `translate 320ms ${ease}, opacity 320ms ${ease}`;
      ocupado.current = true;
      el.style.transition = trans;
      el.style.translate = `${-dir * 100}% 0`;
      el.style.opacity = "0";
      timers.current.push(
        window.setTimeout(() => {
          pular("instant");
          el.style.transition = "none";
          el.style.translate = `${dir * 100}% 0`;
          void el.offsetWidth; // registra a posição de entrada antes de animar
          el.style.transition = trans;
          el.style.translate = "0 0";
          el.style.opacity = "1";
          timers.current.push(
            window.setTimeout(() => {
              el.style.transition = "";
              el.style.translate = "";
              el.style.opacity = "";
              ocupado.current = false;
            }, 340),
          );
        }, 320),
      );
    },
    [setAtivo],
  );

  // De uma tecnologia para o projeto em que ela aparece.
  const abrirProjeto = (id: number) => {
    const ir = () => {
      const card = document.getElementById(`projeto-${id}`);
      if (!card) return false;
      setDestaque(id);
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      timers.current.push(window.setTimeout(() => setDestaque(null), 2500));
      return true;
    };
    if (ir()) return;
    // projeto escondido atrás de "Ver todos": abre a lista e tenta de novo
    if (projects.some((p) => p.id === id)) {
      setTodosProjetos(true);
      timers.current.push(window.setTimeout(ir, 80));
    }
  };

  return (
    <div ref={raiz} className="min-h-dvh overflow-x-clip bg-bh-void font-display text-bh-text">
      <a
        href="#conteudo"
        className="absolute -left-[999px] z-[100] bg-bh-amber px-4 py-2 font-code text-sm text-bh-void focus:left-2 focus:top-2"
      >
        Pular para o conteúdo
      </a>

      {/* Cabeçalho fixo com desfoque; a barra de 2px no topo acompanha a rolagem */}
      <header className="sticky top-0 z-50 h-14 border-b border-bh-line bg-[var(--vidro)] backdrop-blur-[8px]">
        <div
          aria-hidden="true"
          className="absolute left-0 top-0 h-[2px] w-full origin-left bg-bh-ember"
          style={{ transform: "scaleX(var(--p, 0))" }}
        />
        <div className="mx-auto flex h-full w-[min(1120px,100%-2.5rem)] items-center gap-2">
          <a
            href="#sobre"
            onClick={(e) => irPara("sobre", e)}
            aria-label="Ir para o início"
            className="mr-auto flex items-center gap-2.5 font-code text-base font-bold text-bh-flare no-underline"
          >
            <Marca className="h-7 w-7 shrink-0" />
            {profile.name}
          </a>

          <nav
            id="menu"
            aria-label="Navegação principal"
            className={`${
              menuAberto ? "flex" : "hidden"
            } absolute left-0 right-0 top-full flex-col border-b border-bh-line bg-bh-void px-5 pb-4 pt-2 md:static md:flex md:flex-row md:border-0 md:bg-transparent md:p-0`}
          >
            {NAV.map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => irPara(n.id, e)}
                aria-current={i === ativo ? "true" : undefined}
                className={`border-b px-3 py-3 font-code text-[13px] no-underline transition md:py-1.5 ${
                  i === ativo
                    ? "border-bh-ember text-bh-amber"
                    : "border-bh-line text-bh-mute hover:text-bh-flare md:border-transparent"
                }`}
              >
                {n.label}
              </a>
            ))}
          </nav>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMenuAberto((v) => !v)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu"
            className="grid h-8 w-8 place-items-center border border-bh-line text-bh-flare md:hidden"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              {menuAberto ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </header>

      <main id="conteudo" ref={palco}>
        {/* ===== 01 // SOBRE (hero) ===== */}
        <section id="sobre" aria-labelledby="t-sobre" className={ds.sectionHero}>
          <div className={ds.container}>
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-center">
              <div className="md:col-span-7">
                <Reveal>
                  <Rotulo>01 // SOBRE</Rotulo>
                </Reveal>
                <Reveal delay={60}>
                  <h1 id="t-sobre" className={`${ds.h1} mb-4`}>
                    {profile.name}
                  </h1>
                </Reveal>
                <Reveal delay={120}>
                  <p className={ds.valueProp}>{profile.headline}</p>
                  {profile.location && <p className={`${ds.meta} mt-2`}>{profile.location}</p>}
                </Reveal>
                {abertura && (
                  <Reveal delay={180}>
                    <p className={`${ds.lead} mt-6 line-clamp-2`}>
                      <Texto>{abertura}</Texto>
                    </p>
                  </Reveal>
                )}

                <Reveal delay={240} className="mt-8 flex flex-wrap items-center gap-2">
                  {profile.resumeUrl ? (
                    <>
                      <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className={ds.btnPrimary}>
                        Baixar currículo
                      </a>
                      <a href="#projetos" onClick={(e) => irPara("projetos", e)} className={ds.btnGhost}>
                        Ver projetos
                      </a>
                    </>
                  ) : (
                    <a href="#projetos" onClick={(e) => irPara("projetos", e)} className={ds.btnPrimary}>
                      Ver projetos
                    </a>
                  )}
                  <a href="#contato" onClick={(e) => irPara("contato", e)} className={ds.btnGhost}>
                    Falar comigo
                  </a>
                  <SocialLinks profile={profile} />
                </Reveal>

                {metricas.length > 0 && (
                  <Reveal delay={300}>
                    <dl className="mt-10 grid max-w-prose grid-cols-3 gap-4 border-t border-bh-line pt-6">
                      {metricas.map((m) => (
                        <div key={m.rotulo}>
                          <dd className="m-0 font-heading text-3xl text-bh-flare">{m.valor}</dd>
                          <dt className={`${ds.meta} mt-1`}>{m.rotulo}</dt>
                        </div>
                      ))}
                    </dl>
                  </Reveal>
                )}

                {resto.length > 0 && (
                  <Reveal delay={360} className="mt-8">
                    <Mais fechado="Ler mais sobre mim" aberto="Mostrar menos">
                      <div className="mt-4 max-w-prose space-y-4 border-l border-bh-line pl-5">
                        {resto.map((p, k) => (
                          <p key={k} className={ds.body}>
                            <Texto>{p}</Texto>
                          </p>
                        ))}
                      </div>
                    </Mais>
                  </Reveal>
                )}
              </div>

              <Reveal delay={150} className="md:col-span-5">
                <Portrait profile={profile} />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ===== 02 // TECNOLOGIAS ===== */}
        <Secao id="tecnologias" rotulo="02 // TECNOLOGIAS" titulo="Tecnologias" subtitulo="Toque em uma tecnologia para ver desde quando uso e onde ela apareceu.">
          <SkillsPanel skills={skills} projects={projects} year={year} onOpenProject={abrirProjeto} />
        </Secao>

        {/* ===== 03 // PROJETOS ===== */}
        <Secao id="projetos" rotulo="03 // PROJETOS" titulo="Projetos" subtitulo="O essencial de cada um. Em “Detalhes” está o resto.">
          {projects.length === 0 ? (
            <p className="text-bh-mute">Nenhum projeto cadastrado ainda.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {projetosVisiveis.map((p, i) => (
                <Reveal key={p.id} delay={stagger(i)} className="h-full">
                  <ProjectCard project={p} destacado={destaque === p.id} onOpen={() => setDetalhe(p)} />
                </Reveal>
              ))}
            </div>
          )}
          {projects.length > MAX_PROJETOS && (
            <Reveal className="mt-10">
              <button type="button" onClick={() => setTodosProjetos((v) => !v)} aria-expanded={todosProjetos} className={ds.btnGhost}>
                {todosProjetos ? "Mostrar menos projetos" : `Ver todos os ${projects.length} projetos`}
              </button>
            </Reveal>
          )}
        </Secao>

        {/* ===== 04 // TRAJETÓRIA ===== */}
        <Secao id="trajetoria" rotulo="04 // TRAJETÓRIA" titulo="Trajetória" subtitulo="Onde ensinei, estudei e construí.">
          <ol className="ml-1.5 border-l border-bh-line">
            {timeline.map((t, i) => (
              <Reveal key={t.id} as="li" delay={stagger(i)} className="relative pb-12 pl-8 last:pb-0">
                <TimelineItem t={t} />
              </Reveal>
            ))}
          </ol>
        </Secao>

        {/* ===== 05 // PERGUNTAS ===== */}
        <Secao id="perguntas" rotulo="05 // PERGUNTAS" titulo="Perguntas frequentes" subtitulo="Respostas curtas para o que mais perguntam.">
          <div className="max-w-3xl">
            <FaqPanel faqs={faqs} />
          </div>
        </Secao>

        {/* ===== 06 // CONTATO ===== */}
        <Secao id="contato" rotulo="06 // CONTATO" titulo="Vamos conversar" subtitulo="Escreva pelo formulário ou use um dos canais abaixo.">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <Reveal>
              <dl className="border-t border-bh-line">
                {profile.location && <Linha rotulo="Local" valor={profile.location} />}
                {profile.email && <Linha rotulo="E-mail" valor={<a href={`mailto:${profile.email}`}>{profile.email}</a>} />}
              </dl>
              {!profile.email && (
                <div className="mt-4">
                  <SocialLinks profile={profile} />
                </div>
              )}
            </Reveal>
            <Reveal delay={90}>
              <ContactForm />
            </Reveal>
          </div>
        </Secao>
      </main>

      <ProjectDrawer project={detalhe} onClose={() => setDetalhe(null)} />

      <footer className="border-t border-bh-line py-6">
        <div className="mx-auto flex w-[min(1120px,100%-2.5rem)] flex-wrap items-center justify-between gap-2 font-code text-xs text-bh-mute">
          <span className="flex items-center gap-2">
            <Marca className="h-4 w-4 shrink-0" />
            <span>
              © {year} {profile.name} ·{" "}
              <Link href="/privacidade" className="no-underline hover:text-bh-flare">
                privacidade
              </Link>{" "}
              ·{" "}
              <Link href="/termos" className="no-underline hover:text-bh-flare">
                termos
              </Link>
            </span>
          </span>
          <span>{COORD}</span>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Peças                                                                */
/* ------------------------------------------------------------------ */
/**
 * Transforma links em texto: "[rótulo](url)" e URLs soltas viram links clicáveis que quebram linha
 * (o resto do texto fica como está). Só aceita http(s), então nada de javascript: etc.
 */
const LINKS = /\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)\]]*[^\s)\].,;:!?])/g;

function Texto({ children }: { children: string }) {
  const partes: React.ReactNode[] = [];
  let ultimo = 0;
  for (const m of children.matchAll(LINKS)) {
    const i = m.index ?? 0;
    if (i > ultimo) partes.push(children.slice(ultimo, i));
    const url = m[2] ?? m[3];
    // Quando o "rótulo" é a própria URL (comum em certificados), mostra um texto curto no lugar.
    const rotulo = m[1] && !/^https?:\/\//.test(m[1]) ? m[1] : "abrir link ↗";
    partes.push(
      <a key={i} href={url} target="_blank" rel="noopener noreferrer">
        {rotulo}
      </a>,
    );
    ultimo = i + m[0].length;
  }
  if (ultimo < children.length) partes.push(children.slice(ultimo));
  return <>{partes}</>;
}

function Rotulo({ children }: { children: string }) {
  return (
    <p className="mb-6 inline-block border border-bh-ember px-2.5 py-0.5 font-code text-[13px] tracking-[0.06em] text-bh-ember">
      {children}
    </p>
  );
}

function Secao({
  id,
  rotulo,
  titulo,
  subtitulo,
  children,
}: {
  id: SecaoId;
  rotulo: string;
  titulo: string;
  subtitulo?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`t-${id}`} className={ds.section}>
      <div className={ds.container}>
        <Reveal className="mb-12">
          <Rotulo>{rotulo}</Rotulo>
          <h2 id={`t-${id}`} className={`${ds.h2} mb-3`}>
            {titulo}
          </h2>
          {subtitulo && <p className={ds.subtitle}>{subtitulo}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

/** Revelação progressiva: o essencial fica à vista e o resto abre sob demanda. */
function Mais({
  fechado,
  aberto,
  className = "",
  children,
}: {
  fechado: string;
  aberto: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <details className={`group ${className}`}>
      <summary className={ds.disclosure}>
        <span aria-hidden className="transition group-open:rotate-45">
          +
        </span>
        <span className="group-open:hidden">{fechado}</span>
        <span className="hidden group-open:inline">{aberto}</span>
      </summary>
      {children}
    </details>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-4 border-b border-bh-line py-2.5">
      <dt className="font-code text-xs text-bh-mute">{rotulo}</dt>
      <dd className="m-0 [overflow-wrap:anywhere]">{valor}</dd>
    </div>
  );
}

function SocialLinks({ profile }: { profile: Profile }) {
  const cls = "flex h-9 w-9 items-center justify-center text-bh-mute no-underline transition hover:text-bh-flare";
  return (
    <span className="flex items-center">
      {profile.githubUrl && (
        <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={cls}>
          <GithubIcon />
        </a>
      )}
      {profile.linkedinUrl && (
        <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={cls}>
          <LinkedinIcon />
        </a>
      )}
      {profile.email && (
        <a href={`mailto:${profile.email}`} aria-label="Enviar e-mail" className={cls}>
          <MailIcon />
        </a>
      )}
    </span>
  );
}

/** Retrato: a foto enviada pelo admin; se falhar, o retrato em ASCII; sem nada, as iniciais. */
function Portrait({ profile }: { profile: Profile }) {
  const [failed, setFailed] = useState(false);
  const src = profile.photoUrl || "/foto.jpg";
  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <figure className="m-0 border border-bh-line bg-bh-surface p-4">
      <div className="grid aspect-[4/5] w-full place-items-center overflow-hidden border border-bh-line bg-bh-void">
        {!failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={`Foto de ${profile.name}`}
            className="h-full w-full object-cover"
            onError={() => setFailed(true)}
          />
        ) : profile.photoAscii ? (
          <pre
            aria-label={`Retrato de ${profile.name} em ASCII`}
            className="overflow-hidden whitespace-pre font-code text-[3px] leading-[3px] text-bh-amber"
          >
            {profile.photoAscii}
          </pre>
        ) : (
          <span className="text-5xl font-medium text-bh-amber">{initials}</span>
        )}
      </div>
      <figcaption className="mt-3 font-code text-xs text-bh-mute">Fig. 1 — {profile.name}</figcaption>
    </figure>
  );
}

function sinceLabel(since: number, year: number) {
  const y = year - since;
  const span = y <= 0 ? "menos de 1 ano" : y === 1 ? "1 ano" : `${y} anos`;
  return `desde ${since} · ${span}`;
}

/** Tecnologias como chips só com o nome. O detalhe (desde quando e onde apareceu) abre ao tocar. */
function SkillsPanel({
  skills,
  projects,
  year,
  onOpenProject,
}: {
  skills: Skill[];
  projects: OrbitProject[];
  year: number;
  onOpenProject: (id: number) => void;
}) {
  const [aberta, setAberta] = useState<number | null>(null);
  if (skills.length === 0) return <p className="text-bh-mute">Nenhuma tecnologia cadastrada ainda.</p>;
  const grupos = SKILL_CATEGORIES.map((category) => ({
    category,
    items: skills
      .filter((s) => s.category === category)
      .map((skill) => ({ skill, used: projectsUsing(skill.name, projects) }))
      .sort(
        (a, b) =>
          b.used.length - a.used.length ||
          (a.skill.since ?? 9999) - (b.skill.since ?? 9999) ||
          b.skill.level - a.skill.level,
      ),
  })).filter((g) => g.items.length > 0);
  const atual = skills.find((s) => s.id === aberta) ?? null;
  const usadosAtual = atual ? projectsUsing(atual.name, projects) : [];

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
        {grupos.map(({ category, items }, gi) => (
          <Reveal as="section" key={category} delay={stagger(gi, 2)}>
            <h3 className="mb-3 font-code text-sm font-normal tracking-normal text-bh-amber">
              {SKILL_CATEGORY_LABELS[category]}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {items.map(({ skill, used }) => {
                const temDetalhe = Boolean(skill.since) || used.length > 0;
                return (
                  <li key={skill.id}>
                    {temDetalhe ? (
                      <button
                        type="button"
                        className={ds.chip}
                        aria-pressed={aberta === skill.id}
                        onClick={() => setAberta(aberta === skill.id ? null : skill.id)}
                      >
                        {skill.name}
                      </button>
                    ) : (
                      <span className={ds.tag}>{skill.name}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ))}
      </div>

      {/* Um único painel de detalhe, só aparece quando uma tecnologia está selecionada */}
      <div aria-live="polite" className="mt-10 min-h-[1px]">
        {atual && (
          <div className={`${ds.glass} flex max-w-prose flex-col gap-3 p-5`}>
            <p className="text-bh-flare">
              {atual.name}
              {atual.since && <span className={`${ds.metaAccent} ml-3`}>{sinceLabel(atual.since, year)}</span>}
            </p>
            {usadosAtual.length > 0 && (
              <ul className="flex flex-wrap items-center gap-1.5">
                <li className={ds.meta}>usada em</li>
                {usadosAtual.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => onOpenProject(p.id)} className={ds.btnLink}>
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const MAX_TAGS = 4;
const MAX_PROJETOS = 6;
const MAX_FAQS = 4;

/** Card enxuto: título, resumo de 2 linhas, até 4 tags e ações. O restante abre no drawer. */
function ProjectCard({ project, destacado, onOpen }: { project: OrbitProject; destacado: boolean; onOpen: () => void }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resumo = textoPlano(project.description);
  const tags = project.technologies.slice(0, MAX_TAGS);
  const extras = project.technologies.length - tags.length;
  const temMais = resumo.length > 120 || extras > 0 || /\n|https?:\/\//.test(project.description);
  return (
    <article id={`projeto-${project.id}`} className={`flex h-full scroll-mt-20 flex-col ${destacado ? ds.cardActive : ds.card}`}>
      {project.imageUrl && !imgFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.imageUrl}
          alt={`Imagem do projeto ${project.title}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="mb-5 h-44 w-full border border-bh-line bg-bh-void/50 object-contain"
        />
      )}
      <h3 className={`${ds.h3} mb-2`}>{project.title}</h3>
      <p className="line-clamp-2 text-sm leading-relaxed text-bh-text/85">{resumo}</p>
      {tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <li key={t} className={ds.tag}>
              {t}
            </li>
          ))}
          {extras > 0 && <li className={ds.tag}>+{extras}</li>}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6">
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={ds.btnPrimary}>
            Ver online
          </a>
        )}
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={ds.btnGhost}>
            GitHub
          </a>
        )}
        {temMais && (
          <button type="button" onClick={onOpen} aria-haspopup="dialog" className={ds.btnLink}>
            Detalhes
          </button>
        )}
      </div>
    </article>
  );
}

/** Drawer lateral com tudo do projeto. <dialog> nativo: foco preso, Esc fecha e o foco volta ao botão. */
function ProjectDrawer({ project, onClose }: { project: OrbitProject | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project && !d.open) {
      setImgFailed(false);
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!project && d.open) {
      d.close();
    }
  }, [project]);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="t-drawer"
      onClose={() => {
        document.documentElement.style.overflow = "";
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close(); // clique no fundo escurecido
      }}
      className="drawer m-0 ml-auto h-dvh max-h-dvh w-full max-w-[34rem] overflow-y-auto border-l border-bh-line bg-bh-void p-0 text-bh-text backdrop:bg-black/50"
    >
      {project && (
        <div className="p-6 md:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <h3 id="t-drawer" className={ds.h3}>
              {project.title}
            </h3>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Fechar detalhes"
              className="grid h-8 w-8 shrink-0 place-items-center border border-bh-line text-bh-flare transition hover:border-bh-amber"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          {project.imageUrl && !imgFailed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.imageUrl}
              alt={`Imagem do projeto ${project.title}`}
              onError={() => setImgFailed(true)}
              className="mb-6 h-auto max-h-72 w-full border border-bh-line bg-bh-surface object-contain"
            />
          )}
          <div className="space-y-4">
            {project.description.split(/\n{2,}/).map((p, k) => (
              <p key={k} className={`${ds.body} whitespace-pre-line`}>
                <Texto>{p}</Texto>
              </p>
            ))}
          </div>
          {project.technologies.length > 0 && (
            <>
              <p className={`${ds.meta} mb-2 mt-8`}>Tecnologias</p>
              <ul className="flex flex-wrap gap-1.5">
                {project.technologies.map((t) => (
                  <li key={t} className={ds.tag}>
                    {t}
                  </li>
                ))}
              </ul>
            </>
          )}
          {(project.liveUrl || project.githubUrl) && (
            <div className="mt-8 flex flex-wrap gap-2">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={ds.btnPrimary}>
                  Ver online
                </a>
              )}
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={ds.btnGhost}>
                  Código no GitHub
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

const MAX_TOPICOS = 3;

/** Item da timeline: período, cargo, lugar e até 3 tópicos; o que passar disso abre sob demanda. */
function TimelineItem({ t }: { t: TimelineEntry }) {
  const pontos = topicos(t.description);
  const visiveis = pontos.slice(0, MAX_TOPICOS);
  const extras = pontos.slice(MAX_TOPICOS);
  const Ponto = ({ children }: { children: string }) => (
    <li className="flex gap-3 text-sm leading-relaxed text-bh-text/85">
      <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-bh-mute" />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        <Texto>{children}</Texto>
      </span>
    </li>
  );
  return (
    <>
      <span aria-hidden className="absolute -left-[6px] top-1.5 h-[11px] w-[11px] border border-bh-ember bg-bh-void" />
      <p className={ds.metaAccent}>{t.period}</p>
      <h3 className={`${ds.h3} mb-1 mt-1`}>{t.title}</h3>
      <p className={ds.meta}>
        {t.place} · {t.kind}
      </p>
      {visiveis.length > 0 && (
        <ul className="mt-3 max-w-prose space-y-1.5">
          {visiveis.map((p, k) => (
            <Ponto key={k}>{p}</Ponto>
          ))}
        </ul>
      )}
      {extras.length > 0 && (
        <Mais
          className="mt-3"
          fechado={`mais ${extras.length} ${extras.length === 1 ? "detalhe" : "detalhes"}`}
          aberto="mostrar menos"
        >
          <ul className="mt-2 max-w-prose space-y-1.5">
            {extras.map((p, k) => (
              <Ponto key={k}>{p}</Ponto>
            ))}
          </ul>
        </Mais>
      )}
    </>
  );
}

function FaqPanel({ faqs }: { faqs: Faq[] }) {
  const [todas, setTodas] = useState(false);
  if (faqs.length === 0) return <p className="text-bh-mute">Nenhuma pergunta cadastrada ainda.</p>;
  const visiveis = todas ? faqs : faqs.slice(0, MAX_FAQS);
  return (
    <>
      <div className="border-b border-bh-line">
        {visiveis.map((f, i) => (
          <Reveal key={f.id} delay={stagger(i, 4, 60)} className="border-t border-bh-line">
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-bh-flare marker:hidden">
                <span>{f.question}</span>
                <span aria-hidden className="font-code text-bh-ember transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className={`${ds.body} mt-3 whitespace-pre-line`}>
                <Texto>{f.answer}</Texto>
              </p>
            </details>
          </Reveal>
        ))}
      </div>
      {faqs.length > MAX_FAQS && (
        <button type="button" onClick={() => setTodas((v) => !v)} aria-expanded={todas} className={`${ds.disclosure} mt-6`}>
          <span aria-hidden className="transition">{todas ? "−" : "+"}</span>
          {todas ? "Mostrar menos" : `Ver todas as ${faqs.length} perguntas`}
        </button>
      )}
    </>
  );
}
