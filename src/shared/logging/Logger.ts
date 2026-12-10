/**
 * Logger estruturado da aplicação.
 * Centraliza a emissão de logs no formato exigido pelo projeto
 * `[YYYY-MM-DD HH:MM:SS] [arquivo:função:linha] nível mensagem - parâmetros`,
 * permitindo depuração, auditoria e validação PDCL sem espalhar `console.*` pelo código.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/** Níveis de log em ordem crescente de severidade. */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/** Peso numérico de cada nível, usado para filtrar mensagens abaixo do mínimo configurado. */
const LEVEL_WEIGHT: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

/** Destino de escrita dos logs (injetável para testes). */
export interface LogSink {
  write(level: LogLevel, line: string): void;
}

/** Sink padrão que escreve no console do navegador/Node. */
const consoleSink: LogSink = {
  write(level, line) {
    // eslint-disable-next-line no-console
    (level === 'debug' ? console.debug : console[level])(line);
  },
};

/**
 * Formata uma data no padrão `YYYY-MM-DD HH:MM:SS` (horário local).
 * @param date Data a formatar.
 * @returns Texto formatado.
 */
function formatTimestamp(date: Date): string {
  const p = (v: number) => String(v).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`;
}

/**
 * Tenta extrair a linha do chamador a partir da pilha de execução.
 * Em builds minificados a linha pode não ser significativa; nesse caso retorna `?`.
 * @returns Número da linha ou `?`.
 */
function callerLine(): string {
  const stack = new Error().stack?.split('\n') ?? [];
  const frame = stack[4] ?? '';
  const match = /:(\d+):\d+\)?$/.exec(frame.trim());
  return match ? match[1] : '?';
}

/**
 * Serializa parâmetros de contexto de forma segura (sem lançar em referências circulares).
 * @param params Pares chave/valor relevantes à operação. Nunca inclua segredos.
 * @returns Texto `chave=valor` separado por vírgulas.
 */
function formatParams(params?: Record<string, unknown>): string {
  if (!params) return '';
  const parts = Object.entries(params).map(([k, v]) => {
    try {
      return `${k}=${typeof v === 'string' ? v : JSON.stringify(v)}`;
    } catch {
      return `${k}=[unserializable]`;
    }
  });
  return parts.length ? ` - ${parts.join(', ')}` : '';
}

/**
 * Logger com escopo (arquivo) fixo.
 * Cada módulo obtém sua instância via {@link LoggerFactory.get}, informando o nome do arquivo.
 */
export class Logger {
  /**
   * @param file Nome do arquivo/módulo que emite os logs.
   * @param factory Fábrica que detém o nível mínimo e o sink compartilhados.
   */
  constructor(
    private readonly file: string,
    private readonly factory: LoggerFactory,
  ) {}

  /** Registra mensagem de depuração. */
  debug(fn: string, message: string, params?: Record<string, unknown>): void {
    this.emit('debug', fn, message, params);
  }

  /** Registra mensagem informativa (inícios, conclusões, decisões). */
  info(fn: string, message: string, params?: Record<string, unknown>): void {
    this.emit('info', fn, message, params);
  }

  /** Registra alerta (situação inesperada mas recuperável). */
  warn(fn: string, message: string, params?: Record<string, unknown>): void {
    this.emit('warn', fn, message, params);
  }

  /** Registra erro com contexto diagnóstico seguro. */
  error(fn: string, message: string, params?: Record<string, unknown>): void {
    this.emit('error', fn, message, params);
  }

  /**
   * Monta e envia a linha de log se o nível estiver habilitado.
   * @param level Nível da mensagem.
   * @param fn Nome da função/método de origem.
   * @param message Mensagem factual.
   * @param params Parâmetros de contexto.
   */
  private emit(level: LogLevel, fn: string, message: string, params?: Record<string, unknown>): void {
    if (LEVEL_WEIGHT[level] < LEVEL_WEIGHT[this.factory.level]) return;
    const line = `[${formatTimestamp(new Date())}] [${this.file}:${fn}:${callerLine()}] ${level.toUpperCase()} ${message}${formatParams(params)}`;
    this.factory.sink.write(level, line);
  }
}

/**
 * Fábrica Singleton de loggers.
 * Implementa os padrões Factory + Singleton: garante configuração única (nível e sink)
 * e reutiliza instâncias por arquivo. O nível pode ser alterado em tempo de execução
 * via `localStorage['calc.logLevel']` no navegador.
 */
export class LoggerFactory {
  private static instance: LoggerFactory | undefined;
  private readonly loggers = new Map<string, Logger>();
  /** Nível mínimo emitido. */
  level: LogLevel;
  /** Destino das linhas de log. */
  sink: LogSink = consoleSink;

  private constructor() {
    this.level = LoggerFactory.initialLevel();
  }

  /** @returns A instância única da fábrica. */
  static getInstance(): LoggerFactory {
    LoggerFactory.instance ??= new LoggerFactory();
    return LoggerFactory.instance;
  }

  /**
   * Obtém (ou cria) o logger de um arquivo.
   * @param file Nome do arquivo de origem, ex.: `Hp12cEngine.ts`.
   * @returns Logger com escopo no arquivo.
   */
  static get(file: string): Logger {
    const factory = LoggerFactory.getInstance();
    let logger = factory.loggers.get(file);
    if (!logger) {
      logger = new Logger(file, factory);
      factory.loggers.set(file, logger);
    }
    return logger;
  }

  /**
   * Determina o nível inicial: `localStorage` (se disponível) ou `info` em
   * desenvolvimento e `warn` em produção, para não poluir o console do usuário final.
   */
  private static initialLevel(): LogLevel {
    try {
      const stored = globalThis.localStorage?.getItem('calc.logLevel') as LogLevel | null;
      if (stored && stored in LEVEL_WEIGHT) return stored;
    } catch {
      /* localStorage indisponível (ex.: Node/testes) */
    }
    return import.meta.env?.PROD ? 'warn' : 'info';
  }
}
