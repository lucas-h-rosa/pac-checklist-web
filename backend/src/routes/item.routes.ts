import type { FastifyInstance } from 'fastify';
import { listItems, createItem } from '../controllers/item.controller.js';

export function itemRoutes(app: FastifyInstance): void {
  app.get('/items', listItems);
  app.post('/items', createItem);
}
