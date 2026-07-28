import type { FastifyInstance } from 'fastify';
import {
  listChecklists,
  listAvailableChecklists,
  getChecklist,
  createChecklist,
} from '../controllers/checklist.controller.js';

export function checklistRoutes(app: FastifyInstance): void {
  app.get('/checklists', listChecklists);
  app.get('/checklists/available', listAvailableChecklists);
  app.get('/checklists/:id', getChecklist);
  app.post('/checklists', createChecklist);
}
