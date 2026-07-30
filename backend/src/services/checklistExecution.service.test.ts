/**
 * Testes do service de execução — o que tem mais regra de negócio no projeto.
 *
 * Os repositories são mockados para testar as regras isoladamente, sem precisar
 * de um banco de verdade: os testes rodam em milissegundos e falham por causa da
 * regra, não por infraestrutura indisponível.
 *
 * Além do caminho de sucesso, cada validação tem um teste que confirma também que
 * a escrita *não* aconteceu (upsert não chamado) — sem isso, um bug que lançasse
 * o erro depois de já ter gravado passaria despercebido.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checklistExecutionService } from './checklistExecution.service.js';
import { checklistRepository } from '../repositories/checklist.repository.js';
import { checklistExecutionRepository } from '../repositories/checklistExecution.repository.js';
import type { ChecklistWithItems } from '../types/checklist.js';

vi.mock('../repositories/checklist.repository.js', () => ({
  checklistRepository: {
    findAll: vi.fn(),
    findReady: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../repositories/checklistExecution.repository.js', () => ({
  checklistExecutionRepository: {
    upsert: vi.fn(),
  },
}));

/**
 * Fábrica de checklist para os testes. O `overrides` permite que cada teste
 * altere só o que importa para o seu cenário (ex.: status DRAFT), mantendo o
 * resto num estado válido.
 */
function fakeChecklist(overrides: Partial<ChecklistWithItems> = {}): ChecklistWithItems {
  return {
    id: 1,
    name: 'Inspeção',
    description: null,
    status: 'READY',
    created_at: new Date(),
    items: [{ id: 1, description: 'item 1', created_at: new Date(), result: null }],
    ...overrides,
  };
}

describe('checklistExecutionService.setItemResult', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejeita quando o checklist não existe', async () => {
    vi.mocked(checklistRepository.findById).mockResolvedValue(null);

    await expect(checklistExecutionService.setItemResult(1, 1, 'CONFORME')).rejects.toMatchObject({
      statusCode: 404,
      message: 'Checklist não encontrado.',
    });
    expect(checklistExecutionRepository.upsert).not.toHaveBeenCalled();
  });

  it('rejeita quando o checklist não está com status Pronto', async () => {
    vi.mocked(checklistRepository.findById).mockResolvedValue(fakeChecklist({ status: 'DRAFT' }));

    await expect(checklistExecutionService.setItemResult(1, 1, 'CONFORME')).rejects.toMatchObject({
      statusCode: 400,
      message: 'Somente checklists prontos podem ser executados.',
    });
    expect(checklistExecutionRepository.upsert).not.toHaveBeenCalled();
  });

  it('rejeita quando o item não pertence ao checklist', async () => {
    vi.mocked(checklistRepository.findById).mockResolvedValue(fakeChecklist());

    await expect(checklistExecutionService.setItemResult(1, 999, 'CONFORME')).rejects.toMatchObject({
      statusCode: 400,
      message: 'Este item não pertence ao checklist informado.',
    });
    expect(checklistExecutionRepository.upsert).not.toHaveBeenCalled();
  });

  it('grava o resultado quando o checklist está pronto e o item pertence a ele', async () => {
    vi.mocked(checklistRepository.findById).mockResolvedValue(fakeChecklist());

    await checklistExecutionService.setItemResult(1, 1, 'NAO_CONFORME');

    expect(checklistExecutionRepository.upsert).toHaveBeenCalledWith(1, 1, 'NAO_CONFORME');
  });
});
