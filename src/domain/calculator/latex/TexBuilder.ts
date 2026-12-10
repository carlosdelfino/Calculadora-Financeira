/**
 * Construtor de expressões LaTeX para a pilha RPN.
 * Converte números para a notação brasileira em LaTeX e compõe expressões
 * respeitando precedência, para que o visor e a fita mostrem a fórmula
 * estruturada equivalente à sequência RPN digitada.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { StackItem } from '../model/types';

/** Precedências usadas na composição (quanto maior, mais forte a ligação). */
export const PREC = { add: 1, mul: 2, pow: 3, atom: 100 } as const;

/**
 * Tamanho máximo de uma expressão antes de ser colapsada no valor numérico.
 * Evita fórmulas ilegíveis no visor em cadeias longas; aumentar degrada a renderização MathJax.
 */
const MAX_TEX_LENGTH = 320;

/**
 * Formata um número em notação pt-BR para uso dentro de LaTeX
 * (milhar com ponto e decimal com `{,}` para não gerar espaço extra).
 * @param value Número a formatar.
 * @param maxFraction Máximo de casas decimais (padrão 6).
 * @returns Texto LaTeX, ex.: `1.234{,}56` ou `1{,}5\times10^{12}`.
 */
export function texNumber(value: number, maxFraction = 6): string {
  if (!Number.isFinite(value)) return '\\infty';
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-6)) {
    const [mant, exp] = value.toExponential(6).split('e');
    const m = String(Number(mant)).replace('.', '{,}');
    return `${m}\\times10^{${Number(exp)}}`;
  }
  const text = value.toLocaleString('pt-BR', { maximumFractionDigits: maxFraction, useGrouping: true });
  return text.replace(/,/g, '{,}');
}

/**
 * Cria um item da pilha a partir de um número literal.
 * Números negativos recebem precedência aditiva para serem parentizados quando necessário.
 * @param value Valor numérico.
 * @returns Item com expressão literal.
 */
export function literal(value: number): StackItem {
  return { value, tex: texNumber(value), prec: value < 0 ? PREC.add : PREC.atom };
}

/**
 * Cria um item com expressão simbólica arbitrária.
 * Se a expressão ficar longa demais, é colapsada no literal do valor.
 * @param value Valor numérico.
 * @param tex Expressão LaTeX.
 * @param prec Precedência da expressão.
 * @returns Item da pilha.
 */
export function expr(value: number, tex: string, prec: number): StackItem {
  return tex.length > MAX_TEX_LENGTH ? literal(value) : { value, tex, prec };
}

/**
 * Envolve a expressão em parênteses dimensionáveis quando a precedência for inferior ao mínimo.
 * @param item Item a envolver.
 * @param minPrec Precedência mínima para dispensar parênteses.
 * @returns Texto LaTeX.
 */
export function wrap(item: StackItem, minPrec: number): string {
  return item.prec < minPrec ? `\\left(${item.tex}\\right)` : item.tex;
}

/** Operadores binários suportados pela composição. */
export type BinaryOperator = '+' | '-' | '*' | '/' | '^';

/**
 * Compõe a expressão de uma operação binária `y op x`.
 * @param y Operando da esquerda (registrador Y).
 * @param x Operando da direita (registrador X).
 * @param op Operador.
 * @param value Valor já calculado.
 * @returns Novo item com a expressão composta.
 */
export function binary(y: StackItem, x: StackItem, op: BinaryOperator, value: number): StackItem {
  switch (op) {
    case '+':
      return expr(value, `${y.tex} + ${wrap(x, PREC.mul)}`, PREC.add);
    case '-':
      return expr(value, `${y.tex} - ${wrap(x, PREC.mul)}`, PREC.add);
    case '*':
      return expr(value, `${wrap(y, PREC.mul)} \\times ${wrap(x, PREC.mul)}`, PREC.mul);
    case '/':
      return expr(value, `\\frac{${y.tex}}{${x.tex}}`, PREC.atom);
    case '^':
      return expr(value, `{${wrap(y, PREC.atom)}}^{${x.tex}}`, PREC.pow);
  }
}

/**
 * Compõe uma função unária a partir de um modelo, onde `#` é substituído pelo argumento.
 * @param x Argumento.
 * @param template Modelo LaTeX, ex.: `\sqrt{#}` ou `\ln\left(#\right)`.
 * @param value Valor calculado.
 * @param prec Precedência do resultado (padrão átomo).
 * @param minArgPrec Precedência mínima do argumento antes de parentizar (padrão 0 = nunca).
 * @returns Novo item.
 */
export function unary(x: StackItem, template: string, value: number, prec: number = PREC.atom, minArgPrec = 0): StackItem {
  return expr(value, template.replace(/#/g, wrap(x, minArgPrec)), prec);
}

/**
 * Formata um número para o visor no estilo da HP-12C (FIX n ou científica), em pt-BR.
 * @param value Número.
 * @param decimals Casas decimais (0–9) ou `-1` para científica.
 * @returns Texto do visor, ex.: `-1.234,56` ou `1,234568 12`.
 */
export function displayNumber(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return value > 0 ? '9,999999 99' : '-9,999999 99';
  const abs = Math.abs(value);
  const useSci = decimals < 0 || (abs !== 0 && (abs >= 1e10 || abs < 10 ** -Math.max(decimals, 0) / 2));
  if (useSci && abs !== 0) {
    const [mant, exp] = value.toExponential(6).split('e');
    const sign = Number(exp) < 0 ? '-' : ' ';
    return `${mant.replace('.', ',')} ${sign}${String(Math.abs(Number(exp))).padStart(2, '0')}`.replace('  ', ' ');
  }
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: Math.max(decimals, 0),
    maximumFractionDigits: Math.max(decimals, 0),
  });
}
