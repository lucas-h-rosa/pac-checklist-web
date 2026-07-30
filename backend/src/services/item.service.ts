import { itemRepository } from '../repositories/item.repository.js';
import type { Item } from '../types/item.js';
import type { CreateItemInput } from '../schemas/item.schema.js';

/**
 * Regras de negócio de itens.
 *
 * Este service é intencionalmente fino: o domínio de item não tem regra além do
 * que o schema Zod já valida (descrição obrigatória, com limite) e do que o
 * banco garante (unicidade). Mesmo assim ele existe, por dois motivos:
 * mantém o controller sem acesso direto ao repository (a mesma direção de
 * dependência dos outros domínios) e dá um lugar óbvio para colocar a primeira
 * regra que aparecer, sem refatorar a camada inteira.
 */
export const itemService = {
  async list(): Promise<Item[]> {
    return itemRepository.findAll();
  },

  async create(input: CreateItemInput): Promise<Item> {
    return itemRepository.create(input.description);
  },
};
