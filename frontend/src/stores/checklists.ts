import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';
import { createChecklist as createChecklistRequest } from '../services/checklists';
import type { ChecklistWithItems, CreateChecklistPayload } from '../types/checklist';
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

  return { loading, error, create };
});
