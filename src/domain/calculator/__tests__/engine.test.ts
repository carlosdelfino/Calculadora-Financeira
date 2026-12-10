/**
 * Testes do motor HP-12C: pilha RPN, aritmética, TVM, fluxos de caixa, memória, erros e datas.
 * Cada caso referencia o requisito correspondente em REQUIREMENTS.md (RF-xx).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { describe, expect, it } from 'vitest';
import { CalculatorFactory } from '../CalculatorFactory';
import type { Hp12cEngine } from '../engine/Hp12cEngine';
import { tokensToKeys } from '../engine/KeyPlayer';
import type { TapeEntry } from '../model/types';

/** Cria motor isolado e executa a sequência de tokens, retornando motor e fita. */
function run(tokens: string[]): { calc: Hp12cEngine; tape: TapeEntry[] } {
  const calc = CalculatorFactory.create();
  const tape: TapeEntry[] = [];
  calc.subscribeTape((e) => tape.push(e));
  tokensToKeys(tokens).forEach((k) => calc.press(k));
  return { calc, tape };
}

const x = (calc: Hp12cEngine) => calc.getSnapshot().x.value;

describe('RF-01 pilha RPN e aritmética', () => {
  it('compõe expressão estruturada (3 ENTER 4 + 5 ×)', () => {
    const { calc, tape } = run(['3', 'ENTER', '4', 'ADD', '5', 'MUL']);
    expect(x(calc)).toBe(35);
    expect(calc.getSnapshot().x.tex).toBe('\\left(3 + 4\\right) \\times 5');
    expect(tape.at(-1)?.tex).toContain('= 35');
  });

  it('ENTER desabilita elevação: 5 ENTER × = 25', () => {
    const { calc } = run(['5', 'ENTER', 'MUL']);
    expect(x(calc)).toBe(25);
  });

  it('% mantém Y e Δ% calcula variação', () => {
    const a = run(['200', 'ENTER', '15', 'PCT']).calc;
    expect(x(a)).toBe(30);
    expect(a.getSnapshot().y.value).toBe(200);
    expect(x(run(['50', 'ENTER', '60', 'DELTA_PCT']).calc)).toBeCloseTo(20, 10);
    expect(x(run(['80', 'ENTER', '20', 'PCT_T']).calc)).toBe(25);
  });

  it('divisão por zero gera Error 0 e próxima tecla limpa', () => {
    const { calc, tape } = run(['1', 'ENTER', '0', 'DIV']);
    expect(calc.getSnapshot().display).toBe('Error 0');
    expect(tape.at(-1)?.comment).toContain('divisão por zero');
    calc.press('CLX');
    expect(calc.getSnapshot().error).toBeNull();
  });

  it('CHS durante digitação e EEX', () => {
    expect(x(run(['1', 'DOT', '5', 'EEX', '3']).calc)).toBe(1500);
    expect(x(run(['2', 'CHS']).calc)).toBe(-2);
  });

  it('g ← apaga dígitos durante a digitação', () => {
    const { calc } = run(['1', '2', '3', 'BACKSPACE']);
    expect(x(calc)).toBe(12);
  });

  it('FIX altera casas do visor', () => {
    const { calc } = run(['FIX:4', '2', 'INV']);
    expect(calc.getSnapshot().display).toBe('0,5000');
  });
});

describe('RF-02 valor do dinheiro no tempo', () => {
  it('calcula FV de capital único', () => {
    const { calc, tape } = run(['10', 'n', '1', 'i', '-1000', 'PV', 'FV']);
    expect(x(calc)).toBeCloseTo(1104.6221254, 6);
    expect(tape.at(-1)?.tex).toContain('\\mathrm{FV} = -\\mathrm{PV}');
  });

  it('calcula PMT de financiamento (Price)', () => {
    const { calc } = run(['360', 'n', '0.5', 'i', '200000', 'PV', '0', 'FV', 'PMT']);
    expect(x(calc)).toBeCloseTo(-1199.1010503, 5);
  });

  it('calcula PMT antecipado (BEGIN)', () => {
    const { calc } = run(['BEG', '12', 'n', '1', 'i', '1000', 'PV', '0', 'FV', 'PMT']);
    expect(x(calc)).toBeCloseTo(-87.9691, 4);
  });

  it('calcula i por busca numérica', () => {
    const { calc } = run(['10', 'n', '-1000', 'PV', '0', 'PMT', '2000', 'FV', 'i']);
    expect(x(calc)).toBeCloseTo(7.1773463, 6);
  });

  it('calcula n arredondando para cima como a HP-12C', () => {
    const { calc, tape } = run(['1', 'i', '-1000', 'PV', '0', 'PMT', '1200', 'FV', 'n']);
    expect(x(calc)).toBe(19);
    expect(tape.at(-1)?.comment).toContain('arredonda');
  });

  it('sinais incoerentes geram Error 5', () => {
    const { calc } = run(['1', 'i', '1000', 'PV', '0', 'PMT', '1200', 'FV', 'n']);
    expect(calc.getSnapshot().display).toBe('Error 5');
  });

  it('12× e 12÷ convertem prazo e taxa', () => {
    const { calc } = run(['30', 'N12', '12', 'I12']);
    expect(calc.getSnapshot().fin.n).toBe(360);
    expect(calc.getSnapshot().fin.i).toBe(1);
  });
});

