import axios from 'axios';

/**
 * Instância única do Axios usada por todos os services.
 *
 * Centralizar a criação aqui deixa a `baseURL` num só lugar (e daria um único
 * ponto para interceptors de autenticação ou log, se o projeto crescesse).
 *
 * `VITE_API_URL` é lida em tempo de build pelo Vite — não é uma variável de
 * runtime. Na prática: mudar essa variável no painel do host exige um novo
 * deploy para o valor entrar no bundle.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});
