/**
 * Item de verificação, como vem do banco.
 *
 * `created_at` fica em snake_case de propósito: é o nome real da coluna, e o
 * driver `pg` devolve as linhas com as chaves exatamente como estão no banco.
 * Renomear para camelCase exigiria uma camada de mapeamento em todos os
 * repositories — custo que não se justifica num projeto deste tamanho, e que
 * também manteria o frontend alinhado 1:1 com a resposta da API.
 */
export interface Item {
  id: number;
  description: string;
  created_at: Date;
}
