/**
 * Métodos de depreciação da HP-12C: linear (SL), soma dos dígitos (SOYD) e saldo decrescente (DB).
 * Entradas: PV = custo, FV = valor residual, n = vida útil, i = fator DB (%), X = ano j.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { CalculatorError } from '../model/CalculatorError';
import type { FinancialState } from '../model/types';

/** Métodos suportados. */
export type DepreciationMethod = 'SL' | 'SOYD' | 'DB';

/** Resultado: depreciação do ano e valor depreciável remanescente. */
export interface DepreciationResult {
  depreciation: number;
  remaining: number;
}

/** Valida vida útil e ano informado. */
function validate(s: FinancialState, year: number): void {
  if (s.n <= 0) throw new CalculatorError(5, 'a vida útil n deve ser positiva');
  if (!Number.isInteger(year) || year < 1 || year > s.n) throw new CalculatorError(5, 'o ano j (em X) deve ser inteiro entre 1 e n');
}

/**
 * Depreciação linear: D = (PV − FV) / n.
 * @param s Estado financeiro.
 * @param year Ano j.
 */
function straightLine(s: FinancialState, year: number): DepreciationResult {
  const d = (s.pv - s.fv) / s.n;
  return { depreciation: d, remaining: s.pv - s.fv - d * year };
}

/**
 * Soma dos dígitos dos anos: D_j = (PV − FV)·(n − j + 1) / [n(n+1)/2].
 * @param s Estado financeiro.
 * @param year Ano j.
 */
function sumOfYearsDigits(s: FinancialState, year: number): DepreciationResult {
  const sum = (s.n * (s.n + 1)) / 2;
  const base = s.pv - s.fv;
  let accumulated = 0;
  let d = 0;
  for (let j = 1; j <= year; j++) {
    d = (base * (s.n - j + 1)) / sum;
    accumulated += d;
  }
  return { depreciation: d, remaining: base - accumulated };
}

/**
 * Saldo decrescente: D_j = VC_{j−1}·(fator/n), limitado para não ficar abaixo de FV.
 * @param s Estado financeiro (i = fator, ex.: 200 para dupla taxa).
 * @param year Ano j.
 */
function decliningBalance(s: FinancialState, year: number): DepreciationResult {
  const rate = s.i / 100 / s.n;
  let book = s.pv;
  let d = 0;
  for (let j = 1; j <= year; j++) {
    d = Math.min(book * rate, Math.max(book - s.fv, 0));
    book -= d;
  }
  return { depreciation: d, remaining: book - s.fv };
}

/** Tabela de estratégias (padrão Strategy) indexada pelo método. */
const STRATEGIES: Record<DepreciationMethod, (s: FinancialState, year: number) => DepreciationResult> = {
  SL: straightLine,
  SOYD: sumOfYearsDigits,
  DB: decliningBalance,
};

/**
 * Calcula a depreciação do ano `year` pelo método escolhido.
 * @param method Método (SL, SOYD, DB).
 * @param s Estado financeiro.
 * @param year Ano j (1..n).
 * @returns Depreciação e valor remanescente a depreciar.
 * @throws CalculatorError(5) para parâmetros inválidos.
 */
export function depreciate(method: DepreciationMethod, s: FinancialState, year: number): DepreciationResult {
  validate(s, year);
  return STRATEGIES[method](s, year);
}
