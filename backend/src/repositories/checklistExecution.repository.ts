import { pool } from '../config/db.js';
import type { ExecutionResult } from '../types/checklist.js';

export const checklistExecutionRepository = {
  async upsert(checklistId: number, itemId: number, result: ExecutionResult): Promise<void> {
    await pool.query(
      `INSERT INTO checklist_item_executions (checklist_id, item_id, result)
       VALUES ($1, $2, $3)
       ON CONFLICT (checklist_id, item_id)
       DO UPDATE SET result = EXCLUDED.result, executed_at = now()`,
      [checklistId, itemId, result],
    );
  },
};
