/**
 * Comandos aritméticos, percentuais e matemáticos da HP-12C.
 * Cada comando calcula o resultado, compõe a expressão LaTeX correspondente
 * e registra na fita a forma algébrica da operação RPN executada.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { binary, expr, literal, PREC, texNumber, unary, wrap, type BinaryOperator } from '../latex/TexBuilder';
import { CalculatorError } from '../model/CalculatorError';
import type { StackItem } from '../model/types';
import type { CommandContext, CommandMap } from './Command';

/**
 * Publica o resultado na fita e no visor no formato `expressão = valor`.
 * @param ctx Contexto.
 * @param keys Teclas.
 * @param title Título exibido no visor.
 * @param item Resultado.
 */
function publish(ctx: CommandContext, keys: string, title: string, item: StackItem): void {
  const tex = item.tex === texNumber(item.value) ? item.tex : `${item.tex} = ${texNumber(item.value)}`;
  ctx.log(keys, tex);
  ctx.show(title, tex);
}

/**
 * Fábrica de comandos binários `y op x` que derrubam a pilha.
 * @param op Operador para compor a expressão.
 * @param keys Rótulo da tecla.
 * @param title Nome da operação.
 * @param fn Cálculo numérico.
 * @param guard Validação opcional, lança `CalculatorError`.
 */
function binaryCommand(
  op: BinaryOperator,
  keys: string,
  title: string,
  fn: (y: number, x: number) => number,
  guard?: (y: number, x: number) => void,
) {
  return (ctx: CommandContext) => {
    const { x, y } = ctx.stack;
    guard?.(y.value, x.value);
    const result = binary(y, x, op, fn(y.value, x.value));
    ctx.stack.collapse(result);
    publish(ctx, keys, title, result);
  };
}

/**
 * Fábrica de comandos unários aplicados a X.
 * @param keys Rótulo da tecla.
 * @param title Nome da função.
 * @param template Modelo LaTeX com `#` para o argumento.
 * @param fn Cálculo numérico.
 * @param options Precedência do resultado, precedência mínima do argumento e validação.
 */
function unaryCommand(
  keys: string,
  title: string,
  template: string,
  fn: (x: number) => number,
  options: { prec?: number; argPrec?: number; guard?: (x: number) => void } = {},
) {
  return (ctx: CommandContext) => {
    const { x } = ctx.stack;
    options.guard?.(x.value);
    const result = unary(x, template, fn(x.value), options.prec, options.argPrec);
    ctx.stack.replaceX(result);
    publish(ctx, keys, title, result);
  };
}

/**
 * Fábrica de comandos percentuais: mantêm Y e substituem X (comportamento da HP-12C).
 * @param keys Rótulo da tecla.
 * @param title Nome.
 * @param tex Gera a expressão a partir de Y e X.
 * @param fn Cálculo numérico.
 * @param guard Validação opcional.
 */
function percentCommand(
  keys: string,
  title: string,
  tex: (y: StackItem, x: StackItem) => string,
  fn: (y: number, x: number) => number,
  guard?: (y: number) => void,
) {
  return (ctx: CommandContext) => {
    const { x, y } = ctx.stack;
    guard?.(y.value);
    const result = expr(fn(y.value, x.value), tex(y, x), PREC.mul);
    ctx.stack.replaceX(result);
    publish(ctx, keys, title, result);
  };
}

/** Rejeita base zero em percentuais relativos a Y. */
const nonZeroBase = (y: number) => {
  if (y === 0) throw new CalculatorError(0, 'o valor base em Y não pode ser zero');
};

/** Calcula n! para inteiros não negativos (até 69, limite da HP-12C). */
function factorial(x: number): number {
  if (!Number.isInteger(x) || x < 0 || x > 69) throw new CalculatorError(0, 'n! exige inteiro entre 0 e 69');
  let r = 1;
  for (let k = 2; k <= x; k++) r *= k;
  return r;
}

/** Comandos aritméticos e matemáticos indexados por identificador. */
export const arithmeticCommands: CommandMap = {
  ADD: binaryCommand('+', '+', 'Soma', (y, x) => y + x),
  SUB: binaryCommand('-', '−', 'Subtração', (y, x) => y - x),
  MUL: binaryCommand('*', '×', 'Multiplicação', (y, x) => y * x),
  DIV: binaryCommand('/', '÷', 'Divisão', (y, x) => y / x, (_y, x) => {
    if (x === 0) throw new CalculatorError(0, 'divisão por zero');
  }),
  POW: binaryCommand('^', 'yˣ', 'Potência', (y, x) => Math.pow(y, x), (y, x) => {
    if (y < 0 && !Number.isInteger(x)) throw new CalculatorError(0, 'base negativa com expoente fracionário');
    if (y === 0 && x < 0) throw new CalculatorError(0, 'zero elevado a expoente negativo');
  }),
  INV: unaryCommand('1/x', 'Inverso', '\\frac{1}{#}', (x) => 1 / x, {
    guard: (x) => {
      if (x === 0) throw new CalculatorError(0, 'inverso de zero');
    },
  }),
  SQRT: unaryCommand('g √x', 'Raiz quadrada', '\\sqrt{#}', Math.sqrt, {
    guard: (x) => {
      if (x < 0) throw new CalculatorError(0, 'raiz quadrada de número negativo');
    },
  }),
  SQUARE: unaryCommand('g x²', 'Quadrado', '{#}^{2}', (x) => x * x, { prec: PREC.pow, argPrec: PREC.atom }),
  EXP: unaryCommand('g eˣ', 'Exponencial', 'e^{#}', Math.exp, { prec: PREC.pow }),
  LN: unaryCommand('g LN', 'Logaritmo natural', '\\ln\\left(#\\right)', Math.log, {
    guard: (x) => {
      if (x <= 0) throw new CalculatorError(0, 'logaritmo de número não positivo');
    },
  }),
  FRAC: unaryCommand('g FRAC', 'Parte fracionária', '\\operatorname{frac}\\left(#\\right)', (x) => x - Math.trunc(x)),
  INTG: unaryCommand('g INTG', 'Parte inteira', '\\operatorname{int}\\left(#\\right)', Math.trunc),
  FACT: unaryCommand('g n!', 'Fatorial', '#!', factorial, { argPrec: PREC.atom }),
  PCT: percentCommand('%', 'Percentual', (y, x) => `\\frac{${y.tex} \\times ${wrap(x, PREC.mul)}}{100}`, (y, x) => (y * x) / 100),
  DELTA_PCT: percentCommand(
    'Δ%',
    'Variação percentual',
    (y, x) => `\\frac{${x.tex} - ${wrap(y, PREC.mul)}}{${y.tex}} \\times 100`,
    (y, x) => ((x - y) / y) * 100,
    nonZeroBase,
  ),
  PCT_T: percentCommand('%T', 'Percentual do total', (y, x) => `\\frac{${x.tex}}{${y.tex}} \\times 100`, (y, x) => (x / y) * 100, nonZeroBase),
  RND: (ctx) => {
    const d = Math.max(ctx.decimals, 0);
    const value = Math.round(ctx.stack.x.value * 10 ** d) / 10 ** d;
    const result = literal(value);
    ctx.stack.replaceX(result);
    publish(ctx, 'f RND', 'Arredondamento', expr(value, `\\operatorname{round}_{${d}}\\left(${ctx.stack.lastX.tex}\\right)`, PREC.atom));
  },
};
