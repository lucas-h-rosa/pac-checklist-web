import type { FastifyInstance } from 'fastify';
import { setChecklistItemResult } from '../controllers/checklistExecution.controller.js';

export function checklistExecutionRoutes(app: FastifyInstance): void {
  app.put('/checklists/:checklistId/items/:itemId/result', setChecklistItemResult);
}
