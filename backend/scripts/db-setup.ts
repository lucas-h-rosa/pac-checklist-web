import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Client } from 'pg';
import { env } from '../src/config/env.js';

/**
 * Aplica o schema do banco (db/schema.sql).
 *
 * Feito como script Node, e não como instrução "rode este .sql no psql", para
 * que quem clonar o projeto não precise ter o psql instalado: basta
 * `npm run db:setup` com o .env configurado. Usa as mesmas variáveis de
 * ambiente da aplicação, então não há risco de aplicar o schema num banco
 * diferente daquele que a API usa.
 *
 * Usa Client (conexão única) em vez de Pool: é um script pontual que abre,
 * executa e fecha — não há concorrência para justificar um pool.
 */

// Resolvido a partir do cwd (raiz do projeto backend), não de import.meta.url:
// assim o caminho continua correto tanto rodando via tsx (fonte em scripts/)
// quanto compilado (dist/scripts/), onde a posição do arquivo em relação a db/ muda.
const schemaPath = resolve(process.cwd(), 'db/schema.sql');
const schema = readFileSync(schemaPath, 'utf-8');

const client = new Client({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : undefined,
});

await client.connect();

try {
  // O arquivo inteiro vai numa única chamada: o driver aceita múltiplos
  // comandos separados por ';' e o Postgres os executa numa transação
  // implícita, então um erro no meio não deixa o schema pela metade.
  await client.query(schema);
  console.log(`Schema aplicado com sucesso no banco "${env.DB_NAME}".`);
} catch (error) {
  // Rodar duas vezes falha aqui (ex.: 'tipo "checklist_status" já existe'), e
  // isso é intencional: é mais seguro avisar do que tentar recriar objetos e
  // arriscar apagar dados. Por isso a mensagem do banco é exibida como está.
  console.error('Falha ao aplicar o schema:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
