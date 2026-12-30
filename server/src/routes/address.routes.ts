import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createAddressController } from '../controllers/address.controller.ts';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';
import { validate } from '../middleware/validate.middleware.ts';
import {
  addressIdParamSchema,
  createAddressSchema,
} from '../validators/address.validator.ts';

export function createAddressRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createAddressController(db);

  router.use(requireAuth, requireRole('CUSTOMER', 'BUSINESS'));

  router.get('/', controller.list);
  router.post('/', validate(createAddressSchema, 'body'), controller.create);
  router.delete('/:id', validate(addressIdParamSchema, 'params'), controller.remove);

  return router;
}
