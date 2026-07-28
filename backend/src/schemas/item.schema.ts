import { z } from 'zod';

export const createItemSchema = z.object({
  description: z
    .string({ required_error: 'A descrição do item é obrigatória.' })
    .trim()
    .min(1, 'A descrição do item é obrigatória.')
    .max(500, 'A descrição do item deve ter no máximo 500 caracteres.'),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
