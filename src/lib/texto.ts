/**
 * Ajudas para deixar textos vindos do banco mais escaneáveis, sem mudar o que está salvo:
 * só quebram, resumem e escondem o que passar do essencial.
 */
const LINK_MD = /\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)/g;
const FIM_DE_FRASE = /(?<=[.!?])\s+(?=[A-ZÀ-Ú0-9"“])/;
const MARCADOR = /^\s*(?:[-•*–—]|\d+[.)])\s+/;

/** Texto sem links e sem quebras: serve para resumos com line-clamp. */
export function textoPlano(s: string): string {
  return s
    .replace(LINK_MD, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function linhas(s: string): string[] {
  return s
    .split(/\r?\n+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function frases(s: string): string[] {
  return s
    .split(FIM_DE_FRASE)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** Junta frases até `max` caracteres, para nenhum parágrafo passar de ~3 linhas. */
export function paragrafosCurtos(s: string, max = 200): string[] {
  const saida: string[] = [];
  for (const linha of linhas(s)) {
    let atual = "";
    for (const f of frases(linha)) {
      if (atual && atual.length + f.length + 1 > max) {
        saida.push(atual);
        atual = f;
      } else {
        atual = atual ? `${atual} ${f}` : f;
      }
    }
    if (atual) saida.push(atual);
  }
  return saida;
}

/** Tópicos de uma descrição: uma linha por tópico; se for um bloco só, uma frase por tópico. */
export function topicos(s: string): string[] {
  const ls = linhas(s);
  if (ls.length > 1) return ls.map((l) => l.replace(MARCADOR, ""));
  const unica = (ls[0] ?? "").replace(MARCADOR, "");
  return frases(unica);
}
