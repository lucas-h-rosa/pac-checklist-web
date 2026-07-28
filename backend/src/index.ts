import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { itemRoutes } from './routes/item.routes.js';
import { checklistRoutes } from './routes/checklist.routes.js';
import { checklistExecutionRoutes } from './routes/checklistExecution.routes.js';

const app = Fastify({ logger: true });

await app.register(cors);

app.setErrorHandler(errorHandler);

app.get('/health', () => ({ success: true, data: { status: 'ok' } }));

app.register(itemRoutes);
app.register(checklistRoutes);
app.register(checklistExecutionRoutes);

app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .catch((error: unknown) => {
    app.log.error(error);
    process.exit(1);
  });
