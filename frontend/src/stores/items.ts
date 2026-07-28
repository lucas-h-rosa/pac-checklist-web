import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';
import { fetchItems, createItem as createItemRequest } from '../services/items';
import type { Item } from '../types/item';
import type { ApiErrorResponse } from '../types/api';

function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(err) && err.response) {
    return err.response.data.message;
  }
  return 'Erro inesperado. Tente novamente.';
}

export const useItemsStore = defineStore('items', () => {
  const items = ref<Item[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function load(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      items.value = await fetchItems();
    } catch (err) {
      error.value = extractErrorMessage(err);
    } finally {
      loading.value = false;
    }
  }

  async function add(description: string): Promise<boolean> {
    error.value = null;
    try {
      const item = await createItemRequest({ description });
      items.value.push(item);
      return true;
    } catch (err) {
      error.value = extractErrorMessage(err);
      return false;
    }
  }

  return { items, loading, error, load, add };
});
