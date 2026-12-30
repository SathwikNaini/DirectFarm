import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createProductController } from '../controllers/product.controller.ts';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import {
  createProductSchema,
  farmerProductListQuerySchema,
  productIdParamSchema,
  productListQuerySchema,
  productSearchQuerySchema,
  slugParamSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from '../validators/product.validator.ts';

export function createProductRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createProductController(db);

  // Public catalog routes
  router.get('/', validate(productListQuerySchema, 'query'), controller.list);
  router.get('/search', validate(productSearchQuerySchema, 'query'), controller.search);
  router.get(
    '/category/:slug',
    validate(slugParamSchema, 'params'),
    validate(productListQuerySchema, 'query'),
    controller.byCategorySlug
  );

  // Authenticated FARMER product management routes (registered before /:slug)
  router.get(
    '/mine',
    requireAuth,
    requireRole('FARMER'),
    validate(farmerProductListQuerySchema, 'query'),
    controller.listMine
  );
  router.post(
    '/',
    requireAuth,
    requireRole('FARMER'),
    validate(createProductSchema, 'body'),
    controller.create
  );
  router.patch(
    '/:id/status',
    requireAuth,
    requireRole('FARMER'),
    validate(productIdParamSchema, 'params'),
    validate(updateProductStatusSchema, 'body'),
    controller.updateStatus
  );
  router.patch(
    '/:id',
    requireAuth,
    requireRole('FARMER'),
    validate(productIdParamSchema, 'params'),
    validate(updateProductSchema, 'body'),
    controller.update
  );
  router.delete(
    '/:id',
    requireAuth,
    requireRole('FARMER'),
    validate(productIdParamSchema, 'params'),
    controller.archive
  );

  // Public product detail lookup by slug
  router.get('/:slug', validate(slugParamSchema, 'params'), controller.bySlug);

  return router;
}
