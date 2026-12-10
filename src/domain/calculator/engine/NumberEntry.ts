/**
 * Buffer de digitação numérica da HP-12C (mantissa, ponto decimal, CHS e EEX).
 * Isola as regras de edição do número em digitação, que ainda não é um resultado,
 * para que o motor apenas consulte o valor e o texto a exibir.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/** Máximo de dígitos da mantissa, como no visor de 10 dígitos da HP-12C. */
const MAX_DIGITS = 10;

/** Número em digitação. */
export class NumberEntry {
  private mantissa = '';
  private exponent: string | null = null;
  private negative = false;
  private expNegative = false;

  /**
   * Acrescenta um dígito à mantissa ou ao expoente.
   * @param digit Caractere de `0` a `9`.
   */
  digit(digit: string): void {
    if (this.exponent !== null) {
      this.exponent = (this.exponent + digit).slice(-2);
      return;
    }
    if (this.mantissa.replace('.', '').length >= MAX_DIGITS) return;
    this.mantissa = this.mantissa === '0' ? digit : this.mantissa + digit;
  }

  /** Insere o ponto decimal (ignorado se já houver ou durante o expoente). */
  dot(): void {
    if (this.exponent !== null || this.mantissa.includes('.')) return;
    this.mantissa = (this.mantissa || '0') + '.';
  }

  /** Inicia o expoente (EEX); mantissa vazia vira 1. */
  eex(): void {
    if (this.exponent !== null) return;
    if (!this.mantissa || Number(this.mantissa) === 0) this.mantissa = '1';
    this.exponent = '';
  }

  /** Troca o sinal da mantissa ou do expoente (se em digitação). */
  chs(): void {
    if (this.exponent !== null) this.expNegative = !this.expNegative;
    else this.negative = !this.negative;
  }

  /**
   * Apaga o último caractere digitado.
   * @returns `true` se ainda resta conteúdo, `false` se o buffer ficou vazio.
   */
  backspace(): boolean {
    if (this.exponent !== null) {
      if (this.exponent.length) this.exponent = this.exponent.slice(0, -1);
      else this.exponent = null;
      return true;
    }
    this.mantissa = this.mantissa.slice(0, -1);
    return this.mantissa.length > 0;
  }

  /** @returns Valor numérico atual. */
  get value(): number {
    const m = Number(this.mantissa || '0') * (this.negative ? -1 : 1);
    const e = Number(this.exponent || '0') * (this.expNegative ? -1 : 1);
    return m * 10 ** e;
  }

  /** @returns Texto para o visor, em pt-BR, ex.: `-1.234,5` ou `1,5 -03`. */
  get text(): string {
    const [int, frac] = (this.mantissa || '0').split('.');
    const grouped = Number(int).toLocaleString('pt-BR');
    let text = (this.negative ? '-' : '') + grouped + (frac !== undefined ? ',' + frac : '');
    if (this.exponent !== null) text += ` ${this.expNegative ? '-' : ' '}${this.exponent.padStart(2, '0')}`.replace('  ', ' ');
    return text;
  }
}
