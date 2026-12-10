/**
 * Avaliação linha a linha do editor de fórmulas.
 * Cada linha pode conter delimitadores MathJax (`\[ \]`, `$$`, `\( \)`), atribuições
 * (`M = 1000(1+0{,}01)^{12}`) e cadeias de igualdades; a última parte é avaliada
 * e, se a primeira for um identificador, o resultado é atribuído a ele no escopo.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { LoggerFactory } from '../../shared/logging/Logger';
import { evaluateLatex, type Scope } from './LatexEvaluator';

const log = LoggerFactory.get('LatexDocument.ts');

/** Resultado da avaliação de uma linha. */
export interface LineResult {
  /** Número da linha (1-based). */
  line: number;
  /** Texto da expressão avaliada (sem delimitadores). */
  source: string;
  value?: number;
  /** Variável atribuída, se houver. */
  assigned?: string;
  error?: string;
}

/** Remove delimitadores MathJax e espaços nas extremidades. */
export function stripDelimiters(line: string): string {
  return line
    .trim()
    .replace(/^\\\[|\\\]$/g, '')
    .replace(/^\$\$|\$\$$/g, '')
    .replace(/^\\\(|\\\)$/g, '')
    .replace(/^\$|\$$/g, '')
    .trim();
}

/** Separadores de igualdade/atribuição aceitos (`\leftarrow` vem da fita da calculadora). */
const EQUALITY = /=|\\approx|\\Rightarrow|\\leftarrow/;
/** Linha composta apenas por texto descritivo (`\text{...}`), ignorada na avaliação. */
const TEXT_ONLY = /^\\text\{[^}]*\}$/;
/** Identificador simples (permitindo subscrito) no lado esquerdo de uma atribuição. */
const ASSIGNABLE = /^\s*(?:\\mathrm\{)?([A-Za-z]+(?:_\{?[A-Za-z0-9]+\}?)?)\}?\s*$/;

/**
 * Avalia uma única linha.
 * @param raw Linha bruta do editor.
 * @param lineNo Número da linha.
 * @param scope Escopo (mutado em atribuições).
 * @returns Resultado ou `null` para linhas vazias/comentários.
 */
export function evaluateLine(raw: string, lineNo: number, scope: Scope): LineResult | null {
  const source = stripDelimiters(raw);
  if (!source || source.startsWith('%') || TEXT_ONLY.test(source)) return null;
  const parts = source.split(EQUALITY).map((p) => p.trim()).filter(Boolean);
  const target = parts.length > 1 ? ASSIGNABLE.exec(parts[0])?.[1]?.replace(/[{}]/g, '') : undefined;
  const candidates = parts.length > 1 ? parts.slice(1).reverse() : parts;
  let lastError = '';
  for (const expr of candidates) {
    try {
      const value = evaluateLatex(expr, scope);
      if (target) scope[target] = value;
      return { line: lineNo, source, value, assigned: target };
    } catch (err) {
      lastError = (err as Error).message;
    }
  }
  log.debug('evaluateLine', 'linha não avaliada', { line: lineNo, error: lastError });
  return { line: lineNo, source, error: lastError };
}

/**
 * Avalia todas as linhas do documento em sequência, propagando atribuições.
 * @param text Conteúdo do editor.
 * @param base Escopo inicial (registradores da calculadora).
 * @returns Resultados por linha (apenas linhas com conteúdo).
 */
export function evaluateDocument(text: string, base: Scope): LineResult[] {
  const scope: Scope = { ...base };
  const results = text
    .split('\n')
    .map((line, idx) => evaluateLine(line, idx + 1, scope))
    .filter((r): r is LineResult => r !== null);
  log.info('evaluateDocument', 'documento avaliado', { lines: results.length, errors: results.filter((r) => r.error).length });
  return results;
}
