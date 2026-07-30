import type { Item } from './item.js';

/**
 * Status do checklist. Espelha o enum nativo `checklist_status` do Postgres:
 * DRAFT (Rascunho) e READY (Pronto).
 */
export type ChecklistStatus = 'DRAFT' | 'READY';

/** Checklist como está na tabela, sem os itens vinculados. */
export interface Checklist {
  id: number;
  name: string;
  description: string | null;
  status: ChecklistStatus;
  created_at: Date;
}

/**
 * Checklist para as telas de listagem.
 *
 * Traz só a contagem de itens em vez da lista completa: a tela de disponíveis
 * mostra "N itens" em cada card, e buscar todos os itens de todos os checklists
 * só para contá-los seria desperdício (um SELECT extra por card).
 */
export interface ChecklistSummary extends Checklist {
  item_count: number;
}

/** Resultado da verificação de um item durante a execução do checklist. */
export type ExecutionResult = 'CONFORME' | 'NAO_CONFORME';

/**
 * Item dentro de um checklist, com o resultado da última execução.
 *
 * `result: null` significa "ainda não verificado" — é o estado inicial de todo
 * item recém-vinculado, e vem do LEFT JOIN com checklist_item_executions.
 */
export interface ChecklistItem extends Item {
  result: ExecutionResult | null;
}

/** Checklist completo, para a tela de detalhe. */
export interface ChecklistWithItems extends Checklist {
  items: ChecklistItem[];
}
