import type { FastifyInstance } from 'fastify';
import { listItems, createItem } from '../controllers/item.controller.js';

/**
 * Rotas de itens.
 *
 * Um arquivo de rotas por domínio: o mapa de endpoints fica legível e o
 * index.ts só precisa registrar os plugins, sem virar uma lista gigante de
 * app.get/app.post.
 */
export function itemRoutes(app: FastifyInstance): void {
  app.get('/items', listItems);
  app.post('/items', createItem);
}
