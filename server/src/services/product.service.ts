import crypto from 'crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';
import { AppError } from '../utils/apiResponse.ts';
import { formatDecimalFixed, kgToQuintals } from '../utils/decimal.ts';
import type {
  CreateProductInput,
  FarmerProductListQuery,
  ProductListQuery,
  ProductStatusValue,
  UpdateProductInput,
} from '../validators/product.validator.ts';

export const PRODUCT_INCLUDE = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
    },
  },
  farmer: {
    select: {
      id: true,
      village: true,
      district: true,
      state: true,
      farmName: true,
      farmSize: true,
      verificationStatus: true,
      user: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
  },
  images: {
    select: {
      id: true,
      imageUrl: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' as const },
  },
} as const;

type DbOrTx = Pick<
  PrismaClient,
  'farmerProfile' | 'category' | 'product' | 'productImage'
>;

function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isSlugUniqueConstraintError(err: unknown): boolean {
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2002'
  ) {
    const meta = (err as { meta?: { target?: unknown } }).meta;
    const target = String(meta?.target ?? '').toLowerCase();
    return !target || target.includes('slug');
  }
  return false;
}

async function resolveFarmerProfile(db: DbOrTx, userId: string) {
  const farmerProfile = await db.farmerProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      userId: true,
      village: true,
      district: true,
      state: true,
      farmName: true,
      verificationStatus: true,
    },
  });

  if (!farmerProfile) {
    throw new AppError(404, 'Farmer profile was not found for this account.');
  }

  return farmerProfile;
}

async function assertActiveCategory(db: DbOrTx, categoryId: string) {
  const category = await db.category.findUnique({
    where: { id: categoryId },
    select: { id: true, name: true, slug: true, isActive: true },
  });

  if (!category || !category.isActive) {
    throw new AppError(400, 'Selected category does not exist or is inactive.');
  }

  return category;
}

