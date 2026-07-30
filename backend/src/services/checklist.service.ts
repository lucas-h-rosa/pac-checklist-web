import { checklistRepository } from '../repositories/checklist.repository.js';
import { itemRepository } from '../repositories/item.repository.js';
import { AppError } from '../utils/AppError.js';
import type { ChecklistSummary, ChecklistWithItems } from '../types/checklist.js';
import type { CreateChecklistInput } from '../schemas/checklist.schema.js';

/** Regras de negócio de checklists. */
export const checklistService = {
  async list(): Promise<ChecklistSummary[]> {
    return checklistRepository.findAll();
  },

  async listReady(): Promise<ChecklistSummary[]> {
    return checklistRepository.findReady();
  },

  /**
   * Busca um checklist pelo id.
   *
   * O repository devolve null quando não encontra; é aqui que esse null vira um
   * erro de negócio com status 404. Essa é a divisão de responsabilidade da
   * arquitetura: repository fala de dados ("não achei"), service fala de regra
   * ("não achar isso é um erro 404 com esta mensagem").
   */
  async getById(id: number): Promise<ChecklistWithItems> {
    const checklist = await checklistRepository.findById(id);
    if (!checklist) {
      throw new AppError('Checklist não encontrado.', 404);
    }
    return checklist;
  },

  /**
   * Cria um checklist com os itens selecionados.
   *
   * Duas regras acontecem antes de gravar:
   *
   * 1. Deduplicação dos ids. O mesmo item enviado duas vezes violaria a chave
   *    primária composta de checklist_items e faria a transação inteira falhar
   *    com um erro de banco. Deduplicar aqui trata isso como o que é — uma
   *    entrada redundante, não um erro do usuário.
   *
   * 2. Conferência de existência. Fazemos uma consulta única com todos os ids e
   *    comparamos o total encontrado com o total pedido; se diferente,
   *    descobrimos exatamente quais faltam para citá-los na mensagem. Sem isso,
   *    o erro que apareceria seria uma violação de foreign key vinda do driver,
   *    ininteligível para o usuário.
   *
   * A validação vem antes da escrita para não depender do rollback: o insert só
   * é tentado quando já sabemos que os dados são válidos.
   */
  async create(input: CreateChecklistInput): Promise<ChecklistWithItems> {
    const uniqueItemIds = [...new Set(input.itemIds)];
    const existingItems = await itemRepository.findManyByIds(uniqueItemIds);

    if (existingItems.length !== uniqueItemIds.length) {
      const existingIds = new Set(existingItems.map((item) => item.id));
      const missingIds = uniqueItemIds.filter((id) => !existingIds.has(id));
      throw new AppError(`Item(ns) inexistente(s): ${missingIds.join(', ')}.`, 400);
    }

    // Descrição vazia é normalizada para null: no banco, "sem descrição" é
    // NULL, não string vazia. Evita ter dois jeitos de representar a mesma
    // ausência de valor.
    const description = input.description && input.description.length > 0 ? input.description : null;

    return checklistRepository.create({
      name: input.name,
      description,
      status: input.status,
      itemIds: uniqueItemIds,
    });
  },
};
