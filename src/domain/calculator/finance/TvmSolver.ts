/**
 * Solucionador de Valor do Dinheiro no Tempo (TVM) da HP-12C.
 * Resolve a equação fundamental para qualquer uma das cinco variáveis
 * (n, i, PV, PMT, FV) usando a convenção de sinais de fluxo de caixa da HP-12C.
 *
 * Equação: PV·(1+i)^n + (1+i·s)·PMT·[((1+i)^n − 1)/i] + FV = 0, com s = 1 (BEGIN) ou 0 (END).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { CalculatorError } from '../model/CalculatorError';
import type { FinancialState } from '../model/types';
import { findRoot } from './RootFinder';

/** Variáveis da equação TVM. */
export type TvmVariable = 'n' | 'i' | 'pv' | 'pmt' | 'fv';

/** Taxas (decimais) abaixo deste módulo são tratadas como zero para evitar divisão instável. */
const ZERO_RATE = 1e-12;

/**
 * Fator de acumulação de série uniforme ((1+i)^n − 1)/i, com limite n quando i → 0.
 * @param rate Taxa decimal por período.
 * @param n Número de períodos.
 */
export function annuityFactor(rate: number, n: number): number {
  return Math.abs(rate) < ZERO_RATE ? n : (Math.pow(1 + rate, n) - 1) / rate;
}

/**
 * Avalia o lado esquerdo da equação TVM (resíduo). Zero indica solução.
 * @param s Estado financeiro, com `i` em percentual.
 * @param rate Taxa decimal a usar (permite variar `i` no cálculo da taxa).
 */
export function tvmResidual(s: FinancialState, rate = s.i / 100): number {
  const growth = Math.pow(1 + rate, s.n);
  const due = s.begin ? 1 + rate : 1;
  return s.pv * growth + due * s.pmt * annuityFactor(rate, s.n) + s.fv;
}

/** Garante que a taxa seja maior que −100 %, condição de existência da equação. */
function assertRate(rate: number): void {
  if (rate <= -1) throw new CalculatorError(5, 'a taxa i deve ser maior que −100 %');
}

/**
 * Calcula FV a partir de n, i, PV e PMT.
 * @param s Estado financeiro.
 * @returns Valor futuro (sinal oposto ao do capital aplicado).
 */
export function solveFv(s: FinancialState): number {
  const rate = s.i / 100;
  assertRate(rate);
  return -(s.pv * Math.pow(1 + rate, s.n) + (s.begin ? 1 + rate : 1) * s.pmt * annuityFactor(rate, s.n));
}

/**
 * Calcula PV a partir de n, i, PMT e FV.
 * @param s Estado financeiro.
 * @returns Valor presente.
 */
export function solvePv(s: FinancialState): number {
  const rate = s.i / 100;
  assertRate(rate);
  return -(s.fv + (s.begin ? 1 + rate : 1) * s.pmt * annuityFactor(rate, s.n)) / Math.pow(1 + rate, s.n);
}

/**
 * Calcula PMT a partir de n, i, PV e FV.
 * @param s Estado financeiro.
 * @returns Pagamento periódico.
 * @throws CalculatorError(5) se n = 0 (série sem pagamentos).
 */
export function solvePmt(s: FinancialState): number {
  const rate = s.i / 100;
  assertRate(rate);
  const factor = (s.begin ? 1 + rate : 1) * annuityFactor(rate, s.n);
  if (factor === 0) throw new CalculatorError(5, 'n deve ser diferente de zero para calcular PMT');
  return -(s.pv * Math.pow(1 + rate, s.n) + s.fv) / factor;
}

/**
 * Calcula n (exato, sem arredondamento) a partir de i, PV, PMT e FV.
 * @param s Estado financeiro.
 * @returns Número de períodos fracionário.
 * @throws CalculatorError(5) se não houver solução real.
 */
export function solveNExact(s: FinancialState): number {
  const rate = s.i / 100;
  assertRate(rate);
  if (Math.abs(rate) < ZERO_RATE) {
    if (s.pmt === 0) throw new CalculatorError(5, 'com i = 0 e PMT = 0 não há como determinar n');
    return -(s.pv + s.fv) / s.pmt;
  }
  const a = (s.begin ? 1 + rate : 1) * s.pmt;
  const ratio = (a - s.fv * rate) / (a + s.pv * rate);
  if (!(ratio > 0)) throw new CalculatorError(5, 'sinais de PV, PMT e FV incoerentes: n não existe');
  const n = Math.log(ratio) / Math.log(1 + rate);
  if (!Number.isFinite(n) || n <= 0) throw new CalculatorError(5, 'n resultante não é positivo; revise os sinais');
  return n;
}

/**
 * Arredonda n como a HP-12C: para cima, exceto se a parte fracionária for menor que 0,005.
 * @param n Valor exato.
 * @returns Número inteiro de períodos.
 */
export function roundNLikeHp(n: number): number {
  const frac = n - Math.floor(n);
  return frac < 0.005 ? Math.floor(n) : Math.ceil(n);
}

/**
 * Calcula a taxa i (percentual) por busca numérica de raiz.
 * @param s Estado financeiro.
 * @returns Taxa por período em %.
 * @throws CalculatorError(5) se não houver mudança de sinal (sem solução).
 */
export function solveI(s: FinancialState): number {
  if (s.n <= 0) throw new CalculatorError(5, 'n deve ser positivo para calcular i');
  const rate = findRoot((r) => tvmResidual(s, r), -0.9999, 10);
  if (rate === null) throw new CalculatorError(5, 'não existe taxa que satisfaça os valores informados (verifique os sinais)');
  return rate * 100;
}
