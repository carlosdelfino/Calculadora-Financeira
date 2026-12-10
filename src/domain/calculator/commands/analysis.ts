/**
 * Comandos de estatística, depreciação e calendário da HP-12C,
 * além do tratamento uniforme das funções não implementadas nesta versão educacional.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { addDays, daysBetween } from '../finance/Dates';
import { depreciate, type DepreciationMethod } from '../finance/Depreciation';
import { accumulate, means, regression, stdDevs, weightedMean } from '../finance/Statistics';
import { literal, texNumber } from '../latex/TexBuilder';
import { CalculatorError } from '../model/CalculatorError';
import type { CommandContext, CommandMap } from './Command';

/** Fórmulas didáticas de cada método de depreciação. */
const DEPRECIATION_TEX: Record<DepreciationMethod, string> = {
  SL: 'D = \\frac{\\mathrm{PV} - \\mathrm{FV}}{n}',
  SOYD: 'D_j = \\left(\\mathrm{PV} - \\mathrm{FV}\\right)\\frac{n - j + 1}{\\frac{n(n+1)}{2}}',
  DB: 'D_j = VC_{j-1}\\cdot\\frac{\\text{fator}}{n}',
};

/**
 * Fábrica de comandos de depreciação (X = ano j).
 * @param method Método.
 * @param keys Teclas.
 */
function depreciationCommand(method: DepreciationMethod, keys: string) {
  return (ctx: CommandContext) => {
    const year = ctx.stack.x.value;
    const r = depreciate(method, ctx.fin, year);
    ctx.stack.lastX = ctx.stack.x;
    ctx.stack.y = literal(r.remaining);
    ctx.stack.x = literal(r.depreciation);
    ctx.stack.liftEnabled = true;
    const tex = `${DEPRECIATION_TEX[method]} \\;\\Rightarrow\\; D_{${year}} = ${texNumber(r.depreciation)},\\quad \\text{a depreciar} = ${texNumber(r.remaining)}`;
    ctx.log(keys, tex, 'X = depreciação do ano, Y = valor remanescente a depreciar.');
    ctx.show(`Depreciação ${method}`, tex);
  };
}

/**
 * Fábrica de comandos estatísticos que colocam dois resultados (Y e X).
 * @param keys Teclas.
 * @param title Título.
 * @param compute Retorna [valor de Y, valor de X, LaTeX].
 */
function pairCommand(keys: string, title: string, compute: (ctx: CommandContext) => [number, number, string]) {
  return (ctx: CommandContext) => {
    const [yv, xv, tex] = compute(ctx);
    ctx.stack.lastX = ctx.stack.x;
    ctx.stack.pushResult(literal(yv));
    ctx.stack.push(literal(xv));
    ctx.log(keys, tex);
    ctx.show(title, tex);
  };
}

/**
 * Fábrica de comandos estatísticos que acumulam/removem pares.
 * @param sign 1 (Σ+) ou −1 (Σ−).
 */
function sigmaCommand(sign: 1 | -1) {
  return (ctx: CommandContext) => {
    const { x, y } = ctx.stack;
    const n = accumulate(ctx.memory, x.value, y.value, sign);
    ctx.stack.lastX = x;
    ctx.stack.x = literal(n);
    ctx.stack.liftEnabled = false;
    ctx.log(sign > 0 ? 'Σ+' : 'g Σ−', `(x, y) = (${texNumber(x.value)},\\ ${texNumber(y.value)}) \\;\\Rightarrow\\; n = ${n}`);
  };
}

/**
 * Cria comando para função não implementada, informando o usuário.
 * @param keys Teclas.
 */
function notImplemented(keys: string) {
  return () => {
    throw new CalculatorError(9, `a função ${keys} não está disponível nesta versão educacional`);
  };
}

