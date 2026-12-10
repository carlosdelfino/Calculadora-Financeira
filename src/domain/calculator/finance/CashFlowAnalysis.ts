/**
 * Análise de fluxos de caixa irregulares: VPL (NPV) e TIR (IRR).
 * Implementa as funções f NPV e f IRR da HP-12C sobre fluxos agrupados (CFj, Nj).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { CalculatorError } from '../model/CalculatorError';
import type { CashFlow } from '../model/types';
import { findRoot } from './RootFinder';

/**
 * Expande os fluxos agrupados em uma lista período a período.
 * @param flows Fluxos com repetições (o primeiro é CF0, sempre com count 1).
 * @returns Valores por período, índice = período.
 */
export function expandFlows(flows: readonly CashFlow[]): number[] {
  return flows.flatMap((f) => Array<number>(Math.max(1, Math.round(f.count))).fill(f.amount));
}

/**
 * Calcula o Valor Presente Líquido: VPL = Σ CFj / (1+i)^j.
 * @param flows Fluxos agrupados.
 * @param ratePercent Taxa de desconto por período em %.
 * @returns VPL.
 * @throws CalculatorError(5) se não houver fluxos ou a taxa for ≤ −100 %.
 */
export function npv(flows: readonly CashFlow[], ratePercent: number): number {
  if (!flows.length) throw new CalculatorError(5, 'informe os fluxos com CFo, CFj e Nj antes de NPV');
  const rate = ratePercent / 100;
  if (rate <= -1) throw new CalculatorError(5, 'a taxa i deve ser maior que −100 %');
  return expandFlows(flows).reduce((acc, cf, j) => acc + cf / Math.pow(1 + rate, j), 0);
}

/**
 * Calcula a Taxa Interna de Retorno: taxa que zera o VPL.
 * @param flows Fluxos agrupados (devem conter ao menos uma troca de sinal).
 * @returns TIR por período em %.
 * @throws CalculatorError(3) se não houver solução.
 */
export function irr(flows: readonly CashFlow[]): number {
  const values = expandFlows(flows);
  const hasPositive = values.some((v) => v > 0);
  const hasNegative = values.some((v) => v < 0);
  if (!hasPositive || !hasNegative) throw new CalculatorError(3, 'a TIR exige fluxos com sinais opostos (investimento e retorno)');
  const f = (r: number) => values.reduce((acc, cf, j) => acc + cf / Math.pow(1 + r, j), 0);
  const rate = findRoot(f, -0.9999, 10);
  if (rate === null) throw new CalculatorError(3, 'não foi encontrada TIR para os fluxos informados');
  return rate * 100;
}
