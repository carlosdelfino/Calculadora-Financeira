/**
 * Operações de memória (STO, RCL e aritmética em registradores) da HP-12C.
 * Recebem o alvo já resolvido pelo motor: índice 0–19 (R0–R9, R.0–R.9) ou registrador financeiro.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { TvmVariable } from '../finance/TvmSolver';
import { expr, PREC, texNumber } from '../latex/TexBuilder';
import { TVM_SYMBOL } from '../latex/TvmTex';
import { CalculatorError } from '../model/CalculatorError';
import type { CommandContext } from './Command';
import { storeTvm } from './financial';

/** Alvo de STO/RCL. */
export type RegisterTarget = number | TvmVariable;

/** Operações aritméticas possíveis em STO. */
export type StoreOperator = '+' | '-' | '*' | '/';

/** Nome LaTeX do registrador (R_{3}, R_{.2} ou símbolo financeiro). */
function regName(target: RegisterTarget): string {
  if (typeof target !== 'number') return TVM_SYMBOL[target];
  return target < 10 ? `R_{${target}}` : `R_{.${target - 10}}`;
}

/** Valida o índice de registrador numérico. */
function assertRegister(target: number): void {
  if (!Number.isInteger(target) || target < 0 || target > 19) throw new CalculatorError(6, 'registrador inexistente');
}

/**
 * Armazena X no registrador (STO).
 * @param ctx Contexto.
 * @param target Registrador de destino.
 */
export function store(ctx: CommandContext, target: RegisterTarget): void {
  if (typeof target !== 'number') {
    storeTvm(ctx, target);
    return;
  }
  assertRegister(target);
  ctx.memory[target] = ctx.stack.x.value;
  ctx.stack.liftEnabled = true;
  ctx.log(`STO ${target < 10 ? target : '.' + (target - 10)}`, `${regName(target)} \\leftarrow ${texNumber(ctx.memory[target])}`);
}

/**
 * Recupera o registrador para X (RCL), elevando a pilha.
 * @param ctx Contexto.
 * @param target Registrador de origem.
 */
export function recall(ctx: CommandContext, target: RegisterTarget): void {
  let value: number;
  if (typeof target === 'number') {
    assertRegister(target);
    value = ctx.memory[target];
  } else value = ctx.fin[target];
  const symbolic = typeof target !== 'number';
  ctx.stack.pushResult(expr(value, symbolic ? regName(target) : texNumber(value), symbolic ? PREC.atom : value < 0 ? PREC.add : PREC.atom));
  ctx.log(`RCL ${typeof target === 'number' ? (target < 10 ? target : '.' + (target - 10)) : target}`, `X \\leftarrow ${regName(target)} = ${texNumber(value)}`);
}

/** Funções numéricas de cada operador de STO. */
const STORE_OPS: Record<StoreOperator, (r: number, x: number) => number> = {
  '+': (r, x) => r + x,
  '-': (r, x) => r - x,
  '*': (r, x) => r * x,
  '/': (r, x) => r / x,
};

/** Símbolos LaTeX dos operadores. */
const STORE_TEX: Record<StoreOperator, string> = { '+': '+', '-': '-', '*': '\\times', '/': '\\div' };

/**
 * Aritmética em registrador: R ← R op X (STO + n, etc.).
 * @param ctx Contexto.
 * @param op Operador.
 * @param target Registrador 0–19.
 * @throws CalculatorError(0) em divisão por zero.
 */
export function storeArithmetic(ctx: CommandContext, op: StoreOperator, target: number): void {
  assertRegister(target);
  const x = ctx.stack.x.value;
  if (op === '/' && x === 0) throw new CalculatorError(0, 'divisão por zero no registrador');
  const before = ctx.memory[target];
  ctx.memory[target] = STORE_OPS[op](before, x);
  ctx.stack.liftEnabled = true;
  ctx.log(`STO ${op} ${target}`, `${regName(target)} \\leftarrow ${texNumber(before)} ${STORE_TEX[op]} ${texNumber(x)} = ${texNumber(ctx.memory[target])}`);
}
