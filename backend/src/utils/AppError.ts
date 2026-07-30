/**
 * Erro de negócio previsto pela aplicação.
 *
 * Serve para distinguir "isso deu errado por um motivo que eu conheço e sei
 * explicar ao usuário" (ex.: checklist não encontrado, item não pertence ao
 * checklist) de um erro inesperado (bug, banco fora do ar).
 *
 * O errorHandler global usa essa distinção para decidir o que expor: a
 * mensagem de um AppError vai para o cliente porque foi escrita para ele;
 * qualquer outra exceção vira uma mensagem genérica de 500, sem vazar detalhe
 * interno.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 400,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
