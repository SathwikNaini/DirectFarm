import { z } from 'zod';

const indianMobileSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s-]/g, '').replace(/^\+91/, ''))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: 'Enter a valid 10-digit Indian mobile number.',
  });

const indianPinCodeSchema = z
  .string()
  .trim()
  .refine((val) => /^[1-9]\d{5}$/.test(val), {
    message: 'Enter a valid 6-digit Indian PIN code.',
  });

export const addressIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, 'Address ID is required.')
    .max(191)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid address ID format.'),
});

export const createAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name must be at most 120 characters.'),
  phone: indianMobileSchema,
  addressLine: z
    .string()
    .trim()
    .min(5, 'Address line must be at least 5 characters.')
    .max(200, 'Address line must be at most 200 characters.'),
  village: z
    .string()
    .trim()
    .min(2, 'Village/Town/City must be at least 2 characters.')
    .max(120, 'Village/Town/City must be at most 120 characters.'),
  district: z
    .string()
    .trim()
    .min(2, 'District must be at least 2 characters.')
    .max(100, 'District must be at most 100 characters.'),
  state: z
    .string()
    .trim()
    .min(2, 'State must be at least 2 characters.')
    .max(100, 'State must be at most 100 characters.'),
  postalCode: indianPinCodeSchema,
  landmark: z
    .string()
    .trim()
    .max(120, 'Landmark must be at most 120 characters.')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val : undefined)),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
