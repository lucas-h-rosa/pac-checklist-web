import type { FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

function hasClientStatusCode(error: unknown): error is { statusCode: number } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    error.statusCode < 500
  );
}

export function errorHandler(error: Error, request: FastifyRequest, reply: FastifyReply): void {
  if (error instanceof ZodError) {
    reply.status(400).send({
      success: false,
      message: 'Dados inválidos.',
      error: error.flatten().fieldErrors,
    });
    return;
  }

  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      success: false,
      message: error.message,
    });
    return;
  }

  // Erros do próprio Fastify (JSON malformado, Content-Length inválido, etc.) já trazem um statusCode de erro de cliente
  if (hasClientStatusCode(error)) {
    reply.status(error.statusCode).send({
      success: false,
      message: 'Requisição inválida.',
    });
    return;
  }

  request.log.error(error);
  reply.status(500).send({
    success: false,
    message: 'Erro interno do servidor.',
  });
}
