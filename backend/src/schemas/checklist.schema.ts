import { z } from 'zod';

/** Status aceito no cadastro; qualquer outro valor é rejeitado com mensagem própria. */
export const checklistStatusSchema = z.enum(['DRAFT', 'READY'], {
  errorMap: () => ({ message: 'O status deve ser DRAFT ou READY.' }),
});

/**
 * Validação do corpo de POST /checklists.
 *
 * Pontos que valem destaque:
 * - `description` é opcional por exigência do desafio (nullable também é aceito
 *   para o caso do frontend enviar null explicitamente).
 * - `status` tem default DRAFT: criar um checklist sem informar status resulta
 *   em rascunho, que é o estado mais seguro (não aparece na área de
 *   disponíveis por acidente).
 * - `itemIds` exige pelo menos um item: um checklist vazio não faria sentido no
 *   domínio. Note que aqui só validamos o *formato* dos ids; se eles existem no
 *   banco é regra de negócio, verificada no service.
 */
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

/**
 * Validação do :id da URL em GET /checklists/:id.
 *
 * `z.coerce` é obrigatório aqui: parâmetros de rota sempre chegam como string,
 * então "3" precisa virar 3. Um id não numérico ("abc") falha na conversão e cai
 * no invalid_type_error com mensagem em português, em vez de virar NaN e
 * produzir uma query sem sentido.
 */
export const checklistIdParamsSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'O id do checklist deve ser numérico.' })
    .int('O id do checklist deve ser um número inteiro.')
    .positive('O id do checklist deve ser positivo.'),
});
