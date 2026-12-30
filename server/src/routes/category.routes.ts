import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createCategoryController } from '../controllers/category.controller.ts';

export function createCategoryRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createCategoryController(db);

  router.get('/', controller.list);

  return router;
}
