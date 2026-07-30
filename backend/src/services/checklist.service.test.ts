/**
 * Testes do service de checklists, com foco nas três regras que ele aplica antes
 * de gravar: validar que os itens existem, deduplicar ids repetidos e normalizar
 * descrição vazia para null.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checklistService } from './checklist.service.js';
import { checklistRepository } from '../repositories/checklist.repository.js';
import { itemRepository } from '../repositories/item.repository.js';
import type { ChecklistWithItems } from '../types/checklist.js';
import type { Item } from '../types/item.js';

vi.mock('../repositories/checklist.repository.js', () => ({
  checklistRepository: {
    findAll: vi.fn(),
    findReady: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../repositories/item.repository.js', () => ({
  itemRepository: {
    findAll: vi.fn(),
    create: vi.fn(),
    findManyByIds: vi.fn(),
  },
}));

function fakeItem(id: number): Item {
  return { id, description: `item ${id}`, created_at: new Date() };
}

function fakeChecklist(): ChecklistWithItems {
  return {
    id: 1,
    name: 'Inspeção',
    description: null,
    status: 'DRAFT',
    created_at: new Date(),
    items: [],
  };
}

describe('checklistService.create', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejeita quando algum itemId não existe, sem chegar a persistir', async () => {
    vi.mocked(itemRepository.findManyByIds).mockResolvedValue([fakeItem(1)]);

    await expect(
      checklistService.create({ name: 'X', status: 'DRAFT', itemIds: [1, 2] }),
    ).rejects.toMatchObject({ statusCode: 400, message: 'Item(ns) inexistente(s): 2.' });

    expect(checklistRepository.create).not.toHaveBeenCalled();
  });

  it('deduplica itemIds repetidos antes de consultar e de persistir', async () => {
    vi.mocked(itemRepository.findManyByIds).mockResolvedValue([fakeItem(1)]);
    vi.mocked(checklistRepository.create).mockResolvedValue(fakeChecklist());

    await checklistService.create({ name: 'X', status: 'DRAFT', itemIds: [1, 1, 1] });

    expect(itemRepository.findManyByIds).toHaveBeenCalledWith([1]);
    expect(checklistRepository.create).toHaveBeenCalledWith(expect.objectContaining({ itemIds: [1] }));
  });

  it('normaliza descrição vazia para null antes de persistir', async () => {
    vi.mocked(itemRepository.findManyByIds).mockResolvedValue([fakeItem(1)]);
    vi.mocked(checklistRepository.create).mockResolvedValue(fakeChecklist());

    await checklistService.create({ name: 'X', description: '', status: 'DRAFT', itemIds: [1] });

    expect(checklistRepository.create).toHaveBeenCalledWith(expect.objectContaining({ description: null }));
  });
});
