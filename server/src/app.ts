import express from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import todoRoutes from './routes/todoRoutes';

export function buildApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(pinoHttp());

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/todos', todoRoutes);

  return app;
}
