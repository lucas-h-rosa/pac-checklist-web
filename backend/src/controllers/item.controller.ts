import type { FastifyReply, FastifyRequest } from 'fastify';
import { itemService } from '../services/item.service.js';
import { createItemSchema } from '../schemas/item.schema.js';

/**
 * Controllers de itens.
 *
 * Responsabilidade única desta camada: traduzir HTTP <-> domínio. Valida a
 * entrada, chama o service e formata a resposta no envelope padrão da API.
 * Nenhuma regra de negócio e nenhum SQL aqui.
 *
 * São funções soltas (e não métodos de um objeto) de propósito: passar
 * `objeto.metodo` como handler do Fastify desvincula o `this`, o que o
 * typescript-eslint sinaliza com razão. Funções exportadas evitam o problema
 * na origem.
 */

export async function listItems(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const items = await itemService.list();
  await reply.send({ success: true, data: items });
}

export async function createItem(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  // .parse lança ZodError se o corpo for inválido; o error handler global
  // converte isso na resposta 400 com os erros por campo. Por isso não há
  // try/catch aqui.
  const input = createItemSchema.parse(request.body);
  const item = await itemService.create(input);
  // 201 Created: recurso novo criado, devolvido no corpo da resposta.
  await reply.status(201).send({ success: true, data: item });
}
