/**
 * Testes do service de itens.
 *
 * Cobertura deliberadamente enxuta: este service não tem regra própria (a
 * validação está no schema Zod e a unicidade no banco), então os testes apenas
 * garantem que ele delega corretamente ao repository.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { itemService } from './item.service.js';
import { itemRepository } from '../repositories/item.repository.js';

vi.mock('../repositories/item.repository.js', () => ({
  itemRepository: {
    findAll: vi.fn(),
    create: vi.fn(),
    findManyByIds: vi.fn(),
  },
}));

describe('itemService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('list delega para itemRepository.findAll', async () => {
    const items = [{ id: 1, description: 'a', created_at: new Date() }];
    vi.mocked(itemRepository.findAll).mockResolvedValue(items);

    await expect(itemService.list()).resolves.toBe(items);
  });

  it('create repassa a descrição já validada para itemRepository.create', async () => {
    const item = { id: 1, description: 'a', created_at: new Date() };
    vi.mocked(itemRepository.create).mockResolvedValue(item);

    await itemService.create({ description: 'a' });

    expect(itemRepository.create).toHaveBeenCalledWith('a');
  });
});
