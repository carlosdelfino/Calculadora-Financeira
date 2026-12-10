/**
 * Testes do catálogo de fórmulas (RF-05): cada exemplo é executado tecla a tecla
 * no motor HP-12C e o valor final de X é comparado com o resultado documentado.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { describe, expect, it } from 'vitest';
import { CalculatorFactory } from '../../calculator/CalculatorFactory';
import { tokensToKeys } from '../../calculator/engine/KeyPlayer';
import { FormulaRepository } from '../FormulaRepository';

const repo = FormulaRepository.getInstance();

describe('RF-05 catálogo de fórmulas', () => {
  it('possui ids únicos e todas as categorias agrupadas', () => {
    const ids = repo.list().map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(repo.grouped().reduce((n, g) => n + g.formulas.length, 0)).toBe(ids.length);
    expect(repo.byId('vpl-npv')?.category).toBe('Fluxo de caixa');
    expect(repo.byId('inexistente')).toBeUndefined();
  });

  it.each(repo.list().map((f) => [f.id, f] as const))('exemplo de %s produz o resultado documentado', (_id, formula) => {
    const calc = CalculatorFactory.create();
    tokensToKeys(formula.example.keys).forEach((k) => calc.press(k));
    const snap = calc.getSnapshot();
    expect(snap.error).toBeNull();
    expect(Math.abs(snap.x.value - formula.example.expected)).toBeLessThanOrEqual(formula.example.tolerance ?? 0.01);
  });
});
