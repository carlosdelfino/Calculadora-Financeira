/**
 * Testes do avaliador LaTeX do editor (RF-06).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { describe, expect, it } from 'vitest';
import { evaluateDocument, evaluateLine, stripDelimiters } from '../LatexDocument';
import { evaluateLatex } from '../LatexEvaluator';

describe('RF-06 avaliador de expressões LaTeX', () => {
  it('respeita precedência, frações, raízes e potências', () => {
    expect(evaluateLatex('2 + 3 \\times 4')).toBe(14);
    expect(evaluateLatex('\\frac{1}{4} + \\sqrt{16}')).toBe(4.25);
    expect(evaluateLatex('\\sqrt[3]{27}')).toBeCloseTo(3, 12);
    expect(evaluateLatex('2^{3^{2}}')).toBe(512);
    expect(evaluateLatex('-2^{2}')).toBe(-4);
    expect(evaluateLatex('\\left(1+0{,}01\\right)^{12}')).toBeCloseTo(1.12682503, 8);
    expect(evaluateLatex('1.234{,}5 \\div 2')).toBe(617.25);
    expect(evaluateLatex('5!')).toBe(120);
    expect(evaluateLatex('50\\%')).toBe(0.5);
    expect(evaluateLatex('1.000 + 0.5')).toBe(1000.5);
    expect(evaluateLatex('12.345.678')).toBe(12345678);
  });

  it('usa variáveis e multiplicação implícita', () => {
    const scope = { PV: 1000, i: 0.01, n: 12 };
    expect(evaluateLatex('PV(1+i)^{n}', scope)).toBeCloseTo(1126.825, 3);
    expect(evaluateLatex('\\mathrm{PV}\\cdot\\left(1+i\\right)^{n}', scope)).toBeCloseTo(1126.825, 3);
    expect(evaluateLatex('2\\pi')).toBeCloseTo(2 * Math.PI, 12);
    expect(evaluateLatex('\\ln e')).toBe(1);
  });

  it('rejeita variável desconhecida, divisão por zero e sintaxe inválida', () => {
    expect(() => evaluateLatex('x + 1')).toThrow(/desconhecida/);
    expect(() => evaluateLatex('\\frac{1}{0}')).toThrow(/zero/);
    expect(() => evaluateLatex('(1 + 2')).toThrow();
    expect(() => evaluateLatex('1 # 2')).toThrow(/não suportado/);
  });

  it('avalia linhas com delimitadores, atribuições e comentários', () => {
    expect(stripDelimiters('\\[ 1 + 1 \\]')).toBe('1 + 1');
    expect(evaluateLine('% comentário', 1, {})).toBeNull();
    const results = evaluateDocument('\\[ M = 1000(1+0{,}01)^{12} \\]\n$$ J = M - 1000 $$\n\\text{texto}\nW = q + 1', {});
    expect(results).toHaveLength(3);
    expect(results[0].assigned).toBe('M');
    expect(results[1].value).toBeCloseTo(126.825, 3);
    expect(results[2].line).toBe(4);
    expect(results[2].error).toMatch(/desconhecida/);
  });

  it('trata \\leftarrow da fita como atribuição e ignora linhas só de texto', () => {
    const scope = {};
    expect(evaluateLine('\\[ n \\leftarrow 48 \\]', 1, scope)?.assigned).toBe('n');
    expect(evaluateLine('\\[ \\mathrm{PV} \\leftarrow -1.000 \\]', 2, scope)?.value).toBe(-1000);
    expect(scope).toEqual({ n: 48, PV: -1000 });
    expect(evaluateLine('\\[ \\text{registradores zerados} \\]', 3, scope)).toBeNull();
  });

  it('avalia a última parte de cadeias de igualdade', () => {
    expect(evaluateLine('\\left(3 + 4\\right) \\times 5 = 35', 1, {})?.value).toBe(35);
  });
});
