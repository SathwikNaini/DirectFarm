import crypto from 'crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';
import { AppError } from '../utils/apiResponse.ts';
import { formatDecimalFixed, toDecimal } from '../utils/decimal.ts';
import { serializeOrder } from './order.service.ts';
import type {
  AcceptQuotationInput,
  BusinessRfqListQuery,
  CreateQuotationInput,
  CreateRfqInput,
  FarmerOpenRfqQuery,
  QuotationListQuery,
} from '../validators/rfq.validator.ts';

function generateRfqOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DF-${datePart}-${randomPart}`;
}

const RFQ_ORDER_INCLUDE = {
  items: {
    select: {
      id: true,
      orderId: true,
      productId: true,
      productName: true,
      cropVariety: true,
      pricePerKg: true,
      quantityKg: true,
      lineTotal: true,
    },
  },
  customer: {
    select: {
      id: true,
      fullName: true,
      email: true,
      mobileNumber: true,
    },
  },
  farmer: {
    select: {
      id: true,
      userId: true,
      farmName: true,
      village: true,
      district: true,
      state: true,
      verificationStatus: true,
      user: {
        select: {
          id: true,
          fullName: true,
          mobileNumber: true,
        },
      },
    },
  },
} as const;

function toIsoOrNull(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2002'
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeQuotationForBusiness(quote: any) {
  return {
    id: quote.id,
    rfqId: quote.rfqId,
    offeredPricePerKg: formatDecimalFixed(quote.offeredPricePerKg, 2),
    offeredQuantityKg: formatDecimalFixed(quote.offeredQuantityKg, 2),
    estimatedLineTotal: toDecimal(quote.offeredPricePerKg)
      .mul(toDecimal(quote.offeredQuantityKg))
      .toFixed(2),
    deliveryWindow: quote.deliveryWindow ?? null,
    notes: quote.notes ?? null,
    status: quote.status,
    farmer: quote.farmer
      ? {
          id: quote.farmer.id,
          fullName: quote.farmer.user?.fullName ?? 'DirectFarm Grower',
          farmName: quote.farmer.farmName,
          village: quote.farmer.village,
          district: quote.farmer.district,
          state: quote.farmer.state,
          verified: quote.farmer.verificationStatus === 'VERIFIED',
        }
      : { id: quote.farmerId },
    createdAt: toIsoOrNull(quote.createdAt),
    updatedAt: toIsoOrNull(quote.updatedAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeRfqSummary(rfq: any, includePublicBusiness = false) {
  return {
    id: rfq.id,
    commodityName: rfq.commodityName,
    requiredQuantityKg: formatDecimalFixed(rfq.requiredQuantityKg, 2),
    targetPricePerKg:
      rfq.targetPricePerKg !== null && rfq.targetPricePerKg !== undefined
        ? formatDecimalFixed(rfq.targetPricePerKg, 2)
        : null,
    preferredDistrict: rfq.preferredDistrict ?? null,
    deliveryDistrict: rfq.deliveryDistrict,
    expectedDeliveryDate: toIsoOrNull(rfq.expectedDeliveryDate),
    notes: rfq.notes ?? null,
    status: rfq.status,
    category: rfq.category
      ? {
          id: rfq.category.id,
          name: rfq.category.name,
          slug: rfq.category.slug,
        }
      : null,
    product: rfq.product
      ? {
          id: rfq.product.id,
          productName: rfq.product.productName,
          slug: rfq.product.slug,
        }
      : null,
    ...(includePublicBusiness && rfq.business
      ? {
          business: {
            businessName: rfq.business.businessName,
            businessType: rfq.business.businessType,
            district: rfq.business.district,
            state: rfq.business.state,
            verified: rfq.business.verificationStatus === 'VERIFIED',
          },
        }
      : {}),
    quotationCount: rfq._count?.quotations ?? rfq.quotations?.length ?? 0,
    createdAt: toIsoOrNull(rfq.createdAt),
    updatedAt: toIsoOrNull(rfq.updatedAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeRfqDetailForBusiness(rfq: any) {
  return {
    ...serializeRfqSummary(rfq, false),
    quotations: (rfq.quotations ?? []).map(serializeQuotationForBusiness),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeFarmerQuotation(quote: any) {
  return {
    id: quote.id,
    rfqId: quote.rfqId,
    offeredPricePerKg: formatDecimalFixed(quote.offeredPricePerKg, 2),
    offeredQuantityKg: formatDecimalFixed(quote.offeredQuantityKg, 2),
    estimatedLineTotal: toDecimal(quote.offeredPricePerKg)
      .mul(toDecimal(quote.offeredQuantityKg))
      .toFixed(2),
    deliveryWindow: quote.deliveryWindow ?? null,
    notes: quote.notes ?? null,
    status: quote.status,
    rfq: quote.rfq ? serializeRfqSummary(quote.rfq, true) : null,
    createdAt: toIsoOrNull(quote.createdAt),
    updatedAt: toIsoOrNull(quote.updatedAt),
  };
}

const RFQ_BASE_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  product: { select: { id: true, productName: true, slug: true } },
  business: {
    select: {
      id: true,
      businessName: true,
      businessType: true,
      district: true,
      state: true,
      verificationStatus: true,
    },
  },
  _count: {
    select: { quotations: true },
  },
} as const;

const RFQ_DETAIL_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  product: { select: { id: true, productName: true, slug: true } },
  quotations: {
    orderBy: { createdAt: 'desc' as const },
    include: {
      farmer: {
        select: {
          id: true,
          farmName: true,
          village: true,
          district: true,
          state: true,
          verificationStatus: true,
          user: {
            select: { id: true, fullName: true },
          },
        },
      },
    },
  },
} as const;

export function createRfqService(db: PrismaClient = defaultPrisma) {
  async function resolveBusinessProfile(
    client: Pick<PrismaClient, 'businessProfile'>,
    userId: string
  ) {
    const profile = await client.businessProfile.findUnique({
      where: { userId },
      select: { id: true, userId: true, businessName: true, district: true, state: true },
    });
    if (!profile) {
      throw new AppError(404, 'Business profile was not found for this account.');
    }
    return profile;
  }

  async function resolveFarmerProfile(
    client: Pick<PrismaClient, 'farmerProfile'>,
    userId: string
  ) {
    const profile = await client.farmerProfile.findUnique({
      where: { userId },
      select: { id: true, userId: true, farmName: true, district: true, state: true },
    });
    if (!profile) {
      throw new AppError(404, 'Farmer profile was not found for this account.');
    }
    return profile;
  }

  return {
    async createRfqForBusiness(businessUserId: string, input: CreateRfqInput) {
      return db.$transaction(async (tx) => {
        const businessProfile = await resolveBusinessProfile(tx, businessUserId);

        let categoryId: string | null = null;
        if (input.categoryId) {
          const category = await tx.category.findUnique({
            where: { id: input.categoryId },
            select: { id: true, isActive: true },
          });
          if (!category || !category.isActive) {
            throw new AppError(400, 'Selected category does not exist or is inactive.');
          }
          categoryId = category.id;
        }

        let productId: string | null = null;
        if (input.productId) {
          const product = await tx.product.findUnique({
            where: { id: input.productId },
            select: { id: true, status: true, categoryId: true },
          });
          if (!product) {
            throw new AppError(404, 'Referenced product was not found.');
          }
          if (product.status === 'ARCHIVED' || product.status === 'DRAFT') {
            throw new AppError(
              400,
              'Referenced product is not available for bulk quotation requests.'
            );
          }
          if (categoryId && product.categoryId !== categoryId) {
            throw new AppError(
              400,
              'Referenced product does not belong to the selected category.'
            );
          }
          productId = product.id;
          if (!categoryId) {
            categoryId = product.categoryId;
          }
        }

        const created = await tx.bulkRfq.create({
          data: {
            businessId: businessProfile.id,
            categoryId,
            productId,
            commodityName: input.commodityName,
            requiredQuantityKg: new Prisma.Decimal(input.requiredQuantityKg),
            targetPricePerKg: input.targetPricePerKg
              ? new Prisma.Decimal(input.targetPricePerKg)
              : null,
            preferredDistrict: input.preferredDistrict ?? null,
            deliveryDistrict: input.deliveryDistrict,
            expectedDeliveryDate: input.expectedDeliveryDate ?? null,
            notes: input.notes ?? null,
            status: 'OPEN',
          },
          include: RFQ_BASE_INCLUDE,
        });

        return serializeRfqSummary(created, false);
      });
    },

    async listBusinessRfqs(businessUserId: string, query: BusinessRfqListQuery) {
      const businessProfile = await resolveBusinessProfile(db, businessUserId);
      const where: Prisma.BulkRfqWhereInput = {
        businessId: businessProfile.id,
        ...(query.status ? { status: query.status } : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [items, total] = await Promise.all([
        db.bulkRfq.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
          include: RFQ_BASE_INCLUDE,
        }),
        db.bulkRfq.count({ where }),
      ]);

      return {
        items: items.map((r) => serializeRfqSummary(r, false)),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async getBusinessRfqById(businessUserId: string, rfqId: string) {
      const businessProfile = await resolveBusinessProfile(db, businessUserId);
      const rfq = await db.bulkRfq.findUnique({
        where: { id: rfqId },
        include: RFQ_DETAIL_INCLUDE,
      });

      if (!rfq) {
        throw new AppError(404, 'RFQ was not found.');
      }

      if (rfq.businessId !== businessProfile.id) {
        throw new AppError(403, 'You do not have permission to view this RFQ.');
      }

      return serializeRfqDetailForBusiness(rfq);
    },

    async cancelBusinessRfq(businessUserId: string, rfqId: string) {
      return db.$transaction(async (tx) => {
        const businessProfile = await resolveBusinessProfile(tx, businessUserId);
        const existing = await tx.bulkRfq.findUnique({
          where: { id: rfqId },
          select: { id: true, businessId: true, status: true },
        });

        if (!existing) {
          throw new AppError(404, 'RFQ was not found.');
        }

        if (existing.businessId !== businessProfile.id) {
          throw new AppError(403, 'You do not have permission to cancel this RFQ.');
        }

        if (existing.status !== 'OPEN' && existing.status !== 'QUOTED') {
          throw new AppError(
            400,
            `Only OPEN or QUOTED RFQs can be cancelled. Current status: ${existing.status}.`
          );
        }

        const updatedCount = await tx.bulkRfq.updateMany({
          where: {
            id: existing.id,
            businessId: businessProfile.id,
            status: { in: ['OPEN', 'QUOTED'] },
          },
          data: { status: 'CANCELLED' },
        });

        if (updatedCount.count !== 1) {
          throw new AppError(409, 'RFQ status changed before cancellation could complete.');
        }

        const updated = await tx.bulkRfq.findUnique({
          where: { id: existing.id },
          include: RFQ_BASE_INCLUDE,
        });

        return serializeRfqSummary(updated, false);
      });
    },

    async listOpenRfqsForFarmer(farmerUserId: string, query: FarmerOpenRfqQuery) {
      const farmerProfile = await resolveFarmerProfile(db, farmerUserId);

      const where: Prisma.BulkRfqWhereInput = {
        status: { in: ['OPEN', 'QUOTED'] },
      };

      if (query.category && query.category.toLowerCase() !== 'all') {
        const cat = query.category.trim();
        where.category = {
          OR: [{ slug: cat.toLowerCase() }, { name: cat }],
        };
      }

      if (query.district && query.district.toLowerCase() !== 'all') {
        const dist = query.district.trim();
        where.OR = [
          { preferredDistrict: dist },
          { deliveryDistrict: dist },
        ];
      }

      const skip = (query.page - 1) * query.limit;
      const [items, total] = await Promise.all([
        db.bulkRfq.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
          include: RFQ_BASE_INCLUDE,
        }),
        db.bulkRfq.count({ where }),
      ]);

      // Prioritize RFQs matching the farmer's district while keeping recency order
      const sorted = [...items].sort((a, b) => {
        const aMatches =
          a.preferredDistrict === farmerProfile.district ||
          a.deliveryDistrict === farmerProfile.district;
        const bMatches =
          b.preferredDistrict === farmerProfile.district ||
          b.deliveryDistrict === farmerProfile.district;
        if (aMatches !== bMatches) return aMatches ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      return {
        items: sorted.map((r) => serializeRfqSummary(r, true)),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async submitQuotationForFarmer(
      farmerUserId: string,
      rfqId: string,
      input: CreateQuotationInput
    ) {
      try {
        return await db.$transaction(async (tx) => {
          const farmerProfile = await resolveFarmerProfile(tx, farmerUserId);
          const rfq = await tx.bulkRfq.findUnique({
            where: { id: rfqId },
            select: { id: true, status: true, requiredQuantityKg: true },
          });

          if (!rfq) {
            throw new AppError(404, 'RFQ was not found.');
          }

          if (rfq.status !== 'OPEN' && rfq.status !== 'QUOTED') {
            throw new AppError(
              400,
              `Cannot submit quotation because RFQ is ${rfq.status}.`
            );
          }

          const offeredQty = toDecimal(input.offeredQuantityKg);
          const requiredQty = toDecimal(rfq.requiredQuantityKg);
          if (offeredQty.gt(requiredQty)) {
            throw new AppError(
              400,
              `Offered quantity (${offeredQty.toFixed(2)} kg) cannot exceed required quantity (${requiredQty.toFixed(2)} kg).`
            );
          }

          const existingQuote = await tx.rfqQuotation.findUnique({
            where: {
              rfqId_farmerId: {
                rfqId: rfq.id,
                farmerId: farmerProfile.id,
              },
            },
            select: { id: true },
          });

          if (existingQuote) {
            throw new AppError(
              409,
              'You have already submitted a quotation for this RFQ.'
            );
          }

          const quotation = await tx.rfqQuotation.create({
            data: {
              rfqId: rfq.id,
              farmerId: farmerProfile.id,
              offeredPricePerKg: new Prisma.Decimal(input.offeredPricePerKg),
              offeredQuantityKg: offeredQty,
              deliveryWindow: input.deliveryWindow ?? null,
              notes: input.notes ?? null,
              status: 'SUBMITTED',
            },
            include: {
              rfq: { include: RFQ_BASE_INCLUDE },
            },
          });

          // Transition OPEN -> QUOTED atomically
          await tx.bulkRfq.updateMany({
            where: { id: rfq.id, status: 'OPEN' },
            data: { status: 'QUOTED' },
          });

          return serializeFarmerQuotation(quotation);
        });
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          throw new AppError(
            409,
            'You have already submitted a quotation for this RFQ.'
          );
        }
        throw err;
      }
    },

    async listFarmerQuotations(farmerUserId: string, query: QuotationListQuery) {
      const farmerProfile = await resolveFarmerProfile(db, farmerUserId);
      const where: Prisma.RfqQuotationWhereInput = {
        farmerId: farmerProfile.id,
        ...(query.status ? { status: query.status } : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [items, total] = await Promise.all([
        db.rfqQuotation.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
          include: {
            rfq: { include: RFQ_BASE_INCLUDE },
          },
        }),
        db.rfqQuotation.count({ where }),
      ]);

      return {
        items: items.map(serializeFarmerQuotation),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async acceptQuotationForBusiness(
      businessUserId: string,
      rfqId: string,
      quoteId: string,
      options?: AcceptQuotationInput
    ) {
      return db.$transaction(async (tx) => {
        const businessProfile = await resolveBusinessProfile(tx, businessUserId);
        const rfq = await tx.bulkRfq.findUnique({
          where: { id: rfqId },
          select: {
            id: true,
            businessId: true,
            productId: true,
            commodityName: true,
            status: true,
          },
        });

        if (!rfq) {
          throw new AppError(404, 'RFQ was not found.');
        }

        if (rfq.businessId !== businessProfile.id) {
          throw new AppError(
            403,
            'You do not have permission to manage quotations for this RFQ.'
          );
        }

        if (rfq.status !== 'OPEN' && rfq.status !== 'QUOTED') {
          throw new AppError(
            409,
            `Quotation cannot be accepted because RFQ is already ${rfq.status}.`
          );
        }

        const quote = await tx.rfqQuotation.findUnique({
          where: { id: quoteId },
          select: {
            id: true,
            rfqId: true,
            farmerId: true,
            offeredPricePerKg: true,
            offeredQuantityKg: true,
            status: true,
          },
        });

        if (!quote || quote.rfqId !== rfq.id) {
          throw new AppError(404, 'Quotation was not found for this RFQ.');
        }

        if (quote.status !== 'SUBMITTED') {
          throw new AppError(
            409,
            `Only SUBMITTED quotations can be accepted. Current status: ${quote.status}.`
          );
        }

        // Optional atomic Business Order creation when caller supplies addressId
        const createOrder = Boolean(options?.addressId);
        let address: {
          id: string;
          userId: string;
          addressLine: string;
          village: string;
          district: string;
          state: string;
          postalCode: string;
        } | null = null;
        let buyerUser: { id: string; fullName: string; mobileNumber: string } | null = null;
        let targetProduct: {
          id: string;
          farmerId: string;
          productName: string;
          cropVariety: string;
          status: string;
          availableQuantityKg: Prisma.Decimal;
        } | null = null;

        if (createOrder) {
          buyerUser = await tx.user.findUnique({
            where: { id: businessUserId },
            select: { id: true, fullName: true, mobileNumber: true },
          });
          if (!buyerUser) {
            throw new AppError(404, 'Business user account was not found.');
          }

          const foundAddress = await tx.address.findUnique({
            where: { id: options!.addressId! },
          });
          if (!foundAddress || foundAddress.userId !== businessUserId) {
            throw new AppError(404, 'Selected delivery address was not found.');
          }
          address = foundAddress;

          const resolvedProductId = options?.productId ?? rfq.productId;
          if (!resolvedProductId) {
            throw new AppError(
              400,
              'Cannot automatically create an order without a linked product from the quoting farmer.'
            );
          }

          const foundProduct = await tx.product.findUnique({
            where: { id: resolvedProductId },
            select: {
              id: true,
              farmerId: true,
              productName: true,
              cropVariety: true,
              status: true,
              availableQuantityKg: true,
            },
          });
          if (!foundProduct) {
            throw new AppError(404, 'Product linked to this quotation was not found.');
          }
          if (foundProduct.farmerId !== quote.farmerId) {
            throw new AppError(
              400,
              'Selected product does not belong to the quoting farmer.'
            );
          }
          if (foundProduct.status !== 'ACTIVE') {
            throw new AppError(
              400,
              `"${foundProduct.productName}" is not currently ACTIVE for ordering.`
            );
          }

          const offeredQtyCheck = toDecimal(quote.offeredQuantityKg);
          if (offeredQtyCheck.lte(0)) {
            throw new AppError(400, 'Quotation quantity must be greater than zero.');
          }
          if (toDecimal(foundProduct.availableQuantityKg).lt(offeredQtyCheck)) {
            throw new AppError(
              409,
              `Insufficient stock for "${foundProduct.productName}". Available: ${toDecimal(foundProduct.availableQuantityKg).toFixed(2)} kg.`
            );
          }
          targetProduct = foundProduct;
        }

        // Atomic RFQ transition ensures only one concurrent accept can win
        const rfqUpdate = await tx.bulkRfq.updateMany({
          where: {
            id: rfq.id,
            businessId: businessProfile.id,
            status: { in: ['OPEN', 'QUOTED'] },
          },
          data: { status: 'ACCEPTED' },
        });

        if (rfqUpdate.count !== 1) {
          throw new AppError(
            409,
            'Another quotation has already been accepted or RFQ status changed.'
          );
        }

        const quoteUpdate = await tx.rfqQuotation.updateMany({
          where: { id: quote.id, rfqId: rfq.id, status: 'SUBMITTED' },
          data: { status: 'ACCEPTED' },
        });

        if (quoteUpdate.count !== 1) {
          throw new AppError(409, 'Quotation status changed before acceptance could complete.');
        }

        // Reject competing SUBMITTED quotations while preserving history
        await tx.rfqQuotation.updateMany({
          where: {
            rfqId: rfq.id,
            id: { not: quote.id },
            status: 'SUBMITTED',
          },
          data: { status: 'REJECTED' },
        });

        let createdOrder = null;
        if (createOrder && address && buyerUser && targetProduct) {
          const qty = toDecimal(quote.offeredQuantityKg);
          const agreedPrice = toDecimal(quote.offeredPricePerKg);
          const lineTotal = agreedPrice.mul(qty).toDecimalPlaces(2);
          const deliveryFee = new Prisma.Decimal('0.00');
          const totalAmount = lineTotal.add(deliveryFee).toDecimalPlaces(2);

          // Atomic conditional stock decrement inside the same transaction
          const decrementResult = await tx.product.updateMany({
            where: {
              id: targetProduct.id,
              farmerId: quote.farmerId,
              status: 'ACTIVE',
              availableQuantityKg: { gte: qty },
            },
            data: {
              availableQuantityKg: { decrement: qty },
            },
          });

          if (decrementResult.count !== 1) {
            throw new AppError(
              409,
              `Insufficient stock to reserve "${targetProduct.productName}". Acceptance rolled back.`
            );
          }

          await tx.product.updateMany({
            where: {
              id: targetProduct.id,
              status: 'ACTIVE',
              availableQuantityKg: { lte: new Prisma.Decimal('0') },
            },
            data: { status: 'OUT_OF_STOCK' },
          });

          const noteBase = `RFQ ${rfq.id} · Quotation ${quote.id} (${rfq.commodityName})`;
          const customerNote = options?.customerNote
            ? `${noteBase} — ${options.customerNote}`.slice(0, 500)
            : noteBase.slice(0, 500);

          const orderRow = await tx.order.create({
            data: {
              orderNumber: generateRfqOrderNumber(),
              checkoutGroupId: null,
              customerId: buyerUser.id,
              farmerId: quote.farmerId,
              addressId: address.id,
              shippingName: buyerUser.fullName,
              shippingPhone: buyerUser.mobileNumber,
              shippingAddressLine: address.addressLine,
              shippingVillage: address.village,
              shippingDistrict: address.district,
              shippingState: address.state,
              shippingPostalCode: address.postalCode,
              subtotalAmount: lineTotal,
              deliveryFee,
              totalAmount,
              status: 'ACCEPTED',
              acceptedAt: new Date(),
              paymentMethod: 'COD',
              paymentStatus: 'PENDING',
              customerNote,
              items: {
                create: [
                  {
                    productId: targetProduct.id,
                    productName: targetProduct.productName,
                    cropVariety: targetProduct.cropVariety,
                    pricePerKg: agreedPrice,
                    quantityKg: qty,
                    lineTotal,
                  },
                ],
              },
            },
            include: RFQ_ORDER_INCLUDE,
          });

          createdOrder = serializeOrder(orderRow);
        }

        const updatedRfq = await tx.bulkRfq.findUnique({
          where: { id: rfq.id },
          include: RFQ_DETAIL_INCLUDE,
        });

        return {
          rfq: serializeRfqDetailForBusiness(updatedRfq),
          order: createdOrder,
        };
      });
    },

    async rejectQuotationForBusiness(
      businessUserId: string,
      rfqId: string,
      quoteId: string
    ) {
      return db.$transaction(async (tx) => {
        const businessProfile = await resolveBusinessProfile(tx, businessUserId);
        const rfq = await tx.bulkRfq.findUnique({
          where: { id: rfqId },
          select: { id: true, businessId: true, status: true },
        });

        if (!rfq) {
          throw new AppError(404, 'RFQ was not found.');
        }

        if (rfq.businessId !== businessProfile.id) {
          throw new AppError(
            403,
            'You do not have permission to manage quotations for this RFQ.'
          );
        }

        if (rfq.status === 'ACCEPTED' || rfq.status === 'CLOSED' || rfq.status === 'CANCELLED') {
          throw new AppError(
            409,
            `Cannot reject quotations when RFQ is already ${rfq.status}.`
          );
        }

        const quote = await tx.rfqQuotation.findUnique({
          where: { id: quoteId },
          select: { id: true, rfqId: true, status: true },
        });

        if (!quote || quote.rfqId !== rfq.id) {
          throw new AppError(404, 'Quotation was not found for this RFQ.');
        }

        if (quote.status !== 'SUBMITTED') {
          throw new AppError(
            409,
            `Only SUBMITTED quotations can be rejected. Current status: ${quote.status}.`
          );
        }

        const rejectUpdate = await tx.rfqQuotation.updateMany({
          where: { id: quote.id, rfqId: rfq.id, status: 'SUBMITTED' },
          data: { status: 'REJECTED' },
        });

        if (rejectUpdate.count !== 1) {
          throw new AppError(409, 'Quotation status changed before rejection could complete.');
        }

        // Consistent policy: when no SUBMITTED quotations remain, return QUOTED RFQ back to OPEN
        const remainingSubmitted = await tx.rfqQuotation.count({
          where: { rfqId: rfq.id, status: 'SUBMITTED' },
        });

        if (remainingSubmitted === 0) {
          await tx.bulkRfq.updateMany({
            where: { id: rfq.id, status: 'QUOTED' },
            data: { status: 'OPEN' },
          });
        }

        const updatedRfq = await tx.bulkRfq.findUnique({
          where: { id: rfq.id },
          include: RFQ_DETAIL_INCLUDE,
        });

        return serializeRfqDetailForBusiness(updatedRfq);
      });
    },
  };
}
