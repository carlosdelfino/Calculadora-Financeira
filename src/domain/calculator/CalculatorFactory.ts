/**
 * Fábrica da calculadora HP-12C (padrões Factory e Singleton).
 * Monta o mapa de comandos e entrega o motor pronto para uso; a instância
 * compartilhada evita estados divergentes entre os componentes da interface,
 * enquanto `create()` produz instâncias isoladas para testes.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { LoggerFactory } from '../../shared/logging/Logger';
import { analysisCommands } from './commands/analysis';
import { arithmeticCommands } from './commands/arithmetic';
import type { CommandMap } from './commands/Command';
import { financialCommands } from './commands/financial';
import { stackCommands } from './commands/stack';
import { Hp12cEngine } from './engine/Hp12cEngine';

const log = LoggerFactory.get('CalculatorFactory.ts');

/** Fábrica do motor da calculadora. */
export class CalculatorFactory {
  private static shared: Hp12cEngine | undefined;

  /** @returns O mapa completo de comandos registrados. */
  static commands(): CommandMap {
    return { ...arithmeticCommands, ...stackCommands, ...financialCommands, ...analysisCommands };
  }

  /**
   * Cria um motor novo e independente.
   * @param extra Comandos adicionais ou substitutos (extensão por injeção).
   * @returns Motor HP-12C.
   */
  static create(extra: CommandMap = {}): Hp12cEngine {
    const commands = { ...CalculatorFactory.commands(), ...extra };
    log.info('create', 'motor HP-12C criado', { commands: Object.keys(commands).length });
    return new Hp12cEngine(commands);
  }

  /** @returns A instância compartilhada usada pela interface. */
  static getShared(): Hp12cEngine {
    CalculatorFactory.shared ??= CalculatorFactory.create();
    return CalculatorFactory.shared;
  }
}
