import type { FastifyReply, FastifyRequest } from 'fastify';
import { checklistExecutionService } from '../services/checklistExecution.service.js';
import {
  setExecutionResultSchema,
  checklistItemParamsSchema,
} from '../schemas/checklistExecution.schema.js';

export async function setChecklistItemResult(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const { checklistId, itemId } = checklistItemParamsSchema.parse(request.params);
  const { result } = setExecutionResultSchema.parse(request.body);

  await checklistExecutionService.setItemResult(checklistId, itemId, result);

  await reply.send({ success: true, data: { checklistId, itemId, result } });
}
