import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import type { Item } from '../types/item.js';

/** Código do Postgres para violação de constraint UNIQUE. */
const UNIQUE_VIOLATION_CODE = '23505';

/**
 * Identifica a violação de unicidade pelo código do erro do Postgres, e não
 * pelo texto da mensagem — texto muda conforme locale e versão do banco, o
 * código é estável.
 */
function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === UNIQUE_VIOLATION_CODE
  );
}

/**
 * Acesso à tabela `items`.
 *
 * Toda query SQL do domínio de itens vive aqui: nenhuma outra camada monta SQL
 * nem importa o pool. Isso mantém um único lugar para revisar performance,
 * índices e nomes de coluna.
 */
export const itemRepository = {
  /** Lista todos os itens, ordenados por id (ordem de cadastro). */
  async findAll(): Promise<Item[]> {
    const result = await pool.query<Item>('SELECT id, description, created_at FROM items ORDER BY id');
    return result.rows;
  },

  async create(description: string): Promise<Item> {
    try {
      // RETURNING evita um SELECT extra para recuperar o id e o created_at
      // gerados pelo banco.
      const result = await pool.query<Item>(
        'INSERT INTO items (description) VALUES ($1) RETURNING id, description, created_at',
        [description],
      );
      // Um INSERT ... RETURNING bem-sucedido sempre traz exatamente uma linha.
      return result.rows[0]!;
    } catch (error) {
      // Traduz o erro cru do banco (índice único em lower(description)) para um
      // erro de negócio com mensagem apresentável. 409 Conflict é o status
      // adequado: a requisição é válida, mas conflita com o estado atual.
      if (isUniqueViolation(error)) {
        throw new AppError('Já existe um item com esta descrição.', 409);
      }
      throw error;
    }
  },

  /**
   * Busca vários itens de uma vez, usado pelo service para conferir se todos os
   * `itemIds` de um checklist existem.
   *
   * `= ANY($1)` recebe o array inteiro como um único parâmetro, em vez de gerar
   * um IN ($1, $2, $3...) com número variável de placeholders — mais simples e
   * sem risco de montar SQL por concatenação.
   */
  async findManyByIds(ids: number[]): Promise<Item[]> {
    const result = await pool.query<Item>(
      'SELECT id, description, created_at FROM items WHERE id = ANY($1)',
      [ids],
    );
    return result.rows;
  },
};
