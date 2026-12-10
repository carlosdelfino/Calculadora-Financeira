/**
 * Fórmulas de juros simples e compostos.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { FinancialFormula } from '../model';

const t = String.raw;

/** Fórmulas de juros simples e compostos. */
export const interestFormulas: FinancialFormula[] = [
  {
    id: 'juros-simples',
    title: 'Juros simples e montante',
    category: 'Juros simples',
    tex: t`J = PV \cdot i \cdot n \qquad FV = PV\,(1 + i\,n)`,
    variables: [
      { symbol: 'J', meaning: 'juros acumulados no período (R$)' },
      { symbol: 'PV', meaning: 'capital inicial / valor presente (R$)' },
      { symbol: 'i', meaning: 'taxa de juros por período, na forma decimal' },
      { symbol: 'n', meaning: 'número de períodos (na mesma unidade da taxa)' },
      { symbol: 'FV', meaning: 'montante / valor futuro (R$)' },
    ],
    explanation: [
      t`No regime de **juros simples** os juros de cada período incidem apenas sobre o capital inicial. Por isso o montante cresce de forma **linear** (progressão aritmética): a cada período soma-se a mesma parcela \(PV\cdot i\).`,
      t`A taxa e o prazo devem estar na **mesma unidade de tempo**: se \(i\) é mensal, \(n\) deve estar em meses.`,
    ],
    steps: [t`J_1 = PV\cdot i,\; J_2 = PV\cdot i,\;\dots\;\Rightarrow\; J = \sum_{k=1}^{n} PV\cdot i = PV\cdot i\cdot n`, t`FV = PV + J = PV + PV\,i\,n = PV\,(1+i\,n)`],
    hpNotes: t`Na HP-12C usa-se a tecla % para obter \(PV\cdot i\) e depois multiplica-se por \(n\). Graças à pilha RPN, o capital continua em Y e basta pressionar + para obter o montante.`,
    example: {
      statement: 'R$ 5.000,00 aplicados a 2 % a.m. por 6 meses, em juros simples. Qual o montante?',
      keys: ['5000', 'ENTER', '2', 'PCT', '6', 'MUL', 'ADD'],
      expected: 5600,
      expectedLabel: 'FV = R$ 5.600,00 (J = R$ 600,00)',
    },
  },
  {
    id: 'juros-simples-int',
    title: 'Juros simples comercial e exato (f INT)',
    category: 'Juros simples',
    tex: t`J_{360} = PV \cdot i_{a} \cdot \frac{d}{360} \qquad J_{365} = PV \cdot i_{a} \cdot \frac{d}{365}`,
    variables: [
      { symbol: 'PV', meaning: 'principal (R$)' },
      { symbol: 'i_a', meaning: 'taxa anual de juros, decimal' },
      { symbol: 'd', meaning: 'prazo em dias' },
    ],
    explanation: [
      t`O **ano comercial** considera 360 dias; o **ano civil (exato)** considera 365. A diferença é relevante em operações de curto prazo e em títulos.`,
      t`A taxa anual é convertida para diária dividindo-se por 360 ou 365 e multiplicada pelo número de dias.`,
    ],
    hpNotes: t`Armazene os dias em n, a taxa anual em i e o principal em PV (com sinal negativo, pois é saída de caixa). f INT mostra os juros na base 360; x≷y e R↓ revelam a base 365. Pressionar + soma o principal, obtendo o montante.`,
    example: {
      statement: 'Empréstimo de R$ 450,00 por 60 dias a 7 % a.a. Quais os juros (base 360)?',
      keys: ['CLEAR_FIN', '60', 'n', '7', 'i', '-450', 'PV', 'INT'],
      expected: 5.25,
      expectedLabel: 'J₃₆₀ = R$ 5,25',
    },
  },
  {
    id: 'juros-compostos-fv',
    title: 'Juros compostos — valor futuro',
    category: 'Juros compostos',
    tex: t`FV = PV\,(1 + i)^{n}`,
    variables: [
      { symbol: 'FV', meaning: 'valor futuro / montante (R$)' },
      { symbol: 'PV', meaning: 'valor presente / capital (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'número de períodos' },
      { symbol: '(1+i)^n', meaning: 'fator de acumulação de capital' },
    ],
    explanation: [
      t`Nos **juros compostos** os juros de cada período são incorporados ao capital e passam a render juros ("juros sobre juros"). O crescimento é **exponencial** (progressão geométrica de razão \(1+i\)).`,
      t`É o regime usado em praticamente todo o mercado financeiro: aplicações, financiamentos e cartões de crédito.`,
    ],
    steps: [t`FV_1 = PV(1+i)`, t`FV_2 = FV_1(1+i) = PV(1+i)^2`, t`FV_n = PV(1+i)^n`],
    hpNotes: t`Convenção de sinais: dinheiro que **sai** do bolso é negativo (CHS). Informe n, i e PV; zere PMT e pressione FV. Também é possível calcular diretamente com yˣ: 1,015 ENTER 24 yˣ 10000 ×.`,
    example: {
      statement: 'Aplicação de R$ 10.000,00 a 1,5 % a.m. durante 24 meses.',
      keys: ['CLEAR_FIN', 'END', '24', 'n', '1.5', 'i', '-10000', 'PV', '0', 'PMT', 'FV'],
      expected: 14295.028119,
      expectedLabel: 'FV ≈ R$ 14.295,03',
    },
  },
  {
    id: 'juros-compostos-pv',
    title: 'Juros compostos — valor presente',
    category: 'Juros compostos',
    tex: t`PV = \frac{FV}{(1 + i)^{n}} = FV\,(1+i)^{-n}`,
    variables: [
      { symbol: 'PV', meaning: 'valor presente (R$)' },
      { symbol: 'FV', meaning: 'valor futuro (R$)' },
      { symbol: 'i', meaning: 'taxa de desconto por período, decimal' },
      { symbol: 'n', meaning: 'número de períodos' },
    ],
    explanation: [
      t`Trazer um valor futuro para hoje é **descontar** o dinheiro no tempo: divide-se pelo fator de acumulação \((1+i)^n\).`,
      t`O fator \((1+i)^{-n}\) é chamado **fator de valor presente**. Quanto maior a taxa ou o prazo, menor o valor presente.`,
    ],
    hpNotes: t`Informe n, i e FV e pressione PV. O resultado vem negativo: é quanto você precisaria investir hoje (saída de caixa).`,
    example: {
      statement: 'Quanto aplicar hoje, a 1 % a.m., para ter R$ 20.000,00 em 36 meses?',
      keys: ['CLEAR_FIN', 'END', '36', 'n', '1', 'i', '20000', 'FV', 'PV'],
      expected: -13978.498993,
      expectedLabel: 'PV ≈ −R$ 13.978,50',
    },
  },
  {
    id: 'juros-compostos-taxa',
    title: 'Juros compostos — taxa',
    category: 'Juros compostos',
    tex: t`i = \left(\frac{FV}{PV}\right)^{\frac{1}{n}} - 1`,
    variables: [
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'FV', meaning: 'valor futuro (R$)' },
      { symbol: 'PV', meaning: 'valor presente (R$)' },
      { symbol: 'n', meaning: 'número de períodos' },
    ],
    explanation: [
      t`Isolando \(i\) em \(FV = PV(1+i)^n\): dividimos por \(PV\), extraímos a raiz \(n\)-ésima e subtraímos 1.`,
      t`Quando há pagamentos periódicos (PMT ≠ 0) não existe fórmula fechada; a HP-12C resolve por **método iterativo**.`,
    ],
    steps: [t`\frac{FV}{PV} = (1+i)^n`, t`1+i = \sqrt[n]{\frac{FV}{PV}}`, t`i = \left(\frac{FV}{PV}\right)^{1/n} - 1`],
    hpNotes: t`PV e FV devem ter sinais opostos (aplicação e resgate); caso contrário a HP-12C exibe Error 5.`,
    example: {
      statement: 'R$ 5.000,00 viraram R$ 8.000,00 em 12 meses. Qual a taxa mensal?',
      keys: ['CLEAR_FIN', 'END', '12', 'n', '-5000', 'PV', '8000', 'FV', 'i'],
      expected: 3.994411,
      expectedLabel: 'i ≈ 3,9944 % a.m.',
      tolerance: 0.0001,
    },
  },
  {
    id: 'juros-compostos-prazo',
    title: 'Juros compostos — prazo',
    category: 'Juros compostos',
    tex: t`n = \frac{\ln\left(\frac{FV}{PV}\right)}{\ln(1+i)}`,
    variables: [
      { symbol: 'n', meaning: 'número de períodos' },
      { symbol: 'FV', meaning: 'valor futuro (R$)' },
      { symbol: 'PV', meaning: 'valor presente (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
    ],
    explanation: [
      t`Aplicando logaritmo em ambos os lados de \(FV = PV(1+i)^n\), o expoente "desce" e pode ser isolado.`,
      t`Exemplo clássico: com 1 % a.m. o capital dobra em \(\ln 2/\ln 1{,}01 \approx 69{,}66\) meses.`,
    ],
    steps: [t`\ln\frac{FV}{PV} = n\ln(1+i)`, t`n = \frac{\ln(FV/PV)}{\ln(1+i)}`],
    hpNotes: t`A HP-12C **arredonda n para cima** (69,66 → 70), pois considera que o último período precisa ser completo. Para o valor exato use LN: 2 g LN 1,01 g LN ÷.`,
    example: {
      statement: 'Em quantos meses R$ 1.000,00 dobram a 1 % a.m.?',
      keys: ['CLEAR_FIN', 'END', '1', 'i', '-1000', 'PV', '2000', 'FV', 'n'],
      expected: 70,
      expectedLabel: 'n = 70 meses (exato: 69,66)',
    },
  },
  {
    id: 'capitalizacao-continua',
    title: 'Capitalização contínua',
    category: 'Juros compostos',
    tex: t`FV = PV\,e^{\,i\,n}`,
    variables: [
      { symbol: 'e', meaning: 'número de Euler ≈ 2,71828' },
      { symbol: 'i', meaning: 'taxa nominal contínua por período, decimal' },
      { symbol: 'n', meaning: 'número de períodos' },
    ],
    explanation: [
      t`É o limite dos juros compostos quando a capitalização se torna infinitamente frequente: \(\lim_{m\to\infty}\left(1+\frac{i}{m}\right)^{m n} = e^{i n}\).`,
      t`Muito usada em modelos de derivativos (Black-Scholes) e em finanças quantitativas.`,
    ],
    hpNotes: t`Use g eˣ: calcule \(i\cdot n\), aplique eˣ e multiplique pelo capital.`,
    example: {
      statement: 'R$ 1.000,00 a 10 % a.a. com capitalização contínua por 3 anos.',
      keys: ['0.1', 'ENTER', '3', 'MUL', 'EXP', '1000', 'MUL'],
      expected: 1349.858808,
      expectedLabel: 'FV ≈ R$ 1.349,86',
    },
  },
];
