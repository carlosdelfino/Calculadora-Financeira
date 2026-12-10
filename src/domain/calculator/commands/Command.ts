/**
 * Contrato dos comandos da calculadora (padrão Command, GoF).
 * Cada tecla/função resolvida pelo motor é um comando independente que manipula
 * o estado através de {@link CommandContext}; isso mantém o motor pequeno, evita
 * `switch` gigantes (complexidade ciclomática) e facilita testar cada função isoladamente.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { RpnStack } from '../engine/RpnStack';
import type { CashFlow, DateFormat, FinancialState } from '../model/types';

/** Estado e serviços expostos pelo motor aos comandos. */
export interface CommandContext {
  readonly stack: RpnStack;
  readonly fin: FinancialState;
  /** Registradores R0–R9 (0–9) e R.0–R.9 (10–19). */
  readonly memory: number[];
  cashFlows: CashFlow[];
  /** Casas decimais do visor (FIX) ou −1 para científica. */
  decimals: number;
  dateFormat: DateFormat;
  /** `true` se o comando anterior foi uma tecla financeira (n, i, PV, PMT, FV). */
  readonly financialChain: boolean;
  /** Marca o comando atual como financeiro, fazendo a próxima tecla TVM calcular. */
  markFinancial(): void;
  /**
   * Registra uma linha na fita educacional.
   * @param keys Teclas na notação HP-12C.
   * @param tex Fórmula LaTeX (sem delimitadores).
   * @param comment Comentário opcional.
   */
  log(keys: string, tex: string, comment?: string): void;
  /**
   * Define a fórmula estruturada exibida no visor gráfico.
   * @param title Título curto.
   * @param tex Fórmula LaTeX.
   */
  show(title: string, tex: string): void;
  /** Reinicia completamente a calculadora (ON / f REG). */
  resetAll(): void;
}

/** Um comando executável. Deve lançar `CalculatorError` sem alterar o estado em caso de falha. */
export type Command = (ctx: CommandContext) => void;

/** Mapa de comandos por identificador. */
export type CommandMap = Record<string, Command>;
