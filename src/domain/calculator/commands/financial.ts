/**
 * Comandos financeiros da HP-12C: TVM (n, i, PV, PMT, FV), 12×, 12÷,
 * fluxos de caixa (CFo, CFj, Nj, NPV, IRR), AMORT e INT.
 * Segue a regra da calculadora: a tecla TVM armazena X, exceto quando pressionada
 * logo após outra tecla financeira, caso em que calcula a variável.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { amortize, simpleInterest } from '../finance/Amortization';
import { expandFlows, irr, npv } from '../finance/CashFlowAnalysis';
import { roundNLikeHp, solveFv, solveI, solveNExact, solvePmt, solvePv, type TvmVariable } from '../finance/TvmSolver';
import { expr, literal, PREC, texNumber } from '../latex/TexBuilder';
import { TVM_SYMBOL, tvmTex } from '../latex/TvmTex';
import { CalculatorError } from '../model/CalculatorError';
import type { CommandContext, CommandMap } from './Command';

/** Rótulos de tecla de cada variável TVM. */
const TVM_KEY: Record<TvmVariable, string> = { n: 'n', i: 'i', pv: 'PV', pmt: 'PMT', fv: 'FV' };

/** Solucionadores por variável (padrão Strategy). */
const SOLVERS: Record<TvmVariable, (ctx: CommandContext) => { value: number; exact?: number }> = {
  fv: (ctx) => ({ value: solveFv(ctx.fin) }),
  pv: (ctx) => ({ value: solvePv(ctx.fin) }),
  pmt: (ctx) => ({ value: solvePmt(ctx.fin) }),
  i: (ctx) => ({ value: solveI(ctx.fin) }),
  n: (ctx) => {
    const exact = solveNExact(ctx.fin);
    return { value: roundNLikeHp(exact), exact };
  },
};

/**
 * Armazena X no registrador financeiro.
 * @param ctx Contexto.
 * @param variable Registrador.
 */
export function storeTvm(ctx: CommandContext, variable: TvmVariable): void {
  ctx.fin[variable] = ctx.stack.x.value;
  ctx.stack.liftEnabled = true;
  const unit = variable === 'i' ? '\\,\\%' : '';
  ctx.log(TVM_KEY[variable], `${TVM_SYMBOL[variable]} \\leftarrow ${texNumber(ctx.fin[variable], 8)}${unit}`);
}

/**
 * Calcula a variável TVM, coloca o resultado em X e no registrador.
 * @param ctx Contexto.
 * @param variable Variável a calcular.
 */
function computeTvm(ctx: CommandContext, variable: TvmVariable): void {
  const before = { ...ctx.fin };
  const { value, exact } = SOLVERS[variable](ctx);
  ctx.fin[variable] = value;
  ctx.stack.pushResult(expr(value, TVM_SYMBOL[variable], PREC.atom));
  const tex = tvmTex(variable, before, value, exact);
  const comment = variable === 'n' && exact !== value ? 'A HP-12C arredonda n para cima (parcela final completa).' : undefined;
  ctx.log(TVM_KEY[variable], tex, comment);
  ctx.show(`Cálculo de ${TVM_KEY[variable]}`, tex);
}

/**
 * Fábrica de comandos TVM com a regra armazenar/calcular.
 * @param variable Variável associada à tecla.
 */
function tvmCommand(variable: TvmVariable) {
  return (ctx: CommandContext) => {
    if (ctx.financialChain) computeTvm(ctx, variable);
    else storeTvm(ctx, variable);
    ctx.markFinancial();
  };
}

/** Exige que já exista CF0 para comandos de fluxo. */
function requireFlows(ctx: CommandContext): void {
  if (ctx.cashFlows.length === 0) ctx.cashFlows.push({ amount: 0, count: 1 });
}

/** Monta o somatório do VPL com valores (até 6 termos). */
function npvTerms(ctx: CommandContext): string {
  const values = expandFlows(ctx.cashFlows);
  const rate = texNumber(ctx.fin.i / 100, 8);
  const terms = values.slice(0, 6).map((cf, j) => {
    const c = cf < 0 ? `\\left(${texNumber(cf)}\\right)` : texNumber(cf);
    return j === 0 ? c : `\\frac{${c}}{\\left(1+${rate}\\right)^{${j}}}`;
  });
  return terms.join(' + ') + (values.length > 6 ? ' + \\cdots' : '');
}

