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

/**
 * Query base das listagens, com a contagem de itens vinculados.
 *
 * LEFT JOIN (e não INNER) para que um checklist sem itens ainda apareça, com
 * item_count = 0. O `::int` é necessário porque COUNT() no Postgres retorna
 * bigint, que o driver `pg` entrega como string para não perder precisão — sem
 * o cast, item_count chegaria como "2" em vez de 2 e quebraria a tipagem.
 */
const CHECKLIST_SUMMARY_QUERY = `
  SELECT
    checklists.id, checklists.name, checklists.description, checklists.status, checklists.created_at,
    COUNT(checklist_items.item_id)::int AS item_count
  FROM checklists
  LEFT JOIN checklist_items ON checklist_items.checklist_id = checklists.id
`;

/** Acesso às tabelas `checklists` e `checklist_items`. */
export const checklistRepository = {
  /** Todos os checklists, independente do status. */
  async findAll(): Promise<ChecklistSummary[]> {
    const result = await pool.query<ChecklistSummary>(
      `${CHECKLIST_SUMMARY_QUERY} GROUP BY checklists.id ORDER BY checklists.id`,
    );
    return result.rows;
  },

  /**
   * Apenas os checklists prontos — é o que alimenta a tela "Checklists
   * disponíveis". O filtro por status fica no SQL, e não em memória, para não
   * trazer rascunhos do banco à toa.
   */
  async findReady(): Promise<ChecklistSummary[]> {
    const result = await pool.query<ChecklistSummary>(
      `${CHECKLIST_SUMMARY_QUERY} WHERE checklists.status = 'READY' GROUP BY checklists.id ORDER BY checklists.id`,
    );
    return result.rows;
  },

  /**
   * Checklist com seus itens e o resultado de cada um.
   *
   * São duas queries em vez de um único JOIN com todas as colunas: o JOIN
   * traria os dados do checklist repetidos em cada linha de item, e ainda
   * exigiria agrupar manualmente o resultado em memória. Com duas queries o
   * mapeamento é direto. Retorna null quando o checklist não existe — quem
   * decide que isso é um 404 é o service, não o repository.
   */
  async findById(id: number): Promise<ChecklistWithItems | null> {
    const checklistResult = await pool.query<Checklist>(
      `SELECT ${CHECKLIST_COLUMNS} FROM checklists WHERE id = $1`,
      [id],
    );
    const checklist = checklistResult.rows[0];
    if (!checklist) {
      return null;
    }

    // LEFT JOIN com as execuções: itens ainda não verificados vêm com
    // result = null, em vez de simplesmente desaparecerem da lista.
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

  /**
   * Cria o checklist e vincula os itens selecionados.
   *
   * Roda dentro de uma transação porque são dois INSERTs que precisam valer como
   * uma operação só: se o vínculo dos itens falhar, o checklist não pode ficar
   * salvo pela metade (sem nenhum item, contrariando a regra de "ao menos um").
   * Por isso usamos um client dedicado do pool — BEGIN/COMMIT valem por conexão,
   * então emitir os comandos direto no pool poderia espalhá-los por conexões
   * diferentes e não formar uma transação de fato.
   */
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

      // Monta um VALUES com um par ($1, $N) por item, para inserir todos os
      // vínculos numa única query em vez de um INSERT por item. $1 é sempre o
      // checklist_id; os itens começam em $2.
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
      // release() sempre, mesmo em erro: sem isso a conexão não volta ao pool e
      // o pool acaba esgotado depois de algumas falhas.
      client.release();
    }
  },
};
