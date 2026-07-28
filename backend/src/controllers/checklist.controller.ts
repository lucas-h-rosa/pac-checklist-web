import type { FastifyReply, FastifyRequest } from 'fastify';
import { checklistService } from '../services/checklist.service.js';
import { createChecklistSchema, checklistIdParamsSchema } from '../schemas/checklist.schema.js';

export async function listChecklists(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const checklists = await checklistService.list();
  await reply.send({ success: true, data: checklists });
}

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