/** Comandos de fluxo de caixa, amortização e juros simples. */
const cashFlowCommands: CommandMap = {
  CF0: (ctx) => {
    const amount = ctx.stack.x.value;
    ctx.cashFlows = [{ amount, count: 1 }];
    ctx.fin.n = 0;
    ctx.memory[0] = amount;
    ctx.stack.liftEnabled = true;
    ctx.log('g CFo', `CF_{0} \\leftarrow ${texNumber(amount)}`);
  },
  CFJ: (ctx) => {
    requireFlows(ctx);
    if (ctx.cashFlows.length > 80) throw new CalculatorError(6, 'limite de fluxos de caixa atingido');
    const amount = ctx.stack.x.value;
    ctx.cashFlows.push({ amount, count: 1 });
    ctx.fin.n = ctx.cashFlows.length - 1;
    if (ctx.fin.n < ctx.memory.length) ctx.memory[ctx.fin.n] = amount;
    ctx.stack.liftEnabled = true;
    ctx.log('g CFj', `CF_{${ctx.fin.n}} \\leftarrow ${texNumber(amount)}`);
  },
  NJ: (ctx) => {
    const count = ctx.stack.x.value;
    if (ctx.cashFlows.length < 2) throw new CalculatorError(6, 'Nj deve seguir um CFj');
    if (!Number.isInteger(count) || count < 1 || count > 99) throw new CalculatorError(6, 'Nj deve ser inteiro entre 1 e 99');
    ctx.cashFlows[ctx.cashFlows.length - 1].count = count;
    ctx.stack.liftEnabled = true;
    ctx.log('g Nj', `N_{${ctx.fin.n}} \\leftarrow ${count}`, `O fluxo CF${ctx.fin.n} se repete ${count} vezes.`);
  },
  NPV: (ctx) => {
    const value = npv(ctx.cashFlows, ctx.fin.i);
    ctx.fin.pv = value;
    ctx.stack.pushResult(expr(value, '\\mathrm{NPV}', PREC.atom));
    const tex = `\\mathrm{NPV} = \\sum_{j=0}^{n} \\frac{CF_j}{(1+i)^{j}} = ${npvTerms(ctx)} = ${texNumber(value)}`;
    ctx.log('f NPV', tex);
    ctx.show('Valor Presente Líquido', tex);
  },
  IRR: (ctx) => {
    const value = irr(ctx.cashFlows);
    ctx.fin.i = value;
    ctx.stack.pushResult(expr(value, '\\mathrm{IRR}', PREC.atom));
    const tex = `\\sum_{j=0}^{n} \\frac{CF_j}{(1+\\mathrm{IRR})^{j}} = 0 \\;\\Rightarrow\\; \\mathrm{IRR} = ${texNumber(value, 8)}\\,\\%`;
    ctx.log('f IRR', tex);
    ctx.show('Taxa Interna de Retorno', tex);
  },
  AMORT: (ctx) => {
    const p = ctx.stack.x.value;
    const r = amortize(ctx.fin, p, ctx.decimals);
    ctx.fin.pv = r.balance;
    ctx.fin.n = r.n;
    ctx.stack.lastX = ctx.stack.x;
    ctx.stack.z = literal(p);
    ctx.stack.y = literal(r.principal);
    ctx.stack.x = literal(r.interest);
    ctx.stack.liftEnabled = true;
    const tex = `J_{${p}} = \\sum_{k} -\\mathrm{SD}_{k-1}\\cdot i = ${texNumber(r.interest)},\\quad A = \\sum_{k} (\\mathrm{PMT} - J_k) = ${texNumber(r.principal)},\\quad \\mathrm{SD} = ${texNumber(r.balance)}`;
    ctx.log('f AMORT', tex, 'X = juros, Y = amortização, PV = saldo devedor.');
    ctx.show('Amortização', tex);
  },
  INT: (ctx) => {
    const r = simpleInterest(ctx.fin);
    const pv = ctx.fin.pv;
    ctx.stack.push(literal(r.interest365));
    ctx.stack.push(literal(-pv));
    ctx.stack.push(literal(r.interest360));
    ctx.stack.liftEnabled = true;
    const tex = `J = -\\mathrm{PV}\\cdot i\\cdot\\frac{n}{360} = ${texNumber(r.interest360)} \\quad\\left(\\text{base 365: } ${texNumber(r.interest365)}\\right)`;
    ctx.log('f INT', tex, 'Pressione + para somar o principal (montante).');
    ctx.show('Juros simples', tex);
  },
  N12: (ctx) => {
    const v = ctx.stack.x.value * 12;
    ctx.fin.n = v;
    ctx.stack.replaceX(literal(v));
    ctx.markFinancial();
    ctx.log('g 12×', `n = 12 \\times ${texNumber(v / 12)} = ${texNumber(v)}`);
  },
  I12: (ctx) => {
    const v = ctx.stack.x.value / 12;
    ctx.fin.i = v;
    ctx.stack.replaceX(literal(v));
    ctx.markFinancial();
    ctx.log('g 12÷', `i = \\frac{${texNumber(v * 12)}}{12} = ${texNumber(v, 8)}\\,\\%`);
  },
};

/** Todos os comandos financeiros. */
export const financialCommands: CommandMap = {
  N: tvmCommand('n'),
  I: tvmCommand('i'),
  PV: tvmCommand('pv'),
  PMT: tvmCommand('pmt'),
  FV: tvmCommand('fv'),
  ...cashFlowCommands,
};
