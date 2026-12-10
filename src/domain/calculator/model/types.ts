/**
 * Tipos do domínio da calculadora HP-12C educacional.
 * Reúne os contratos (Value Objects e DTOs) compartilhados entre o motor RPN,
 * os comandos e a camada de apresentação, evitando dependências circulares.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/**
 * Item da pilha RPN: valor numérico acompanhado da expressão LaTeX que o originou.
 * A expressão é o que permite ao visor mostrar a fórmula estruturada (ex.: `(3+4)\times 5`).
 */
export interface StackItem {
  /** Valor numérico em ponto flutuante IEEE-754. */
  readonly value: number;
  /** Expressão LaTeX que descreve a origem do valor. */
  readonly tex: string;
  /**
   * Precedência da expressão para decidir parênteses ao compor novas expressões.
   * Valores: 1 = aditiva, 2 = multiplicativa, 3 = potência, 100 = átomo.
   */
  readonly prec: number;
}

/** Registradores financeiros da HP-12C (n, i, PV, PMT, FV) e modo de pagamento. */
export interface FinancialState {
  n: number;
  /** Taxa de juros por período em percentual (ex.: 1,5 = 1,5 %). */
  i: number;
  pv: number;
  pmt: number;
  fv: number;
  /** `true` = pagamentos antecipados (BEGIN); `false` = postecipados (END). */
  begin: boolean;
}

/** Fluxo de caixa agrupado (valor e número de repetições consecutivas Nj). */
export interface CashFlow {
  amount: number;
  count: number;
}

/** Entrada da fita educacional: teclas pressionadas e a fórmula LaTeX resultante. */
export interface TapeEntry {
  /** Identificador sequencial único da entrada. */
  id: number;
  /** Teclas na notação da HP-12C (ex.: `f NPV`). */
  keys: string;
  /** Linha LaTeX (sem delimitadores) que representa a operação. */
  tex: string;
  /** Comentário opcional em texto puro. */
  comment?: string;
}

/** Fórmula exibida no visor gráfico após a última operação. */
export interface DisplayFormula {
  title: string;
  tex: string;
}

/** Formato de data ativo (D.MY ou M.DY). */
export type DateFormat = 'DMY' | 'MDY';

/** Prefixo pendente aguardando a próxima tecla. */
export type Prefix = 'f' | 'g' | 'STO' | 'RCL' | 'STO.' | 'RCL.' | 'STO+' | 'STO-' | 'STO*' | 'STO/' | null;

/** Instantâneo imutável do estado da calculadora consumido pela interface. */
export interface CalculatorSnapshot {
  /** Texto do visor (número formatado, entrada em digitação ou mensagem de erro). */
  display: string;
  x: StackItem;
  y: StackItem;
  z: StackItem;
  t: StackItem;
  lastX: number;
  /** Entrada em digitação, ou `null` se não houver. */
  entry: string | null;
  prefix: Prefix;
  error: string | null;
  fin: Readonly<FinancialState>;
  cashFlows: readonly CashFlow[];
  memory: readonly number[];
  /** Casas decimais exibidas (FIX) ou `-1` para notação científica. */
  decimals: number;
  dateFormat: DateFormat;
  formula: DisplayFormula | null;
}
