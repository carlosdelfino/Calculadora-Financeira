/**
 * Leiaute do teclado da HP-12C (4 linhas × 10 colunas) com as funções
 * primárias, douradas (f) e azuis (g) de cada tecla.
 * É a única fonte de verdade para o teclado da interface e para o motor resolver
 * qual comando executar conforme o prefixo ativo.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/** Função secundária de uma tecla (f ou g). */
export interface ShiftedFunction {
  /** Identificador do comando executado. */
  cmd: string;
  /** Rótulo impresso acima (f) ou na face inferior (g) da tecla. */
  label: string;
}

/** Categoria visual/comportamental da tecla. */
export type KeyKind = 'digit' | 'dot' | 'op' | 'fin' | 'f' | 'g' | 'sto' | 'rcl' | 'enter' | 'eex' | 'chs' | 'misc';

/** Definição de uma tecla física. */
export interface KeyDef {
  /** Identificador único da tecla (usado em `press`). */
  id: string;
  /** Rótulo principal (face da tecla). */
  label: string;
  kind: KeyKind;
  /** Comando primário (sem prefixo). Ausente em teclas tratadas pelo motor (dígitos, f, g, STO, RCL). */
  cmd?: string;
  f?: ShiftedFunction;
  g?: ShiftedFunction;
  /** Ocupa duas linhas (ENTER). */
  tall?: boolean;
  /** Rótulo acessível/descrição didática. */
  hint: string;
}

/** Atalho para declarar função deslocada. */
const s = (cmd: string, label: string): ShiftedFunction => ({ cmd, label });

