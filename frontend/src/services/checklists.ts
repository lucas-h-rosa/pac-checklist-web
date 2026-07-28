import { http } from './http';
import type { ApiSuccess } from '../types/api';
import type { ChecklistWithItems, CreateChecklistPayload } from '../types/checklist';

export async function createChecklist(payload: CreateChecklistPayload): Promise<ChecklistWithItems> {
  const response = await http.post<ApiSuccess<ChecklistWithItems>>('/checklists', payload);
  return response.data.data;
}
