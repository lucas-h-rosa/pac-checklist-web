import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { env } from '../src/config/env.js';

const schemaPath = fileURLToPath(new URL('../db/schema.sql', import.meta.url));
const schema = readFileSync(schemaPath, 'utf-8');

const client = new Client({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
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
