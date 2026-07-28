import { http } from './http';
import type { ApiSuccess } from '../types/api';
import type {
  Checklist,
  ChecklistWithItems,
  CreateChecklistPayload,
  ExecutionResult,
} from '../types/checklist';

export async function createChecklist(payload: CreateChecklistPayload): Promise<ChecklistWithItems> {
  const response = await http.post<ApiSuccess<ChecklistWithItems>>('/checklists', payload);
  return response.data.data;
}

export async function fetchAvailableChecklists(): Promise<Checklist[]> {
  const response = await http.get<ApiSuccess<Checklist[]>>('/checklists/available');
  return response.data.data;
}

export async function fetchChecklistById(id: number): Promise<ChecklistWithItems> {
  const response = await http.get<ApiSuccess<ChecklistWithItems>>(`/checklists/${id}`);
  return response.data.data;
}

export async function setItemExecutionResult(
  checklistId: number,
  itemId: number,
  result: ExecutionResult,
): Promise<void> {
  await http.put(`/checklists/${checklistId}/items/${itemId}/result`, { result });
}
