/**
 * Fórmulas de fluxo de caixa (VPL/NPV, TIR/IRR) e sistemas de amortização (Price e SAC).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import type { FinancialFormula } from '../model';

const t = String.raw;

/** Fórmulas de fluxo de caixa e amortização. */
export const cashFlowFormulas: FinancialFormula[] = [
  {
    id: 'vpl-npv',
    title: 'Valor Presente Líquido (VPL / NPV)',
    category: 'Fluxo de caixa',
    tex: t`VPL = \sum_{j=0}^{n} \frac{CF_{j}}{(1 + i)^{j}} = CF_0 + \frac{CF_1}{(1+i)} + \cdots + \frac{CF_n}{(1+i)^n}`,
    variables: [
      { symbol: 'CF_j', meaning: 'fluxo de caixa do período j (CF₀ = investimento inicial, normalmente negativo)' },
      { symbol: 'i', meaning: 'taxa mínima de atratividade (TMA) por período, decimal' },
      { symbol: 'n', meaning: 'último período do projeto' },
    ],
    explanation: [
      t`O VPL traz todos os fluxos para a data zero, descontados pela **taxa mínima de atratividade**. Ele mede quanto o projeto cria (ou destrói) de valor hoje.`,
      t`Regra de decisão: \(VPL > 0\) → projeto viável; \(VPL < 0\) → inviável; \(VPL = 0\) → a taxa de desconto é exatamente a TIR.`,
    ],
    hpNotes: t`f FIN para limpar; CF₀ com g CFo, cada fluxo com g CFj e repetições consecutivas com g Nj. Informe a taxa em i e pressione f NPV (o resultado também vai para PV).`,
    example: {
      statement: 'Investimento de R$ 50.000,00 que gera R$ 15.000,00 por ano durante 5 anos. TMA de 10 % a.a.',
      keys: ['CLEAR_FIN', '-50000', 'CF0', '15000', 'CFJ', '5', 'NJ', '10', 'i', 'NPV'],
      expected: 6861.801541,
      expectedLabel: 'VPL ≈ R$ 6.861,80 (viável)',
    },
  },
  {
    id: 'tir-irr',
    title: 'Taxa Interna de Retorno (TIR / IRR)',
    category: 'Fluxo de caixa',
    tex: t`\sum_{j=0}^{n} \frac{CF_{j}}{(1 + TIR)^{j}} = 0`,
    variables: [
      { symbol: 'TIR', meaning: 'taxa que zera o VPL, por período' },
      { symbol: 'CF_j', meaning: 'fluxo de caixa do período j' },
    ],
    explanation: [
      t`A TIR é a taxa de desconto que torna o VPL igual a zero: é a **rentabilidade intrínseca** do projeto.`,
      t`Não existe fórmula fechada para \(n > 4\); a solução é numérica (iterativa). Fluxos com várias trocas de sinal podem ter mais de uma TIR.`,
      t`Regra de decisão: \(TIR > TMA\) → projeto viável.`,
    ],
    hpNotes: t`Com os fluxos já armazenados (CFo, CFj, Nj), pressione f IRR. O resultado vai para o registrador i. Error 3 indica ausência de solução.`,
    example: {
      statement: 'Mesmos fluxos: −R$ 50.000,00 hoje e R$ 15.000,00 por 5 anos. Qual a TIR?',
      keys: ['CLEAR_FIN', '-50000', 'CF0', '15000', 'CFJ', '5', 'NJ', 'IRR'],
      expected: 15.238237,
      expectedLabel: 'TIR ≈ 15,24 % a.a.',
      tolerance: 0.0001,
    },
  },
  {
    id: 'amortizacao-price',
    title: 'Amortização no Sistema Price (f AMORT)',
    category: 'Amortização',
    tex: t`J_k = SD_{k-1}\cdot i \qquad A_k = PMT - J_k \qquad SD_k = SD_{k-1} - A_k`,
    variables: [
      { symbol: 'J_k', meaning: 'juros da parcela k (R$)' },
      { symbol: 'A_k', meaning: 'amortização do principal na parcela k (R$)' },
      { symbol: 'SD_k', meaning: 'saldo devedor após a parcela k (R$)' },
      { symbol: 'PMT', meaning: 'prestação constante (R$)' },
    ],
    explanation: [
      t`Na Tabela Price a prestação é constante, mas sua composição muda: no início a maior parte é **juros**; ao longo do tempo a parcela de **amortização** cresce geometricamente: \(A_{k} = A_1 (1+i)^{k-1}\).`,
      t`Os juros de cada período incidem sobre o saldo devedor anterior.`,
    ],
    hpNotes: t`Calcule PMT, arredonde com f RND e armazene novamente em PMT. Digite quantas parcelas deseja amortizar e pressione f AMORT: X = juros, Y (x≷y) = amortização, RCL PV = saldo devedor. Os juros são arredondados conforme as casas do visor.`,
    example: {
      statement: 'Empréstimo de R$ 10.000,00 em 12 parcelas a 2 % a.m. Quanto de juros há na 1ª parcela?',
      keys: ['CLEAR_FIN', 'END', 'FIX:2', '12', 'n', '2', 'i', '10000', 'PV', '0', 'FV', 'PMT', 'RND', 'PMT', '1', 'AMORT'],
      expected: -200,
      expectedLabel: 'J₁ = −R$ 200,00 (amortização ≈ −R$ 745,60)',
    },
  },
  {
    id: 'amortizacao-sac',
    title: 'Sistema de Amortização Constante (SAC)',
    category: 'Amortização',
    tex: t`A = \frac{PV}{n} \qquad J_k = \left[PV - (k-1)A\right] i \qquad PMT_k = A + J_k`,
    variables: [
      { symbol: 'A', meaning: 'amortização constante (R$)' },
      { symbol: 'J_k', meaning: 'juros da parcela k (R$)' },
      { symbol: 'PMT_k', meaning: 'prestação k, decrescente (R$)' },
      { symbol: 'k', meaning: 'número da parcela (1..n)' },
    ],
    explanation: [
      t`No SAC, muito usado em financiamento imobiliário, a **amortização é fixa** e os juros caem a cada período, pois o saldo devedor diminui linearmente. As prestações formam uma progressão aritmética decrescente de razão \(-A\cdot i\).`,
      t`O total de juros pagos é menor que na Tabela Price para a mesma taxa e prazo.`,
    ],
    steps: [t`SD_{k-1} = PV - (k-1)\frac{PV}{n}`, t`PMT_1 = \frac{PV}{n} + PV\cdot i`],
    hpNotes: t`A HP-12C não possui tecla SAC; use a pilha: PV ENTER i % (juros da 1ª parcela), x≷y, n ÷ (amortização) e + para a prestação.`,
    example: {
      statement: 'Financiamento SAC de R$ 12.000,00 em 12 meses a 1 % a.m. Qual a 1ª prestação?',
      keys: ['12000', 'ENTER', '1', 'PCT', 'SWAP', '12', 'DIV', 'ADD'],
      expected: 1120,
      expectedLabel: 'PMT₁ = R$ 1.120,00 (A = 1.000 + J = 120)',
    },
  },
];
