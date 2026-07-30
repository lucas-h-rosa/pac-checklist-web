import type { FastifyInstance } from 'fastify';
import { setChecklistItemResult } from '../controllers/checklistExecution.controller.js';

/**
 * Rota da execução de checklist.
 *
 * PUT (e não POST) porque a operação é idempotente: marcar o mesmo item como
 * Conforme duas vezes deixa o sistema no mesmo estado — não cria um registro
 * novo a cada chamada. Isso casa com o upsert do repository.
 *
 * A URL aninhada (/checklists/:checklistId/items/:itemId/result) expressa que o
 * resultado pertence ao par checklist+item, refletindo a chave composta da
 * tabela.
 */
export function checklistExecutionRoutes(app: FastifyInstance): void {
  app.put('/checklists/:checklistId/items/:itemId/result', setChecklistItemResult);
}
