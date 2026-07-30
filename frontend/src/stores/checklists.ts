import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';
import {
  createChecklist as createChecklistRequest,
  fetchAvailableChecklists as fetchAvailableChecklistsRequest,
  fetchChecklistById as fetchChecklistByIdRequest,
  setItemExecutionResult as setItemExecutionResultRequest,
} from '../services/checklists';
import type {
  ChecklistSummary,
  ChecklistWithItems,
  CreateChecklistPayload,
  ExecutionResult,
} from '../types/checklist';
import type { ApiErrorResponse } from '../types/api';

/** Mesma lógica da store de itens: prioriza a mensagem escrita pelo backend. */
function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(err) && err.response) {
    return err.response.data.message;
  }
  return 'Erro inesperado. Tente novamente.';
}

/**
 * Store de checklists.
 *
 * Atende três telas diferentes (criação, disponíveis e detalhe), e cada uma tem
 * seu próprio par de loading/error. Isso é deliberado: com estado compartilhado,
 * um erro ocorrido na criação apareceria na tela de detalhe ao navegar, ou o
 * spinner de uma tela afetaria a outra.
 */
export const useChecklistsStore = defineStore('checklists', () => {
  // Criação (tela "Novo checklist")
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Listagem (tela "Checklists disponíveis")
  const availableChecklists = ref<ChecklistSummary[]>([]);
  const availableLoading = ref(false);
  const availableError = ref<string | null>(null);

  // Detalhe + execução (tela de um checklist)
  const selectedChecklist = ref<ChecklistWithItems | null>(null);
  const detailLoading = ref(false);
  const detailError = ref<string | null>(null);
  const executionError = ref<string | null>(null);

  /** Retorna o checklist criado (ou null em caso de erro) para a página exibir a confirmação. */
  async function create(payload: CreateChecklistPayload): Promise<ChecklistWithItems | null> {
    loading.value = true;
    error.value = null;
    try {
      return await createChecklistRequest(payload);
    } catch (err) {
      error.value = extractErrorMessage(err);
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function loadAvailable(): Promise<void> {
    availableLoading.value = true;
    availableError.value = null;
    try {
      availableChecklists.value = await fetchAvailableChecklistsRequest();
    } catch (err) {
      availableError.value = extractErrorMessage(err);
    } finally {
      availableLoading.value = false;
    }
  }

  async function loadById(id: number): Promise<void> {
    detailLoading.value = true;
    detailError.value = null;
    // Limpa o checklist anterior antes de buscar: sem isso, navegar de um
    // checklist para outro mostraria brevemente os dados do anterior.
    selectedChecklist.value = null;
    try {
      selectedChecklist.value = await fetchChecklistByIdRequest(id);
    } catch (err) {
      detailError.value = extractErrorMessage(err);
    } finally {
      detailLoading.value = false;
    }
  }

  /**
   * Marca um item como Conforme / Não conforme.
   *
   * Após o sucesso, atualiza apenas o item afetado no estado local em vez de
   * recarregar o checklist inteiro — a resposta visual fica imediata e evita uma
   * requisição a mais por clique. A atualização acontece só depois do await, ou
   * seja, a tela nunca mostra um resultado que o servidor não confirmou.
   */
  async function setItemResult(
    checklistId: number,
    itemId: number,
    result: ExecutionResult,
  ): Promise<void> {
    executionError.value = null;
    try {
      await setItemExecutionResultRequest(checklistId, itemId, result);
      const item = selectedChecklist.value?.items.find((current) => current.id === itemId);
      if (item) {
        item.result = result;
      }
    } catch (err) {
      executionError.value = extractErrorMessage(err);
    }
  }

  return {
    loading,
    error,
    create,
    availableChecklists,
    availableLoading,
    availableError,
    loadAvailable,
    selectedChecklist,
    detailLoading,
    detailError,
    executionError,
    loadById,
    setItemResult,
  };
});
