import type { NextFunction, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { createRfqService } from '../services/rfq.service.ts';
import { sendSuccess } from '../utils/apiResponse.ts';
import type {
  AcceptQuotationInput,
  BusinessRfqListQuery,
  CreateQuotationInput,
  CreateRfqInput,
  FarmerOpenRfqQuery,
  QuotationListQuery,
} from '../validators/rfq.validator.ts';

type ValidatedRequest = AuthenticatedRequest & {
  validatedQuery?: BusinessRfqListQuery | FarmerOpenRfqQuery | QuotationListQuery;
  validatedParams?: { id?: string; rfqId?: string; quoteId?: string };
};

export function createRfqController(db?: PrismaClient) {
  const rfqService = createRfqService(db);

  return {
    create: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const rfq = await rfqService.createRfqForBusiness(
          req.user!.id,
          req.body as CreateRfqInput
        );
        return sendSuccess(res, { rfq }, 'Bulk RFQ created successfully.', 201);
      } catch (err) {
        return next(err);
      }
    },

    listMine: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const data = await rfqService.listBusinessRfqs(
          req.user!.id,
          req.validatedQuery as BusinessRfqListQuery
        );
        return sendSuccess(res, data, 'Business RFQs fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    getById: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const rfq = await rfqService.getBusinessRfqById(
          req.user!.id,
          req.validatedParams!.id!
        );
        return sendSuccess(res, { rfq }, 'RFQ fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    cancel: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const rfq = await rfqService.cancelBusinessRfq(
          req.user!.id,
          req.validatedParams!.id!
        );
        return sendSuccess(res, { rfq }, 'RFQ cancelled successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    listOpen: async (req: ValidatedRequest, res: Response, next: NextFunction) => {
      try {
        const data = await rfqService.listOpenRfqsForFarmer(
          req.user!.id,
          req.validatedQuery as FarmerOpenRfqQuery
        );
        return sendSuccess(res, data, 'Open RFQs fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    submitQuotation: async (
      req: ValidatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const quotation = await rfqService.submitQuotationForFarmer(
          req.user!.id,
          req.validatedParams!.id!,
          req.body as CreateQuotationInput
        );
        return sendSuccess(
          res,
          { quotation },
          'Quotation submitted successfully.',
          201
        );
      } catch (err) {
        return next(err);
      }
    },

    listMyQuotations: async (
      req: ValidatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const data = await rfqService.listFarmerQuotations(
          req.user!.id,
          req.validatedQuery as QuotationListQuery
        );
        return sendSuccess(res, data, 'Farmer quotations fetched successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    acceptQuotation: async (
      req: ValidatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const { rfqId, quoteId } = req.validatedParams!;
        const result = await rfqService.acceptQuotationForBusiness(
          req.user!.id,
          rfqId!,
          quoteId!,
          req.body as AcceptQuotationInput
        );
        return sendSuccess(
          res,
          result,
          result.order
            ? 'Quotation accepted and wholesale order created successfully.'
            : 'Quotation accepted successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    rejectQuotation: async (
      req: ValidatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const { rfqId, quoteId } = req.validatedParams!;
        const rfq = await rfqService.rejectQuotationForBusiness(
          req.user!.id,
          rfqId!,
          quoteId!
        );
        return sendSuccess(res, { rfq }, 'Quotation rejected successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },
  };
}
