/**
 * Localizador numérico de raízes por varredura + bissecção/secante.
 * Usado no cálculo de taxas (i e IRR), onde não há fórmula fechada; a varredura
 * prévia torna o método robusto a chutes iniciais ruins, ao custo de algumas avaliações.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/** Tolerância absoluta na variável (taxa decimal). 1e-12 garante 10 casas em percentual. */
const TOLERANCE = 1e-12;
/** Limite de iterações da bissecção; 200 cobre com folga intervalos de largura 10. */
const MAX_ITERATIONS = 200;

/**
 * Gera pontos de amostragem densos perto de zero (onde estão as taxas usuais) e esparsos longe.
 * @param lo Limite inferior.
 * @param hi Limite superior.
 * @returns Pontos ordenados.
 */
function samplePoints(lo: number, hi: number): number[] {
  const pts = new Set<number>([lo, hi, 0.1, 0.01, 0.001]);
  for (let k = -60; k <= 60; k++) {
    const v = Math.sign(k) * (Math.exp(Math.abs(k) / 8) - 1) * 0.001;
    if (v > lo && v < hi) pts.add(v);
  }
  return [...pts].sort((a, b) => a - b);
}

/**
 * Refina uma raiz por bissecção dentro de um intervalo com mudança de sinal.
 * @param f Função contínua.
 * @param a Extremo com f(a).
 * @param b Extremo com f(b) de sinal oposto.
 */
function bisect(f: (x: number) => number, a: number, b: number): number {
  let fa = f(a);
  for (let k = 0; k < MAX_ITERATIONS && b - a > TOLERANCE; k++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (fm === 0) return m;
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m;
      fa = fm;
    } else b = m;
  }
  return (a + b) / 2;
}

/**
 * Encontra a raiz de `f` mais próxima de 10 % dentro de [lo, hi].
 * @param f Função contínua no intervalo.
 * @param lo Limite inferior da busca.
 * @param hi Limite superior da busca.
 * @returns A raiz ou `null` se nenhuma mudança de sinal for encontrada.
 */
export function findRoot(f: (x: number) => number, lo: number, hi: number): number | null {
  const pts = samplePoints(lo, hi);
  const roots: number[] = [];
  let prev = pts[0];
  let fPrev = f(prev);
  for (const p of pts.slice(1)) {
    const fp = f(p);
    if (Number.isFinite(fPrev) && Number.isFinite(fp)) {
      if (fp === 0) roots.push(p);
      else if (Math.sign(fp) !== Math.sign(fPrev) && fPrev !== 0) roots.push(bisect(f, prev, p));
    }
    prev = p;
    fPrev = fp;
  }
  if (!roots.length) return null;
  return roots.reduce((best, r) => (Math.abs(r - 0.1) < Math.abs(best - 0.1) ? r : best));
}
