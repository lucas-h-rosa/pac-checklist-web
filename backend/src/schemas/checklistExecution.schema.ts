import { z } from 'zod';

/** Resultado possível para um item na execução do checklist. */
export const executionResultSchema = z.enum(['CONFORME', 'NAO_CONFORME'], {
  errorMap: () => ({ message: 'O resultado deve ser CONFORME ou NAO_CONFORME.' }),
});

/** Corpo de PUT /checklists/:checklistId/items/:itemId/result. */
export const setExecutionResultSchema = z.object({
  result: executionResultSchema,
});

/**
 * Parâmetros de rota da execução: os dois ids que juntos identificam o vínculo
 * em checklist_items. Como em qualquer param de URL, precisam de coerce para
 * sair de string e virar number.
 */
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
