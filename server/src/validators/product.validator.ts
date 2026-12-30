import { z } from 'zod';

export const PRODUCT_STATUS_VALUES = [
  'DRAFT',
  'ACTIVE',
  'OUT_OF_STOCK',
  'ARCHIVED',
] as const;

export const CREATABLE_PRODUCT_STATUS_VALUES = [
  'DRAFT',
  'ACTIVE',
  'OUT_OF_STOCK',
] as const;

const LOCAL_IMAGE_PATH_PREFIXES = ['/src/assets/images/', '/assets/', '/uploads/'];

const optionalPositiveDecimalString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val === undefined || val === '' ? undefined : val))
  .refine(
    (val) => val === undefined || (/^\d+(\.\d{1,2})?$/.test(val) && Number(val) >= 0),
    { message: 'Price filter must be a valid non-negative amount.' }
  );

function parseDecimalInput(
  value: unknown,
  label: string,
  options: { allowZero: boolean; max: number }
) {
  const raw =
    typeof value === 'number'
      ? Number.isFinite(value)
        ? String(value)
        : ''
      : typeof value === 'string'
        ? value.trim()
        : '';

  if (!raw || !/^\d+(\.\d{1,2})?$/.test(raw)) {
    return {
      ok: false as const,
      message: `${label} must be a valid number with up to 2 decimal places.`,
    };
  }

  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) {
    return { ok: false as const, message: `${label} must be a finite number.` };
  }

  if (options.allowZero ? numeric < 0 : numeric <= 0) {
    return {
      ok: false as const,
      message: options.allowZero
        ? `${label} must be zero or greater.`
        : `${label} must be greater than zero.`,
    };
  }

  if (numeric > options.max) {
    return {
      ok: false as const,
      message: `${label} exceeds the maximum allowed value.`,
    };
  }

  return { ok: true as const, value: raw };
}

function createDecimalSchema(
  label: string,
  options: { allowZero: boolean; max: number }
) {
  return z
    .union([z.string(), z.number()])
    .superRefine((val, ctx) => {
      const result = parseDecimalInput(val, label, options);
      if (!result.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: result.message,
        });
      }
    })
    .transform((val) => {
      const result = parseDecimalInput(val, label, options);
      return result.ok ? result.value : String(val);
    });
}

function isAllowedImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) {
    return false;
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.includes('..') || trimmed.includes('\\')) {
      return false;
    }
    return LOCAL_IMAGE_PATH_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const imageUrlSchema = z
  .string()
  .trim()
  .min(1, 'Image URL cannot be empty.')
  .max(500, 'Image URL must be at most 500 characters.')
  .refine(isAllowedImageUrl, {
    message:
      'Image URL must be a valid HTTP/HTTPS URL or a supported local asset path (/src/assets/images/, /assets/, /uploads/).',
  });

const harvestDateSchema = z
  .string()
  .trim()
  .min(1, 'Harvest date is required.')
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Harvest date must be a valid date.',
  })
  .transform((val) => new Date(val));

function isValidPriceRange(data: { minPrice?: string; maxPrice?: string }) {
  return (
    data.minPrice === undefined ||
    data.maxPrice === undefined ||
    Number(data.minPrice) <= Number(data.maxPrice)
  );
}

const productListQueryBaseSchema = z.object({
  q: z.string().trim().max(120).optional(),
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  minPrice: optionalPositiveDecimalString,
  maxPrice: optionalPositiveDecimalString,
  inStockOnly: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => val === 'true'),
  sort: z.enum(['newest', 'price-asc', 'price-desc']).optional().default('newest'),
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
    .transform((v) => (v === undefined || v === '' ? '12' : v.trim()))
    .refine((v) => /^\d+$/.test(v), { message: 'Limit must be an integer between 1 and 50.' })
    .transform((v) => Number.parseInt(v, 10))
    .refine((v) => Number.isInteger(v) && v >= 1 && v <= 50, {
      message: 'Limit must be an integer between 1 and 50.',
    }),
});

export const productListQuerySchema = productListQueryBaseSchema.refine(
  isValidPriceRange,
  {
    message: 'minPrice must be less than or equal to maxPrice.',
    path: ['minPrice'],
  }
);

export const farmerProductListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(PRODUCT_STATUS_VALUES).optional(),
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

export const productSearchQuerySchema = productListQueryBaseSchema
  .extend({
    q: z.string().trim().min(1, 'Search query "q" is required.').max(120),
  })
  .refine(isValidPriceRange, {
    message: 'minPrice must be less than or equal to maxPrice.',
    path: ['minPrice'],
  });

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required.')
    .max(191)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid URL slug format.'),
});

