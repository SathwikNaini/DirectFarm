import express, { type Express } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import type { PrismaClient } from '@prisma/client';
import { env } from './config/env.ts';
import { prisma as defaultPrisma } from './config/prisma.ts';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.ts';
import { generalApiLimiter } from './middleware/rateLimit.middleware.ts';
import { requestLogger } from './middleware/requestLogger.middleware.ts';
import { createApiRouter } from './routes/index.ts';
import { AppError } from './utils/apiResponse.ts';

export interface CreateAppOptions {
  prismaClient?: PrismaClient;
  mountNotFound?: boolean;
  mountErrorHandler?: boolean;
}

export function createApiMiddlewareApp(options: CreateAppOptions = {}): Express {
  const app = express();
  const db = options.prismaClient ?? defaultPrisma;

  app.set('trust proxy', 1);

  app.use(
    helmet({
      frameguard: { action: 'deny' },
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: ["'self'", ...Array.from(env.ALLOWED_ORIGINS)],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          return callback(null, true);
        }
        const normalized = origin.replace(/\/$/, '');
        if (env.ALLOWED_ORIGINS.has(normalized)) {
          return callback(null, true);
        }
        return callback(new AppError(403, 'Origin not allowed by CORS policy.'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());
  app.use(requestLogger);

  app.use('/api', generalApiLimiter, createApiRouter(db));

  if (options.mountNotFound !== false) {
    app.use('/api', notFoundHandler);
  }

  if (options.mountErrorHandler !== false) {
    app.use(errorHandler);
  }

  return app;
}
