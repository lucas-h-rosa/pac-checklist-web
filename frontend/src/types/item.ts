export interface Item {
  id: number;
  description: string;
  created_at: string;
}

export interface CreateItemPayload {
  description: string;
}
