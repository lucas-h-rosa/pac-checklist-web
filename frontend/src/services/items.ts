import { http } from './http';
import type { ApiSuccess } from '../types/api';
import type { Item, CreateItemPayload } from '../types/item';

export async function fetchItems(): Promise<Item[]> {
  const response = await http.get<ApiSuccess<Item[]>>('/items');
  return response.data.data;
}

export async function createItem(payload: CreateItemPayload): Promise<Item> {
  const response = await http.post<ApiSuccess<Item>>('/items', payload);
  return response.data.data;
}
