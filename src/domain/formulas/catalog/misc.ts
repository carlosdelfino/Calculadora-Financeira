/**
 * Fórmulas de desconto, percentuais, depreciação, estatística e datas.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { FinancialFormula } from '../model';

const t = String.raw;

/** Fórmulas de desconto e percentuais. */
export const discountPercentFormulas: FinancialFormula[] = [
  {
    id: 'desconto-comercial-simples',
    title: 'Desconto comercial (bancário) simples',
    category: 'Desconto',
    tex: t`D = N\cdot d\cdot n \qquad A = N\,(1 - d\,n)`,
    variables: [
      { symbol: 'D', meaning: 'valor do desconto (R$)' },
      { symbol: 'N', meaning: 'valor nominal do título, no vencimento (R$)' },
      { symbol: 'd', meaning: 'taxa de desconto por período, decimal' },
      { symbol: 'n', meaning: 'períodos de antecipação' },
      { symbol: 'A', meaning: 'valor atual / líquido recebido (R$)' },
    ],
    explanation: [
      t`Usado no desconto de duplicatas e promissórias: a taxa incide sobre o **valor nominal** (futuro), e não sobre o valor atual.`,
      t`Por isso a taxa efetiva da operação é maior que \(d\): \(i_{ef} = \frac{d}{1 - d\,n}\) por período.`,
    ],
    hpNotes: t`N ENTER d ENTER n × % − : a pilha guarda N enquanto o desconto é calculado.`,
    example: {
      statement: 'Duplicata de R$ 10.000,00 descontada 2 meses antes do vencimento a 3 % a.m.',
      keys: ['10000', 'ENTER', '3', 'ENTER', '2', 'MUL', 'PCT', 'SUB'],
      expected: 9400,
      expectedLabel: 'A = R$ 9.400,00 (D = R$ 600,00)',
    },
  },
  {
    id: 'desconto-racional-composto',
    title: 'Desconto racional composto',
    category: 'Desconto',
    tex: t`A = \frac{N}{(1+i)^{n}} \qquad D = N\left[1 - (1+i)^{-n}\right]`,
    variables: [
      { symbol: 'A', meaning: 'valor atual (R$)' },
      { symbol: 'N', meaning: 'valor nominal (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'períodos de antecipação' },
      { symbol: 'D', meaning: 'desconto (R$)' },
    ],
    explanation: [
      t`O desconto racional ("por dentro") é o simétrico dos juros compostos: o valor atual é o valor presente do título à taxa \(i\).`,
      t`O desconto é a diferença \(D = N - A\).`,
    ],
    hpNotes: t`Use as teclas financeiras: n, i, N em FV e PV. Some N ao PV (negativo) para obter o desconto.`,
    example: {
      statement: 'Título de R$ 10.000,00 resgatado 3 meses antes, a 2 % a.m. Qual o desconto?',
      keys: ['CLEAR_FIN', 'END', '3', 'n', '2', 'i', '10000', 'FV', 'PV', '10000', 'ADD'],
      expected: 576.776655,
      expectedLabel: 'D ≈ R$ 576,78',
    },
  },
  {
    id: 'variacao-percentual',
    title: 'Variação percentual (Δ%)',
    category: 'Percentuais',
    tex: t`\Delta\% = \frac{V_{final} - V_{inicial}}{V_{inicial}} \times 100`,
    variables: [
      { symbol: 'V_{inicial}', meaning: 'valor de referência (registrador Y)' },
      { symbol: 'V_{final}', meaning: 'valor novo (registrador X)' },
    ],
    explanation: [t`Mede o aumento (positivo) ou a redução (negativa) relativa entre dois valores. Útil para reajustes, inflação e rentabilidade.`],
    hpNotes: t`Valor inicial ENTER valor final Δ%.`,
    example: {
      statement: 'Um preço passou de R$ 80,00 para R$ 92,00. Qual o aumento?',
      keys: ['80', 'ENTER', '92', 'DELTA_PCT'],
      expected: 15,
      expectedLabel: 'Δ% = 15 %',
    },
  },
  {
    id: 'percentual-total',
    title: 'Percentual do total (%T)',
    category: 'Percentuais',
    tex: t`\%T = \frac{parte}{total} \times 100`,
    variables: [
      { symbol: 'total', meaning: 'valor total (registrador Y)' },
      { symbol: 'parte', meaning: 'parcela analisada (registrador X)' },
    ],
    explanation: [t`Indica quanto uma parte representa do todo — por exemplo, a participação de uma despesa no orçamento.`],
    hpNotes: t`Total ENTER parte %T. O total permanece em Y, permitindo calcular várias partes seguidas (CLx e nova parte).`,
    example: {
      statement: 'Despesa de R$ 350,00 em um orçamento de R$ 1.400,00.',
      keys: ['1400', 'ENTER', '350', 'PCT_T'],
      expected: 25,
      expectedLabel: '%T = 25 %',
    },
  },
];

/** Fórmulas de depreciação, estatística e datas. */
export const depreciationStatsFormulas: FinancialFormula[] = [
  {
    id: 'depreciacao-linear',
    title: 'Depreciação linear (SL)',
    category: 'Depreciação',
    tex: t`D = \frac{C - V_r}{n}`,
    variables: [
      { symbol: 'C', meaning: 'custo do ativo (PV)' },
      { symbol: 'V_r', meaning: 'valor residual (FV)' },
      { symbol: 'n', meaning: 'vida útil em anos (n)' },
    ],
    explanation: [t`A perda de valor é distribuída igualmente ao longo da vida útil. É o método mais usado na contabilidade.`],
    hpNotes: t`Custo em PV, residual em FV, vida em n; digite o ano e pressione f SL. X = depreciação do ano, Y = valor ainda a depreciar.`,
    example: {
      statement: 'Máquina de R$ 50.000,00, residual R$ 8.000,00, vida de 5 anos. Depreciação do 1º ano?',
      keys: ['CLEAR_FIN', '50000', 'PV', '8000', 'FV', '5', 'n', '1', 'SL'],
      expected: 8400,
      expectedLabel: 'D = R$ 8.400,00',
    },
  },
  {
    id: 'depreciacao-soyd',
    title: 'Depreciação pela soma dos dígitos (SOYD)',
    category: 'Depreciação',
    tex: t`D_j = (C - V_r)\cdot\frac{n - j + 1}{\frac{n(n+1)}{2}}`,
    variables: [
      { symbol: 'D_j', meaning: 'depreciação do ano j' },
      { symbol: 'C', meaning: 'custo (PV)' },
      { symbol: 'V_r', meaning: 'valor residual (FV)' },
      { symbol: 'n', meaning: 'vida útil' },
      { symbol: 'j', meaning: 'ano (1..n)' },
    ],
    explanation: [t`Método acelerado: deprecia mais nos primeiros anos. O denominador é a soma \(1 + 2 + \cdots + n = \frac{n(n+1)}{2}\).`],
    hpNotes: t`Mesmos registradores do SL; pressione f SOYD.`,
    example: {
      statement: 'Mesma máquina: depreciação SOYD do 1º ano.',
      keys: ['CLEAR_FIN', '50000', 'PV', '8000', 'FV', '5', 'n', '1', 'SOYD'],
      expected: 14000,
      expectedLabel: 'D₁ = R$ 14.000,00',
    },
  },
  {
    id: 'depreciacao-db',
    title: 'Depreciação por saldo decrescente (DB)',
    category: 'Depreciação',
    tex: t`D_j = VC_{j-1}\cdot\frac{fator}{n} \qquad VC_j = VC_{j-1} - D_j`,
    variables: [
      { symbol: 'VC_j', meaning: 'valor contábil ao final do ano j (VC₀ = custo)' },
      { symbol: 'fator', meaning: 'fator de aceleração em % (200 = dupla taxa), em i' },
      { symbol: 'n', meaning: 'vida útil' },
    ],
    explanation: [t`Aplica uma taxa constante sobre o valor contábil remanescente, gerando depreciação decrescente. O valor contábil nunca fica abaixo do residual.`],
    hpNotes: t`Custo em PV, residual em FV, vida em n e fator (%) em i; digite o ano e pressione f DB.`,
    example: {
      statement: 'Máquina de R$ 50.000,00, residual R$ 8.000,00, 5 anos, fator 200 %. 1º ano?',
      keys: ['CLEAR_FIN', '50000', 'PV', '8000', 'FV', '5', 'n', '200', 'i', '1', 'DB'],
      expected: 20000,
      expectedLabel: 'D₁ = R$ 20.000,00',
    },
  },
  {
    id: 'media-desvio',
    title: 'Média e desvio-padrão amostral',
    category: 'Estatística e datas',
    tex: t`\bar{x} = \frac{\sum x}{n} \qquad s = \sqrt{\frac{n\sum x^2 - \left(\sum x\right)^2}{n(n-1)}}`,
    variables: [
      { symbol: '\\bar{x}', meaning: 'média aritmética' },
      { symbol: 's', meaning: 'desvio-padrão amostral' },
      { symbol: 'n', meaning: 'quantidade de observações' },
    ],
    explanation: [t`A média resume o valor central; o desvio-padrão mede a dispersão (risco, em finanças). A HP-12C acumula \(n, \sum x, \sum x^2, \sum y, \sum y^2, \sum xy\) nos registradores R1 a R6.`],
    hpNotes: t`f Σ limpa; digite cada valor e pressione Σ+. g x̄ mostra a média; g s o desvio-padrão.`,
    example: {
      statement: 'Retornos de 10 %, 20 % e 30 %. Qual a média?',
      keys: ['CLEAR_SIGMA', '10', 'SIGMA', '20', 'SIGMA', '30', 'SIGMA', 'MEAN'],
      expected: 20,
      expectedLabel: 'x̄ = 20 %',
    },
  },
  {
    id: 'dias-entre-datas',
    title: 'Dias entre datas (ΔDYS)',
    category: 'Estatística e datas',
    tex: t`\Delta d_{real} = \text{data}_2 - \text{data}_1 \qquad \Delta d_{360} = 360\,\Delta a + 30\,\Delta m + \Delta d`,
    variables: [
      { symbol: '\\Delta d_{real}', meaning: 'dias corridos (calendário civil)' },
      { symbol: '\\Delta d_{360}', meaning: 'dias na convenção 30/360' },
    ],
    explanation: [t`Prazos de títulos e juros simples dependem da contagem de dias. A base 30/360 considera meses de 30 dias; a real conta os dias corridos.`],
    hpNotes: t`No formato D.MY (g 4) as datas são digitadas como DD.MMAAAA. Data inicial ENTER data final g ΔDYS: X = dias reais, Y = dias 30/360.`,
    example: {
      statement: 'Quantos dias corridos de 15/03/2025 a 10/12/2025?',
      keys: ['DMY', '15.032025', 'ENTER', '10.122025', 'DDYS'],
      expected: 270,
      expectedLabel: '270 dias',
    },
  },
];
