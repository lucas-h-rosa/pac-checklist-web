import { pool } from '../config/db.js';
import type { ExecutionResult } from '../types/checklist.js';

/** Acesso à tabela `checklist_item_executions`. */
export const checklistExecutionRepository = {
  /**
   * Grava o resultado de um item, sobrescrevendo se já existir.
   *
   * O ON CONFLICT resolve o caso de o usuário corrigir uma resposta: em vez de
   * acumular linhas (histórico, explicitamente fora do escopo do desafio), a
   * tabela guarda sempre o estado atual — um resultado por par
   * (checklist, item), garantido pela chave primária composta.
   *
   * `executed_at = now()` é atualizado junto para refletir quando foi a última
   * marcação, não a primeira.
   */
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
