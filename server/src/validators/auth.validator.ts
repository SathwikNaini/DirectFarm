import { z } from 'zod';

const mobileSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s-]/g, '').replace(/^\+91/, ''))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: 'Enter a valid 10-digit Indian mobile number.',
  });

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address.')
  .max(191);

const baseRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
  email: emailSchema,
  mobileNumber: mobileSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must not exceed 128 characters.'),
});

const farmerRegisterSchema = baseRegisterSchema.extend({
  role: z.literal('FARMER'),
  village: z.string().trim().min(2, 'Village or mandal name is required.').max(120),
  district: z.string().trim().min(2, 'District is required.').max(100),
  state: z.string().trim().min(2).max(100).default('Telangana'),
  farmName: z.string().trim().min(2, 'Farm name or description is required.').max(150),
  farmSize: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === null || val === '') return '1.00';
      const raw = typeof val === 'number' ? (Number.isFinite(val) ? String(val) : 'NaN') : val.trim();
      if (!/^\d+(\.\d{1,2})?$/.test(raw)) return 'NaN';
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 && parsed <= 99999999.99
        ? parsed.toFixed(2)
        : 'NaN';
    })
    .refine((val) => val !== 'NaN', {
      message: 'Farm size must be a positive number of acres (up to 99,999,999.99).',
    }),
});

const customerRegisterSchema = baseRegisterSchema.extend({
  role: z.literal('CUSTOMER'),
  preferredLanguage: z.enum(['en', 'te']).optional().default('en'),
});

const businessRegisterSchema = baseRegisterSchema.extend({
  role: z.literal('BUSINESS'),
  businessName: z.string().trim().min(2, 'Business name is required.').max(160),
  businessType: z.string().trim().min(2, 'Business type is required.').max(100),
  district: z.string().trim().min(2, 'District is required.').max(100),
  state: z.string().trim().min(2).max(100).default('Telangana'),
  GSTIN: z
    .string()
    .trim()
    .toUpperCase()
    .optional()
    .or(z.literal(''))
    .transform((v) => (v ? v : undefined))
    .refine(
      (v) => !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v),
      { message: 'GSTIN must follow the standard 15-character Indian format.' }
    ),
});

export const registerSchema = z.discriminatedUnion('role', [
  farmerRegisterSchema,
  customerRegisterSchema,
  businessRegisterSchema,
]);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.').max(128),
});

export const refreshBodySchema = z
  .object({
    refreshToken: z.string().min(10).optional(),
  })
  .optional();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
