/**
 * Motor da calculadora HP-12C educacional.
 * Recebe teclas, resolve prefixos (f, g, STO, RCL), conduz a digitação numérica
 * e delega as funções aos comandos (padrão Command). Notifica observadores
 * (padrão Observer) sobre mudanças de estado e novas linhas da fita LaTeX.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { LoggerFactory } from '../../../shared/logging/Logger';
import type { CommandContext, CommandMap } from '../commands/Command';
import { recall, store, storeArithmetic, type RegisterTarget, type StoreOperator } from '../commands/memory';
import type { TvmVariable } from '../finance/TvmSolver';
import { displayNumber, literal, texNumber } from '../latex/TexBuilder';
import { CalculatorError } from '../model/CalculatorError';
import type { CalculatorSnapshot, CashFlow, DateFormat, DisplayFormula, FinancialState, Prefix, TapeEntry } from '../model/types';
import { KEY_INDEX, type KeyDef } from './KeyLayout';
import { NumberEntry } from './NumberEntry';
import { RpnStack } from './RpnStack';

const log = LoggerFactory.get('Hp12cEngine.ts');

/** Quantidade de registradores de memória (R0–R9 e R.0–R.9). */
const MEMORY_SIZE = 20;

/** Teclas financeiras aceitas como alvo de STO/RCL. */
const FIN_TARGET: Record<string, TvmVariable> = { n: 'n', i: 'i', PV: 'pv', PMT: 'pmt', FV: 'fv' };
/** Teclas de operação aceitas após STO. */
const STO_OPERATOR: Record<string, Prefix> = { ADD: 'STO+', SUB: 'STO-', MUL: 'STO*', DIV: 'STO/' };

/** Observador de estado. */
export type SnapshotListener = (snapshot: CalculatorSnapshot) => void;
/** Observador da fita. */
export type TapeListener = (entry: TapeEntry) => void;

/** Estado financeiro inicial. */
const initialFin = (): FinancialState => ({ n: 0, i: 0, pv: 0, pmt: 0, fv: 0, begin: false });

/**
 * Motor RPN com estado completo da calculadora.
 * Implementa {@link CommandContext} para que os comandos manipulem o estado
 * sem conhecer teclas, prefixos ou observadores.
 */
export class Hp12cEngine implements CommandContext {
  stack = new RpnStack();
  fin: FinancialState = initialFin();
  memory: number[] = Array<number>(MEMORY_SIZE).fill(0);
  cashFlows: CashFlow[] = [];
  decimals = 2;
  dateFormat: DateFormat = 'DMY';
  financialChain = false;

  private prefix: Prefix = null;
  private entry: NumberEntry | null = null;
  private error: string | null = null;
  private formula: DisplayFormula | null = null;
  private chainNext = false;
  private tapeId = 0;
  private snapshot: CalculatorSnapshot | null = null;
  private readonly listeners = new Set<SnapshotListener>();
  private readonly tapeListeners = new Set<TapeListener>();

  /**
   * @param commands Mapa de comandos injetado (permite estender/substituir funções).
   */
  constructor(private readonly commands: CommandMap) {}

  // ---------------------------------------------------------------- Observer

  /**
   * Inscreve um observador de estado.
   * @returns Função para cancelar a inscrição.
   */
  subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Inscreve um observador da fita LaTeX.
   * @returns Função para cancelar a inscrição.
   */
  subscribeTape(listener: TapeListener): () => void {
    this.tapeListeners.add(listener);
    return () => this.tapeListeners.delete(listener);
  }

  /** @returns Instantâneo imutável e memorizado do estado atual. */
  getSnapshot(): CalculatorSnapshot {
    this.snapshot ??= {
      display: this.error ?? this.entry?.text ?? displayNumber(this.stack.x.value, this.decimals),
      x: this.stack.x,
      y: this.stack.y,
      z: this.stack.z,
      t: this.stack.t,
      lastX: this.stack.lastX.value,
      entry: this.entry?.text ?? null,
      prefix: this.prefix,
      error: this.error,
      fin: { ...this.fin },
      cashFlows: this.cashFlows.map((c) => ({ ...c })),
      memory: [...this.memory],
      decimals: this.decimals,
      dateFormat: this.dateFormat,
      formula: this.formula,
    };
    return this.snapshot;
  }

  // ---------------------------------------------------------- CommandContext

  /** @inheritdoc */
  markFinancial(): void {
    this.chainNext = true;
  }

