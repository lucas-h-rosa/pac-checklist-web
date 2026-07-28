import { pool } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import type { Item } from '../types/item.js';

const UNIQUE_VIOLATION_CODE = '23505';

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === UNIQUE_VIOLATION_CODE
  );
}

export const itemRepository = {
  async findAll(): Promise<Item[]> {
    const result = await pool.query<Item>('SELECT id, description, created_at FROM items ORDER BY id');
    return result.rows;
  },

  async create(description: string): Promise<Item> {
    try {
      const result = await pool.query<Item>(
        'INSERT INTO items (description) VALUES ($1) RETURNING id, description, created_at',
        [description],
      );
      return result.rows[0]!;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AppError('Já existe um item com esta descrição.', 409);
      }
      throw error;
    }
  },

  async findManyByIds(ids: number[]): Promise<Item[]> {
    const result = await pool.query<Item>(
      'SELECT id, description, created_at FROM items WHERE id = ANY($1)',
      [ids],
    );
    return result.rows;
  },
};
