/**
 * Envelope padrão das respostas da API.
 *
 * Toda resposta do backend segue este formato, então tipá-lo aqui evita repetir
 * `{ success: true; data: T }` em cada função de service.
 */

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  // `error` traz detalhes opcionais (ex.: erros de validação por campo). Fica
  // como unknown porque o formato varia conforme o tipo de erro — quem quiser
  // usar precisa validar antes.
  error?: unknown;
}

/**
 * União discriminada pelo campo `success`. Permite que o TypeScript saiba, após
 * checar `success`, qual dos dois formatos está em mãos.
 */
export type ApiResponse<T> = ApiSuccess<T> | ApiErrorResponse;
