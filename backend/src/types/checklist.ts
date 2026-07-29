import type { Item } from './item.js';

export type ChecklistStatus = 'DRAFT' | 'READY';

export interface Checklist {
  id: number;
  name: string;
  description: string | null;
  status: ChecklistStatus;
  created_at: Date;
}

export interface ChecklistSummary extends Checklist {
  item_count: number;
}

export type ExecutionResult = 'CONFORME' | 'NAO_CONFORME';

export interface ChecklistItem extends Item {
  result: ExecutionResult | null;
}

export interface ChecklistWithItems extends Checklist {
  items: ChecklistItem[];
}
