import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createDashboardController } from '../controllers/dashboard.controller.ts';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';

export function createDashboardRouter(db?: PrismaClient) {
  const router = Router();
  const controller = createDashboardController(db);

  router.get('/farmer', requireAuth, requireRole('FARMER'), controller.farmer);
  router.get('/customer', requireAuth, requireRole('CUSTOMER'), controller.customer);
  router.get('/business', requireAuth, requireRole('BUSINESS'), controller.business);
  router.get('/admin', requireAuth, requireRole('ADMIN'), controller.admin);

  return router;
}
