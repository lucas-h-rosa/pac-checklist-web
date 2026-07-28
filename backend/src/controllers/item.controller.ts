import type { FastifyReply, FastifyRequest } from 'fastify';
import { itemService } from '../services/item.service.js';
import { createItemSchema } from '../schemas/item.schema.js';

export async function listItems(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const items = await itemService.list();
  await reply.send({ success: true, data: items });
}

export async function createItem(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const input = createItemSchema.parse(request.body);
  const item = await itemService.create(input);
  await reply.status(201).send({ success: true, data: item });
}
