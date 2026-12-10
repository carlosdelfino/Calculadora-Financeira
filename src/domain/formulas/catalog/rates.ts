/**
 * Fórmulas de conversão de taxas: equivalentes, efetiva × nominal e taxa real (Fisher).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { FinancialFormula } from '../model';

const t = String.raw;

/** Fórmulas de taxas. */
export const rateFormulas: FinancialFormula[] = [
  {
    id: 'taxas-equivalentes',
    title: 'Taxas equivalentes (juros compostos)',
    category: 'Taxas',
    tex: t`(1 + i_{a}) = (1 + i_{m})^{12} \quad\Rightarrow\quad i_{eq} = (1 + i)^{\frac{q}{p}} - 1`,
    variables: [
      { symbol: 'i_a', meaning: 'taxa anual, decimal' },
      { symbol: 'i_m', meaning: 'taxa mensal, decimal' },
      { symbol: 'q', meaning: 'prazo da taxa desejada' },
      { symbol: 'p', meaning: 'prazo da taxa conhecida' },
    ],
    explanation: [
      t`Duas taxas são **equivalentes** quando, aplicadas ao mesmo capital pelo mesmo prazo, produzem o mesmo montante.`,
      t`Em juros compostos **não** basta multiplicar: 1 % a.m. não é 12 % a.a., e sim \(1{,}01^{12}-1 \approx 12{,}68\,\%\) a.a.`,
    ],
    steps: [t`PV(1+i_a)^1 = PV(1+i_m)^{12}`, t`i_a = (1+i_m)^{12} - 1`, t`i_m = (1+i_a)^{1/12} - 1`],
    hpNotes: t`Em RPN: 1,01 ENTER 12 yˣ 1 − 100 ×. Alternativa TVM: 12 n, 1 i, −100 PV, 0 PMT, FV e subtraia 100.`,
    example: {
      statement: 'Qual a taxa anual equivalente a 1 % a.m.?',
      keys: ['1.01', 'ENTER', '12', 'POW', '1', 'SUB', '100', 'MUL'],
      expected: 12.682503,
      expectedLabel: 'i_a ≈ 12,6825 % a.a.',
      tolerance: 0.0001,
    },
  },
  {
    id: 'taxa-efetiva-nominal',
    title: 'Taxa efetiva a partir da taxa nominal',
    category: 'Taxas',
    tex: t`i_{ef} = \left(1 + \frac{j}{m}\right)^{m} - 1`,
    variables: [
      { symbol: 'i_{ef}', meaning: 'taxa efetiva no período da taxa nominal, decimal' },
      { symbol: 'j', meaning: 'taxa nominal (ex.: 24 % a.a.), decimal' },
      { symbol: 'm', meaning: 'número de capitalizações no período (12 = mensal)' },
    ],
    explanation: [
      t`A taxa **nominal** é apenas uma convenção de mercado ("24 % a.a. capitalizados mensalmente"). A taxa por período de capitalização é \(j/m\), e a taxa **efetiva** é obtida compondo-a \(m\) vezes.`,
      t`Quanto mais frequente a capitalização, maior a taxa efetiva.`,
    ],
    hpNotes: t`Use g 12÷ para dividir a taxa nominal anual por 12 diretamente no registrador i.`,
    example: {
      statement: 'Taxa nominal de 24 % a.a. capitalizada mensalmente. Qual a efetiva anual?',
      keys: ['24', 'ENTER', '12', 'DIV', '100', 'DIV', '1', 'ADD', '12', 'POW', '1', 'SUB', '100', 'MUL'],
      expected: 26.824179,
      expectedLabel: 'i_ef ≈ 26,8242 % a.a.',
      tolerance: 0.0001,
    },
  },
  {
    id: 'taxa-real-fisher',
    title: 'Taxa real de juros (equação de Fisher)',
    category: 'Taxas',
    tex: t`(1 + i_{r}) = \frac{1 + i_{n}}{1 + \pi} \quad\Rightarrow\quad i_{r} = \frac{1 + i_{n}}{1 + \pi} - 1`,
    variables: [
      { symbol: 'i_r', meaning: 'taxa real (ganho acima da inflação), decimal' },
      { symbol: 'i_n', meaning: 'taxa nominal/aparente, decimal' },
      { symbol: '\\pi', meaning: 'inflação do período, decimal' },
    ],
    explanation: [
      t`A taxa aparente embute a inflação. Para saber o ganho de **poder de compra**, divide-se o fator nominal pelo fator inflacionário.`,
      t`A aproximação \(i_r \approx i_n - \pi\) só vale para taxas pequenas.`,
    ],
    hpNotes: t`1,12 ENTER 1,045 ÷ 1 − 100 ×. A pilha RPN dispensa parênteses.`,
    example: {
      statement: 'Aplicação rendeu 12 % no ano com inflação de 4,5 %. Qual o ganho real?',
      keys: ['1.12', 'ENTER', '1.045', 'DIV', '1', 'SUB', '100', 'MUL'],
      expected: 7.177033,
      expectedLabel: 'i_r ≈ 7,1770 %',
      tolerance: 0.0001,
    },
  },
];
