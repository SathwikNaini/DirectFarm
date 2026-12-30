import { z } from 'zod';

export const RFQ_STATUS_VALUES = [
  'OPEN',
  'QUOTED',
  'ACCEPTED',
  'CLOSED',
  'CANCELLED',
] as const;

export const QUOTATION_STATUS_VALUES = [
  'SUBMITTED',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
] as const;

const idSchema = z
  .string()
  .trim()
  .min(1, 'ID is required.')
  .max(191, 'ID is too long.')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid ID format.');

function createPositiveDecimalSchema(label: string, max: number) {
  return z
    .union([z.string(), z.number()])
    .superRefine((val, ctx) => {
      const raw =
        typeof val === 'number'
          ? Number.isFinite(val)
            ? String(val)
            : ''
          : typeof val === 'string'
            ? val.trim()
            : '';

      if (!raw || !/^\d+(\.\d{1,2})?$/.test(raw)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${label} must be a valid positive number with up to 2 decimal places.`,
        });
        return;
      }

      const num = Number(raw);
      if (!Number.isFinite(num) || num <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${label} must be greater than zero.`,
        });
        return;
      }

      if (num > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${label} exceeds the maximum allowed value.`,
        });
      }
    })
    .transform((val) => (typeof val === 'number' ? String(val) : val.trim()));
}

const optionalIdSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(''))
  .transform((val) => (val ? val : undefined))
  .refine((val) => !val || /^[a-zA-Z0-9_-]+$/.test(val), {
    message: 'Invalid ID format.',
  });

const optionalDateSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(''))
  .transform((val) => (val ? val : undefined))
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: 'Expected delivery date must be a valid date.',
  })
  .transform((val) => (val ? new Date(val) : undefined));

export const rfqIdParamSchema = z.object({
  id: idSchema,
});

export const rfqQuoteParamSchema = z.object({
  rfqId: idSchema,
  quoteId: idSchema,
});

export const createRfqSchema = z.object({
  commodityName: z
    .string()
    .trim()
    .min(2, 'Commodity name must be at least 2 characters.')
    .max(160, 'Commodity name must be at most 160 characters.'),
  requiredQuantityKg: createPositiveDecimalSchema('Required quantity (kg)', 9999999999.99),
  categoryId: optionalIdSchema,
  productId: optionalIdSchema,
  targetPricePerKg: z
    .union([z.string(), z.number()])
    .optional()
    .or(z.literal(''))
    .transform((val) => {
      if (val === undefined || val === null || val === '') return undefined;
      return typeof val === 'number' ? (Number.isFinite(val) ? String(val) : 'NaN') : val.trim();
    })
    .refine(
      (val) =>
        val === undefined ||
        (/^\d+(\.\d{1,2})?$/.test(val) && Number(val) > 0 && Number(val) <= 99999999.99),
      { message: 'Target price per kg must be a positive amount with up to 2 decimal places.' }
    ),
  preferredDistrict: z
    .string()
    .trim()
    .max(100, 'Preferred district must be at most 100 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
  deliveryDistrict: z
    .string()
    .trim()
    .min(2, 'Delivery district is required.')
    .max(100, 'Delivery district must be at most 100 characters.'),
  expectedDeliveryDate: optionalDateSchema,
  notes: z
    .string()
    .trim()
    .max(500, 'Notes must be at most 500 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
});

export const createQuotationSchema = z.object({
  offeredPricePerKg: createPositiveDecimalSchema('Offered price per kg', 99999999.99),
  offeredQuantityKg: createPositiveDecimalSchema('Offered quantity (kg)', 9999999999.99),
  deliveryWindow: z
    .string()
    .trim()
    .max(120, 'Delivery window must be at most 120 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes must be at most 500 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
});

const strictPageQuery = z
  .string()
  .optional()
  .transform((v) => (v === undefined || v === '' ? '1' : v.trim()))
  .refine((v) => /^\d+$/.test(v), { message: 'Page must be a positive integer.' })
  .transform((v) => Number.parseInt(v, 10))
  .refine((v) => Number.isInteger(v) && v >= 1 && v <= 1000, {
    message: 'Page must be a positive integer.',
  });

const strictLimitQuery = z
  .string()
  .optional()
  .transform((v) => (v === undefined || v === '' ? '20' : v.trim()))
  .refine((v) => /^\d+$/.test(v), { message: 'Limit must be an integer between 1 and 50.' })
  .transform((v) => Number.parseInt(v, 10))
  .refine((v) => Number.isInteger(v) && v >= 1 && v <= 50, {
    message: 'Limit must be an integer between 1 and 50.',
  });

export const businessRfqListQuerySchema = z.object({
  status: z.enum(RFQ_STATUS_VALUES).optional(),
  page: strictPageQuery,
  limit: strictLimitQuery,
});

export const farmerOpenRfqQuerySchema = z.object({
  category: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  page: strictPageQuery,
  limit: strictLimitQuery,
});

export const quotationListQuerySchema = z.object({
  status: z.enum(QUOTATION_STATUS_VALUES).optional(),
  page: strictPageQuery,
  limit: strictLimitQuery,
});

export const acceptQuotationBodySchema = z
  .object({
    addressId: optionalIdSchema,
    productId: optionalIdSchema,
    customerNote: z
      .string()
      .trim()
      .max(500, 'Customer note must be at most 500 characters.')
      .optional()
      .or(z.literal(''))
      .transform((val) => (val ? val : undefined)),
  })
  .optional();

export type CreateRfqInput = z.infer<typeof createRfqSchema>;
export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type AcceptQuotationInput = z.infer<typeof acceptQuotationBodySchema>;
export type BusinessRfqListQuery = z.infer<typeof businessRfqListQuerySchema>;
export type FarmerOpenRfqQuery = z.infer<typeof farmerOpenRfqQuerySchema>;
export type QuotationListQuery = z.infer<typeof quotationListQuerySchema>;
