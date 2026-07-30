import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Client } from 'pg';
import { env } from '../src/config/env.js';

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
  await client.query(schema);
  console.log(`Schema aplicado com sucesso no banco "${env.DB_NAME}".`);
} catch (error) {
  console.error('Falha ao aplicar o schema:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
