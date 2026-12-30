import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createRfqController } from '../controllers/rfq.controller.ts';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import {
  acceptQuotationBodySchema,
  businessRfqListQuerySchema,
  createQuotationSchema,
  createRfqSchema,
  farmerOpenRfqQuerySchema,
  rfqIdParamSchema,
  rfqQuoteParamSchema,
} from '../validators/rfq.validator.ts';

export function createRfqRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createRfqController(db);

  // Static routes registered BEFORE /:id
  router.get(
    '/mine',
    requireAuth,
    requireRole('BUSINESS'),
    validate(businessRfqListQuerySchema, 'query'),
    controller.listMine
  );
  router.get(
    '/open',
    requireAuth,
    requireRole('FARMER'),
    validate(farmerOpenRfqQuerySchema, 'query'),
    controller.listOpen
  );

  router.post(
    '/',
    requireAuth,
    requireRole('BUSINESS'),
    validate(createRfqSchema, 'body'),
    controller.create
  );

  router.get(
    '/:id',
    requireAuth,
    requireRole('BUSINESS'),
    validate(rfqIdParamSchema, 'params'),
    controller.getById
  );

  router.patch(
    '/:id/cancel',
    requireAuth,
    requireRole('BUSINESS'),
    validate(rfqIdParamSchema, 'params'),
    controller.cancel
  );

  router.post(
    '/:id/quotations',
    requireAuth,
    requireRole('FARMER'),
    validate(rfqIdParamSchema, 'params'),
    validate(createQuotationSchema, 'body'),
    controller.submitQuotation
  );

  router.patch(
    '/:rfqId/quotations/:quoteId/accept',
    requireAuth,
    requireRole('BUSINESS'),
    validate(rfqQuoteParamSchema, 'params'),
    validate(acceptQuotationBodySchema, 'body'),
    controller.acceptQuotation
  );

  router.patch(
    '/:rfqId/quotations/:quoteId/reject',
    requireAuth,
    requireRole('BUSINESS'),
    validate(rfqQuoteParamSchema, 'params'),
    controller.rejectQuotation
  );

  return router;
}