export const productIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, 'Product ID is required.')
    .max(191)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid product ID format.'),
});

export const createProductSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters.')
    .max(160, 'Product name must be at most 160 characters.'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(5000, 'Description must be at most 5000 characters.'),
  categoryId: z
    .string()
    .trim()
    .min(1, 'Category ID is required.')
    .max(191, 'Invalid category ID.'),
  cropVariety: z
    .string()
    .trim()
    .min(2, 'Crop variety must be at least 2 characters.')
    .max(120, 'Crop variety must be at most 120 characters.'),
  pricePerKg: createDecimalSchema('Price per kg', {
    allowZero: false,
    max: 99999999.99,
  }),
  availableQuantityKg: createDecimalSchema('Available quantity (kg)', {
    allowZero: true,
    max: 9999999999.99,
  }),
  minimumOrderQuantityKg: createDecimalSchema('Minimum order quantity (kg)', {
    allowZero: false,
    max: 99999999.99,
  }),
  qualityGrade: z
    .string()
    .trim()
    .min(2, 'Quality grade must be at least 2 characters.')
    .max(60, 'Quality grade must be at most 60 characters.'),
  harvestDate: harvestDateSchema,
  village: z
    .string()
    .trim()
    .min(2, 'Village must be at least 2 characters.')
    .max(120, 'Village must be at most 120 characters.')
    .optional(),
  district: z
    .string()
    .trim()
    .min(2, 'District must be at least 2 characters.')
    .max(100, 'District must be at most 100 characters.')
    .optional(),
  state: z
    .string()
    .trim()
    .min(2, 'State must be at least 2 characters.')
    .max(100, 'State must be at most 100 characters.')
    .optional(),
  status: z.enum(CREATABLE_PRODUCT_STATUS_VALUES).optional().default('ACTIVE'),
  images: z
    .array(imageUrlSchema)
    .max(6, 'You can attach up to 6 images per product.')
    .optional(),
});

export const updateProductSchema = z
  .object({
    productName: z
      .string()
      .trim()
      .min(2, 'Product name must be at least 2 characters.')
      .max(160, 'Product name must be at most 160 characters.')
      .optional(),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters.')
      .max(5000, 'Description must be at most 5000 characters.')
      .optional(),
    categoryId: z
      .string()
      .trim()
      .min(1, 'Category ID is required.')
      .max(191, 'Invalid category ID.')
      .optional(),
    cropVariety: z
      .string()
      .trim()
      .min(2, 'Crop variety must be at least 2 characters.')
      .max(120, 'Crop variety must be at most 120 characters.')
      .optional(),
    pricePerKg: createDecimalSchema('Price per kg', {
      allowZero: false,
      max: 99999999.99,
    }).optional(),
    availableQuantityKg: createDecimalSchema('Available quantity (kg)', {
      allowZero: true,
      max: 9999999999.99,
    }).optional(),
    minimumOrderQuantityKg: createDecimalSchema('Minimum order quantity (kg)', {
      allowZero: false,
      max: 99999999.99,
    }).optional(),
    qualityGrade: z
      .string()
      .trim()
      .min(2, 'Quality grade must be at least 2 characters.')
      .max(60, 'Quality grade must be at most 60 characters.')
      .optional(),
    harvestDate: harvestDateSchema.optional(),
    village: z
      .string()
      .trim()
      .min(2, 'Village must be at least 2 characters.')
      .max(120, 'Village must be at most 120 characters.')
      .optional(),
    district: z
      .string()
      .trim()
      .min(2, 'District must be at least 2 characters.')
      .max(100, 'District must be at most 100 characters.')
      .optional(),
    state: z
      .string()
      .trim()
      .min(2, 'State must be at least 2 characters.')
      .max(100, 'State must be at most 100 characters.')
      .optional(),
    status: z.enum(PRODUCT_STATUS_VALUES).optional(),
    images: z
      .array(imageUrlSchema)
      .max(6, 'You can attach up to 6 images per product.')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update the product.',
  });

export const updateProductStatusSchema = z.object({
  status: z.enum(PRODUCT_STATUS_VALUES),
});

export type ProductStatusValue = (typeof PRODUCT_STATUS_VALUES)[number];
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type FarmerProductListQuery = z.infer<typeof farmerProductListQuerySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type UpdateProductStatusInput = z.infer<typeof updateProductStatusSchema>;
