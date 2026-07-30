import type { FastifyReply, FastifyRequest } from 'fastify';
import { checklistService } from '../services/checklist.service.js';
import { createChecklistSchema, checklistIdParamsSchema } from '../schemas/checklist.schema.js';

/** Controllers de checklists. Só entrada/saída HTTP — regra fica no service. */

export async function listChecklists(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const checklists = await checklistService.list();
  await reply.send({ success: true, data: checklists });
}

/**
 * GET /checklists/available — apenas os checklists Prontos.
 *
 * Endpoint separado do GET /checklists (em vez de um filtro por query string)
 * porque "checklists disponíveis" é um conceito do domínio, não uma variação de
 * consulta: é a tela que o desafio pede, e o nome da rota deixa isso explícito.
 */
export async function listAvailableChecklists(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const checklists = await checklistService.listReady();
  await reply.send({ success: true, data: checklists });
}

export async function getChecklist(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const { id } = checklistIdParamsSchema.parse(request.params);
  const checklist = await checklistService.getById(id);
  await reply.send({ success: true, data: checklist });
}

export async function createChecklist(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const input = createChecklistSchema.parse(request.body);
  const checklist = await checklistService.create(input);
  await reply.status(201).send({ success: true, data: checklist });
}
