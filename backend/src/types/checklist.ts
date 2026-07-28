import type { Item } from './item.js';

export type ChecklistStatus = 'DRAFT' | 'READY';

export interface Checklist {
  id: number;
  name: string;
  description: string | null;
  status: ChecklistStatus;
  created_at: Date;
}

export interface ChecklistWithItems extends Checklist {
  items: Item[];
}
