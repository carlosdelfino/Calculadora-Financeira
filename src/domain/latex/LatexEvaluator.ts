/**
 * Avaliador seguro de expressões LaTeX (parser descendente recursivo).
 * Permite ao estudante digitar fórmulas no editor (ex.: `FV = PV(1+i)^{n}`) e calculá-las
 * com os valores atuais da calculadora, sem `eval` e com mensagens de erro didáticas.
 *
 * Gramática:
 *   expr    := term (('+'|'-') term)*
 *   term    := unary (('*'|'/'|implícito) unary)*
 *   unary   := ('+'|'-') unary | power
 *   power   := postfix ('^' operand)?
 *   postfix := primary ('!'|'%')*
 *   primary := num | ident | (expr) | {expr} | [expr] | \frac{a}{b} | \sqrt[n]{a} | \ln a | \exp a | \pi
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { LatexSyntaxError, tokenize, type Token, type TokenType } from './LatexLexer';

/** Escopo de variáveis disponível na avaliação. */
export type Scope = Record<string, number>;

/** Funções unárias reconhecidas como comandos LaTeX. */
const FUNCTIONS: Record<string, (x: number) => number> = {
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
};

/** Comandos de multiplicação/divisão. */
const MUL_COMMANDS: Record<string, '*' | '/'> = { times: '*', cdot: '*', div: '/' };

/** Tipos de token que podem iniciar um fator (para multiplicação implícita). */
const FACTOR_START = new Set<TokenType>(['num', 'ident', 'lparen', 'lbrace', 'lbracket']);

/** Parser com estado de posição sobre a lista de tokens. */
class Parser {
  private pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly scope: Scope,
  ) {}

  /** Avalia a expressão completa, exigindo consumo de todos os tokens. */
  parse(): number {
    const value = this.expr();
    const rest = this.peek();
    if (rest) throw new LatexSyntaxError(`símbolo inesperado "${rest.value}"`, rest.pos);
    return value;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token {
    const t = this.tokens[this.pos++];
    if (!t) throw new LatexSyntaxError('expressão incompleta', -1);
    return t;
  }

  private expect(type: TokenType): void {
    const t = this.next();
    if (t.type !== type) throw new LatexSyntaxError(`esperado ${type}, encontrado "${t.value}"`, t.pos);
  }

  private isOp(value: string): boolean {
    const t = this.peek();
    return t?.type === 'op' && t.value === value;
  }

  private expr(): number {
    let value = this.term();
    while (this.isOp('+') || this.isOp('-')) {
      const op = this.next().value;
      const rhs = this.term();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }

  /** Detecta operador multiplicativo explícito ou implícito. */
  private mulOperator(): '*' | '/' | 'implicit' | null {
    const t = this.peek();
    if (!t) return null;
    if (t.type === 'op' && (t.value === '*' || t.value === '/')) return t.value;
    if (t.type === 'cmd' && MUL_COMMANDS[t.value]) return MUL_COMMANDS[t.value];
    if (FACTOR_START.has(t.type) || (t.type === 'cmd' && !MUL_COMMANDS[t.value])) return 'implicit';
    return null;
  }

  private term(): number {
    let value = this.unary();
    for (let op = this.mulOperator(); op; op = this.mulOperator()) {
      if (op !== 'implicit') this.next();
      const rhs = this.unary();
      if (op === '/' && rhs === 0) throw new LatexSyntaxError('divisão por zero', -1);
      value = op === '/' ? value / rhs : value * rhs;
    }
    return value;
  }

  private unary(): number {
    if (this.isOp('-')) return this.next(), -this.unary();
    if (this.isOp('+')) return this.next(), this.unary();
    return this.power();
  }

  private power(): number {
    const base = this.postfix();
    if (!this.isOp('^')) return base;
    this.next();
    const exponent = this.isOp('-') ? (this.next(), -this.postfix()) : this.postfix();
    return Math.pow(base, exponent);
  }

  private postfix(): number {
    let value = this.primary();
    while (this.isOp('!') || this.isOp('%')) {
      value = this.next().value === '%' ? value / 100 : factorial(value);
    }
    return value;
  }

  /** Lê um grupo delimitado e avalia seu conteúdo. */
  private group(open: TokenType, close: TokenType): number {
    this.expect(open);
    const value = this.expr();
    this.expect(close);
    return value;
  }

  private primary(): number {
    const t = this.peek();
    if (!t) throw new LatexSyntaxError('expressão incompleta', -1);
    if (t.type === 'lparen') return this.group('lparen', 'rparen');
    if (t.type === 'lbrace') return this.group('lbrace', 'rbrace');
    if (t.type === 'lbracket') return this.group('lbracket', 'rbracket');
    this.next();
    if (t.type === 'num') return Number(t.value);
    if (t.type === 'ident') return this.identifier(t);
    if (t.type === 'cmd') return this.command(t);
    throw new LatexSyntaxError(`símbolo inesperado "${t.value}"`, t.pos);
  }

  /** Resolve identificador no escopo (com fallback para produto de letras). */
  private identifier(t: Token): number {
    if (t.value in this.scope) return this.scope[t.value];
    if (t.value === 'e') return Math.E;
    const letters = [...t.value];
    if (!t.value.includes('_') && letters.every((l) => l in this.scope)) return letters.reduce((acc, l) => acc * this.scope[l], 1);
    throw new LatexSyntaxError(`variável desconhecida "${t.value}"`, t.pos);
  }

  /** Avalia comandos LaTeX (\frac, \sqrt, \ln, \pi...). */
  private command(t: Token): number {
    if (t.value === 'frac' || t.value === 'dfrac' || t.value === 'tfrac') {
      const num = this.group('lbrace', 'rbrace');
      const den = this.group('lbrace', 'rbrace');
      if (den === 0) throw new LatexSyntaxError('divisão por zero', t.pos);
      return num / den;
    }
    if (t.value === 'sqrt') {
      const index = this.peek()?.type === 'lbracket' ? this.group('lbracket', 'rbracket') : 2;
      return Math.pow(this.group('lbrace', 'rbrace'), 1 / index);
    }
    if (t.value === 'pi') return Math.PI;
    const fn = FUNCTIONS[t.value];
    if (fn) return fn(this.power());
    throw new LatexSyntaxError(`comando \\${t.value} não suportado`, t.pos);
  }
}

/** Fatorial de inteiro não negativo. */
function factorial(x: number): number {
  if (!Number.isInteger(x) || x < 0 || x > 170) throw new LatexSyntaxError('fatorial exige inteiro entre 0 e 170', -1);
  let r = 1;
  for (let k = 2; k <= x; k++) r *= k;
  return r;
}

/**
 * Avalia uma expressão LaTeX.
 * @param source Expressão, ex.: `\frac{PV}{(1+i)^{n}}`.
 * @param scope Valores das variáveis.
 * @returns Resultado numérico.
 * @throws LatexSyntaxError se a expressão for inválida ou usar variável desconhecida.
 */
export function evaluateLatex(source: string, scope: Scope = {}): number {
  const value = new Parser(tokenize(source), scope).parse();
  if (!Number.isFinite(value)) throw new LatexSyntaxError('resultado não finito', -1);
  return value;
}