/** Comandos de estatística, depreciação e datas. */
export const analysisCommands: CommandMap = {
  SIGMA_PLUS: sigmaCommand(1),
  SIGMA_MINUS: sigmaCommand(-1),
  MEAN: pairCommand('g x̄', 'Médias', (ctx) => {
    const { mx, my } = means(ctx.memory);
    return [my, mx, `\\bar{x} = \\frac{\\sum x}{n} = ${texNumber(mx)},\\quad \\bar{y} = \\frac{\\sum y}{n} = ${texNumber(my)}`];
  }),
  STDDEV: pairCommand('g s', 'Desvios-padrão', (ctx) => {
    const { sx, sy } = stdDevs(ctx.memory);
    return [sy, sx, `s_x = \\sqrt{\\frac{n\\sum x^2 - (\\sum x)^2}{n(n-1)}} = ${texNumber(sx)},\\quad s_y = ${texNumber(sy)}`];
  }),
  XHAT: pairCommand('g x̂,r', 'Estimativa de x', (ctx) => {
    const { a, b, r } = regression(ctx.memory);
    if (b === 0) throw new CalculatorError(0, 'inclinação nula: x não pode ser estimado');
    const xh = (ctx.stack.x.value - a) / b;
    return [r, xh, `\\hat{x} = \\frac{y - a}{b} = ${texNumber(xh)},\\quad r = ${texNumber(r)}`];
  }),
  YHAT: pairCommand('g ŷ,r', 'Estimativa de y', (ctx) => {
    const { a, b, r } = regression(ctx.memory);
    const yh = a + b * ctx.stack.x.value;
    return [r, yh, `\\hat{y} = a + b\\,x = ${texNumber(a)} + ${texNumber(b)}\\cdot ${texNumber(ctx.stack.x.value)} = ${texNumber(yh)},\\quad r = ${texNumber(r)}`];
  }),
  WMEAN: (ctx) => {
    const v = weightedMean(ctx.memory);
    ctx.stack.pushResult(literal(v));
    const tex = `\\bar{x}_w = \\frac{\\sum x\\,y}{\\sum x} = ${texNumber(v)}`;
    ctx.log('g x̄w', tex);
    ctx.show('Média ponderada', tex);
  },
  SL: depreciationCommand('SL', 'f SL'),
  SOYD: depreciationCommand('SOYD', 'f SOYD'),
  DB: depreciationCommand('DB', 'f DB'),
  DATE: (ctx) => {
    const { x, y } = ctx.stack;
    const r = addDays(y.value, x.value, ctx.dateFormat);
    ctx.stack.collapse(literal(r.value));
    const p = r.parts;
    const tex = `\\text{data} + ${texNumber(x.value)}\\text{ dias} = ${String(p.day).padStart(2, '0')}/${String(p.month).padStart(2, '0')}/${p.year}\\ (\\text{${r.weekday}})`;
    ctx.log('g DATE', tex);
    ctx.show('Data', tex);
  },
  DDYS: (ctx) => {
    const { x, y } = ctx.stack;
    const r = daysBetween(y.value, x.value, ctx.dateFormat);
    ctx.stack.lastX = x;
    ctx.stack.y = literal(r.days360);
    ctx.stack.x = literal(r.actual);
    ctx.stack.liftEnabled = true;
    const tex = `\\Delta\\text{dias} = ${r.actual}\\ \\text{(reais)},\\quad ${r.days360}\\ \\text{(base 30/360)}`;
    ctx.log('g ΔDYS', tex);
    ctx.show('Dias entre datas', tex);
  },
  PRICE: notImplemented('f PRICE'),
  YTM: notImplemented('f YTM'),
  PR: notImplemented('f P/R'),
  PRGM: notImplemented('f PRGM'),
  RS: notImplemented('R/S'),
  SST: notImplemented('SST'),
  PSE: notImplemented('g PSE'),
  BST: notImplemented('g BST'),
  GTO: notImplemented('g GTO'),
  XLEY: notImplemented('g x≤y'),
  XEQ0: notImplemented('g x=0'),
  MEM: notImplemented('g MEM'),
};
