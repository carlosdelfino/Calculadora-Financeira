/**
 * Tradutor de sequências didáticas de teclas.
 * Converte tokens legíveis (`"1000"`, `"CHS"`, `"PV"`, `"NPV"`, `"FIX:2"`) na lista
 * de teclas físicas, para que o catálogo de fórmulas possa executar exemplos
 * passo a passo e a interface destacar cada tecla pressionada.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { KEY_INDEX, keysForCommand } from './KeyLayout';

/** Padrão de token numérico: dígitos com ponto decimal opcional e sinal. */
const NUMBER_TOKEN = /^-?\d+(\.\d+)?$/;

/**
 * Converte um token em ids de teclas.
 * @param token Número (`"-1500.5"`), comando (`"NPV"`), id de tecla (`"ENTER"`) ou `FIX:n`.
 * @returns Ids de teclas na ordem de pressionamento.
 * @throws Error se o token não puder ser resolvido (erro de autoria do catálogo).
 */
export function tokenToKeys(token: string): string[] {
  if (NUMBER_TOKEN.test(token)) {
    const negative = token.startsWith('-');
    const keys = [...token.replace('-', '')].map((c) => (c === '.' ? 'DOT' : c));
    return negative ? [...keys, 'CHS'] : keys;
  }
  if (token.startsWith('FIX:')) return ['f', token.slice(4)];
  if (KEY_INDEX.has(token)) return [token];
  const keys = keysForCommand(token);
  if (!keys) throw new Error(`token de tecla desconhecido: ${token}`);
  return keys;
}

/**
 * Converte uma sequência de tokens em teclas.
 * @param tokens Tokens.
 * @returns Lista achatada de ids de teclas.
 */
export function tokensToKeys(tokens: readonly string[]): string[] {
  return tokens.flatMap(tokenToKeys);
}
