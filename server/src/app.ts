import express from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { notFound, errorHandler } from './middlewares/errorMiddleware';
import todoRoutes from './routes/todoRoutes';
import authRoutes from './routes/authRoutes';
import { config } from './config';

export function buildApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({
    origin: config.clientOrigin === '*' ? true : config.clientOrigin,
    credentials: true,
  }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(pinoHttp());

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/auth', authRoutes);
  app.use('/todos', todoRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
