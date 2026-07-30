import { z } from 'zod';

/**
 * Validação do corpo de POST /items.
 *
 * Todas as mensagens são definidas explicitamente porque as mensagens padrão do
 * Zod vêm em inglês ("Required", "String must contain at least 1 character") e
 * chegariam cruas na tela do usuário.
 *
 * `.trim()` roda antes do `.min(1)`, então uma descrição só com espaços é
 * rejeitada em vez de gerar um item em branco no banco. O limite de 500 evita
 * que um TEXT sem restrição receba um valor absurdo.
 */
export const createItemSchema = z.object({
  description: z
    .string({ required_error: 'A descrição do item é obrigatória.' })
    .trim()
    .min(1, 'A descrição do item é obrigatória.')
    .max(500, 'A descrição do item deve ter no máximo 500 caracteres.'),
});

// Tipo derivado do schema (z.infer) para não declarar a mesma forma duas vezes:
// mudar o schema atualiza o tipo automaticamente.
export type CreateItemInput = z.infer<typeof createItemSchema>;
