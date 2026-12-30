import crypto from 'crypto';
import { Prisma, type PrismaClient, type UserRole } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';
import { AppError } from '../utils/apiResponse.ts';
import { formatDecimalFixed, toDecimal } from '../utils/decimal.ts';
import type {
  CreateOrderInput,
  FarmerUpdatableOrderStatus,
  OrderListQuery,
  OrderStatusValue,
  UpdateOrderStatusInput,
} from '../validators/order.validator.ts';

/**
 * MVP delivery fee policy: no backend delivery pricing rule is configured yet.
 * Using ₹0.00 explicitly until Phase 3/4 logistics pricing is introduced.
 */
const MVP_DELIVERY_FEE = new Prisma.Decimal('0.00');

const ALLOWED_FARMER_TRANSITIONS: Record<
  OrderStatusValue,
  readonly FarmerUpdatableOrderStatus[]
> = {
  PENDING: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: ['PACKED'],
  PACKED: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  REJECTED: [],
  CANCELLED: [],
};

const ORDER_INCLUDE = {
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

type DbOrTx = Pick<
  PrismaClient,
  'user' | 'address' | 'farmerProfile' | 'product' | 'order'
>;

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DF-${datePart}-${randomPart}`;
}

function generateCheckoutGroupId(): string {
  return `CHK-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

function toIsoOrNull(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeOrder(order: any) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    checkoutGroupId: order.checkoutGroupId ?? null,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotalAmount: formatDecimalFixed(order.subtotalAmount, 2),
    deliveryFee: formatDecimalFixed(order.deliveryFee, 2),
    totalAmount: formatDecimalFixed(order.totalAmount, 2),
    customerNote: order.customerNote ?? null,
    rejectionReason: order.rejectionReason ?? null,
    shipping: {
      addressId: order.addressId ?? null,
      fullName: order.shippingName,
      phone: order.shippingPhone,
      addressLine: order.shippingAddressLine,
      village: order.shippingVillage,
      district: order.shippingDistrict,
      state: order.shippingState,
      postalCode: order.shippingPostalCode,
    },
    customer: order.customer
      ? {
          id: order.customer.id,
          fullName: order.customer.fullName,
          email: order.customer.email,
          mobileNumber: order.customer.mobileNumber,
        }
      : { id: order.customerId },
    farmer: order.farmer
      ? {
          id: order.farmer.id,
          fullName: order.farmer.user?.fullName ?? 'DirectFarm Grower',
          mobileNumber: order.farmer.user?.mobileNumber ?? null,
          farmName: order.farmer.farmName,
          village: order.farmer.village,
          district: order.farmer.district,
          state: order.farmer.state,
          verified: order.farmer.verificationStatus === 'VERIFIED',
        }
      : { id: order.farmerId },
    items: (order.items ?? []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (item: any) => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        cropVariety: item.cropVariety,
        pricePerKg: formatDecimalFixed(item.pricePerKg, 2),
        quantityKg: formatDecimalFixed(item.quantityKg, 2),
        lineTotal: formatDecimalFixed(item.lineTotal, 2),
      })
    ),
    createdAt: toIsoOrNull(order.createdAt),
    updatedAt: toIsoOrNull(order.updatedAt),
    acceptedAt: toIsoOrNull(order.acceptedAt),
    rejectedAt: toIsoOrNull(order.rejectedAt),
    packedAt: toIsoOrNull(order.packedAt),
    shippedAt: toIsoOrNull(order.shippedAt),
    deliveredAt: toIsoOrNull(order.deliveredAt),
    cancelledAt: toIsoOrNull(order.cancelledAt),
  };
}

async function restoreOrderStock(
  tx: DbOrTx,
  items: Array<{ productId: string; quantityKg: Prisma.Decimal | string | number }>
) {
  const zero = new Prisma.Decimal('0');

  for (const item of items) {
    const qty = toDecimal(item.quantityKg);

    // Atomic increment avoids lost-update races when cancellations/rejections run alongside orders
    const incremented = await tx.product.updateMany({
      where: { id: item.productId },
      data: { availableQuantityKg: { increment: qty } },
    });

    if (incremented.count !== 1) continue;

    // Reactivate only if still OUT_OF_STOCK and now has positive available stock
    await tx.product.updateMany({
      where: {
        id: item.productId,
        status: 'OUT_OF_STOCK',
        availableQuantityKg: { gt: zero },
      },
      data: { status: 'ACTIVE' },
    });
  }
}

