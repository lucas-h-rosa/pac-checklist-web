import type { FastifyInstance } from 'fastify';
import {
  listChecklists,
  listAvailableChecklists,
  getChecklist,
  createChecklist,
} from '../controllers/checklist.controller.js';

/**
 * Rotas de checklists.
 *
 * A ordem importa: `/checklists/available` precisa ser declarada antes de
 * `/checklists/:id`, senão "available" seria capturado como se fosse um id.
 * (O Fastify usa roteamento por radix tree e prioriza rota estática sobre
 * paramétrica, mas manter a ordem explícita evita depender desse detalhe.)
 */
export function checklistRoutes(app: FastifyInstance): void {
  app.get('/checklists', listChecklists);
  app.get('/checklists/available', listAvailableChecklists);
  app.get('/checklists/:id', getChecklist);
  app.post('/checklists', createChecklist);
}