describe('RF-03 fluxos de caixa, amortização e juros simples', () => {
  it('NPV e IRR com Nj', () => {
    const npv = run(['-1000', 'CF0', '500', 'CFJ', '2', 'NJ', '10', 'i', 'NPV']).calc;
    expect(x(npv)).toBeCloseTo(-132.2314, 4);
    expect(npv.getSnapshot().fin.pv).toBeCloseTo(-132.2314, 4);
    const irr = run(['-1000', 'CF0', '600', 'CFJ', '600', 'CFJ', 'IRR']).calc;
    expect(x(irr)).toBeCloseTo(13.0662, 4);
  });

  it('IRR sem troca de sinal gera Error 3', () => {
    expect(run(['1000', 'CF0', '600', 'CFJ', 'IRR']).calc.getSnapshot().display).toBe('Error 3');
  });

  it('AMORT do primeiro mês', () => {
    const { calc } = run(['12', 'n', '1', 'i', '1000', 'PV', '0', 'FV', 'PMT', 'RND', 'PMT', '1', 'AMORT']);
    const s = calc.getSnapshot();
    expect(s.x.value).toBeCloseTo(-10, 6);
    expect(s.y.value).toBeCloseTo(-78.85, 6);
    expect(s.fin.pv).toBeCloseTo(921.15, 6);
  });

  it('INT calcula juros simples base 360 e + soma o principal', () => {
    const { calc } = run(['60', 'n', '7', 'i', '-450', 'PV', 'INT']);
    expect(x(calc)).toBeCloseTo(5.25, 6);
    calc.press('ADD');
    expect(x(calc)).toBeCloseTo(455.25, 6);
  });
});

describe('RF-04 memória, estatística, depreciação e datas', () => {
  it('STO, STO + e RCL', () => {
    const { calc } = run(['5', 'STO', '1', '3', 'STO', 'ADD', '1', 'RCL', '1']);
    expect(x(calc)).toBe(8);
    expect(calc.getSnapshot().memory[1]).toBe(8);
  });

  it('RCL de registrador financeiro', () => {
    expect(x(run(['12', 'n', 'CLX', 'RCL', 'n']).calc)).toBe(12);
  });

  it('Σ+ e médias', () => {
    const { calc } = run(['2', 'ENTER', '1', 'SIGMA', '4', 'ENTER', '3', 'SIGMA', 'MEAN']);
    const s = calc.getSnapshot();
    expect(s.x.value).toBe(2);
    expect(s.y.value).toBe(3);
  });

  it('depreciação linear', () => {
    const { calc } = run(['50000', 'PV', '8000', 'FV', '5', 'n', '1', 'SL']);
    expect(x(calc)).toBe(8400);
    expect(calc.getSnapshot().y.value).toBe(33600);
  });

  it('ΔDYS e DATE no formato D.MY', () => {
    const d = run(['1.012024', 'ENTER', '31.122024', 'DDYS']).calc.getSnapshot();
    expect(d.x.value).toBe(365);
    expect(d.y.value).toBe(360);
    expect(x(run(['1.012024', 'ENTER', '30', 'DATE']).calc)).toBeCloseTo(31.012024, 6);
  });

  it('data inválida gera Error 8', () => {
    expect(run(['31.022024', 'ENTER', '1', 'DATE']).calc.getSnapshot().display).toBe('Error 8');
  });

  it('função não implementada gera Error 9', () => {
    expect(run(['PRICE']).calc.getSnapshot().display).toBe('Error 9');
  });
});
