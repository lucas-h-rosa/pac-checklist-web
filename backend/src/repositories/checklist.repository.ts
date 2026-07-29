import { pool } from '../config/db.js';
import type {
  Checklist,
  ChecklistItem,
  ChecklistStatus,
  ChecklistSummary,
  ChecklistWithItems,
} from '../types/checklist.js';
import type { Item } from '../types/item.js';

interface CreateChecklistParams {
  name: string;
  description: string | null;
  status: ChecklistStatus;
  itemIds: number[];
}

const CHECKLIST_COLUMNS = 'id, name, description, status, created_at';

const CHECKLIST_SUMMARY_QUERY = `
  SELECT
    checklists.id, checklists.name, checklists.description, checklists.status, checklists.created_at,
    COUNT(checklist_items.item_id)::int AS item_count
  FROM checklists
  LEFT JOIN checklist_items ON checklist_items.checklist_id = checklists.id
`;

export const checklistRepository = {
  async findAll(): Promise<ChecklistSummary[]> {
    const result = await pool.query<ChecklistSummary>(
      `${CHECKLIST_SUMMARY_QUERY} GROUP BY checklists.id ORDER BY checklists.id`,
    );
    return result.rows;
  },

  async findReady(): Promise<ChecklistSummary[]> {
    const result = await pool.query<ChecklistSummary>(
      `${CHECKLIST_SUMMARY_QUERY} WHERE checklists.status = 'READY' GROUP BY checklists.id ORDER BY checklists.id`,
    );
    return result.rows;
  },

  async findById(id: number): Promise<ChecklistWithItems | null> {
    const checklistResult = await pool.query<Checklist>(
      `SELECT ${CHECKLIST_COLUMNS} FROM checklists WHERE id = $1`,
      [id],
    );
    const checklist = checklistResult.rows[0];
    if (!checklist) {
      return null;
    }

    const itemsResult = await pool.query<ChecklistItem>(
      `SELECT items.id, items.description, items.created_at, executions.result
       FROM items
       INNER JOIN checklist_items ON checklist_items.item_id = items.id
       LEFT JOIN checklist_item_executions AS executions
         ON executions.checklist_id = checklist_items.checklist_id
        AND executions.item_id = checklist_items.item_id
       WHERE checklist_items.checklist_id = $1
       ORDER BY items.id`,
      [id],
    );

    return { ...checklist, items: itemsResult.rows };
  },

  async create(params: CreateChecklistParams): Promise<ChecklistWithItems> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const checklistResult = await client.query<Checklist>(
        `INSERT INTO checklists (name, description, status)
         VALUES ($1, $2, $3)
         RETURNING ${CHECKLIST_COLUMNS}`,
        [params.name, params.description, params.status],
      );
      const checklist = checklistResult.rows[0]!;

      const itemValues = params.itemIds.map((_, index) => `($1, $${index + 2})`).join(', ');
      await client.query(
        `INSERT INTO checklist_items (checklist_id, item_id) VALUES ${itemValues}`,
        [checklist.id, ...params.itemIds],
      );

      const itemsResult = await client.query<Item>(
        'SELECT id, description, created_at FROM items WHERE id = ANY($1) ORDER BY id',
        [params.itemIds],
      );

      await client.query('COMMIT');

      // Checklist recém-criado: nenhum item pode ter execução registrada ainda.
      const items: ChecklistItem[] = itemsResult.rows.map((item) => ({ ...item, result: null }));

      return { ...checklist, items };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },
};
