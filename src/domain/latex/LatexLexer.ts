/**
 * Analisador léxico de um subconjunto de LaTeX matemático.
 * Converte texto como `PV(1+i)^{n}` ou `\frac{1}{2}` em tokens, sem usar `eval`,
 * servindo de base segura para o avaliador de fórmulas digitadas pelo usuário.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/** Tipos de token reconhecidos. */
export type TokenType = 'num' | 'ident' | 'cmd' | 'op' | 'lparen' | 'rparen' | 'lbrace' | 'rbrace' | 'lbracket' | 'rbracket';

/** Token léxico. */
export interface Token {
  type: TokenType;
  value: string;
  /** Posição no texto original (para mensagens de erro). */
  pos: number;
}

/** Erro de sintaxe com posição. */
export class LatexSyntaxError extends Error {
  constructor(
    message: string,
    readonly pos: number,
  ) {
    super(message);
    this.name = 'LatexSyntaxError';
  }
}

/** Comandos de espaçamento/decoração ignorados. */
const IGNORED_COMMANDS = new Set(['left', 'right', 'big', 'Big', 'bigl', 'bigr', 'quad', 'qquad', 'displaystyle', 'limits']);
/** Comandos cujo argumento `{...}` é tratado como identificador textual. */
const TEXT_COMMANDS = new Set(['mathrm', 'text', 'operatorname', 'mathit', 'textrm', 'mathbf']);
/** Caracteres de espaçamento após `\`. */
const SPACING = new Set([',', ';', '!', ':', ' ']);

/** Número agrupado em milhares no padrão pt-BR, sem parte decimal (ex.: `1.000`, `12.345.678`). */
const PT_BR_THOUSANDS = /^\d{1,3}(\.\d{3})+$/;

/**
 * Normaliza um literal numérico pt-BR/en para número JS.
 * Se houver vírgula decimal, pontos são separadores de milhar; sem vírgula, pontos
 * seguidos de grupos de exatamente 3 dígitos também são milhares (`1.000` = mil),
 * pois é assim que a fita da calculadora formata os números.
 * @param raw Texto, ex.: `1.234,5`, `1{,}5`, `0.25`, `1.000`.
 */
function parseNumber(raw: string): number {
  const text = raw.replace('{,}', ',');
  if (text.includes(',')) return Number(text.replace(/\./g, '').replace(',', '.'));
  return Number(PT_BR_THOUSANDS.test(text) ? text.replace(/\./g, '') : text);
}

/** Lê o conteúdo de um grupo `{...}` iniciado em `start` (posição do `{`). */
function readGroup(src: string, start: number): { text: string; end: number } {
  let depth = 0;
  for (let k = start; k < src.length; k++) {
    if (src[k] === '{') depth++;
    else if (src[k] === '}' && --depth === 0) return { text: src.slice(start + 1, k), end: k + 1 };
  }
  throw new LatexSyntaxError('chave { sem fechamento', start);
}

/**
 * Converte o texto em tokens.
 * @param src Expressão LaTeX.
 * @returns Lista de tokens.
 * @throws LatexSyntaxError para caracteres não suportados.
 */
export function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  const single: Record<string, TokenType> = { '(': 'lparen', ')': 'rparen', '{': 'lbrace', '}': 'rbrace', '[': 'lbracket', ']': 'rbracket' };
  let k = 0;
  while (k < src.length) {
    const c = src[k];
    const num = /^\d[\d.]*(?:(?:\{,\}|,)\d+)?/.exec(src.slice(k));
    if (/\s/.test(c) || c === '&') k++;
    else if (num) {
      tokens.push({ type: 'num', value: String(parseNumber(num[0])), pos: k });
      k += num[0].length;
    } else if (/[A-Za-z]/.test(c)) {
      const m = /^[A-Za-z]+/.exec(src.slice(k))![0];
      k += m.length;
      let name = m;
      if (src[k] === '_') {
        const sub = src[k + 1] === '{' ? readGroup(src, k + 1) : { text: src[k + 1] ?? '', end: k + 2 };
        name += `_${sub.text.replace(/[^A-Za-z0-9]/g, '')}`;
        k = sub.end;
      }
      tokens.push({ type: 'ident', value: name, pos: k });
    } else if (c === '\\') {
      if (SPACING.has(src[k + 1])) {
        k += 2;
        continue;
      }
      if (src[k + 1] === '%') {
        tokens.push({ type: 'op', value: '%', pos: k });
        k += 2;
        continue;
      }
      const m = /^[A-Za-z]+/.exec(src.slice(k + 1));
      if (!m) throw new LatexSyntaxError(`comando inválido em ${k}`, k);
      const name = m[0];
      k += 1 + name.length;
      if (IGNORED_COMMANDS.has(name)) continue;
      if (TEXT_COMMANDS.has(name)) {
        const g = readGroup(src, k);
        tokens.push({ type: 'ident', value: g.text.replace(/[^A-Za-z0-9_]/g, ''), pos: k });
        k = g.end;
      } else tokens.push({ type: 'cmd', value: name, pos: k });
    } else if (single[c]) {
      tokens.push({ type: single[c], value: c, pos: k });
      k++;
    } else if ('+-*/^!%'.includes(c)) {
      tokens.push({ type: 'op', value: c, pos: k });
      k++;
    } else if (c === '−') {
      tokens.push({ type: 'op', value: '-', pos: k });
      k++;
    } else if (c === '×' || c === '·') {
      tokens.push({ type: 'op', value: '*', pos: k });
      k++;
    } else throw new LatexSyntaxError(`caractere não suportado "${c}"`, k);
  }
  return tokens;
}
