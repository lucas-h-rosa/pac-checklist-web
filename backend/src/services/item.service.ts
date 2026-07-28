import { itemRepository } from '../repositories/item.repository.js';
import type { Item } from '../types/item.js';
import type { CreateItemInput } from '../schemas/item.schema.js';

export const itemService = {
  async list(): Promise<Item[]> {
    return itemRepository.findAll();
  },

  async create(input: CreateItemInput): Promise<Item> {
    return itemRepository.create(input.description);
  },
};