async function generateUniqueProductSlug(
  db: DbOrTx,
  productName: string,
  district: string,
  forceRandomSuffix = false
): Promise<string> {
  const namePart = slugifySegment(productName) || 'product';
  const districtPart = slugifySegment(district);
  const rawBase = districtPart ? `${namePart}-${districtPart}` : namePart;
  const baseSlug = rawBase.slice(0, 175).replace(/-+$/g, '') || 'product';

  if (!forceRandomSuffix) {
    const existing = await db.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    if (!existing) {
      return baseSlug;
    }
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = crypto.randomBytes(3).toString('hex');
    const candidate = `${baseSlug}-${suffix}`;
    const existing = await db.product.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
  }

  return `${baseSlug}-${Date.now().toString(36)}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeProduct(product: any) {
  return {
    id: product.id,
    slug: product.slug,
    productName: product.productName,
    description: product.description,
    cropVariety: product.cropVariety,
    pricePerKg: formatDecimalFixed(product.pricePerKg, 2),
    availableQuantityKg: formatDecimalFixed(product.availableQuantityKg, 2),
    availableQuantityQuintals: kgToQuintals(product.availableQuantityKg),
    minimumOrderQuantityKg: formatDecimalFixed(product.minimumOrderQuantityKg, 2),
    qualityGrade: product.qualityGrade,
    harvestDate:
      product.harvestDate instanceof Date
        ? product.harvestDate.toISOString()
        : String(product.harvestDate),
    village: product.village,
    district: product.district,
    state: product.state,
    status: product.status,
    createdAt:
      product.createdAt instanceof Date
        ? product.createdAt.toISOString()
        : String(product.createdAt),
    category: product.category,
    farmer: {
      id: product.farmer.id,
      fullName: product.farmer.user?.fullName ?? 'DirectFarm Grower',
      farmName: product.farmer.farmName,
      farmSize: formatDecimalFixed(product.farmer.farmSize, 2),
      village: product.farmer.village,
      district: product.farmer.district,
      state: product.farmer.state,
      verificationStatus: product.farmer.verificationStatus,
      verified: product.farmer.verificationStatus === 'VERIFIED',
    },
    images: (product.images ?? []).map((img: { id: string; imageUrl: string }) => ({
      id: img.id,
      imageUrl: img.imageUrl,
    })),
  };
}

export function createProductService(db: PrismaClient = defaultPrisma) {
  return {
    async listProducts(query: ProductListQuery) {
      const searchTerm = (query.q || query.search || '').trim();
      const where: Prisma.ProductWhereInput = {
        status: 'ACTIVE',
        category: {
          isActive: true,
        },
      };

      if (searchTerm) {
        where.OR = [
          { productName: { contains: searchTerm } },
          { description: { contains: searchTerm } },
          { cropVariety: { contains: searchTerm } },
          { district: { contains: searchTerm } },
          { village: { contains: searchTerm } },
          { category: { name: { contains: searchTerm } } },
        ];
      }

      if (query.category && query.category.toLowerCase() !== 'all') {
        const catValue = query.category.trim();
        where.category = {
          isActive: true,
          OR: [
            { slug: catValue.toLowerCase() },
            { name: catValue },
          ],
        };
      }

      if (query.district && query.district.toLowerCase() !== 'all') {
        where.district = query.district.trim();
      }

      if (query.state && query.state.toLowerCase() !== 'all') {
        where.state = query.state.trim();
      }

      if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        where.pricePerKg = {
          ...(query.minPrice !== undefined
            ? { gte: new Prisma.Decimal(query.minPrice) }
            : {}),
          ...(query.maxPrice !== undefined
            ? { lte: new Prisma.Decimal(query.maxPrice) }
            : {}),
        };
      }

      if (query.inStockOnly === true) {
        where.availableQuantityKg = {
          gt: new Prisma.Decimal('0'),
        };
      }

      let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
      if (query.sort === 'price-asc') {
        orderBy = { pricePerKg: 'asc' };
      } else if (query.sort === 'price-desc') {
        orderBy = { pricePerKg: 'desc' };
      }

      const skip = (query.page - 1) * query.limit;

      const [items, total] = await Promise.all([
        db.product.findMany({
          where,
          orderBy,
          skip,
          take: query.limit,
          include: PRODUCT_INCLUDE,
        }),
        db.product.count({ where }),
      ]);

      return {
        items: items.map(serializeProduct),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async listProductsByCategorySlug(categorySlug: string, query: ProductListQuery) {
      const category = await db.category.findUnique({
        where: { slug: categorySlug.toLowerCase() },
        select: { id: true, name: true, slug: true, description: true, isActive: true },
      });

      if (!category || !category.isActive) {
        throw new AppError(404, `Category "${categorySlug}" was not found.`);
      }

      const result = await this.listProducts({
        ...query,
        category: category.slug,
      });

      return {
        category: {
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
        },
        ...result,
      };
    },

    async getProductBySlug(slug: string) {
      const product = await db.product.findUnique({
        where: { slug },
        include: PRODUCT_INCLUDE,
      });

      if (!product || product.status !== 'ACTIVE' || product.category?.isActive === false) {
        throw new AppError(404, 'Product listing was not found.');
      }

      return serializeProduct(product);
    },

    async listFarmerProducts(userId: string, query: FarmerProductListQuery) {
      const farmerProfile = await resolveFarmerProfile(db, userId);
      const searchTerm = (query.q || '').trim();

      const where: Prisma.ProductWhereInput = {
        farmerId: farmerProfile.id,
      };

      if (query.status) {
        where.status = query.status;
      }

      if (searchTerm) {
        where.OR = [
          { productName: { contains: searchTerm } },
          { description: { contains: searchTerm } },
          { cropVariety: { contains: searchTerm } },
          { district: { contains: searchTerm } },
          { village: { contains: searchTerm } },
          { category: { name: { contains: searchTerm } } },
        ];
      }

      const skip = (query.page - 1) * query.limit;

      const [items, total] = await Promise.all([
        db.product.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
          include: PRODUCT_INCLUDE,
        }),
        db.product.count({ where }),
      ]);

      return {
        items: items.map(serializeProduct),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async createProductForFarmer(userId: string, input: CreateProductInput) {
      return db.$transaction(async (tx) => {
        const farmerProfile = await resolveFarmerProfile(tx, userId);
        await assertActiveCategory(tx, input.categoryId);

        const nextStatus: ProductStatusValue = input.status ?? 'ACTIVE';
        const availableQty = new Prisma.Decimal(input.availableQuantityKg);
        const moqQty = new Prisma.Decimal(input.minimumOrderQuantityKg);

        if (availableQty.lt(0)) {
          throw new AppError(400, 'Available quantity cannot be negative.');
        }
        if (nextStatus === 'ACTIVE' && availableQty.lte(0)) {
          throw new AppError(
            400,
            'ACTIVE products must have available stock greater than 0 kg.'
          );
        }
        if (nextStatus === 'ACTIVE' && moqQty.gt(availableQty)) {
          throw new AppError(
            400,
            'Minimum order quantity cannot exceed available stock for ACTIVE products.'
          );
        }

        const village = input.village ?? farmerProfile.village;
        const district = input.district ?? farmerProfile.district;
        const state = input.state ?? farmerProfile.state;

        const createWithSlug = async (slug: string) =>
          tx.product.create({
            data: {
              farmerId: farmerProfile.id,
              categoryId: input.categoryId,
              productName: input.productName,
              slug,
              description: input.description,
              cropVariety: input.cropVariety,
              pricePerKg: new Prisma.Decimal(input.pricePerKg),
              availableQuantityKg: availableQty,
              minimumOrderQuantityKg: moqQty,
              qualityGrade: input.qualityGrade,
              harvestDate: input.harvestDate,
              village,
              district,
              state,
              status: nextStatus,
              ...(input.images && input.images.length > 0
                ? {
                    images: {
                      create: input.images.map((imageUrl) => ({ imageUrl })),
                    },
                  }
                : {}),
            },
            include: PRODUCT_INCLUDE,
          });

        const initialSlug = await generateUniqueProductSlug(
          tx,
          input.productName,
          district
        );

        try {
          const created = await createWithSlug(initialSlug);
          return serializeProduct(created);
        } catch (err) {
          if (isSlugUniqueConstraintError(err)) {
            const retrySlug = await generateUniqueProductSlug(
              tx,
              input.productName,
              district,
              true
            );
            const created = await createWithSlug(retrySlug);
            return serializeProduct(created);
          }
          throw err;
        }
      });
    },

    async updateProductForFarmer(
      userId: string,
      productId: string,
      input: UpdateProductInput
    ) {
      return db.$transaction(async (tx) => {
        const farmerProfile = await resolveFarmerProfile(tx, userId);
        const existing = await tx.product.findUnique({
          where: { id: productId },
          select: {
            id: true,
            farmerId: true,
            status: true,
            availableQuantityKg: true,
            minimumOrderQuantityKg: true,
          },
        });

        if (!existing) {
          throw new AppError(404, 'Product listing was not found.');
        }

        if (existing.farmerId !== farmerProfile.id) {
          throw new AppError(
            403,
            'You do not have permission to modify another farmer\'s product.'
          );
        }

        const nextStatus = (input.status ?? existing.status) as ProductStatusValue;
        const nextAvailableQty = new Prisma.Decimal(
          input.availableQuantityKg ?? existing.availableQuantityKg
        );
        const nextMoqQty = new Prisma.Decimal(
          input.minimumOrderQuantityKg ?? existing.minimumOrderQuantityKg
        );

        if (existing.status === 'ARCHIVED' && nextStatus !== 'ARCHIVED') {
          throw new AppError(
            400,
            'Archived products cannot be reactivated directly. Please create a new listing.'
          );
        }
        if (nextAvailableQty.lt(0)) {
          throw new AppError(400, 'Available quantity cannot be negative.');
        }
        if (nextStatus === 'ACTIVE' && nextAvailableQty.lte(0)) {
          throw new AppError(
            400,
            'ACTIVE products must have available stock greater than 0 kg.'
          );
        }
        if (nextStatus === 'ACTIVE' && nextMoqQty.gt(nextAvailableQty)) {
          throw new AppError(
            400,
            'Minimum order quantity cannot exceed available stock for ACTIVE products.'
          );
        }

        if (input.categoryId !== undefined) {
          await assertActiveCategory(tx, input.categoryId);
        }

        const data: Prisma.ProductUpdateInput = {};
        if (input.productName !== undefined) data.productName = input.productName;
        if (input.description !== undefined) data.description = input.description;
        if (input.categoryId !== undefined) {
          data.category = { connect: { id: input.categoryId } };
        }
        if (input.cropVariety !== undefined) data.cropVariety = input.cropVariety;
        if (input.pricePerKg !== undefined) {
          data.pricePerKg = new Prisma.Decimal(input.pricePerKg);
        }
        if (input.availableQuantityKg !== undefined) {
          data.availableQuantityKg = new Prisma.Decimal(input.availableQuantityKg);
        }
        if (input.minimumOrderQuantityKg !== undefined) {
          data.minimumOrderQuantityKg = new Prisma.Decimal(input.minimumOrderQuantityKg);
        }
        if (input.qualityGrade !== undefined) data.qualityGrade = input.qualityGrade;
        if (input.harvestDate !== undefined) data.harvestDate = input.harvestDate;
        if (input.village !== undefined) data.village = input.village;
        if (input.district !== undefined) data.district = input.district;
        if (input.state !== undefined) data.state = input.state;
        if (input.status !== undefined) data.status = input.status;

        if (input.images !== undefined) {
          await tx.productImage.deleteMany({
            where: { productId: existing.id },
          });
          if (input.images.length > 0) {
            data.images = {
              create: input.images.map((imageUrl) => ({ imageUrl })),
            };
          }
        }

        const updated = await tx.product.update({
          where: { id: existing.id },
          data,
          include: PRODUCT_INCLUDE,
        });

        return serializeProduct(updated);
      });
    },

    async updateProductStatusForFarmer(
      userId: string,
      productId: string,
      status: ProductStatusValue
    ) {
      return db.$transaction(async (tx) => {
        const farmerProfile = await resolveFarmerProfile(tx, userId);
        const existing = await tx.product.findUnique({
          where: { id: productId },
          select: {
            id: true,
            farmerId: true,
            status: true,
            availableQuantityKg: true,
            minimumOrderQuantityKg: true,
          },
        });

        if (!existing) {
          throw new AppError(404, 'Product listing was not found.');
        }

        if (existing.farmerId !== farmerProfile.id) {
          throw new AppError(
            403,
            'You do not have permission to modify another farmer\'s product.'
          );
        }

        if (existing.status === 'ARCHIVED' && status !== 'ARCHIVED') {
          throw new AppError(
            400,
            'Archived products cannot be reactivated directly. Please create a new listing.'
          );
        }

        if (status === 'ACTIVE') {
          const availableQty = new Prisma.Decimal(existing.availableQuantityKg);
          const moqQty = new Prisma.Decimal(existing.minimumOrderQuantityKg);
          if (availableQty.lte(0)) {
            throw new AppError(
              400,
              'Cannot activate a product with 0 kg available stock.'
            );
          }
          if (moqQty.gt(availableQty)) {
            throw new AppError(
              400,
              'Cannot activate a product whose minimum order quantity exceeds available stock.'
            );
          }
        }

        const updated = await tx.product.update({
          where: { id: existing.id },
          data: { status },
          include: PRODUCT_INCLUDE,
        });

        return serializeProduct(updated);
      });
    },

    async deleteProductForFarmer(userId: string, productId: string) {
      return this.updateProductStatusForFarmer(userId, productId, 'ARCHIVED');
    },
  };
}
