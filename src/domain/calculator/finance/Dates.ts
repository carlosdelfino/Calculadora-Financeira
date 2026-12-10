/**
 * Funções de calendário da HP-12C: DATE (data futura/passada) e ΔDYS (dias entre datas).
 * As datas são números no formato D.MMAAAA (D.MY) ou M.DDAAAA (M.DY), como na calculadora.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { CalculatorError } from '../model/CalculatorError';
import type { DateFormat } from '../model/types';

/** Milissegundos em um dia. */
const DAY_MS = 86_400_000;
/** Nomes dos dias da semana, índice = `Date.getUTCDay()`. */
const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

/** Partes de uma data civil. */
export interface DateParts {
  day: number;
  month: number;
  year: number;
}

/**
 * Converte o número da HP-12C em partes de data, validando o calendário.
 * @param value Ex.: 15.031998 (D.MY) ou 3.151998 (M.DY).
 * @param format Formato ativo.
 * @throws CalculatorError(8) para datas inválidas ou fora de 1582–4046.
 */
export function parseHpDate(value: number, format: DateFormat): DateParts {
  const digits = Math.round(Math.abs(value) * 1e6);
  const first = Math.floor(digits / 1e6);
  const second = Math.floor(digits / 1e4) % 100;
  const year = digits % 1e4;
  const [day, month] = format === 'DMY' ? [first, second] : [second, first];
  const d = new Date(Date.UTC(year, month - 1, day));
  const valid = d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
  if (!valid || year < 1582 || year > 4046) throw new CalculatorError(8, 'data inválida para o formato ativo (D.MY ou M.DY)');
  return { day, month, year };
}

/** Converte partes em milissegundos UTC. */
function toUtc(p: DateParts): number {
  return Date.UTC(p.year, p.month - 1, p.day);
}

/**
 * Converte partes de data no número da HP-12C.
 * @param p Partes.
 * @param format Formato.
 */
export function toHpDate(p: DateParts, format: DateFormat): number {
  const [a, b] = format === 'DMY' ? [p.day, p.month] : [p.month, p.day];
  return a + b / 100 + p.year / 1e6;
}

/**
 * Soma dias a uma data (DATE).
 * @param value Data base no formato HP.
 * @param days Dias (negativo para retroceder).
 * @param format Formato ativo.
 * @returns Nova data (número HP), partes e dia da semana.
 */
export function addDays(value: number, days: number, format: DateFormat): { value: number; parts: DateParts; weekday: string } {
  const base = parseHpDate(value, format);
  const d = new Date(toUtc(base) + Math.round(days) * DAY_MS);
  const parts = { day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear() };
  return { value: toHpDate(parts, format), parts, weekday: WEEKDAYS[d.getUTCDay()] };
}

/**
 * Dias entre duas datas (ΔDYS): real e base 30/360.
 * @param first Data inicial (Y).
 * @param second Data final (X).
 * @param format Formato ativo.
 */
export function daysBetween(first: number, second: number, format: DateFormat): { actual: number; days360: number } {
  const a = parseHpDate(first, format);
  const b = parseHpDate(second, format);
  const actual = Math.round((toUtc(b) - toUtc(a)) / DAY_MS);
  const d1 = a.day === 31 ? 30 : a.day;
  const d2 = b.day === 31 && d1 >= 30 ? 30 : b.day;
  const days360 = (b.year - a.year) * 360 + (b.month - a.month) * 30 + (d2 - d1);
  return { actual, days360 };
}
