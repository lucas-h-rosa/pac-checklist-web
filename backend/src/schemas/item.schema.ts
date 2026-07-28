import { z } from 'zod';

export const createItemSchema = z.object({
  description: z.string().trim().min(1, 'A descrição do item é obrigatória.'),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
