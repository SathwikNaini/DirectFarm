import type { NextFunction, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { serializeSafeUser } from '../services/auth.service.ts';
import { PRODUCT_INCLUDE, serializeProduct } from '../services/product.service.ts';
import { AppError, sendSuccess } from '../utils/apiResponse.ts';

export function createDashboardController(db: PrismaClient = defaultPrisma) {
  return {
    farmer: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const userId = req.user!.id;
        const user = await db.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            fullName: true,
            email: true,
            mobileNumber: true,
            role: true,
            isActive: true,
            emailVerified: true,
            createdAt: true,
            farmerProfile: true,
          },
        });

        if (!user || !user.farmerProfile) {
          return next(new AppError(404, 'Farmer profile was not found.'));
        }

        const [allStockRows, recentListings] = await Promise.all([
          db.product.findMany({
            where: { farmerId: user.farmerProfile.id },
            select: { status: true, availableQuantityKg: true },
          }),
          db.product.findMany({
            where: { farmerId: user.farmerProfile.id },
            orderBy: { createdAt: 'desc' },
            take: 50,
            include: PRODUCT_INCLUDE,
          }),
        ]);

        const totalListings = allStockRows.length;
        const activeListings = allStockRows.filter((p) => p.status === 'ACTIVE').length;
        const totalStockKg = allStockRows
          .filter((p) => p.status !== 'ARCHIVED')
          .reduce((sum, p) => sum + Number(p.availableQuantityKg || 0), 0)
          .toFixed(2);

        return sendSuccess(
          res,
          {
            user: serializeSafeUser(user),
            listings: recentListings.map(serializeProduct),
            summary: {
              totalListings,
              activeListings,
              totalStockKg,
            },
          },
          'Farmer dashboard data loaded.'
        );
      } catch (err) {
        return next(err);
      }
    },

    customer: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const userId = req.user!.id;
        const user = await db.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            fullName: true,
            email: true,
            mobileNumber: true,
            role: true,
            isActive: true,
            emailVerified: true,
            createdAt: true,
            customerProfile: true,
            addresses: true,
          },
        });

        if (!user) {
          return next(new AppError(404, 'Customer account was not found.'));
        }

        return sendSuccess(
          res,
          {
            user: serializeSafeUser(user),
            addresses: user.addresses,
          },
          'Customer dashboard data loaded.'
        );
      } catch (err) {
        return next(err);
      }
    },

    business: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const userId = req.user!.id;
        const user = await db.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            fullName: true,
            email: true,
            mobileNumber: true,
            role: true,
            isActive: true,
            emailVerified: true,
            createdAt: true,
            businessProfile: true,
          },
        });

        if (!user || !user.businessProfile) {
          return next(new AppError(404, 'Business profile was not found.'));
        }

        return sendSuccess(
          res,
          {
            user: serializeSafeUser(user),
          },
          'Business dashboard data loaded.'
        );
      } catch (err) {
        return next(err);
      }
    },

    admin: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const [totalUsers, pendingFarmers, totalProducts, totalCategories, recentUsers] =
          await Promise.all([
            db.user.count(),
            db.farmerProfile.count({ where: { verificationStatus: 'PENDING' } }),
            db.product.count(),
            db.category.count({ where: { isActive: true } }),
            db.user.findMany({
              take: 10,
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                farmerProfile: {
                  select: { district: true, verificationStatus: true },
                },
                businessProfile: {
                  select: { district: true, verificationStatus: true },
                },
              },
            }),
          ]);

        return sendSuccess(
          res,
          {
            adminId: req.user!.id,
            metrics: {
              totalUsers,
              pendingFarmers,
              totalProducts,
              totalCategories,
            },
            recentUsers,
          },
          'Admin dashboard data loaded.'
        );
      } catch (err) {
        return next(err);
      }
    },
  };
}
