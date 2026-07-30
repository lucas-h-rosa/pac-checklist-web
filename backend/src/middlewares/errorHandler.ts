import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

/**
 * Type guard para erros que o próprio Fastify lança com um statusCode de
 * cliente (4xx) — JSON malformado, Content-Length divergente, rota inexistente.
 *
 * Sem esse tratamento, esses casos cairiam no 500 genérico do final, o que
 * seria enganoso: a culpa é da requisição, não do servidor.
 */
function hasClientStatusCode(error: unknown): error is { statusCode: number } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    error.statusCode < 500
  );
}

/**
 * Error handler global, registrado no Fastify via setErrorHandler.
 *
 * Centralizar aqui em vez de espalhar try/catch pelas rotas dá duas garantias:
 *
 * 1. Formato único de resposta de erro em toda a API, independente de onde a
 *    exceção nasceu (controller, service, repository ou o próprio framework).
 * 2. Um só lugar decide o que é seguro expor. Erro de validação e erro de
 *    negócio têm mensagem escrita para o usuário; qualquer outra coisa é
 *    tratada como bug — loga no servidor e devolve mensagem genérica, para não
 *    vazar stack trace nem detalhe do driver do banco para o cliente.
 *
 * A ordem dos ifs importa: do mais específico para o mais genérico.
 */
export function errorHandler(error: Error, request: FastifyRequest, reply: FastifyReply): void {
  // Falha de validação de entrada: devolve os erros por campo, para o frontend
  // conseguir apontar exatamente o que está errado no formulário.
  if (error instanceof ZodError) {
    reply.status(400).send({
      success: false,
      message: 'Dados inválidos.',
      error: error.flatten().fieldErrors,
    });
    return;
  }

  // Erro de negócio previsto: a mensagem já foi escrita pensando no usuário.
  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      success: false,
      message: error.message,
    });
    return;
  }

  // Erro de cliente vindo do framework (ex.: body malformado).
  if (hasClientStatusCode(error)) {
    reply.status(error.statusCode).send({
      success: false,
      message: 'Requisição inválida.',
    });
    return;
  }

  // Chegou aqui: é inesperado. Detalhe fica no log do servidor, cliente recebe
  // mensagem genérica.
  request.log.error(error);
  reply.status(500).send({
    success: false,
    message: 'Erro interno do servidor.',
  });
}