/** Linhas do teclado, na ordem física da calculadora. `null` = espaço ocupado pelo ENTER. */
export const KEY_ROWS: ReadonlyArray<ReadonlyArray<KeyDef | null>> = [
  [
    { id: 'n', label: 'n', kind: 'fin', cmd: 'N', f: s('AMORT', 'AMORT'), g: s('N12', '12×'), hint: 'Número de períodos' },
    { id: 'i', label: 'i', kind: 'fin', cmd: 'I', f: s('INT', 'INT'), g: s('I12', '12÷'), hint: 'Taxa de juros por período (%)' },
    { id: 'PV', label: 'PV', kind: 'fin', cmd: 'PV', f: s('NPV', 'NPV'), g: s('CF0', 'CFo'), hint: 'Valor presente' },
    { id: 'PMT', label: 'PMT', kind: 'fin', cmd: 'PMT', f: s('RND', 'RND'), g: s('CFJ', 'CFj'), hint: 'Pagamento periódico' },
    { id: 'FV', label: 'FV', kind: 'fin', cmd: 'FV', f: s('IRR', 'IRR'), g: s('NJ', 'Nj'), hint: 'Valor futuro' },
    { id: 'CHS', label: 'CHS', kind: 'chs', cmd: 'CHS', g: s('DATE', 'DATE'), hint: 'Troca o sinal' },
    { id: '7', label: '7', kind: 'digit', g: s('BEG', 'BEG'), hint: 'Dígito 7' },
    { id: '8', label: '8', kind: 'digit', g: s('END', 'END'), hint: 'Dígito 8' },
    { id: '9', label: '9', kind: 'digit', g: s('MEM', 'MEM'), hint: 'Dígito 9' },
    { id: 'DIV', label: '÷', kind: 'op', cmd: 'DIV', hint: 'Divisão y ÷ x' },
  ],
  [
    { id: 'POW', label: 'yˣ', kind: 'op', cmd: 'POW', f: s('PRICE', 'PRICE'), g: s('SQRT', '√x'), hint: 'Potência y elevado a x' },
    { id: 'INV', label: '1/x', kind: 'op', cmd: 'INV', f: s('YTM', 'YTM'), g: s('EXP', 'eˣ'), hint: 'Inverso de x' },
    { id: 'PCT_T', label: '%T', kind: 'op', cmd: 'PCT_T', f: s('SL', 'SL'), g: s('LN', 'LN'), hint: 'Percentual de x sobre o total y' },
    { id: 'DELTA_PCT', label: 'Δ%', kind: 'op', cmd: 'DELTA_PCT', f: s('SOYD', 'SOYD'), g: s('FRAC', 'FRAC'), hint: 'Variação percentual de y para x' },
    { id: 'PCT', label: '%', kind: 'op', cmd: 'PCT', f: s('DB', 'DB'), g: s('INTG', 'INTG'), hint: 'x por cento de y' },
    { id: 'EEX', label: 'EEX', kind: 'eex', g: s('DDYS', 'ΔDYS'), hint: 'Digitar expoente de 10' },
    { id: '4', label: '4', kind: 'digit', g: s('DMY', 'D.MY'), hint: 'Dígito 4' },
    { id: '5', label: '5', kind: 'digit', g: s('MDY', 'M.DY'), hint: 'Dígito 5' },
    { id: '6', label: '6', kind: 'digit', g: s('WMEAN', 'x̄w'), hint: 'Dígito 6' },
    { id: 'MUL', label: '×', kind: 'op', cmd: 'MUL', g: s('SQUARE', 'x²'), hint: 'Multiplicação' },
  ],
  [
    { id: 'RS', label: 'R/S', kind: 'misc', cmd: 'RS', f: s('PR', 'P/R'), g: s('PSE', 'PSE'), hint: 'Executar/parar programa' },
    { id: 'SST', label: 'SST', kind: 'misc', cmd: 'SST', f: s('CLEAR_SIGMA', 'Σ'), g: s('BST', 'BST'), hint: 'Passo a passo' },
    { id: 'RDOWN', label: 'R↓', kind: 'misc', cmd: 'RDOWN', f: s('PRGM', 'PRGM'), g: s('GTO', 'GTO'), hint: 'Rola a pilha para baixo' },
    { id: 'SWAP', label: 'x≷y', kind: 'misc', cmd: 'SWAP', f: s('CLEAR_FIN', 'FIN'), g: s('XLEY', 'x≤y'), hint: 'Troca X e Y' },
    { id: 'CLX', label: 'CLx', kind: 'misc', cmd: 'CLX', f: s('CLEAR_REG', 'REG'), g: s('XEQ0', 'x=0'), hint: 'Zera X' },
    { id: 'ENTER', label: 'ENTER', kind: 'enter', cmd: 'ENTER', f: s('PREFIX', 'PREFIX'), g: s('LSTX', 'LSTx'), tall: true, hint: 'Copia X para Y' },
    { id: '1', label: '1', kind: 'digit', g: s('XHAT', 'x̂,r'), hint: 'Dígito 1' },
    { id: '2', label: '2', kind: 'digit', g: s('YHAT', 'ŷ,r'), hint: 'Dígito 2' },
    { id: '3', label: '3', kind: 'digit', g: s('FACT', 'n!'), hint: 'Dígito 3' },
    { id: 'SUB', label: '−', kind: 'op', cmd: 'SUB', g: s('BACKSPACE', '←'), hint: 'Subtração y − x' },
  ],
  [
    { id: 'ON', label: 'ON', kind: 'misc', cmd: 'ON', hint: 'Reinicia a calculadora' },
    { id: 'f', label: 'f', kind: 'f', hint: 'Prefixo das funções douradas' },
    { id: 'g', label: 'g', kind: 'g', hint: 'Prefixo das funções azuis' },
    { id: 'STO', label: 'STO', kind: 'sto', hint: 'Armazenar em registrador' },
    { id: 'RCL', label: 'RCL', kind: 'rcl', hint: 'Recuperar registrador' },
    null,
    { id: '0', label: '0', kind: 'digit', g: s('MEAN', 'x̄'), hint: 'Dígito 0' },
    { id: 'DOT', label: '.', kind: 'dot', f: s('SCI', 'SCI'), g: s('STDDEV', 's'), hint: 'Separador decimal' },
    { id: 'SIGMA', label: 'Σ+', kind: 'misc', cmd: 'SIGMA_PLUS', g: s('SIGMA_MINUS', 'Σ−'), hint: 'Acumula estatística' },
    { id: 'ADD', label: '+', kind: 'op', cmd: 'ADD', hint: 'Soma' },
  ],
];

/** Índice de teclas por id. */
export const KEY_INDEX: ReadonlyMap<string, KeyDef> = new Map(
  KEY_ROWS.flat()
    .filter((k): k is KeyDef => k !== null)
    .map((k) => [k.id, k]),
);

/**
 * Descobre a sequência de teclas que executa um comando (primário, f ou g).
 * @param cmd Identificador do comando, ex.: `NPV`.
 * @returns Ids das teclas, ex.: `['f', 'PV']`, ou `null` se não existir.
 */
export function keysForCommand(cmd: string): string[] | null {
  for (const key of KEY_INDEX.values()) {
    if (key.cmd === cmd) return [key.id];
    if (key.f?.cmd === cmd) return ['f', key.id];
    if (key.g?.cmd === cmd) return ['g', key.id];
  }
  return null;
}
