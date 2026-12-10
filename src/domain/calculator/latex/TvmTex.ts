/**
 * Geração das fórmulas LaTeX do Valor do Dinheiro no Tempo (TVM).
 * Produz a forma simbólica e a forma com valores substituídos de cada variável
 * calculada, para que o estudante veja exatamente qual equação a HP-12C resolveu.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { TvmVariable } from '../finance/TvmSolver';
import type { FinancialState } from '../model/types';
import { texNumber } from './TexBuilder';

/** Símbolos LaTeX de cada registrador financeiro. */
export const TVM_SYMBOL: Record<TvmVariable, string> = {
  n: 'n',
  i: 'i',
  pv: '\\mathrm{PV}',
  pmt: '\\mathrm{PMT}',
  fv: '\\mathrm{FV}',
};

/**
 * Formata um valor para substituição: números negativos entre parênteses.
 * @param v Valor.
 * @param digits Casas máximas.
 */
function val(v: number, digits = 6): string {
  const t = texNumber(v, digits);
  return v < 0 ? `\\left(${t}\\right)` : t;
}

/**
 * Preenche os marcadores `{PV}`, `{PMT}`, `{FV}`, `{i}` e `{n}` do modelo.
 * @param template Modelo LaTeX.
 * @param values Mapa marcador para texto.
 */
function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(PV|PMT|FV|i|n)\}/g, (_m, k: string) => values[k]);
}

/**
 * Seleciona o modelo da equação isolando a variável pedida.
 * @param variable Variável calculada.
 * @param s Estado (decide se exibe termos nulos e o fator BEGIN).
 */
function template(variable: TvmVariable, s: FinancialState): string {
  if (s.i === 0 && variable !== 'i') {
    const zero: Record<Exclude<TvmVariable, 'i'>, string> = {
      fv: '-\\left({PV} + {PMT}\\cdot {n}\\right)',
      pv: '-\\left({FV} + {PMT}\\cdot {n}\\right)',
      pmt: '-\\frac{{PV} + {FV}}{{n}}',
      n: '-\\frac{{PV} + {FV}}{{PMT}}',
    };
    return zero[variable];
  }
  const due = s.begin ? '\\left(1+{i}\\right)' : '';
  const growth = '\\left(1+{i}\\right)^{{n}}';
  const annuity = `\\frac{${growth}-1}{{i}}`;
  const pmtTerm = `{PMT}${due}${annuity}`;
  const models: Record<TvmVariable, string> = {
    fv: s.pmt === 0 ? `-{PV}${growth}` : s.pv === 0 ? `-${pmtTerm}` : `-\\left[{PV}${growth} + ${pmtTerm}\\right]`,
    pv: s.pmt === 0 ? `-\\frac{{FV}}{${growth}}` : `-\\frac{{FV} + ${pmtTerm}}{${growth}}`,
    pmt: `-\\frac{{PV}${growth} + {FV}}{${due}${annuity}}`,
    n: `\\frac{\\ln\\left(\\frac{{PMT}${due} - {FV}\\,{i}}{{PMT}${due} + {PV}\\,{i}}\\right)}{\\ln\\left(1+{i}\\right)}`,
    i: `{PV}${growth} + ${pmtTerm} + {FV} = 0`,
  };
  return models[variable];
}

/**
 * Gera a linha LaTeX completa do cálculo TVM: forma simbólica, substituída e resultado.
 * @param variable Variável calculada.
 * @param s Estado financeiro ANTES do cálculo (com os dados de entrada).
 * @param result Valor calculado.
 * @param exact Valor exato (apenas para n, quando arredondado).
 * @returns Linha LaTeX.
 */
export function tvmTex(variable: TvmVariable, s: FinancialState, result: number, exact?: number): string {
  const model = template(variable, s);
  const symbols = { PV: '\\mathrm{PV}', PMT: '\\mathrm{PMT}', FV: '\\mathrm{FV}', i: 'i', n: 'n' };
  const values = { PV: val(s.pv), PMT: val(s.pmt), FV: val(s.fv), i: val(s.i / 100, 8), n: val(s.n) };
  if (variable === 'i') {
    return `${fill(model, symbols)} \\;\\Rightarrow\\; i = ${texNumber(result, 8)}\\,\\%`;
  }
  const head = `${TVM_SYMBOL[variable]} = ${fill(model, symbols)} = ${fill(model, values)}`;
  if (variable === 'n' && exact !== undefined && exact !== result) {
    return `${head} = ${texNumber(exact, 6)} \\approx ${texNumber(result)}`;
  }
  return `${head} = ${texNumber(result)}`;
}
