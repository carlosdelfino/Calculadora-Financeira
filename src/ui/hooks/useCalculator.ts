/**
 * Hook React que conecta componentes ao motor HP-12C compartilhado.
 * Usa `useSyncExternalStore` para assinar o padrão Observer do motor,
 * garantindo renderizações consistentes sem duplicar estado no React.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { useSyncExternalStore } from 'react';
import { CalculatorFactory } from '../../domain/calculator/CalculatorFactory';
import type { Hp12cEngine } from '../../domain/calculator/engine/Hp12cEngine';
import type { CalculatorSnapshot } from '../../domain/calculator/model/types';

/**
 * Obtém o motor compartilhado e o instantâneo atual.
 * @returns `{ engine, snapshot }`.
 */
export function useCalculator(): { engine: Hp12cEngine; snapshot: CalculatorSnapshot } {
  const engine = CalculatorFactory.getShared();
  const snapshot = useSyncExternalStore(
    (cb) => engine.subscribe(cb),
    () => engine.getSnapshot(),
  );
  return { engine, snapshot };
}
