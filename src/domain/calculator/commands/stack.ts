/**
 * Comandos de manipulação da pilha RPN e de configuração do visor.
 * ENTER, CLx, R↓, x≷y, LSTx, CHS, FIX/SCI, BEG/END, formatos de data e limpezas.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { expr, literal, PREC, texNumber, wrap } from '../latex/TexBuilder';
import type { CommandContext, CommandMap } from './Command';

/** Formata o conteúdo da pilha como matriz LaTeX (T, Z, Y, X) para fins didáticos. */
function stackTex(ctx: CommandContext): string {
  const { t, z, y, x } = ctx.stack;
  return `\\begin{array}{r|l} T & ${texNumber(t.value)} \\\\ Z & ${texNumber(z.value)} \\\\ Y & ${texNumber(y.value)} \\\\ X & ${texNumber(x.value)} \\end{array}`;
}

/**
 * Cria um comando de limpeza que zera um conjunto de estados.
 * @param keys Teclas.
 * @param comment Descrição do que foi limpo.
 * @param action Ação de limpeza.
 */
function clearCommand(keys: string, comment: string, action: (ctx: CommandContext) => void) {
  return (ctx: CommandContext) => {
    action(ctx);
    ctx.log(keys, `\\text{${comment}}`);
    ctx.show(keys, `\\text{${comment}}`);
  };
}

/** Comandos de pilha e configuração. */
export const stackCommands: CommandMap = {
  ENTER: (ctx) => {
    ctx.stack.push(ctx.stack.x);
    ctx.stack.liftEnabled = false;
    ctx.log('ENTER', `Y \\leftarrow ${ctx.stack.y.tex}`);
    ctx.show('ENTER', stackTex(ctx));
  },
  CLX: (ctx) => {
    ctx.stack.x = literal(0);
    ctx.stack.liftEnabled = false;
    ctx.log('CLx', 'X \\leftarrow 0');
  },
  RDOWN: (ctx) => {
    ctx.stack.rollDown();
    ctx.log('R↓', '\\text{rolagem da pilha para baixo}');
    ctx.show('R↓', stackTex(ctx));
  },
  SWAP: (ctx) => {
    ctx.stack.swap();
    ctx.log('x≷y', 'X \\leftrightarrow Y');
    ctx.show('x≷y', stackTex(ctx));
  },
  LSTX: (ctx) => {
    ctx.stack.pushResult(ctx.stack.lastX);
    ctx.log('g LSTx', `X \\leftarrow \\text{LAST X} = ${texNumber(ctx.stack.x.value)}`);
  },
  CHS: (ctx) => {
    const { x } = ctx.stack;
    const result = expr(-x.value, `-${wrap(x, PREC.mul)}`, PREC.add);
    ctx.stack.x = result;
    ctx.stack.liftEnabled = true;
    ctx.log('CHS', `${result.tex} = ${texNumber(result.value)}`);
    ctx.show('Troca de sinal', `${result.tex} = ${texNumber(result.value)}`);
  },
  SCI: (ctx) => {
    ctx.decimals = -1;
    ctx.log('f .', '\\text{notação científica}');
  },
  BEG: (ctx) => {
    ctx.fin.begin = true;
    ctx.log('g BEG', '\\text{pagamentos antecipados (BEGIN): } s = 1');
  },
  END: (ctx) => {
    ctx.fin.begin = false;
    ctx.log('g END', '\\text{pagamentos postecipados (END): } s = 0');
  },
  DMY: (ctx) => {
    ctx.dateFormat = 'DMY';
    ctx.log('g D.MY', '\\text{formato de data D.MY (dia.mêsano)}');
  },
  MDY: (ctx) => {
    ctx.dateFormat = 'MDY';
    ctx.log('g M.DY', '\\text{formato de data M.DY (mês.diaano)}');
  },
  CLEAR_FIN: clearCommand('f FIN', 'registradores financeiros zerados', (ctx) => {
    Object.assign(ctx.fin, { n: 0, i: 0, pv: 0, pmt: 0, fv: 0 });
    ctx.cashFlows = [];
  }),
  CLEAR_SIGMA: clearCommand('f Σ', 'registradores estatísticos e pilha zerados', (ctx) => {
    for (let r = 1; r <= 6; r++) ctx.memory[r] = 0;
    ctx.stack.clear();
  }),
  CLEAR_REG: clearCommand('f REG', 'todos os registradores zerados', (ctx) => {
    const { decimals, dateFormat, fin } = ctx;
    const begin = fin.begin;
    ctx.resetAll();
    Object.assign(ctx, { decimals, dateFormat });
    ctx.fin.begin = begin;
  }),
  ON: clearCommand('ON', 'calculadora reiniciada', (ctx) => ctx.resetAll()),
};
