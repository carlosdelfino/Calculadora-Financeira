/**
 * Fórmulas de séries uniformes de pagamentos (anuidades) e a equação geral da HP-12C.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { FinancialFormula } from '../model';

const t = String.raw;

/** Fórmulas de séries uniformes. */
export const annuityFormulas: FinancialFormula[] = [
  {
    id: 'prestacao-price',
    title: 'Prestação de financiamento (Tabela Price)',
    category: 'Séries uniformes',
    tex: t`PMT = PV \cdot \frac{i\,(1+i)^{n}}{(1+i)^{n} - 1}`,
    variables: [
      { symbol: 'PMT', meaning: 'prestação periódica constante (R$)' },
      { symbol: 'PV', meaning: 'valor financiado (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'número de prestações' },
      { symbol: '\\frac{i(1+i)^n}{(1+i)^n-1}', meaning: 'fator de recuperação de capital (FRC)' },
    ],
    explanation: [
      t`O **Sistema Francês (Tabela Price)** é o mais usado em crediários e financiamentos de veículos: todas as prestações são iguais e postecipadas (a primeira vence um período após a contratação).`,
      t`A fórmula vem de igualar o valor financiado à soma dos valores presentes das prestações: \(PV = \sum_{k=1}^{n} \frac{PMT}{(1+i)^k}\), uma progressão geométrica.`,
    ],
    steps: [
      t`PV = PMT\left[\frac{1}{(1+i)} + \frac{1}{(1+i)^2} + \cdots + \frac{1}{(1+i)^n}\right]`,
      t`PV = PMT\cdot\frac{1-(1+i)^{-n}}{i}`,
      t`PMT = PV\cdot\frac{i}{1-(1+i)^{-n}} = PV\cdot\frac{i(1+i)^n}{(1+i)^n-1}`,
    ],
    hpNotes: t`Modo END (g 8). Informe n, i, PV (positivo: você recebe o dinheiro), FV = 0 e pressione PMT; o resultado negativo indica pagamento.`,
    example: {
      statement: 'Financiamento de R$ 30.000,00 em 48 meses a 1,99 % a.m.',
      keys: ['CLEAR_FIN', 'END', '48', 'n', '1.99', 'i', '30000', 'PV', '0', 'FV', 'PMT'],
      expected: -976.065924,
      expectedLabel: 'PMT ≈ −R$ 976,07',
    },
  },
  {
    id: 'serie-valor-presente',
    title: 'Valor presente de série uniforme',
    category: 'Séries uniformes',
    tex: t`PV = PMT \cdot \frac{1 - (1+i)^{-n}}{i}`,
    variables: [
      { symbol: 'PV', meaning: 'valor presente da série (R$)' },
      { symbol: 'PMT', meaning: 'pagamento periódico (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'número de pagamentos' },
      { symbol: '\\frac{1-(1+i)^{-n}}{i}', meaning: 'fator de valor presente de série (a_{n|i})' },
    ],
    explanation: [
      t`Responde: "quanto vale hoje uma sequência de \(n\) pagamentos iguais?". É usada para avaliar a vista um parcelamento ou calcular o preço justo de uma renda.`,
      t`Cada pagamento é descontado individualmente; a soma da progressão geométrica resulta no fator \(a_{n|i}\).`,
    ],
    hpNotes: t`Informe n, i, PMT (com sinal) e FV = 0; pressione PV.`,
    example: {
      statement: 'Qual o valor à vista de 60 parcelas de R$ 500,00 a 1 % a.m.?',
      keys: ['CLEAR_FIN', 'END', '60', 'n', '1', 'i', '-500', 'PMT', '0', 'FV', 'PV'],
      expected: 22477.519203,
      expectedLabel: 'PV ≈ R$ 22.477,52',
    },
  },
  {
    id: 'serie-valor-futuro',
    title: 'Valor futuro de série uniforme (poupança programada)',
    category: 'Séries uniformes',
    tex: t`FV = PMT \cdot \frac{(1+i)^{n} - 1}{i}`,
    variables: [
      { symbol: 'FV', meaning: 'saldo acumulado ao final (R$)' },
      { symbol: 'PMT', meaning: 'depósito periódico (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'número de depósitos' },
      { symbol: '\\frac{(1+i)^n-1}{i}', meaning: 'fator de acumulação de série (s_{n|i})' },
    ],
    explanation: [
      t`Mostra o montante acumulado com depósitos regulares, como em previdência privada ou reserva de emergência.`,
      t`O primeiro depósito rende \(n-1\) períodos, o segundo \(n-2\), …, o último não rende (modo END).`,
    ],
    steps: [t`FV = PMT\left[(1+i)^{n-1} + (1+i)^{n-2} + \cdots + 1\right] = PMT\cdot\frac{(1+i)^n-1}{i}`],
    hpNotes: t`Informe n, i, PMT negativo (depósito) e PV = 0; pressione FV.`,
    example: {
      statement: 'Depósitos mensais de R$ 300,00 durante 10 anos a 0,8 % a.m.',
      keys: ['CLEAR_FIN', 'END', '120', 'n', '0.8', 'i', '-300', 'PMT', '0', 'PV', 'FV'],
      expected: 60065.240823,
      expectedLabel: 'FV ≈ R$ 60.065,24',
    },
  },
  {
    id: 'serie-antecipada',
    title: 'Série antecipada (com entrada — modo BEGIN)',
    category: 'Séries uniformes',
    tex: t`PV = PMT\,(1+i)\cdot\frac{1-(1+i)^{-n}}{i}`,
    variables: [
      { symbol: 'PV', meaning: 'valor à vista (R$)' },
      { symbol: 'PMT', meaning: 'parcela, sendo a primeira paga no ato (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'número total de parcelas (incluindo a entrada)' },
    ],
    explanation: [
      t`Nas séries **antecipadas** o primeiro pagamento ocorre no instante \(0\) (no ato), como em "10 vezes com entrada". Cada parcela é descontada um período a menos, por isso o fator é multiplicado por \((1+i)\).`,
      t`Na equação geral da HP-12C isso corresponde a \(s = 1\).`,
    ],
    hpNotes: t`Ative BEGIN com g 7 (o visor mostra BEGIN). Lembre-se de voltar para END (g 8) depois.`,
    example: {
      statement: 'Produto de R$ 2.000,00 em 10 parcelas iguais com entrada, a 2 % a.m.',
      keys: ['CLEAR_FIN', 'BEG', '10', 'n', '2', 'i', '2000', 'PV', '0', 'FV', 'PMT'],
      expected: -218.28731,
      expectedLabel: 'PMT ≈ −R$ 218,29',
    },
  },
  {
    id: 'equacao-geral-hp12c',
    title: 'Equação geral do valor do dinheiro no tempo (HP-12C)',
    category: 'Séries uniformes',
    tex: t`PV\,(1+i)^{n} + PMT\,(1 + i\,s)\,\frac{(1+i)^{n} - 1}{i} + FV = 0`,
    variables: [
      { symbol: 'PV', meaning: 'valor presente (R$)' },
      { symbol: 'PMT', meaning: 'pagamento periódico (R$)' },
      { symbol: 'FV', meaning: 'valor futuro (R$)' },
      { symbol: 'i', meaning: 'taxa por período, decimal' },
      { symbol: 'n', meaning: 'número de períodos' },
      { symbol: 's', meaning: '0 = END (postecipado), 1 = BEGIN (antecipado)' },
    ],
    explanation: [
      t`É a equação que a HP-12C resolve ao pressionar n, i, PV, PMT ou FV. Ela afirma que, levados todos ao mesmo instante (o final do prazo), os fluxos de caixa **se anulam**.`,
      t`Por isso a convenção de sinais é essencial: entradas positivas, saídas negativas. Se todos os valores tiverem o mesmo sinal, não há solução (Error 5).`,
      t`n, PV, PMT e FV têm solução algébrica; \(i\) é obtida por método numérico.`,
    ],
    hpNotes: t`Pressionar uma tecla financeira após digitar um número armazena o valor; pressioná-la logo após outra tecla financeira calcula a variável.`,
    example: {
      statement: 'Depósito inicial de R$ 1.000,00 + R$ 200,00 por mês, 24 meses a 0,7 % a.m. Qual o saldo?',
      keys: ['CLEAR_FIN', 'END', '24', 'n', '0.7', 'i', '-1000', 'PV', '-200', 'PMT', 'FV'],
      expected: 6389.22949,
      expectedLabel: 'FV ≈ R$ 6.389,23',
    },
  },
];
