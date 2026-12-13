"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * Entrada e saída suave ao rolar. Um único IntersectionObserver serve a todos os blocos.
 * - "in": visível; "below": ainda não chegou; "above": já passou (as duas esmaecem).
 * - Histerese: só aparece com 12% visível e só some quando sai por completo, então não pisca na borda.
 * - O servidor renderiza "in" (sem JS o conteúdo fica visível); o visual de cada estado está em globals.css.
 */
type Estado = "in" | "above" | "below";

const aplicadores = new WeakMap<Element, (e: Estado) => void>();
let observador: IntersectionObserver | null = null;

function obterObservador(): IntersectionObserver {
  if (observador) return observador;
  observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const aplicar = aplicadores.get(e.target);
        if (!aplicar) continue;
        const raiz = e.rootBounds;
        if (!e.isIntersecting) {
          aplicar(e.boundingClientRect.top < (raiz?.top ?? 0) ? "above" : "below");
          continue;
        }
        const alturaRaiz = raiz?.height ?? window.innerHeight;
        // blocos mais altos que a tela nunca chegam a 12% da própria altura: contam pela altura visível
        if (e.intersectionRatio >= 0.12 || e.intersectionRect.height >= alturaRaiz * 0.3) aplicar("in");
      }
    },
    { threshold: [0, 0.12, 0.25], rootMargin: "-6% 0px -6% 0px" },
  );
  return observador;
}

/** Atraso em cascata: 0, 75, 150 ms... e recomeça a cada `colunas` itens (uma linha do grid). */
export const stagger = (indice: number, colunas = 3, passo = 75) => (indice % colunas) * passo;

type Props = {
  as?: ElementType;
  /** Atraso (ms) só na entrada; a saída é imediata. */
  delay?: number;
  className?: string;
  children: ReactNode;
};

export function RevealOnScroll({ as: Tag = "div", delay = 0, className = "", children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [estado, setEstado] = useState<Estado>("in");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = obterObservador();
    aplicadores.set(el, setEstado);
    obs.observe(el);
    return () => {
      obs.unobserve(el);
      aplicadores.delete(el);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal={estado}
      className={`reveal ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
