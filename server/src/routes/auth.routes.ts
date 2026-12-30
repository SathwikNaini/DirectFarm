import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createAuthController } from '../controllers/auth.controller.ts';
import { requireAuth } from '../middleware/auth.middleware.ts';
import { authRateLimiter } from '../middleware/rateLimit.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import {
  loginSchema,
  refreshBodySchema,
  registerSchema,
} from '../validators/auth.validator.ts';

export function createAuthRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createAuthController(db);

  router.post('/register', authRateLimiter, validate(registerSchema, 'body'), controller.register);
  router.post('/login', authRateLimiter, validate(loginSchema, 'body'), controller.login);
  router.post('/refresh', authRateLimiter, validate(refreshBodySchema, 'body'), controller.refresh);
  router.post('/logout', authRateLimiter, controller.logout);
  router.get('/me', requireAuth, controller.me);

  return router;
}