  /** @inheritdoc */
  log(keys: string, tex: string, comment?: string): void {
    const entry: TapeEntry = { id: ++this.tapeId, keys, tex, comment };
    this.tapeListeners.forEach((l) => l(entry));
  }

  /** @inheritdoc */
  show(title: string, tex: string): void {
    this.formula = { title, tex };
  }

  /** @inheritdoc */
  resetAll(): void {
    this.stack.clear();
    this.fin = initialFin();
    this.memory = Array<number>(MEMORY_SIZE).fill(0);
    this.cashFlows = [];
    this.decimals = 2;
    this.dateFormat = 'DMY';
    this.entry = null;
    this.prefix = null;
    this.formula = null;
  }

  // ------------------------------------------------------------------ Teclas

  /**
   * Processa o pressionamento de uma tecla.
   * Qualquer tecla apaga uma mensagem de erro pendente (como na HP-12C).
   * @param keyId Identificador da tecla (ver {@link KEY_INDEX}).
   */
  press(keyId: string): void {
    const key = KEY_INDEX.get(keyId);
    if (!key) {
      log.warn('press', 'tecla desconhecida ignorada', { keyId });
      return;
    }
    log.debug('press', 'tecla pressionada', { keyId, prefix: this.prefix });
    if (this.error) {
      this.error = null;
      this.prefix = null;
    } else {
      this.dispatchSafely(key);
    }
    this.changed();
  }

  /**
   * Executa a tecla capturando erros de domínio e convertendo-os em "Error n".
   * @param key Tecla.
   */
  private dispatchSafely(key: KeyDef): void {
    try {
      this.dispatch(key);
    } catch (err) {
      this.prefix = null;
      this.financialChain = false;
      if (err instanceof CalculatorError) {
        this.error = `Error ${err.code}`;
        log.warn('dispatchSafely', 'erro de domínio', { keyId: key.id, code: err.code, detail: err.detail });
        this.log(key.label, `\\text{Error ${err.code}}`, err.detail);
      } else {
        this.error = 'Error 0';
        log.error('dispatchSafely', 'falha inesperada no comando', { keyId: key.id, message: (err as Error).message });
        this.log(key.label, '\\text{Error 0}', 'Falha inesperada; operação não concluída.');
      }
    }
  }

  /**
   * Resolve a tecla conforme o prefixo ativo.
   * @param key Tecla pressionada.
   */
  private dispatch(key: KeyDef): void {
    const prefix = this.prefix;
    this.prefix = null;
    if (prefix === 'f') return this.handleF(key);
    if (prefix === 'g') return this.handleG(key);
    if (prefix) return this.handleRegisterPrefix(prefix, key);
    return this.handlePlain(key);
  }

  /** Trata tecla sem prefixo. */
  private handlePlain(key: KeyDef): void {
    const entryActions: Partial<Record<KeyDef['kind'], () => void>> = {
      digit: () => this.withEntry((e) => e.digit(key.id)),
      dot: () => this.withEntry((e) => e.dot()),
      eex: () => this.withEntry((e) => e.eex()),
      f: () => this.setPrefix('f'),
      g: () => this.setPrefix('g'),
      sto: () => this.setPrefix('STO'),
      rcl: () => this.setPrefix('RCL'),
    };
    const action = entryActions[key.kind];
    if (action) return action();
    if (key.kind === 'chs' && this.entry) {
      this.entry.chs();
      this.syncEntry();
    } else if (key.cmd) this.run(key.cmd);
  }

  /** Trata tecla após o prefixo f (dígito = FIX). */
  private handleF(key: KeyDef): void {
    if (key.kind === 'digit') {
      this.finishEntry();
      this.decimals = Number(key.id);
      this.log(`f ${key.id}`, `\\text{FIX ${key.id}: exibir ${key.id} casas decimais}`);
      return;
    }
    if (key.kind === 'f' || key.kind === 'g') return this.setPrefix(key.kind);
    if (key.f?.cmd === 'PREFIX' || !key.f) return;
    this.run(key.f.cmd);
  }

  /** Trata tecla após o prefixo g (← apaga dígito durante a digitação). */
  private handleG(key: KeyDef): void {
    if (key.kind === 'f' || key.kind === 'g') return this.setPrefix(key.kind);
    if (!key.g) return;
    if (key.g.cmd === 'BACKSPACE') return this.backspace();
    this.run(key.g.cmd);
  }

