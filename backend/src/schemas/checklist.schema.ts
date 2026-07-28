import { z } from 'zod';

export const checklistStatusSchema = z.enum(['DRAFT', 'READY'], {
  errorMap: () => ({ message: 'O status deve ser DRAFT ou READY.' }),
});

export const createChecklistSchema = z.object({
  name: z
    .string({ required_error: 'O nome do checklist é obrigatório.' })
    .trim()
    .min(1, 'O nome do checklist é obrigatório.')
    .max(200, 'O nome do checklist deve ter no máximo 200 caracteres.'),
  description: z
    .string()
    .trim()
    .max(2000, 'A descrição do checklist deve ter no máximo 2000 caracteres.')
    .optional()
    .nullable(),
  status: checklistStatusSchema.default('DRAFT'),
  itemIds: z
    .array(
      z
        .number({ invalid_type_error: 'Cada item selecionado deve ser um id numérico.' })
        .int('Cada item selecionado deve ser um id inteiro.')
        .positive('Cada item selecionado deve ser um id positivo.'),
      { required_error: 'Selecione ao menos um item para o checklist.' },
    )
    .min(1, 'Selecione ao menos um item para o checklist.'),
});

export type CreateChecklistInput = z.infer<typeof createChecklistSchema>;

export const checklistIdParamsSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'O id do checklist deve ser numérico.' })
    .int('O id do checklist deve ser um número inteiro.')
    .positive('O id do checklist deve ser positivo.'),
});
