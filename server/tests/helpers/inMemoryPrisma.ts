import crypto from 'crypto';
import { Prisma, type PrismaClient } from '@prisma/client';

/**
 * In-memory PrismaClient test double for executing the full Express + Zod +
 * bcrypt + JWT + RBAC + Supertest HTTP test suite in environments where a live
 * MySQL daemon is not running.
 *
 * When a real MySQL test database is available, point PrismaClient directly at
 * TEST_DATABASE_URL to run identical assertions against MySQL.
 */

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  passwordHash: string;
  role: 'FARMER' | 'CUSTOMER' | 'BUSINESS' | 'ADMIN';
  isActive: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface FarmerProfileRow {
  id: string;
  userId: string;
  village: string;
  district: string;
  state: string;
  farmName: string;
  farmSize: Prisma.Decimal;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

interface CustomerProfileRow {
  id: string;
  userId: string;
  preferredLanguage: string;
  createdAt: Date;
  updatedAt: Date;
}

interface BusinessProfileRow {
  id: string;
  userId: string;
  businessName: string;
  businessType: string;
  GSTIN: string | null;
  district: string;
  state: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

interface AddressRow {
  id: string;
  userId: string;
  addressLine: string;
  village: string;
  district: string;
  state: string;
  postalCode: string;
  latitude: Prisma.Decimal | null;
  longitude: Prisma.Decimal | null;
  createdAt: Date;
  updatedAt: Date;
}

interface RefreshTokenRow {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenHash: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: Date;
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

interface ProductRow {
  id: string;
  farmerId: string;
  categoryId: string;
  productName: string;
  slug: string;
  description: string;
  cropVariety: string;
  pricePerKg: Prisma.Decimal;
  availableQuantityKg: Prisma.Decimal;
  minimumOrderQuantityKg: Prisma.Decimal;
  qualityGrade: string;
  harvestDate: Date;
  village: string;
  district: string;
  state: string;
  status: 'DRAFT' | 'ACTIVE' | 'OUT_OF_STOCK' | 'ARCHIVED';
  createdAt: Date;
  updatedAt: Date;
  images: Array<{ id: string; productId: string; imageUrl: string; createdAt: Date }>;
}

interface OrderItemRow {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  cropVariety: string;
  pricePerKg: Prisma.Decimal;
  quantityKg: Prisma.Decimal;
  lineTotal: Prisma.Decimal;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  checkoutGroupId: string | null;
  customerId: string;
  farmerId: string;
  addressId: string | null;
  shippingName: string;
  shippingPhone: string;
  shippingAddressLine: string;
  shippingVillage: string;
  shippingDistrict: string;
  shippingState: string;
  shippingPostalCode: string;
  subtotalAmount: Prisma.Decimal;
  deliveryFee: Prisma.Decimal;
  totalAmount: Prisma.Decimal;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'COD';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  customerNote: string | null;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  acceptedAt: Date | null;
  rejectedAt: Date | null;
  packedAt: Date | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  cancelledAt: Date | null;
  items: OrderItemRow[];
}

interface BulkRfqRow {
  id: string;
  businessId: string;
  categoryId: string | null;
  productId: string | null;
  commodityName: string;
  requiredQuantityKg: Prisma.Decimal;
  targetPricePerKg: Prisma.Decimal | null;
  preferredDistrict: string | null;
  deliveryDistrict: string;
  expectedDeliveryDate: Date | null;
  notes: string | null;
  status: 'OPEN' | 'QUOTED' | 'ACCEPTED' | 'CLOSED' | 'CANCELLED';
  createdAt: Date;
  updatedAt: Date;
}

interface RfqQuotationRow {
  id: string;
  rfqId: string;
  farmerId: string;
  offeredPricePerKg: Prisma.Decimal;
  offeredQuantityKg: Prisma.Decimal;
  deliveryWindow: string | null;
  notes: string | null;
  status: 'SUBMITTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  createdAt: Date;
  updatedAt: Date;
}

export function createInMemoryPrisma(): PrismaClient {
  const users: UserRow[] = [];
  const farmerProfiles: FarmerProfileRow[] = [];
  const customerProfiles: CustomerProfileRow[] = [];
  const businessProfiles: BusinessProfileRow[] = [];
  const addresses: AddressRow[] = [];
  const refreshTokens: RefreshTokenRow[] = [];
  const orders: OrderRow[] = [];
  const bulkRfqs: BulkRfqRow[] = [];
  const rfqQuotations: RfqQuotationRow[] = [];

  const categories: CategoryRow[] = [
    { id: 'cat-rice', name: 'Rice', slug: 'rice', description: 'Telangana paddy rice', isActive: true },
    { id: 'cat-jowar', name: 'Jowar', slug: 'jowar', description: 'White sorghum millets', isActive: true },
    { id: 'cat-wheat', name: 'Wheat', slug: 'wheat', description: 'Whole amber wheat', isActive: true },
    { id: 'cat-maize', name: 'Maize', slug: 'maize', description: 'Sun-dried yellow maize', isActive: true },
    { id: 'cat-pulses', name: 'Pulses', slug: 'pulses', description: 'Unpolished Toor Dal & Moong', isActive: true },
    { id: 'cat-groundnuts', name: 'Groundnuts', slug: 'groundnuts', description: 'Telangana groundnuts', isActive: true },
    { id: 'cat-vegetables', name: 'Vegetables', slug: 'vegetables', description: 'Fresh farm vegetables', isActive: true },
    { id: 'cat-fruits', name: 'Fruits', slug: 'fruits', description: 'Orchard seasonal fruits', isActive: true },
  ];

  const seedFarmerUser: UserRow = {
    id: 'user-seed-farmer',
    fullName: 'Venkateshwar Rao (Test Seed)',
    email: 'seed.farmer@test.directfarm.local',
    mobileNumber: '9848000001',
    passwordHash: '$2a$12$placeholderhashonlyfortestseed0000000000000000000000000',
    role: 'FARMER',
    isActive: true,
    emailVerified: true,
    createdAt: new Date('2026-11-01T00:00:00Z'),
    updatedAt: new Date('2026-11-01T00:00:00Z'),
  };
  users.push(seedFarmerUser);

  const seedFarmerProfile: FarmerProfileRow = {
    id: 'fp-seed-1',
    userId: seedFarmerUser.id,
    village: 'Bodhan Mandal',
    district: 'Nizamabad',
    state: 'Telangana',
    farmName: 'Bodhan Canal Paddy Farms',
    farmSize: new Prisma.Decimal('11.00'),
    verificationStatus: 'VERIFIED',
    createdAt: new Date('2026-11-01T00:00:00Z'),
    updatedAt: new Date('2026-11-01T00:00:00Z'),
  };
  farmerProfiles.push(seedFarmerProfile);

  const products: ProductRow[] = [
    {
      id: 'p-1',
      farmerId: seedFarmerProfile.id,
      categoryId: 'cat-rice',
      productName: 'Sona Masoori Rice',
      slug: 'sona-masoori-rice-nizamabad',
      description: 'Aged Sona Masoori rice from Nizamabad canal-irrigated farms.',
      cropVariety: 'BPT-5204',
      pricePerKg: new Prisma.Decimal('42.00'),
      availableQuantityKg: new Prisma.Decimal('1850.00'),
      minimumOrderQuantityKg: new Prisma.Decimal('5.00'),
      qualityGrade: 'Grade A',
      harvestDate: new Date('2026-10-18T00:00:00Z'),
      village: 'Bodhan Mandal',
      district: 'Nizamabad',
      state: 'Telangana',
      status: 'ACTIVE',
      createdAt: new Date('2026-11-28T00:00:00Z'),
      updatedAt: new Date('2026-11-28T00:00:00Z'),
      images: [
        {
          id: 'img-1',
          productId: 'p-1',
          imageUrl: '/src/assets/images/product_sona_masoori_rice_1796106222059.jpg',
          createdAt: new Date('2026-11-28T00:00:00Z'),
        },
      ],
    },
    {
      id: 'p-2',
      farmerId: seedFarmerProfile.id,
      categoryId: 'cat-jowar',
      productName: 'Jowar (White Sorghum)',
      slug: 'jowar-white-sorghum-warangal',
      description: 'Rainfed white jowar from Warangal.',
      cropVariety: 'Maldandi',
      pricePerKg: new Prisma.Decimal('38.00'),
      availableQuantityKg: new Prisma.Decimal('920.00'),
      minimumOrderQuantityKg: new Prisma.Decimal('2.00'),
      qualityGrade: 'FAQ Cleaned',
      harvestDate: new Date('2026-11-05T00:00:00Z'),
      village: 'Narsampet',
      district: 'Warangal',
      state: 'Telangana',
      status: 'ACTIVE',
      createdAt: new Date('2026-11-27T00:00:00Z'),
      updatedAt: new Date('2026-11-27T00:00:00Z'),
      images: [],
    },
    {
      id: 'p-3',
      farmerId: seedFarmerProfile.id,
      categoryId: 'cat-pulses',
      productName: 'Toor Dal (Unpolished)',
      slug: 'unpolished-toor-dal-nalgonda',
      description: 'Unpolished Kandi Pappu from Nalgonda.',
      cropVariety: 'Red-Soil Kandi',
      pricePerKg: new Prisma.Decimal('110.00'),
      availableQuantityKg: new Prisma.Decimal('640.00'),
      minimumOrderQuantityKg: new Prisma.Decimal('1.00'),
      qualityGrade: 'Sortex A',
      harvestDate: new Date('2026-11-18T00:00:00Z'),
      village: 'Miryalaguda',
      district: 'Nalgonda',
      state: 'Telangana',
      status: 'ACTIVE',
      createdAt: new Date('2026-11-29T00:00:00Z'),
      updatedAt: new Date('2026-11-29T00:00:00Z'),
      images: [],
    },
    {
      id: 'p-4',
      farmerId: seedFarmerProfile.id,
      categoryId: 'cat-maize',
      productName: 'Maize (Sun-Dried Yellow)',
      slug: 'yellow-maize-khammam',
      description: 'Sun-dried yellow maize from Khammam.',
      cropVariety: 'Yellow Flint',
      pricePerKg: new Prisma.Decimal('25.00'),
      availableQuantityKg: new Prisma.Decimal('2600.00'),
      minimumOrderQuantityKg: new Prisma.Decimal('5.00'),
      qualityGrade: 'FAQ',
      harvestDate: new Date('2026-11-12T00:00:00Z'),
      village: 'Madhira',
      district: 'Khammam',
      state: 'Telangana',
      status: 'ACTIVE',
      createdAt: new Date('2026-11-26T00:00:00Z'),
      updatedAt: new Date('2026-11-26T00:00:00Z'),
      images: [],
    },
  ];

  function hydrateUser(u: UserRow) {
    return {
      ...u,
      farmerProfile: farmerProfiles.find((f) => f.userId === u.id) ?? null,
      customerProfile: customerProfiles.find((c) => c.userId === u.id) ?? null,
      businessProfile: businessProfiles.find((b) => b.userId === u.id) ?? null,
      addresses: addresses.filter((a) => a.userId === u.id),
    };
  }

  function hydrateProduct(p: ProductRow) {
    const category = categories.find((c) => c.id === p.categoryId)!;
    const farmer = farmerProfiles.find((f) => f.id === p.farmerId)!;
    const farmerUser = users.find((u) => u.id === farmer.userId)!;
    return {
      ...p,
      category,
      farmer: {
        ...farmer,
        user: { id: farmerUser.id, fullName: farmerUser.fullName },
      },
    };
  }

  function hydrateOrder(o: OrderRow) {
    const customer = users.find((u) => u.id === o.customerId)!;
    const farmer = farmerProfiles.find((f) => f.id === o.farmerId)!;
    const farmerUser = users.find((u) => u.id === farmer.userId)!;
    return {
      ...o,
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        mobileNumber: customer.mobileNumber,
      },
      farmer: {
        ...farmer,
        user: {
          id: farmerUser.id,
          fullName: farmerUser.fullName,
          mobileNumber: farmerUser.mobileNumber,
        },
      },
      items: o.items.map((item) => ({ ...item })),
    };
  }

  function hydrateQuotation(q: RfqQuotationRow, includeRfq = false): Record<string, unknown> {
    const farmer = farmerProfiles.find((f) => f.id === q.farmerId)!;
    const farmerUser = users.find((u) => u.id === farmer.userId)!;
    const rfq = includeRfq ? bulkRfqs.find((r) => r.id === q.rfqId) : undefined;
    return {
      ...q,
      farmer: {
        ...farmer,
        user: {
          id: farmerUser.id,
          fullName: farmerUser.fullName,
        },
      },
      ...(includeRfq ? { rfq: rfq ? hydrateRfq(rfq, false) : null } : {}),
    };
  }

  function hydrateRfq(r: BulkRfqRow, includeQuotations = true): Record<string, unknown> {
    const category = r.categoryId
      ? categories.find((c) => c.id === r.categoryId) ?? null
      : null;
    const product = r.productId
      ? products.find((p) => p.id === r.productId) ?? null
      : null;
    const business = businessProfiles.find((b) => b.id === r.businessId) ?? null;
    const quotes = rfqQuotations
      .filter((q) => q.rfqId === r.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return {
      ...r,
      category: category
        ? { id: category.id, name: category.name, slug: category.slug }
        : null,
      product: product
        ? { id: product.id, productName: product.productName, slug: product.slug }
        : null,
      business: business
        ? {
            id: business.id,
            businessName: business.businessName,
            businessType: business.businessType,
            district: business.district,
            state: business.state,
            verificationStatus: business.verificationStatus,
          }
        : null,
      _count: { quotations: quotes.length },
      ...(includeQuotations
        ? { quotations: quotes.map((q) => hydrateQuotation(q, false)) }
        : {}),
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function filterRfqs(where: any = {}): BulkRfqRow[] {
    return bulkRfqs.filter((r) => {
      if (where.businessId && r.businessId !== where.businessId) return false;
      if (where.status) {
        if (typeof where.status === 'string' && r.status !== where.status) {
          return false;
        }
        if (where.status?.in && !where.status.in.includes(r.status)) {
          return false;
        }
      }
      if (where.category?.OR) {
        const cat = r.categoryId
          ? categories.find((c) => c.id === r.categoryId)
          : undefined;
        const match = where.category.OR.some(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (cond: any) =>
            (cond.slug && cat?.slug === cond.slug) ||
            (cond.name && cat?.name.toLowerCase() === String(cond.name).toLowerCase())
        );
        if (!match) return false;
      }
      if (where.OR) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const matched = where.OR.some((cond: any) => {
          if (cond.preferredDistrict && r.preferredDistrict === cond.preferredDistrict) {
            return true;
          }
          if (cond.deliveryDistrict && r.deliveryDistrict === cond.deliveryDistrict) {
            return true;
          }
          return false;
        });
        if (!matched) return false;
      }
      return true;
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function filterProducts(where: any = {}): ProductRow[] {
    return products.filter((p) => {
      if (where.id?.in && !where.id.in.includes(p.id)) return false;
      if (where.status && p.status !== where.status) return false;
      if (where.farmerId && p.farmerId !== where.farmerId) return false;
      if (where.district && p.district !== where.district) return false;
      if (where.state && p.state !== where.state) return false;

      if (where.category) {
        const cat = categories.find((c) => c.id === p.categoryId);
        if (where.category.isActive !== undefined && cat?.isActive !== where.category.isActive) {
          return false;
        }
        if (where.category.OR) {
          const match = where.category.OR.some(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (cond: any) =>
              (cond.slug && cat?.slug === cond.slug) ||
              (cond.name && cat?.name.toLowerCase() === String(cond.name).toLowerCase())
          );
          if (!match) return false;
        }
      }

      if (where.pricePerKg) {
        const price = Number(p.pricePerKg);
        if (where.pricePerKg.gte !== undefined && price < Number(where.pricePerKg.gte)) {
          return false;
        }
        if (where.pricePerKg.lte !== undefined && price > Number(where.pricePerKg.lte)) {
          return false;
        }
      }

      if (
        where.availableQuantityKg?.gt !== undefined &&
        Number(p.availableQuantityKg) <= Number(where.availableQuantityKg.gt)
      ) {
        return false;
      }

      if (where.OR) {
        const cat = categories.find((c) => c.id === p.categoryId);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const matched = where.OR.some((cond: any) => {
          if (cond.productName?.contains) {
            return p.productName.toLowerCase().includes(cond.productName.contains.toLowerCase());
          }
          if (cond.description?.contains) {
            return p.description.toLowerCase().includes(cond.description.contains.toLowerCase());
          }
          if (cond.cropVariety?.contains) {
            return p.cropVariety.toLowerCase().includes(cond.cropVariety.contains.toLowerCase());
          }
          if (cond.district?.contains) {
            return p.district.toLowerCase().includes(cond.district.contains.toLowerCase());
          }
          if (cond.village?.contains) {
            return p.village.toLowerCase().includes(cond.village.contains.toLowerCase());
          }
          if (cond.category?.name?.contains) {
            return (cat?.name || '')
              .toLowerCase()
              .includes(cond.category.name.contains.toLowerCase());
          }
          return false;
        });
        if (!matched) return false;
      }

      return true;
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mockClient: any = {
    $queryRaw: async () => [{ '1': 1 }],
    $disconnect: async () => undefined,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    $transaction: async (fn: (tx: any) => Promise<any>) => {
      const productSnapshot = products.map((p) => ({
        ...p,
        images: p.images.map((img) => ({ ...img })),
      }));
      const orderSnapshot = orders.map((o) => ({
        ...o,
        items: o.items.map((item) => ({ ...item })),
      }));
      const rfqSnapshot = bulkRfqs.map((r) => ({ ...r }));
      const quoteSnapshot = rfqQuotations.map((q) => ({ ...q }));
      try {
        return await fn(mockClient);
      } catch (err) {
        products.splice(0, products.length, ...productSnapshot);
        orders.splice(0, orders.length, ...orderSnapshot);
        bulkRfqs.splice(0, bulkRfqs.length, ...rfqSnapshot);
        rfqQuotations.splice(0, rfqQuotations.length, ...quoteSnapshot);
        throw err;
      }
    },

    user: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) => {
        const found = users.find(
          (u) =>
            (where.id && u.id === where.id) ||
            (where.email && u.email === where.email) ||
            (where.mobileNumber && u.mobileNumber === where.mobileNumber)
        );
        return found ? hydrateUser(found) : null;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUniqueOrThrow: async (args: any) => {
        const res = await mockClient.user.findUnique(args);
        if (!res) throw new Error('User not found');
        return res;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const row: UserRow = {
          id: `usr-${crypto.randomUUID().slice(0, 8)}`,
          fullName: data.fullName,
          email: data.email,
          mobileNumber: data.mobileNumber,
          passwordHash: data.passwordHash,
          role: data.role,
          isActive: data.isActive ?? true,
          emailVerified: data.emailVerified ?? false,
          createdAt: now,
          updatedAt: now,
        };
        users.push(row);
        return hydrateUser(row);
      },
      count: async () => users.length,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ take = 10 }: any = {}) =>
        [...users]
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, take)
          .map(hydrateUser),
    },

    farmerProfile: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) =>
        farmerProfiles.find(
          (f) => (where.id && f.id === where.id) || (where.userId && f.userId === where.userId)
        ) ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const row: FarmerProfileRow = {
          id: `fp-${crypto.randomUUID().slice(0, 8)}`,
          userId: data.userId,
          village: data.village,
          district: data.district,
          state: data.state ?? 'Telangana',
          farmName: data.farmName,
          farmSize: new Prisma.Decimal(data.farmSize),
          verificationStatus: data.verificationStatus ?? 'PENDING',
          createdAt: now,
          updatedAt: now,
        };
        farmerProfiles.push(row);
        return row;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      count: async ({ where }: any = {}) =>
        farmerProfiles.filter(
          (f) => !where?.verificationStatus || f.verificationStatus === where.verificationStatus
        ).length,
    },

    customerProfile: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const row: CustomerProfileRow = {
          id: `cp-${crypto.randomUUID().slice(0, 8)}`,
          userId: data.userId,
          preferredLanguage: data.preferredLanguage ?? 'en',
          createdAt: now,
          updatedAt: now,
        };
        customerProfiles.push(row);
        return row;
      },
    },

    businessProfile: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) =>
        businessProfiles.find(
          (b) => (where.id && b.id === where.id) || (where.userId && b.userId === where.userId)
        ) ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const row: BusinessProfileRow = {
          id: `bp-${crypto.randomUUID().slice(0, 8)}`,
          userId: data.userId,
          businessName: data.businessName,
          businessType: data.businessType,
          GSTIN: data.GSTIN ?? null,
          district: data.district,
          state: data.state ?? 'Telangana',
          verificationStatus: data.verificationStatus ?? 'PENDING',
          createdAt: now,
          updatedAt: now,
        };
        businessProfiles.push(row);
        return row;
      },
    },

    address: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ where }: any = {}) =>
        addresses
          .filter((a) => !where?.userId || a.userId === where.userId)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) =>
        addresses.find((a) => a.id === where?.id) ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const row: AddressRow = {
          id: `addr-${crypto.randomUUID().slice(0, 8)}`,
          userId: data.userId,
          addressLine: data.addressLine,
          village: data.village,
          district: data.district,
          state: data.state ?? 'Telangana',
          postalCode: data.postalCode,
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          createdAt: now,
          updatedAt: now,
        };
        addresses.push(row);
        return row;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete: async ({ where }: any) => {
        const idx = addresses.findIndex((a) => a.id === where?.id);
        if (idx === -1) throw new Error('Address not found');
        const [removed] = addresses.splice(idx, 1);
        return removed;
      },
    },

    refreshToken: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const row: RefreshTokenRow = {
          id: `rt-${crypto.randomUUID().slice(0, 8)}`,
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          revokedAt: null,
          replacedByTokenHash: null,
          userAgent: data.userAgent ?? null,
          ipAddress: data.ipAddress ?? null,
          createdAt: new Date(),
        };
        refreshTokens.push(row);
        return row;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) =>
        refreshTokens.find((t) => t.tokenHash === where.tokenHash) ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      update: async ({ where, data }: any) => {
        const row = refreshTokens.find((t) => t.id === where.id);
        if (!row) throw new Error('RefreshToken not found');
        Object.assign(row, data);
        return row;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      updateMany: async ({ where = {}, data }: any) => {
        let count = 0;
        for (const row of refreshTokens) {
          if (where.id !== undefined && row.id !== where.id) continue;
          if (where.userId !== undefined && row.userId !== where.userId) continue;
          if (where.tokenHash !== undefined && row.tokenHash !== where.tokenHash) continue;
          if (where.revokedAt !== undefined && row.revokedAt !== where.revokedAt) continue;
          Object.assign(row, data);
          count += 1;
        }
        return { count };
      },
    },

    category: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ select }: any = {}) => {
        const statusFilter = select?._count?.select?.products?.where?.status;
        return [...categories]
          .filter((c) => c.isActive)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((c) => ({
            ...c,
            _count: {
              products: products.filter(
                (p) => p.categoryId === c.id && (!statusFilter || p.status === statusFilter)
              ).length,
            },
          }));
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) =>
        categories.find(
          (c) => (where.slug && c.slug === where.slug) || (where.id && c.id === where.id)
        ) ?? null,
      count: async () => categories.filter((c) => c.isActive).length,
    },

    productImage: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      deleteMany: async ({ where }: any = {}) => {
        const target = products.find((p) => p.id === where?.productId);
        if (!target) return { count: 0 };
        const count = target.images.length;
        target.images = [];
        return { count };
      },
    },

    product: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ where, orderBy, skip = 0, take = 12 }: any = {}) => {
        const list = filterProducts(where);
        list.sort((a, b) => {
          if (orderBy?.pricePerKg === 'asc') {
            return Number(a.pricePerKg) - Number(b.pricePerKg);
          }
          if (orderBy?.pricePerKg === 'desc') {
            return Number(b.pricePerKg) - Number(a.pricePerKg);
          }
          return b.createdAt.getTime() - a.createdAt.getTime();
        });
        return list.slice(skip, skip + take).map(hydrateProduct);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      count: async ({ where }: any = {}) => filterProducts(where).length,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) => {
        const found = products.find((p) => p.slug === where.slug || p.id === where.id);
        return found ? hydrateProduct(found) : null;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        if (products.some((p) => p.slug === data.slug)) {
          throw new Error('Duplicate slug');
        }
        const now = new Date();
        const id = `p-${crypto.randomUUID().slice(0, 8)}`;
        const createdImages = (data.images?.create ?? []).map(
          (img: { imageUrl: string }) => ({
            id: `img-${crypto.randomUUID().slice(0, 8)}`,
            productId: id,
            imageUrl: img.imageUrl,
            createdAt: now,
          })
        );
        const row: ProductRow = {
          id,
          farmerId: data.farmerId,
          categoryId: data.categoryId,
          productName: data.productName,
          slug: data.slug,
          description: data.description,
          cropVariety: data.cropVariety,
          pricePerKg: new Prisma.Decimal(data.pricePerKg),
          availableQuantityKg: new Prisma.Decimal(data.availableQuantityKg),
          minimumOrderQuantityKg: new Prisma.Decimal(data.minimumOrderQuantityKg),
          qualityGrade: data.qualityGrade,
          harvestDate:
            data.harvestDate instanceof Date
              ? data.harvestDate
              : new Date(data.harvestDate),
          village: data.village,
          district: data.district,
          state: data.state ?? 'Telangana',
          status: data.status ?? 'ACTIVE',
          createdAt: now,
          updatedAt: now,
          images: createdImages,
        };
        products.push(row);
        return hydrateProduct(row);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      update: async ({ where, data }: any) => {
        const row = products.find((p) => p.id === where.id || p.slug === where.slug);
        if (!row) throw new Error('Product not found');
        if (data.productName !== undefined) row.productName = data.productName;
        if (data.description !== undefined) row.description = data.description;
        if (data.category?.connect?.id) row.categoryId = data.category.connect.id;
        if (data.cropVariety !== undefined) row.cropVariety = data.cropVariety;
        if (data.pricePerKg !== undefined) {
          row.pricePerKg = new Prisma.Decimal(data.pricePerKg);
        }
        if (data.availableQuantityKg !== undefined) {
          row.availableQuantityKg = new Prisma.Decimal(data.availableQuantityKg);
        }
        if (data.minimumOrderQuantityKg !== undefined) {
          row.minimumOrderQuantityKg = new Prisma.Decimal(data.minimumOrderQuantityKg);
        }
        if (data.qualityGrade !== undefined) row.qualityGrade = data.qualityGrade;
        if (data.harvestDate !== undefined) {
          row.harvestDate =
            data.harvestDate instanceof Date
              ? data.harvestDate
              : new Date(data.harvestDate);
        }
        if (data.village !== undefined) row.village = data.village;
        if (data.district !== undefined) row.district = data.district;
        if (data.state !== undefined) row.state = data.state;
        if (data.status !== undefined) row.status = data.status;
        if (data.images?.create) {
          const now = new Date();
          row.images = data.images.create.map((img: { imageUrl: string }) => ({
            id: `img-${crypto.randomUUID().slice(0, 8)}`,
            productId: row.id,
            imageUrl: img.imageUrl,
            createdAt: now,
          }));
        }
        row.updatedAt = new Date();
        return hydrateProduct(row);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (const p of products) {
          if (where?.id && p.id !== where.id) continue;
          if (where?.farmerId && p.farmerId !== where.farmerId) continue;
          if (where?.status && p.status !== where.status) continue;
          if (
            where?.availableQuantityKg?.gte !== undefined &&
            Number(p.availableQuantityKg) < Number(where.availableQuantityKg.gte)
          ) {
            continue;
          }
          if (
            where?.availableQuantityKg?.gt !== undefined &&
            Number(p.availableQuantityKg) <= Number(where.availableQuantityKg.gt)
          ) {
            continue;
          }
          if (
            where?.availableQuantityKg?.lte !== undefined &&
            Number(p.availableQuantityKg) > Number(where.availableQuantityKg.lte)
          ) {
            continue;
          }
          if (data?.availableQuantityKg?.decrement !== undefined) {
            p.availableQuantityKg = new Prisma.Decimal(p.availableQuantityKg).sub(
              new Prisma.Decimal(data.availableQuantityKg.decrement)
            );
          }
          if (data?.availableQuantityKg?.increment !== undefined) {
            p.availableQuantityKg = new Prisma.Decimal(p.availableQuantityKg).add(
              new Prisma.Decimal(data.availableQuantityKg.increment)
            );
          }
          if (data?.status !== undefined) {
            p.status = data.status;
          }
          p.updatedAt = new Date();
          count += 1;
        }
        return { count };
      },
    },

    order: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ where = {}, skip = 0, take = 20 }: any = {}) => {
        const list = orders.filter(
          (o) =>
            (!where.customerId || o.customerId === where.customerId) &&
            (!where.farmerId || o.farmerId === where.farmerId) &&
            (!where.status || o.status === where.status)
        );
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return list.slice(skip, skip + take).map(hydrateOrder);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      count: async ({ where = {} }: any = {}) =>
        orders.filter(
          (o) =>
            (!where.customerId || o.customerId === where.customerId) &&
            (!where.farmerId || o.farmerId === where.farmerId) &&
            (!where.status || o.status === where.status)
        ).length,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) => {
        const found = orders.find(
          (o) =>
            (where.id && o.id === where.id) ||
            (where.orderNumber && o.orderNumber === where.orderNumber)
        );
        return found ? hydrateOrder(found) : null;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const id = `ord-${crypto.randomUUID().slice(0, 8)}`;
        const items: OrderItemRow[] = (data.items?.create ?? []).map(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (item: any) => ({
            id: `oi-${crypto.randomUUID().slice(0, 8)}`,
            orderId: id,
            productId: item.productId,
            productName: item.productName,
            cropVariety: item.cropVariety,
            pricePerKg: new Prisma.Decimal(item.pricePerKg),
            quantityKg: new Prisma.Decimal(item.quantityKg),
            lineTotal: new Prisma.Decimal(item.lineTotal),
          })
        );
        const row: OrderRow = {
          id,
          orderNumber: data.orderNumber,
          checkoutGroupId: data.checkoutGroupId ?? null,
          customerId: data.customerId,
          farmerId: data.farmerId,
          addressId: data.addressId ?? null,
          shippingName: data.shippingName,
          shippingPhone: data.shippingPhone,
          shippingAddressLine: data.shippingAddressLine,
          shippingVillage: data.shippingVillage,
          shippingDistrict: data.shippingDistrict,
          shippingState: data.shippingState ?? 'Telangana',
          shippingPostalCode: data.shippingPostalCode,
          subtotalAmount: new Prisma.Decimal(data.subtotalAmount),
          deliveryFee: new Prisma.Decimal(data.deliveryFee),
          totalAmount: new Prisma.Decimal(data.totalAmount),
          status: data.status ?? 'PENDING',
          paymentMethod: data.paymentMethod ?? 'COD',
          paymentStatus: data.paymentStatus ?? 'PENDING',
          customerNote: data.customerNote ?? null,
          rejectionReason: data.rejectionReason ?? null,
          createdAt: now,
          updatedAt: now,
          acceptedAt: data.acceptedAt ?? null,
          rejectedAt: null,
          packedAt: null,
          shippedAt: null,
          deliveredAt: null,
          cancelledAt: null,
          items,
        };
        orders.push(row);
        return hydrateOrder(row);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (const o of orders) {
          if (where?.id && o.id !== where.id) continue;
          if (where?.status && o.status !== where.status) continue;
          if (where?.customerId && o.customerId !== where.customerId) continue;
          if (where?.farmerId && o.farmerId !== where.farmerId) continue;
          Object.assign(o, data, { updatedAt: new Date() });
          count += 1;
        }
        return { count };
      },
    },

    bulkRfq: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        const now = new Date();
        const row: BulkRfqRow = {
          id: `rfq-${crypto.randomUUID().slice(0, 8)}`,
          businessId: data.businessId,
          categoryId: data.categoryId ?? null,
          productId: data.productId ?? null,
          commodityName: data.commodityName,
          requiredQuantityKg: new Prisma.Decimal(data.requiredQuantityKg),
          targetPricePerKg:
            data.targetPricePerKg !== null && data.targetPricePerKg !== undefined
              ? new Prisma.Decimal(data.targetPricePerKg)
              : null,
          preferredDistrict: data.preferredDistrict ?? null,
          deliveryDistrict: data.deliveryDistrict,
          expectedDeliveryDate:
            data.expectedDeliveryDate instanceof Date
              ? data.expectedDeliveryDate
              : data.expectedDeliveryDate
                ? new Date(data.expectedDeliveryDate)
                : null,
          notes: data.notes ?? null,
          status: data.status ?? 'OPEN',
          createdAt: now,
          updatedAt: now,
        };
        bulkRfqs.push(row);
        return hydrateRfq(row, false);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ where = {}, skip = 0, take = 20 }: any = {}) => {
        const list = filterRfqs(where);
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return list.slice(skip, skip + take).map((r) => hydrateRfq(r, false));
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      count: async ({ where = {} }: any = {}) => filterRfqs(where).length,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) => {
        const found = bulkRfqs.find((r) => r.id === where?.id);
        return found ? hydrateRfq(found, true) : null;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (const r of bulkRfqs) {
          if (where?.id && r.id !== where.id) continue;
          if (where?.businessId && r.businessId !== where.businessId) continue;
          if (where?.status) {
            if (typeof where.status === 'string' && r.status !== where.status) continue;
            if (where.status?.in && !where.status.in.includes(r.status)) continue;
          }
          if (data?.status !== undefined) r.status = data.status;
          r.updatedAt = new Date();
          count += 1;
        }
        return { count };
      },
    },

    rfqQuotation: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      create: async ({ data }: any) => {
        if (
          rfqQuotations.some(
            (q) => q.rfqId === data.rfqId && q.farmerId === data.farmerId
          )
        ) {
          const dupErr = Object.assign(new Error('Unique constraint failed'), {
            code: 'P2002',
          });
          throw dupErr;
        }
        const now = new Date();
        const row: RfqQuotationRow = {
          id: `qt-${crypto.randomUUID().slice(0, 8)}`,
          rfqId: data.rfqId,
          farmerId: data.farmerId,
          offeredPricePerKg: new Prisma.Decimal(data.offeredPricePerKg),
          offeredQuantityKg: new Prisma.Decimal(data.offeredQuantityKg),
          deliveryWindow: data.deliveryWindow ?? null,
          notes: data.notes ?? null,
          status: data.status ?? 'SUBMITTED',
          createdAt: now,
          updatedAt: now,
        };
        rfqQuotations.push(row);
        return hydrateQuotation(row, true);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findMany: async ({ where = {}, skip = 0, take = 20 }: any = {}) => {
        const list = rfqQuotations.filter(
          (q) =>
            (!where.farmerId || q.farmerId === where.farmerId) &&
            (!where.rfqId || q.rfqId === where.rfqId) &&
            (!where.status || q.status === where.status)
        );
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return list.slice(skip, skip + take).map((q) => hydrateQuotation(q, true));
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      count: async ({ where = {} }: any = {}) =>
        rfqQuotations.filter(
          (q) =>
            (!where.farmerId || q.farmerId === where.farmerId) &&
            (!where.rfqId || q.rfqId === where.rfqId) &&
            (!where.status || q.status === where.status)
        ).length,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      findUnique: async ({ where }: any) => {
        const found = rfqQuotations.find((q) => {
          if (where?.id) return q.id === where.id;
          if (where?.rfqId_farmerId) {
            return (
              q.rfqId === where.rfqId_farmerId.rfqId &&
              q.farmerId === where.rfqId_farmerId.farmerId
            );
          }
          return false;
        });
        return found ? hydrateQuotation(found, false) : null;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (const q of rfqQuotations) {
          if (where?.rfqId && q.rfqId !== where.rfqId) continue;
          if (where?.id) {
            if (typeof where.id === 'string' && q.id !== where.id) continue;
            if (where.id?.not && q.id === where.id.not) continue;
          }
          if (where?.status && q.status !== where.status) continue;
          if (data?.status !== undefined) q.status = data.status;
          q.updatedAt = new Date();
          count += 1;
        }
        return { count };
      },
    },
  };

  return mockClient as PrismaClient;
}
