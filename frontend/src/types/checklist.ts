import type { Item } from './item';

/** Status do checklist: Rascunho (DRAFT) ou Pronto (READY). */
export type ChecklistStatus = 'DRAFT' | 'READY';

export interface Checklist {
  id: number;
  name: string;
  description: string | null;
  status: ChecklistStatus;
  created_at: string;
}

/** Formato das listagens: traz a contagem de itens em vez da lista completa. */
export interface ChecklistSummary extends Checklist {
  item_count: number;
}

/** Resultado da verificação de um item. */
export type ExecutionResult = 'CONFORME' | 'NAO_CONFORME';

/** Item do checklist com o resultado atual (null = ainda não verificado). */
export interface ChecklistItem extends Item {
  result: ExecutionResult | null;
}

/** Formato do detalhe: checklist com todos os itens vinculados. */
export interface ChecklistWithItems extends Checklist {
  items: ChecklistItem[];
}

/**
 * Corpo enviado em POST /checklists.
 *
 * `description` é opcional aqui (e não `string | null` como no retorno) porque o
 * formulário simplesmente omite o campo quando vazio, deixando o backend
 * normalizar para null.
 */
export interface CreateChecklistPayload {
  name: string;
  description?: string;
  status: ChecklistStatus;
  itemIds: number[];
}
