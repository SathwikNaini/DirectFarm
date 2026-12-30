import type { NextFunction, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { createProductService } from '../services/product.service.ts';
import { sendSuccess } from '../utils/apiResponse.ts';
import type {
  CreateProductInput,
  FarmerProductListQuery,
  ProductListQuery,
  UpdateProductInput,
  UpdateProductStatusInput,
} from '../validators/product.validator.ts';

type ValidatedRequest = AuthenticatedRequest & {
  validatedQuery?: ProductListQuery | FarmerProductListQuery;
  validatedParams?: { slug?: string; id?: string };
};

export function createProductController(db?: PrismaClient) {
  const productService = createProductService(db);

  return {
    list: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const query = req.validatedQuery as ProductListQuery;
        const data = await productService.listProducts(query);
        return sendSuccess(res, data, 'Products fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    search: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const query = req.validatedQuery as ProductListQuery;
        const data = await productService.listProducts(query);
        return sendSuccess(res, data, 'Product search completed.', 200);
      } catch (err) {
        return next(err);
      }
    },

    byCategorySlug: async (
      req: ValidatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const slug = req.validatedParams!.slug!;
        const query = req.validatedQuery as ProductListQuery;
        const data = await productService.listProductsByCategorySlug(slug, query);
        return sendSuccess(
          res,
          data,
          'Category products fetched successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    bySlug: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const slug = req.validatedParams!.slug!;
        const product = await productService.getProductBySlug(slug);
        return sendSuccess(res, { product }, 'Product fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    listMine: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const query = req.validatedQuery as FarmerProductListQuery;
        const data = await productService.listFarmerProducts(userId, query);
        return sendSuccess(
          res,
          data,
          'Farmer products fetched successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    create: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const input = req.body as CreateProductInput;
        const product = await productService.createProductForFarmer(userId, input);
        return sendSuccess(
          res,
          { product },
          'Product created successfully.',
          201
        );
      } catch (err) {
        return next(err);
      }
    },

    update: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const productId = req.validatedParams!.id!;
        const input = req.body as UpdateProductInput;
        const product = await productService.updateProductForFarmer(
          userId,
          productId,
          input
        );
        return sendSuccess(
          res,
          { product },
          'Product updated successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    updateStatus: async (
      req: ValidatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const userId = req.user!.id;
        const productId = req.validatedParams!.id!;
        const { status } = req.body as UpdateProductStatusInput;
        const product = await productService.updateProductStatusForFarmer(
          userId,
          productId,
          status
        );
        return sendSuccess(
          res,
          { product },
          'Product status updated successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    archive: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const productId = req.validatedParams!.id!;
        const product = await productService.deleteProductForFarmer(
          userId,
          productId
        );
        return sendSuccess(
          res,
          { product },
          'Product archived successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },
  };
}
