import { config } from 'dotenv';
import { z } from 'zod';

// Carrega o .env antes de validar, para que process.env já esteja populado.
config();

/**
 * Schema das variáveis de ambiente.
 *
 * A validação acontece no import deste módulo, ou seja, no boot da aplicação.
 * A ideia é falhar imediatamente (e com mensagem clara) se faltar alguma
 * variável, em vez de descobrir isso na primeira query ao banco — o clássico
 * "undefined is not a valid host" no meio de uma requisição.
 *
 * `z.coerce` é necessário porque tudo que vem de process.env é string:
 * "3000" precisa virar number, "true" precisa virar boolean.
 */
const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  // Bancos gerenciados (Neon, Render, etc.) exigem TLS; Postgres local/Docker não.
  DB_SSL: z.coerce.boolean().default(false),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Variáveis de ambiente inválidas:', parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

// Exportado já validado e tipado: quem importa `env` recebe number onde é
// number, sem precisar converter nem checar null de novo.
export const env = parsedEnv.data;
