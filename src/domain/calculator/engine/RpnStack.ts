/**
 * Pilha RPN de quatro níveis (X, Y, Z, T) da HP-12C.
 * Encapsula as regras de elevação (stack lift), queda (drop) e LAST X,
 * mantendo junto de cada valor a expressão LaTeX que o originou.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { literal } from '../latex/TexBuilder';
import type { StackItem } from '../model/types';

/** Item zero reutilizado na inicialização e nas limpezas. */
const ZERO: StackItem = literal(0);

/**
 * Pilha RPN clássica.
 * Não conhece teclas nem fita: é um modelo puro manipulado pelos comandos.
 */
export class RpnStack {
  x: StackItem = ZERO;
  y: StackItem = ZERO;
  z: StackItem = ZERO;
  t: StackItem = ZERO;
  /** Valor de X antes da última operação (tecla LSTx). */
  lastX: StackItem = ZERO;
  /**
   * Indica se a próxima entrada numérica deve elevar a pilha.
   * ENTER e CLx desabilitam; as demais operações habilitam.
   */
  liftEnabled = true;

  /** Eleva a pilha (T se perde) e coloca o item em X. */
  push(item: StackItem): void {
    this.t = this.z;
    this.z = this.y;
    this.y = this.x;
    this.x = item;
  }

  /**
   * Substitui X e Y pelo resultado de uma operação binária, descendo Z e T.
   * Guarda o X anterior em LAST X e habilita a elevação.
   * @param result Resultado `y op x`.
   */
  collapse(result: StackItem): void {
    this.lastX = this.x;
    this.x = result;
    this.y = this.z;
    this.z = this.t;
    this.liftEnabled = true;
  }

  /**
   * Substitui apenas X (operações unárias), guardando LAST X.
   * @param result Novo valor de X.
   */
  replaceX(result: StackItem): void {
    this.lastX = this.x;
    this.x = result;
    this.liftEnabled = true;
  }

  /**
   * Coloca um resultado calculado em X respeitando a regra de elevação.
   * @param item Resultado (ex.: valor financeiro calculado ou RCL).
   */
  pushResult(item: StackItem): void {
    if (this.liftEnabled) this.push(item);
    else this.x = item;
    this.liftEnabled = true;
  }

  /** Rola a pilha para baixo (R↓). */
  rollDown(): void {
    const { x } = this;
    this.x = this.y;
    this.y = this.z;
    this.z = this.t;
    this.t = x;
    this.liftEnabled = true;
  }

  /** Troca X e Y (x≷y). */
  swap(): void {
    [this.x, this.y] = [this.y, this.x];
    this.liftEnabled = true;
  }

  /** Zera toda a pilha e LAST X. */
  clear(): void {
    this.x = this.y = this.z = this.t = this.lastX = ZERO;
    this.liftEnabled = true;
  }
}
