/**
 * Modelo do catálogo de fórmulas financeiras educacionais.
 * Define a estrutura de cada fórmula (expressão, variáveis, explicação, exemplo
 * executável na HP-12C) consumida pelo combobox, pelo painel lateral e pelos testes.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/** Categorias exibidas como grupos no combobox. */
export type FormulaCategory =
  | 'Juros simples'
  | 'Juros compostos'
  | 'Séries uniformes'
  | 'Taxas'
  | 'Fluxo de caixa'
  | 'Amortização'
  | 'Desconto'
  | 'Percentuais'
  | 'Depreciação'
  | 'Estatística e datas';

/** Variável que aparece na fórmula. */
export interface FormulaVariable {
  /** Símbolo em LaTeX. */
  symbol: string;
  /** Significado e unidade. */
  meaning: string;
}

/** Exemplo resolvido, executável tecla a tecla na calculadora. */
export interface FormulaExample {
  /** Enunciado do problema. */
  statement: string;
  /** Tokens de teclas (ver `KeyPlayer.tokenToKeys`). */
  keys: string[];
  /** Valor esperado em X ao final (validado nos testes automatizados). */
  expected: number;
  /** Descrição do resultado, ex.: `FV ≈ R$ 14.295,03`. */
  expectedLabel: string;
  /** Tolerância absoluta na comparação (padrão 0,01). */
  tolerance?: number;
}

/** Fórmula financeira do catálogo. */
export interface FinancialFormula {
  /** Identificador estável (usado na URL/combobox). */
  id: string;
  title: string;
  category: FormulaCategory;
  /** Fórmula principal em LaTeX (sem delimitadores). */
  tex: string;
  variables: FormulaVariable[];
  /** Parágrafos explicativos; aceitam matemática inline com `\( … \)`. */
  explanation: string[];
  /** Passos de dedução/transformação, cada um uma equação LaTeX. */
  steps?: string[];
  /** Como a HP-12C trata a fórmula (teclas, convenções de sinal). */
  hpNotes: string;
  example: FormulaExample;
}
