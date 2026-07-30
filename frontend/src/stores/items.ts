import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';
import { fetchItems, createItem as createItemRequest } from '../services/items';
import type { Item } from '../types/item';
import type { ApiErrorResponse } from '../types/api';

/**
 * Extrai a mensagem de erro da resposta da API.
 *
 * Quando o backend responde com o nosso envelope de erro, usamos a mensagem dele
 * — ela já foi escrita para o usuário final (ex.: "Já existe um item com esta
 * descrição."). Se não houver resposta (rede fora, servidor inacessível), cai
 * numa mensagem genérica, porque aí não existe mensagem do servidor para mostrar.
 */
function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(err) && err.response) {
    return err.response.data.message;
  }
  return 'Erro inesperado. Tente novamente.';
}

/**
 * Store de itens (setup store, mesmo estilo `<script setup>` dos componentes).
 *
 * Os erros são separados em dois estados de propósito:
 * - `loadError`: falha ao carregar a lista. A tela mostra um aviso fixo e não
 *   renderiza a tabela.
 * - `formError`: falha ao criar um item (ex.: descrição duplicada). A lista
 *   continua visível e o erro aparece junto ao formulário.
 *
 * Um único campo `error` faria a mensagem de "não foi possível carregar"
 * aparecer quando o problema era só o formulário.
 */
export const useItemsStore = defineStore('items', () => {
  const items = ref<Item[]>([]);
  const loading = ref(false);
  const loadError = ref<string | null>(null);
  const formError = ref<string | null>(null);

  async function load(): Promise<void> {
    loading.value = true;
    loadError.value = null;
    try {
      items.value = await fetchItems();
    } catch (err) {
      loadError.value = extractErrorMessage(err);
    } finally {
      // finally garante que o loading desliga mesmo em caso de erro, evitando
      // que a tela fique presa no estado de carregamento.
      loading.value = false;
    }
  }

  /**
   * Cria um item e o adiciona à lista local.
   *
   * O push evita um GET /items extra: a API já devolveu o item criado (com id e
   * created_at), então a tabela reflete a mudança na hora.
   *
   * Retorna boolean para quem chamou saber se deu certo (ex.: limpar o campo do
   * formulário somente em caso de sucesso).
   */
  async function add(description: string): Promise<boolean> {
    formError.value = null;
    try {
      const item = await createItemRequest({ description });
      items.value.push(item);
      return true;
    } catch (err) {
      formError.value = extractErrorMessage(err);
      return false;
    }
  }

  return { items, loading, loadError, formError, load, add };
});
