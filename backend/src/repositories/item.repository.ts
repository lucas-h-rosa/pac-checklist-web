import { pool } from '../config/db.js';
import type { Item } from '../types/item.js';

export const itemRepository = {
  async findAll(): Promise<Item[]> {
    const result = await pool.query<Item>('SELECT id, description, created_at FROM items ORDER BY id');
    return result.rows;
  },

  async create(description: string): Promise<Item> {
    const result = await pool.query<Item>(
      'INSERT INTO items (description) VALUES ($1) RETURNING id, description, created_at',
      [description],
    );
    return result.rows[0]!;
  },

  async findManyByIds(ids: number[]): Promise<Item[]> {
    const result = await pool.query<Item>(
      'SELECT id, description, created_at FROM items WHERE id = ANY($1)',
      [ids],
    );
    return result.rows;
  },
};
