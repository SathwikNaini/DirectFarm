import type { NextFunction, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { createAddressService } from '../services/address.service.ts';
import { sendSuccess } from '../utils/apiResponse.ts';
import type { CreateAddressInput } from '../validators/address.validator.ts';

type ValidatedRequest = AuthenticatedRequest & {
  validatedParams?: { id?: string };
};

export function createAddressController(db?: PrismaClient) {
  const addressService = createAddressService(db);

  return {
    list: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const addresses = await addressService.listAddressesForUser(userId);
        return sendSuccess(
          res,
          { addresses },
          'Addresses fetched successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    create: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const input = req.body as CreateAddressInput;
        const address = await addressService.createAddressForUser(userId, input);
        return sendSuccess(
          res,
          { address },
          'Address created successfully.',
          201
        );
      } catch (err) {
        return next(err);
      }
    },

    remove: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.id;
        const addressId = req.validatedParams!.id!;
        const deleted = await addressService.deleteAddressForUser(userId, addressId);
        return sendSuccess(
          res,
          deleted,
          'Address deleted successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },
  };
}
