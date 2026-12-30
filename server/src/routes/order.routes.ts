import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createOrderController } from '../controllers/order.controller.ts';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import {
  createOrderSchema,
  orderIdParamSchema,
  orderListQuerySchema,
  updateOrderStatusSchema,
} from '../validators/order.validator.ts';

export function createOrderRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createOrderController(db);

  // Specific static paths registered BEFORE /:id
  router.get(
    '/mine',
    requireAuth,
    requireRole('CUSTOMER', 'BUSINESS'),
    validate(orderListQuerySchema, 'query'),
    controller.listMine
  );
  router.get(
    '/farmer',
    requireAuth,
    requireRole('FARMER'),
    validate(orderListQuerySchema, 'query'),
    controller.listFarmer
  );

  router.post(
    '/',
    requireAuth,
    requireRole('CUSTOMER', 'BUSINESS'),
    validate(createOrderSchema, 'body'),
    controller.create
  );

  router.get(
    '/:id',
    requireAuth,
    validate(orderIdParamSchema, 'params'),
    controller.getById
  );

  router.patch(
    '/:id/cancel',
    requireAuth,
    requireRole('CUSTOMER', 'BUSINESS'),
    validate(orderIdParamSchema, 'params'),
    controller.cancel
  );

  router.patch(
    '/:id/status',
    requireAuth,
    requireRole('FARMER'),
    validate(orderIdParamSchema, 'params'),
    validate(updateOrderStatusSchema, 'body'),
    controller.updateStatus
  );

  return router;
}
