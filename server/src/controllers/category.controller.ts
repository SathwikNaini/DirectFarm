import type { NextFunction, Request, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import { createCategoryService } from '../services/category.service.ts';
import { sendSuccess } from '../utils/apiResponse.ts';

export function createCategoryController(db?: PrismaClient) {
  const categoryService = createCategoryService(db);

  return {
    list: async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const categories = await categoryService.listCategories();
        return sendSuccess(
          res,
          { categories },
          'Categories fetched successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },
  };
}
