import { z } from 'zod';

export const ORDER_STATUS_VALUES = [
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export const FARMER_UPDATABLE_ORDER_STATUSES = [
  'ACCEPTED',
  'REJECTED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
] as const;

export const PAYMENT_METHOD_VALUES = ['COD'] as const;

const idSchema = z
  .string()
  .trim()
  .min(1, 'ID is required.')
  .max(191, 'ID is too long.')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid ID format.');

const positiveQuantityKgSchema = z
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
        message: 'Quantity (kg) must be a valid positive number with up to 2 decimal places.',
      });
      return;
    }

    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity (kg) must be greater than zero.',
      });
      return;
    }

    if (num > 99999999.99) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity (kg) exceeds the maximum allowed value.',
      });
    }
  })
  .transform((val) => {
    const raw = typeof val === 'number' ? String(val) : val.trim();
    return raw;
  });

export const orderIdParamSchema = z.object({
  id: idSchema,
});

export const createOrderItemSchema = z.object({
  productId: idSchema,
  quantityKg: positiveQuantityKgSchema,
});

export const createOrderSchema = z.object({
  items: z
    .array(createOrderItemSchema)
    .min(1, 'Order must contain at least one product.')
    .max(50, 'Order cannot contain more than 50 items at once.'),
  addressId: idSchema,
  customerNote: z
    .string()
    .trim()
    .max(500, 'Customer note must be at most 500 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
  paymentMethod: z.enum(PAYMENT_METHOD_VALUES).optional().default('COD'),
});

export const orderListQuerySchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES).optional(),
  page: z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? '1' : v.trim()))
    .refine((v) => /^\d+$/.test(v), { message: 'Page must be a positive integer.' })
    .transform((v) => Number.parseInt(v, 10))
    .refine((v) => Number.isInteger(v) && v >= 1 && v <= 1000, {
      message: 'Page must be a positive integer.',
    }),
  limit: z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? '20' : v.trim()))
    .refine((v) => /^\d+$/.test(v), { message: 'Limit must be an integer between 1 and 50.' })
    .transform((v) => Number.parseInt(v, 10))
    .refine((v) => Number.isInteger(v) && v >= 1 && v <= 50, {
      message: 'Limit must be an integer between 1 and 50.',
    }),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(FARMER_UPDATABLE_ORDER_STATUSES),
  rejectionReason: z
    .string()
    .trim()
    .max(500, 'Rejection reason must be at most 500 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
});

export type OrderStatusValue = (typeof ORDER_STATUS_VALUES)[number];
export type FarmerUpdatableOrderStatus = (typeof FARMER_UPDATABLE_ORDER_STATUSES)[number];
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderListQuery = z.infer<typeof orderListQuerySchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
