/**
 * Reprodutor animado de sequências de teclas na calculadora.
 * Executa os exemplos do catálogo tecla a tecla com intervalo, notificando a interface
 * qual tecla está sendo pressionada (para destaque visual didático). Usa async/await
 * em vez de callbacks aninhados e pode ser cancelado a qualquer momento.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { Hp12cEngine } from '../../domain/calculator/engine/Hp12cEngine';
import { tokensToKeys } from '../../domain/calculator/engine/KeyPlayer';
import { LoggerFactory } from '../../shared/logging/Logger';

const log = LoggerFactory.get('ExamplePlayer.ts');

/** Intervalo padrão entre teclas (ms): lento o bastante para acompanhar, rápido para não entediar. */
export const DEFAULT_KEY_DELAY_MS = 260;

/** Aguarda `ms` milissegundos. */
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Reprodutor cancelável de sequências. */
export class ExamplePlayer {
  private runId = 0;

  /**
   * @param engine Motor que receberá as teclas.
   * @param onKey Notificado com o id da tecla ativa (ou `null` ao terminar).
   */
  constructor(
    private readonly engine: Hp12cEngine,
    private readonly onKey: (keyId: string | null) => void,
  ) {}

  /**
   * Reproduz os tokens; uma nova chamada cancela a reprodução anterior.
   * @param tokens Tokens do exemplo.
   * @param delayMs Intervalo entre teclas.
   * @returns `true` se concluiu, `false` se foi cancelado.
   */
  async play(tokens: readonly string[], delayMs = DEFAULT_KEY_DELAY_MS): Promise<boolean> {
    const id = ++this.runId;
    const keys = tokensToKeys(tokens);
    log.info('play', 'início da reprodução do exemplo', { keys: keys.length });
    for (const key of keys) {
      if (id !== this.runId) return false;
      this.onKey(key);
      this.engine.press(key);
      await sleep(delayMs);
    }
    this.onKey(null);
    log.info('play', 'reprodução concluída', { keys: keys.length });
    return true;
  }

  /** Cancela a reprodução em andamento. */
  cancel(): void {
    this.runId++;
    this.onKey(null);
  }
}
