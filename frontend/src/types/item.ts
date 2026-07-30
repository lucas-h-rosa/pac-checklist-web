/**
 * Item de verificação, como chega da API.
 *
 * `created_at` em snake_case e `string` (não Date) espelham exatamente o JSON
 * devolvido pelo backend — datas viram string na serialização. Manter o mesmo
 * formato dispensa uma camada de conversão entre API e componentes; a formatação
 * para exibição acontece no componente que mostra a data.
 */
export interface Item {
  id: number;
  description: string;
  created_at: string;
}

/** Corpo enviado em POST /items. */
export interface CreateItemPayload {
  description: string;
}
