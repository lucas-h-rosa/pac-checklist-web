import { Pool } from 'pg';
import { env } from './env.js';

/**
 * Pool de conexões do PostgreSQL, compartilhado por toda a aplicação.
 *
 * Usamos Pool (e não Client) porque cada requisição HTTP pode precisar de uma
 * conexão simultânea: o pool reaproveita conexões abertas em vez de pagar o
 * custo de handshake a cada query. Uma única instância é criada aqui e
 * importada pelos repositories — abrir um pool por consulta anularia o ganho.
 *
 * `rejectUnauthorized: false` é necessário para bancos gerenciados como o Neon,
 * que usam certificado de uma CA que o Node não tem no bundle padrão. Numa
 * aplicação com dados sensíveis o caminho correto seria fornecer o certificado
 * da CA (opção `ca`) em vez de desabilitar a verificação.
 */
export const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : undefined,
});
