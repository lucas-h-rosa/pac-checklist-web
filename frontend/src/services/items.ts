import { http } from './http';
import type { ApiSuccess } from '../types/api';
import type { Item, CreateItemPayload } from '../types/item';

/**
 * Chamadas HTTP do domínio de itens.
 *
 * Esta camada só faz a requisição e desembrulha o envelope da API, devolvendo o
 * dado já no tipo do domínio. Os componentes nunca falam com o Axios direto, e
 * o tratamento de erro fica na store (que sabe o que fazer com a falha).
 *
 * O `.data.data` é intencional: o primeiro é do Axios (corpo da resposta), o
 * segundo é o campo `data` do nosso envelope `{ success, data }`.
 */

export async function fetchItems(): Promise<Item[]> {
  const response = await http.get<ApiSuccess<Item[]>>('/items');
  return response.data.data;
}

export async function createItem(payload: CreateItemPayload): Promise<Item> {
  const response = await http.post<ApiSuccess<Item>>('/items', payload);
  return response.data.data;
}
