import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';
import {
  createChecklist as createChecklistRequest,
  fetchAvailableChecklists as fetchAvailableChecklistsRequest,
  fetchChecklistById as fetchChecklistByIdRequest,
} from '../services/checklists';
import type { Checklist, ChecklistWithItems, CreateChecklistPayload } from '../types/checklist';
import type { ApiErrorResponse } from '../types/api';

function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(err) && err.response) {
    return err.response.data.message;
  }
  return 'Erro inesperado. Tente novamente.';
}

export const useChecklistsStore = defineStore('checklists', () => {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const availableChecklists = ref<Checklist[]>([]);
  const availableLoading = ref(false);
  const availableError = ref<string | null>(null);

  const selectedChecklist = ref<ChecklistWithItems | null>(null);
  const detailLoading = ref(false);
  const detailError = ref<string | null>(null);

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
    selectedChecklist.value = null;
    try {
      selectedChecklist.value = await fetchChecklistByIdRequest(id);
    } catch (err) {
      detailError.value = extractErrorMessage(err);
    } finally {
      detailLoading.value = false;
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
    loadById,
  };
});
