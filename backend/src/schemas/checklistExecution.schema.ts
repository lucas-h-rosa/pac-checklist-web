import { z } from 'zod';

export const executionResultSchema = z.enum(['CONFORME', 'NAO_CONFORME'], {
  errorMap: () => ({ message: 'O resultado deve ser CONFORME ou NAO_CONFORME.' }),
});

export const setExecutionResultSchema = z.object({
  result: executionResultSchema,
});

export const checklistItemParamsSchema = z.object({
  checklistId: z.coerce
    .number({ invalid_type_error: 'O id do checklist deve ser numérico.' })
    .int('O id do checklist deve ser um número inteiro.')
    .positive('O id do checklist deve ser positivo.'),
  itemId: z.coerce
    .number({ invalid_type_error: 'O id do item deve ser numérico.' })
    .int('O id do item deve ser um número inteiro.')
    .positive('O id do item deve ser positivo.'),
});
