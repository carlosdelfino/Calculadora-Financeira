/**
 * Amortização (f AMORT) e juros simples (f INT) da HP-12C.
 * Separa os cálculos puros dos comandos para permitir testes isolados.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { CalculatorError } from '../model/CalculatorError';
import type { FinancialState } from '../model/types';

/** Resultado de uma amortização de `p` parcelas. */
export interface AmortizationResult {
  /** Total de juros pagos nas parcelas (sinal do PMT). */
  interest: number;
  /** Total de principal amortizado (sinal do PMT). */
  principal: number;
  /** Saldo devedor remanescente (novo PV). */
  balance: number;
  /** Novo valor de n (parcelas já amortizadas acumuladas). */
  n: number;
}

/**
 * Amortiza `p` parcelas como a HP-12C: juros de cada período arredondados às casas do visor.
 * @param s Estado financeiro (usa i, PV, PMT, n, begin).
 * @param p Quantidade de parcelas a amortizar (inteiro positivo).
 * @param decimals Casas decimais usadas no arredondamento dos juros (FIX atual).
 * @returns Juros, principal e saldo.
 * @throws CalculatorError(5) se p não for inteiro positivo.
 */
export function amortize(s: FinancialState, p: number, decimals: number): AmortizationResult {
  if (!Number.isInteger(p) || p <= 0) throw new CalculatorError(5, 'o número de parcelas a amortizar deve ser inteiro positivo');
  const rate = s.i / 100;
  const factor = 10 ** Math.max(decimals, 0);
  const round = (v: number) => Math.round(v * factor) / factor;
  let balance = s.pv;
  let interest = 0;
  let principal = 0;
  for (let k = 1; k <= p; k++) {
    const isFirstBegin = s.begin && s.n + k === 1;
    const int = isFirstBegin ? 0 : round(-balance * rate);
    const prin = s.pmt - int;
    interest += int;
    principal += prin;
    balance += prin;
  }
  return { interest, principal, balance, n: s.n + p };
}

/** Resultado do cálculo de juros simples. */
export interface SimpleInterestResult {
  /** Juros na base comercial (ano de 360 dias). */
  interest360: number;
  /** Juros na base civil (ano de 365 dias). */
  interest365: number;
}

/**
 * Juros simples da HP-12C: n = dias, i = taxa anual %, PV = principal.
 * @param s Estado financeiro.
 * @returns Juros nas bases 360 e 365, com sinal oposto ao PV.
 */
export function simpleInterest(s: FinancialState): SimpleInterestResult {
  const base = -s.pv * (s.i / 100) * s.n;
  return { interest360: base / 360, interest365: base / 365 };
}
