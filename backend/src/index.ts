import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { itemRoutes } from './routes/item.routes.js';
import { checklistRoutes } from './routes/checklist.routes.js';
import { checklistExecutionRoutes } from './routes/checklistExecution.routes.js';

/**
 * Ponto de entrada da API.
 *
 * Monta a aplicação na ordem: plugins -> error handler -> rotas -> listen.
 */

const app = Fastify({ logger: true });

// CORS liberado: o frontend é servido de outra origem (Vercel em produção,
// localhost:5173 em desenvolvimento). Como a API é pública e sem autenticação,
// não há sessão nem cookie a proteger — num sistema com login, aqui entraria
// uma allowlist de origens.
await app.register(cors);

// Registrado antes das rotas para capturar qualquer exceção lançada nelas.
app.setErrorHandler(errorHandler);

// Usado pelo Render para verificar se a instância está de pé, e útil para
// diagnosticar rapidamente se a API responde (sem depender do banco).
app.get('/health', () => ({ success: true, data: { status: 'ok' } }));

app.register(itemRoutes);
app.register(checklistRoutes);
app.register(checklistExecutionRoutes);

// host 0.0.0.0 (e não localhost) é obrigatório em container/PaaS: escutar apenas
// na interface de loopback tornaria o serviço inacessível de fora.
app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .catch((error: unknown) => {
    app.log.error(error);
    process.exit(1);
  });
