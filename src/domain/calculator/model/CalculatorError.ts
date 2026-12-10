/**
 * Erro de domínio da calculadora, espelhando os códigos "Error n" da HP-12C.
 * Permite que os comandos interrompam a operação sem alterar a pilha e que o motor
 * apresente ao usuário uma mensagem educativa, sem expor pilha de chamadas.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/**
 * Códigos de erro adotados (subconjunto da HP-12C):
 * - 0: operação matemática inválida (divisão por zero, raiz de negativo, ln de não positivo);
 * - 3: IRR sem solução ou com múltiplas soluções não localizadas;
 * - 5: problema financeiro sem solução (sinais incoerentes, taxa ≤ −100 %);
 * - 6: registrador de memória inválido;
 * - 8: data inválida;
 * - 9: função não implementada nesta versão educacional.
 */
export type CalculatorErrorCode = 0 | 3 | 5 | 6 | 8 | 9;

/** Exceção lançada pelos comandos quando a operação não pode ser concluída. */
export class CalculatorError extends Error {
  /**
   * @param code Código no estilo HP-12C.
   * @param detail Explicação educativa em português, exibida na fita.
   */
  constructor(
    readonly code: CalculatorErrorCode,
    readonly detail: string,
  ) {
    super(`Error ${code}: ${detail}`);
    this.name = 'CalculatorError';
  }
}
