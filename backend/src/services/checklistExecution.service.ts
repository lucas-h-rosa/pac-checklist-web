import { checklistRepository } from '../repositories/checklist.repository.js';
import { checklistExecutionRepository } from '../repositories/checklistExecution.repository.js';
import { AppError } from '../utils/AppError.js';
import type { ExecutionResult } from '../types/checklist.js';

export const checklistExecutionService = {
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
