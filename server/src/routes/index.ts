import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { checkDatabaseHealth, prisma as defaultPrisma } from '../config/prisma.ts';
import { createAddressRouter } from './address.routes.ts';
import { createAuthRouter } from './auth.routes.ts';
import { createCategoryRouter } from './category.routes.ts';
import { createDashboardRouter } from './dashboard.routes.ts';
import { createOrderRouter } from './order.routes.ts';
import { createProductRouter } from './product.routes.ts';
import { createQuotationRouter } from './quotation.routes.ts';
import { createRfqRouter } from './rfq.routes.ts';

export function createApiRouter(db: PrismaClient = defaultPrisma) {
  const router = Router();

  router.get('/health', async (_req, res) => {
    const dbHealth = await checkDatabaseHealth(db);
    const statusCode = dbHealth.connected ? 200 : 503;
    return res.status(statusCode).json({
      success: dbHealth.connected,
      message: dbHealth.connected
        ? 'Service is healthy.'
        : 'Database connectivity unavailable.',
      data: {
        status: dbHealth.connected ? 'ok' : 'degraded',
        database: {
          connected: dbHealth.connected,
        },
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.use('/auth', createAuthRouter(db));
  router.use('/addresses', createAddressRouter(db));
  router.use('/categories', createCategoryRouter(db));
  router.use('/products', createProductRouter(db));
  router.use('/orders', createOrderRouter(db));
  router.use('/rfqs', createRfqRouter(db));
  router.use('/quotations', createQuotationRouter(db));
  router.use('/dashboards', createDashboardRouter(db));

  return router;
}