  /** Trata a tecla seguinte a STO, RCL, STO., RCL. ou STO op. */
  private handleRegisterPrefix(prefix: Exclude<Prefix, 'f' | 'g' | null>, key: KeyDef): void {
    this.finishEntry();
    this.chainNext = false;
    const isDigit = key.kind === 'digit';
    const target: RegisterTarget | undefined = isDigit ? Number(key.id) + (prefix.endsWith('.') ? 10 : 0) : FIN_TARGET[key.id];
    if (prefix === 'STO' && STO_OPERATOR[key.id]) return this.setPrefix(STO_OPERATOR[key.id]);
    if ((prefix === 'STO' || prefix === 'RCL') && key.kind === 'dot') return this.setPrefix(`${prefix}.`);
    if (target === undefined || (!isDigit && prefix.length > 3)) return;
    if (prefix.startsWith('RCL')) recall(this, target);
    else if (prefix.length === 4 && prefix !== 'STO.') storeArithmetic(this, prefix[3] as StoreOperator, target as number);
    else store(this, target);
    this.financialChain = this.chainNext;
  }

  /** Define um prefixo pendente, encerrando a digitação. */
  private setPrefix(prefix: Prefix): void {
    if (prefix !== 'f' && prefix !== 'g') this.finishEntry();
    this.prefix = prefix;
  }

  /**
   * Executa um comando do mapa, encerrando a digitação e atualizando a cadeia financeira.
   * @param cmd Identificador do comando.
   * @throws CalculatorError(9) se o comando não existir.
   */
  private run(cmd: string): void {
    const command = this.commands[cmd];
    if (!command) throw new CalculatorError(9, `comando ${cmd} não disponível`);
    this.finishEntry();
    this.chainNext = false;
    command(this);
    this.financialChain = this.chainNext;
    log.debug('run', 'comando executado', { cmd, x: this.stack.x.value });
  }

  // --------------------------------------------------------- Digitação

  /**
   * Garante um buffer de digitação ativo (elevando a pilha se necessário) e aplica a edição.
   * @param edit Edição a aplicar no buffer.
   */
  private withEntry(edit: (e: NumberEntry) => void): void {
    if (!this.entry) {
      if (this.stack.liftEnabled) this.stack.push(this.stack.x);
      this.entry = new NumberEntry();
      this.stack.liftEnabled = true;
    }
    this.financialChain = false;
    edit(this.entry);
    this.syncEntry();
  }

  /** Copia o valor em digitação para X. */
  private syncEntry(): void {
    if (this.entry) this.stack.x = literal(this.entry.value);
  }

  /** Encerra a digitação, fixando X como literal. */
  private finishEntry(): void {
    if (!this.entry) return;
    this.stack.x = literal(this.entry.value);
    this.entry = null;
  }

  /** Apaga o último dígito (g ←) ou zera X fora da digitação. */
  private backspace(): void {
    if (this.entry && this.entry.backspace()) return this.syncEntry();
    this.entry = null;
    this.stack.x = literal(0);
    this.stack.liftEnabled = false;
  }

  /** Invalida o instantâneo e notifica observadores. */
  private changed(): void {
    this.snapshot = null;
    const snap = this.getSnapshot();
    this.listeners.forEach((l) => l(snap));
  }

  /**
   * Exibe no visor gráfico uma fórmula vinda do catálogo (sem alterar a pilha).
   * @param title Título da fórmula.
   * @param tex Fórmula LaTeX.
   */
  presentFormula(title: string, tex: string): void {
    this.formula = { title, tex };
    log.info('presentFormula', 'fórmula transportada para o visor', { title });
    this.changed();
  }

  /**
   * Coloca um valor externo em X (ex.: resultado do editor LaTeX), elevando a pilha.
   * @param value Valor numérico.
   * @param tex Expressão LaTeX de origem (registrada na fita).
   */
  pushValue(value: number, tex: string): void {
    this.finishEntry();
    this.error = null;
    this.stack.pushResult(literal(value));
    this.financialChain = false;
    this.log('editor', `X \\leftarrow ${tex} \\;\\Rightarrow\\; X = ${texNumber(value)}`);
    log.info('pushValue', 'valor do editor enviado para X', { value });
    this.changed();
  }

  /**
   * Carrega valores diretamente nos registradores financeiros (usado pelo catálogo de fórmulas).
   * @param values Valores parciais de n, i, PV, PMT, FV e modo BEGIN.
   */
  loadFinancial(values: Partial<FinancialState>): void {
    Object.assign(this.fin, values);
    log.info('loadFinancial', 'registradores carregados pelo catálogo', values);
    this.changed();
  }
}
