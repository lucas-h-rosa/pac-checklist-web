import { checklistRepository } from '../repositories/checklist.repository.js';
import { checklistExecutionRepository } from '../repositories/checklistExecution.repository.js';
import { AppError } from '../utils/AppError.js';
import type { ExecutionResult } from '../types/checklist.js';

/**
 * Regras de negócio da execução de checklist (diferencial do desafio).
 *
 * É o service com mais regra do projeto, e por isso o mais coberto por testes.
 */
export const checklistExecutionService = {
  /**
   * Registra o resultado (Conforme / Não conforme) de um item do checklist.
   *
   * Valida três coisas, na ordem em que fazem sentido:
   *
   * 1. O checklist existe (404).
   * 2. O checklist está Pronto. Rascunho é um checklist ainda em montagem;
   *    permitir executá-lo geraria respostas para uma estrutura que ainda pode
   *    mudar.
   * 3. O item realmente pertence a este checklist. Sem essa checagem, um id de
   *    item válido mas de outro checklist seria aceito pela API — a foreign key
   *    composta barraria no banco, mas com erro cru; aqui a mensagem é clara.
   *
   * A busca já traz o checklist com seus itens, então as três validações saem de
   * uma consulta só, sem query extra para conferir o vínculo.
   */
  async setItemResult(checklistId: number, itemId: number, result: ExecutionResult): Promise<void> {
    const checklist = await checklistRepository.findById(checklistId);
    if (!checklist) {
      throw new AppError('Checklist não encontrado.', 404);
    }

    if (checklist.status !== 'READY') {
      throw new AppError('Somente checklists prontos podem ser executados.', 400);
    }

    const belongsToChecklist = checklist.items.some((item) => item.id === itemId);
    if (!belongsToChecklist) {
      throw new AppError('Este item não pertence ao checklist informado.', 400);
    }

    await checklistExecutionRepository.upsert(checklistId, itemId, result);
  },
};
