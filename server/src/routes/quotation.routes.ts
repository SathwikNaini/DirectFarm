import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createRfqController } from '../controllers/rfq.controller.ts';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import { quotationListQuerySchema } from '../validators/rfq.validator.ts';

export function createQuotationRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createRfqController(db);

  router.get(
    '/mine',
    requireAuth,
    requireRole('FARMER'),
    validate(quotationListQuerySchema, 'query'),
    controller.listMyQuotations
  );

  return router;
}
