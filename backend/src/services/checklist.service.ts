import { checklistRepository } from '../repositories/checklist.repository.js';
import { itemRepository } from '../repositories/item.repository.js';
import { AppError } from '../utils/AppError.js';
import type { ChecklistSummary, ChecklistWithItems } from '../types/checklist.js';
import type { CreateChecklistInput } from '../schemas/checklist.schema.js';

export const checklistService = {
  async list(): Promise<ChecklistSummary[]> {
    return checklistRepository.findAll();
  },

  async listReady(): Promise<ChecklistSummary[]> {
    return checklistRepository.findReady();
  },

  async getById(id: number): Promise<ChecklistWithItems> {
    const checklist = await checklistRepository.findById(id);
    if (!checklist) {
      throw new AppError('Checklist não encontrado.', 404);
    }
    return checklist;
  },

  async create(input: CreateChecklistInput): Promise<ChecklistWithItems> {
    const uniqueItemIds = [...new Set(input.itemIds)];
    const existingItems = await itemRepository.findManyByIds(uniqueItemIds);

    if (existingItems.length !== uniqueItemIds.length) {
      const existingIds = new Set(existingItems.map((item) => item.id));
      const missingIds = uniqueItemIds.filter((id) => !existingIds.has(id));
      throw new AppError(`Item(ns) inexistente(s): ${missingIds.join(', ')}.`, 400);
    }

    const description = input.description && input.description.length > 0 ? input.description : null;

    return checklistRepository.create({
      name: input.name,
      description,
      status: input.status,
      itemIds: uniqueItemIds,
    });
  },
};
