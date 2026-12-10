/**
 * Corpo da calculadora HP-12C: visor gráfico + teclado + atalhos do teclado físico.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { useEffect } from 'react';
import { LoggerFactory } from '../../../shared/logging/Logger';
import { useCalculator } from '../../hooks/useCalculator';
import { Display } from './Display';
import { Keypad } from './Keypad';

const log = LoggerFactory.get('Calculator.tsx');

/**
 * Mapeamento do teclado físico para sequências de teclas da HP-12C.
 * Escolhido para digitação natural: Enter = ENTER, Backspace = g ←, Esc = CLx.
 */
const PHYSICAL_KEYS: Record<string, string[]> = {
  Enter: ['ENTER'],
  '+': ['ADD'],
  '-': ['SUB'],
  '*': ['MUL'],
  '/': ['DIV'],
  '.': ['DOT'],
  ',': ['DOT'],
  Backspace: ['g', 'SUB'],
  Escape: ['CLX'],
  '^': ['POW'],
  '%': ['PCT'],
};

/** Propriedades da calculadora. */
interface CalculatorProps {
  /** Tecla destacada pela reprodução de exemplo. */
  activeKey: string | null;
}

/**
 * Calculadora completa.
 * @param props Ver {@link CalculatorProps}.
 */
export function Calculator({ activeKey }: CalculatorProps) {
  const { engine, snapshot } = useCalculator();

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const keys = /^\d$/.test(ev.key) ? [ev.key] : PHYSICAL_KEYS[ev.key];
      if (!keys) return;
      ev.preventDefault();
      log.debug('onKeyDown', 'atalho do teclado físico', { key: ev.key });
      keys.forEach((k) => engine.press(k));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [engine]);

  return (
    <section className="calculator" aria-label="Calculadora HP-12C">
      <div className="calc-top">
        <Display snapshot={snapshot} />
      </div>
      <div className="calc-brand">
        <span className="brand-name">Calculadora Financeira</span>
        <span className="brand-model">12C · educacional</span>
      </div>
      <Keypad prefix={snapshot.prefix} activeKey={activeKey} onPress={(k) => engine.press(k)} />
    </section>
  );
}
