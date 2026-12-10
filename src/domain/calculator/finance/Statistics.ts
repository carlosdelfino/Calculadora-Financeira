/**
 * Estatística bivariada da HP-12C (Σ+, x̄, s, x̂, ŷ, x̄w).
 * Os acumuladores ficam nos registradores R1–R6, como na calculadora real:
 * R1 = n, R2 = Σx, R3 = Σx², R4 = Σy, R5 = Σy², R6 = Σxy.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { CalculatorError } from '../model/CalculatorError';

/** Índices dos registradores estatísticos. */
export const STAT_REG = { n: 1, sx: 2, sx2: 3, sy: 4, sy2: 5, sxy: 6 } as const;

/**
 * Acumula (ou remove, com `sign = −1`) um par (x, y).
 * @param mem Memória (mutada).
 * @param x Valor de X.
 * @param y Valor de Y.
 * @param sign 1 para Σ+, −1 para Σ−.
 * @returns Novo n.
 */
export function accumulate(mem: number[], x: number, y: number, sign: 1 | -1): number {
  mem[STAT_REG.n] += sign;
  mem[STAT_REG.sx] += sign * x;
  mem[STAT_REG.sx2] += sign * x * x;
  mem[STAT_REG.sy] += sign * y;
  mem[STAT_REG.sy2] += sign * y * y;
  mem[STAT_REG.sxy] += sign * x * y;
  return mem[STAT_REG.n];
}

/** Lê os acumuladores. */
function sums(mem: readonly number[]) {
  return { n: mem[STAT_REG.n], sx: mem[STAT_REG.sx], sx2: mem[STAT_REG.sx2], sy: mem[STAT_REG.sy], sy2: mem[STAT_REG.sy2], sxy: mem[STAT_REG.sxy] };
}

/**
 * Médias de x e y.
 * @throws CalculatorError(0) se n = 0.
 */
export function means(mem: readonly number[]): { mx: number; my: number } {
  const s = sums(mem);
  if (s.n === 0) throw new CalculatorError(0, 'não há dados acumulados com Σ+');
  return { mx: s.sx / s.n, my: s.sy / s.n };
}

/**
 * Desvios-padrão amostrais de x e y.
 * @throws CalculatorError(0) se n ≤ 1.
 */
export function stdDevs(mem: readonly number[]): { sx: number; sy: number } {
  const s = sums(mem);
  if (s.n <= 1) throw new CalculatorError(0, 'o desvio-padrão amostral exige ao menos 2 pontos');
  const vx = (s.n * s.sx2 - s.sx ** 2) / (s.n * (s.n - 1));
  const vy = (s.n * s.sy2 - s.sy ** 2) / (s.n * (s.n - 1));
  return { sx: Math.sqrt(Math.max(vx, 0)), sy: Math.sqrt(Math.max(vy, 0)) };
}

/**
 * Regressão linear y = a + b·x e coeficiente de correlação r.
 * @throws CalculatorError(0) se os dados forem degenerados.
 */
export function regression(mem: readonly number[]): { a: number; b: number; r: number } {
  const s = sums(mem);
  const dx = s.n * s.sx2 - s.sx ** 2;
  const dy = s.n * s.sy2 - s.sy ** 2;
  if (s.n < 2 || dx === 0) throw new CalculatorError(0, 'regressão exige ao menos 2 valores distintos de x');
  const b = (s.n * s.sxy - s.sx * s.sy) / dx;
  const a = (s.sy - b * s.sx) / s.n;
  const r = dy === 0 ? 0 : (s.n * s.sxy - s.sx * s.sy) / Math.sqrt(dx * dy);
  return { a, b, r };
}

/**
 * Média ponderada x̄w = Σxy / Σx (valor em Y, peso em X).
 * @throws CalculatorError(0) se Σx = 0.
 */
export function weightedMean(mem: readonly number[]): number {
  const s = sums(mem);
  if (s.sx === 0) throw new CalculatorError(0, 'a soma dos pesos (Σx) é zero');
  return s.sxy / s.sx;
}
