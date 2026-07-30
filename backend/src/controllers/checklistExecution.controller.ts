import type { FastifyReply, FastifyRequest } from 'fastify';
import { checklistExecutionService } from '../services/checklistExecution.service.js';
import {
  setExecutionResultSchema,
  checklistItemParamsSchema,
} from '../schemas/checklistExecution.schema.js';

/**
 * Registra o resultado de um item na execução do checklist.
 *
 * Valida params e corpo separadamente (são schemas distintos, com mensagens
 * próprias) e devolve o que foi gravado, para o frontend confirmar o estado sem
 * precisar refazer um GET do checklist inteiro.
 */
export async function setChecklistItemResult(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { checklistId, itemId } = checklistItemParamsSchema.parse(request.params);
  const { result } = setExecutionResultSchema.parse(request.body);

  await checklistExecutionService.setItemResult(checklistId, itemId, result);

  await reply.send({ success: true, data: { checklistId, itemId, result } });
}
