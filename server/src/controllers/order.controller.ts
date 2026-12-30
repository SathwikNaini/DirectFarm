import type { NextFunction, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { createOrderService } from '../services/order.service.ts';
import { sendSuccess } from '../utils/apiResponse.ts';
import type {
  CreateOrderInput,
  OrderListQuery,
  UpdateOrderStatusInput,
} from '../validators/order.validator.ts';

type ValidatedRequest = AuthenticatedRequest & {
  validatedQuery?: OrderListQuery;
  validatedParams?: { id?: string };
};

export function createOrderController(db?: PrismaClient) {
  const orderService = createOrderService(db);

  return {
    create: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const customerUserId = req.user!.id;
        const input = req.body as CreateOrderInput;
        const data = await orderService.createOrderForCustomer(customerUserId, input);
        return sendSuccess(
          res,
          data,
          data.orders.length === 1
            ? 'Order placed successfully.'
            : `${data.orders.length} farmer orders placed successfully.`,
          201
        );
      } catch (err) {
        return next(err);
      }
    },

    listMine: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const customerUserId = req.user!.id;
        const query = req.validatedQuery as OrderListQuery;
        const data = await orderService.listCustomerOrders(customerUserId, query);
        return sendSuccess(res, data, 'Customer orders fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    listFarmer: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const farmerUserId = req.user!.id;
        const query = req.validatedQuery as OrderListQuery;
        const data = await orderService.listFarmerOrders(farmerUserId, query);
        return sendSuccess(res, data, 'Farmer orders fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    getById: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const orderId = req.validatedParams!.id!;
        const order = await orderService.getOrderById(orderId, {
          id: req.user!.id,
          role: req.user!.role,
        });
        return sendSuccess(res, { order }, 'Order fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    cancel: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const customerUserId = req.user!.id;
        const orderId = req.validatedParams!.id!;
        const order = await orderService.cancelCustomerOrder(customerUserId, orderId);
        return sendSuccess(res, { order }, 'Order cancelled successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    updateStatus: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const farmerUserId = req.user!.id;
        const orderId = req.validatedParams!.id!;
        const input = req.body as UpdateOrderStatusInput;
        const order = await orderService.updateFarmerOrderStatus(
          farmerUserId,
          orderId,
          input
        );
        return sendSuccess(
          res,
          { order },
          'Order status updated successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },
  };
}
