import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';

const app = Fastify({ logger: true });

await app.register(cors);

app.get('/health', () => ({ success: true, data: { status: 'ok' } }));

app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .catch((error: unknown) => {
    app.log.error(error);
    process.exit(1);
  });