export function createOrderService(db: PrismaClient = defaultPrisma) {
  return {
    async createOrderForCustomer(customerUserId: string, input: CreateOrderInput) {
      return db.$transaction(async (tx) => {
        const customer = await tx.user.findUnique({
          where: { id: customerUserId },
          select: { id: true, fullName: true, mobileNumber: true },
        });
        if (!customer) {
          throw new AppError(404, 'Customer account was not found.');
        }

        const address = await tx.address.findUnique({
          where: { id: input.addressId },
        });
        if (!address || address.userId !== customerUserId) {
          throw new AppError(404, 'Selected delivery address was not found.');
        }

        // Aggregate duplicate productId entries to prevent split-line stock bypass
        const requestedByProduct = new Map<string, Prisma.Decimal>();
        for (const entry of input.items) {
          const qty = toDecimal(entry.quantityKg);
          const prev = requestedByProduct.get(entry.productId);
          requestedByProduct.set(entry.productId, prev ? prev.add(qty) : qty);
        }

        const productIds = Array.from(requestedByProduct.keys());
        const products = await tx.product.findMany({
          where: { id: { in: productIds } },
          include: {
            farmer: {
              select: {
                id: true,
                userId: true,
                farmName: true,
                village: true,
                district: true,
                state: true,
                verificationStatus: true,
              },
            },
          },
        });

        const productMap = new Map(products.map((p) => [p.id, p]));

        interface PreparedItem {
          productId: string;
          farmerId: string;
          productName: string;
          cropVariety: string;
          pricePerKg: Prisma.Decimal;
          quantityKg: Prisma.Decimal;
          lineTotal: Prisma.Decimal;
        }

        const groupedByFarmer = new Map<string, PreparedItem[]>();

        for (const [productId, qty] of requestedByProduct.entries()) {
          const product = productMap.get(productId);
          if (!product) {
            throw new AppError(404, `Product "${productId}" was not found.`);
          }

          if (product.status !== 'ACTIVE') {
            throw new AppError(
              400,
              `"${product.productName}" is currently not available for ordering.`
            );
          }

          if (!product.farmer || !product.farmerId) {
            throw new AppError(
              400,
              `"${product.productName}" does not have a valid farmer profile.`
            );
          }

          const minOrderQty = toDecimal(product.minimumOrderQuantityKg);
          if (qty.lt(minOrderQty)) {
            throw new AppError(
              400,
              `Minimum order quantity for "${product.productName}" is ${minOrderQty.toFixed(2)} kg.`
            );
          }

          const availableQty = toDecimal(product.availableQuantityKg);
          if (availableQty.lt(qty)) {
            throw new AppError(
              409,
              `Insufficient stock for "${product.productName}". Available: ${availableQty.toFixed(2)} kg.`
            );
          }

          // Atomic conditional decrement to prevent overselling under concurrent requests
          const decrementResult = await tx.product.updateMany({
            where: {
              id: product.id,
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
              `Unable to reserve requested stock for "${product.productName}". Please retry.`
            );
          }

          // Conditionally mark OUT_OF_STOCK based on post-decrement DB state, not pre-read stock
          await tx.product.updateMany({
            where: {
              id: product.id,
              status: 'ACTIVE',
              availableQuantityKg: { lte: new Prisma.Decimal('0') },
            },
            data: { status: 'OUT_OF_STOCK' },
          });

          const pricePerKg = toDecimal(product.pricePerKg);
          const lineTotal = pricePerKg.mul(qty).toDecimalPlaces(2);

          const list = groupedByFarmer.get(product.farmerId) ?? [];
          list.push({
            productId: product.id,
            farmerId: product.farmerId,
            productName: product.productName,
            cropVariety: product.cropVariety,
            pricePerKg,
            quantityKg: qty,
            lineTotal,
          });
          groupedByFarmer.set(product.farmerId, list);
        }

        const checkoutGroupId = generateCheckoutGroupId();
        const createdOrders = [];

        for (const [farmerId, items] of groupedByFarmer.entries()) {
          const subtotalAmount = items
            .reduce((sum, item) => sum.add(item.lineTotal), new Prisma.Decimal('0.00'))
            .toDecimalPlaces(2);
          const deliveryFee = MVP_DELIVERY_FEE;
          const totalAmount = subtotalAmount.add(deliveryFee).toDecimalPlaces(2);

          const order = await tx.order.create({
            data: {
              orderNumber: generateOrderNumber(),
              checkoutGroupId,
              customerId: customer.id,
              farmerId,
              addressId: address.id,
              shippingName: customer.fullName,
              shippingPhone: customer.mobileNumber,
              shippingAddressLine: address.addressLine,
              shippingVillage: address.village,
              shippingDistrict: address.district,
              shippingState: address.state,
              shippingPostalCode: address.postalCode,
              subtotalAmount,
              deliveryFee,
              totalAmount,
              status: 'PENDING',
              paymentMethod: input.paymentMethod ?? 'COD',
              paymentStatus: 'PENDING',
              customerNote: input.customerNote ?? null,
              items: {
                create: items.map((item) => ({
                  productId: item.productId,
                  productName: item.productName,
                  cropVariety: item.cropVariety,
                  pricePerKg: item.pricePerKg,
                  quantityKg: item.quantityKg,
                  lineTotal: item.lineTotal,
                })),
              },
            },
            include: ORDER_INCLUDE,
          });

          createdOrders.push(serializeOrder(order));
        }

        return {
          checkoutGroupId,
          orders: createdOrders,
        };
      });
    },

    async listCustomerOrders(customerUserId: string, query: OrderListQuery) {
      const where: Prisma.OrderWhereInput = {
        customerId: customerUserId,
        ...(query.status ? { status: query.status } : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [items, total] = await Promise.all([
        db.order.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
          include: ORDER_INCLUDE,
        }),
        db.order.count({ where }),
      ]);

      return {
        items: items.map(serializeOrder),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async listFarmerOrders(farmerUserId: string, query: OrderListQuery) {
      const farmerProfile = await db.farmerProfile.findUnique({
        where: { userId: farmerUserId },
        select: { id: true },
      });
      if (!farmerProfile) {
        throw new AppError(404, 'Farmer profile was not found for this account.');
      }

      const where: Prisma.OrderWhereInput = {
        farmerId: farmerProfile.id,
        ...(query.status ? { status: query.status } : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [items, total] = await Promise.all([
        db.order.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
          include: ORDER_INCLUDE,
        }),
        db.order.count({ where }),
      ]);

      return {
        items: items.map(serializeOrder),
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async getOrderById(orderId: string, viewer: { id: string; role: UserRole }) {
      const order = await db.order.findUnique({
        where: { id: orderId },
        include: ORDER_INCLUDE,
      });

      if (!order) {
        throw new AppError(404, 'Order was not found.');
      }

      const isCustomerOwner = order.customerId === viewer.id;
      const isFarmerOwner = order.farmer?.userId === viewer.id;
      const isAdmin = viewer.role === 'ADMIN';

      if (!isCustomerOwner && !isFarmerOwner && !isAdmin) {
        throw new AppError(403, 'You do not have permission to view this order.');
      }

      return serializeOrder(order);
    },

    async cancelCustomerOrder(customerUserId: string, orderId: string) {
      return db.$transaction(async (tx) => {
        const existing = await tx.order.findUnique({
          where: { id: orderId },
          include: {
            items: {
              select: { productId: true, quantityKg: true },
            },
          },
        });

        if (!existing) {
          throw new AppError(404, 'Order was not found.');
        }

        if (existing.customerId !== customerUserId) {
          throw new AppError(403, 'You do not have permission to cancel this order.');
        }

        if (existing.status !== 'PENDING') {
          throw new AppError(
            400,
            `Only PENDING orders can be cancelled. Current status: ${existing.status}.`
          );
        }

        // Atomic transition guard prevents repeated cancellation / double stock restoration
        const updateResult = await tx.order.updateMany({
          where: { id: existing.id, status: 'PENDING', customerId: customerUserId },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
          },
        });

        if (updateResult.count !== 1) {
          throw new AppError(409, 'Order could not be cancelled because its status changed.');
        }

        await restoreOrderStock(tx, existing.items);

        const updated = await tx.order.findUnique({
          where: { id: existing.id },
          include: ORDER_INCLUDE,
        });

        return serializeOrder(updated);
      });
    },

    async updateFarmerOrderStatus(
      farmerUserId: string,
      orderId: string,
      input: UpdateOrderStatusInput
    ) {
      return db.$transaction(async (tx) => {
        const farmerProfile = await tx.farmerProfile.findUnique({
          where: { userId: farmerUserId },
          select: { id: true },
        });
        if (!farmerProfile) {
          throw new AppError(404, 'Farmer profile was not found for this account.');
        }

        const existing = await tx.order.findUnique({
          where: { id: orderId },
          include: {
            items: {
              select: { productId: true, quantityKg: true },
            },
          },
        });

        if (!existing) {
          throw new AppError(404, 'Order was not found.');
        }

        if (existing.farmerId !== farmerProfile.id) {
          throw new AppError(
            403,
            'You do not have permission to modify another farmer\'s order.'
          );
        }

        const currentStatus = existing.status as OrderStatusValue;
        const allowedNext = ALLOWED_FARMER_TRANSITIONS[currentStatus] ?? [];

        if (!allowedNext.includes(input.status)) {
          throw new AppError(
            400,
            `Invalid order status transition from ${currentStatus} to ${input.status}.`
          );
        }

        const now = new Date();
        const data: Prisma.OrderUpdateManyMutationInput = {
          status: input.status,
          ...(input.status === 'ACCEPTED' ? { acceptedAt: now } : {}),
          ...(input.status === 'REJECTED'
            ? {
                rejectedAt: now,
                rejectionReason: input.rejectionReason ?? null,
              }
            : {}),
          ...(input.status === 'PACKED' ? { packedAt: now } : {}),
          ...(input.status === 'SHIPPED' ? { shippedAt: now } : {}),
          ...(input.status === 'DELIVERED'
            ? {
                deliveredAt: now,
                ...(existing.paymentMethod === 'COD' ? { paymentStatus: 'PAID' } : {}),
              }
            : {}),
        };

        const updateResult = await tx.order.updateMany({
          where: { id: existing.id, farmerId: farmerProfile.id, status: currentStatus },
          data,
        });

        if (updateResult.count !== 1) {
          throw new AppError(409, 'Order status could not be updated because it changed.');
        }

        if (input.status === 'REJECTED') {
          await restoreOrderStock(tx, existing.items);
        }

        const updated = await tx.order.findUnique({
          where: { id: existing.id },
          include: ORDER_INCLUDE,
        });

        return serializeOrder(updated);
      });
    },
  };
}
