import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, ProductStatus, UserRole, VerificationStatus } from '@prisma/client';

/**
 * DirectFarm Development Seed Script
 *
 * IMPORTANT: All accounts, profiles, and agricultural products created by this
 * script are DEVELOPMENT SEED DATA only. Do not use default seed credentials
 * in production deployments.
 *
 * Set SEED_DEFAULT_PASSWORD in your local server/.env before running the seed
 * (falls back to an explicit local dev passphrase only when NODE_ENV !== 'production').
 */

const prisma = new PrismaClient();

const CATEGORIES_SEED = [
  {
    name: 'Rice',
    slug: 'rice',
    description: 'Sona Masoori and heritage single-polish Telangana paddy varieties.',
  },
  {
    name: 'Jowar',
    slug: 'jowar',
    description: 'Rainfed white sorghum and traditional dryland Telangana millets.',
  },
  {
    name: 'Wheat',
    slug: 'wheat',
    description: 'Whole amber Sharbati and chakki-ready Telangana wheat grains.',
  },
  {
    name: 'Maize',
    slug: 'maize',
    description: 'Sun-dried yellow maize kernels for flour, grits, and wholesale buyers.',
  },
  {
    name: 'Pulses',
    slug: 'pulses',
    description: 'Unpolished Toor Dal, whole green Moong, and farm-milled lentils.',
  },
  {
    name: 'Groundnuts',
    slug: 'groundnuts',
    description: 'Raw pod and high-oil-content Telangana groundnut lots.',
  },
  {
    name: 'Vegetables',
    slug: 'vegetables',
    description: 'Morning-harvested regional vegetables direct from Telangana farms.',
  },
  {
    name: 'Fruits',
    slug: 'fruits',
    description: 'Orchard-direct seasonal Telangana fruits ripened naturally.',
  },
];

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run development seed script in production mode.');
  }

  const seedPassword = process.env.SEED_DEFAULT_PASSWORD;
  if (!seedPassword || seedPassword.length < 8) {
    throw new Error(
      'Set SEED_DEFAULT_PASSWORD (min 8 chars) in server/.env before running the development seed.'
    );
  }

  console.log('[DirectFarm Seed] Seeding development categories...');
  const categoryMap = new Map<string, string>();

  for (const cat of CATEGORIES_SEED) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, record.id);
  }

  const passwordHash = await bcrypt.hash(seedPassword, 12);

  console.log('[DirectFarm Seed] Seeding development Telangana farmer accounts...');

  const farmerSpecs = [
    {
      key: 'venkateshwar',
      fullName: 'Venkateshwar Rao (Dev Seed)',
      email: 'farmer.nizamabad@dev.directfarm.local',
      mobileNumber: '9848010001',
      village: 'Bodhan Mandal',
      district: 'Nizamabad',
      farmName: 'Bodhan Canal Paddy Farms',
      farmSize: '11.00',
    },
    {
      key: 'padmavathi',
      fullName: 'Padmavathi Devi (Dev Seed)',
      email: 'farmer.warangal@dev.directfarm.local',
      mobileNumber: '9848010002',
      village: 'Narsampet',
      district: 'Warangal',
      farmName: 'Narsampet Millet & Pulse Collective',
      farmSize: '7.50',
    },
    {
      key: 'srinivas',
      fullName: 'Srinivas Reddy (Dev Seed)',
      email: 'farmer.karimnagar@dev.directfarm.local',
      mobileNumber: '9848010003',
      village: 'Huzurabad',
      district: 'Karimnagar',
      farmName: 'Huzurabad Heritage Grain Farm',
      farmSize: '14.00',
    },
    {
      key: 'narasimha',
      fullName: 'Narasimha Chary (Dev Seed)',
      email: 'farmer.khammam@dev.directfarm.local',
      mobileNumber: '9848010004',
      village: 'Madhira',
      district: 'Khammam',
      farmName: 'Madhira Drip Farms & Orchards',
      farmSize: '9.00',
    },
    {
      key: 'lakshmi',
      fullName: 'Lakshmi Narayana (Dev Seed)',
      email: 'farmer.nalgonda@dev.directfarm.local',
      mobileNumber: '9848010005',
      village: 'Miryalaguda',
      district: 'Nalgonda',
      farmName: 'Miryalaguda Red-Soil Legumes',
      farmSize: '12.00',
    },
  ];

  const farmerProfileMap = new Map<string, string>();

  for (const spec of farmerSpecs) {
    const user = await prisma.user.upsert({
      where: { email: spec.email },
      update: {
        fullName: spec.fullName,
        isActive: true,
      },
      create: {
        fullName: spec.fullName,
        email: spec.email,
        mobileNumber: spec.mobileNumber,
        passwordHash,
        role: UserRole.FARMER,
        isActive: true,
        emailVerified: true,
        farmerProfile: {
          create: {
            village: spec.village,
            district: spec.district,
            state: 'Telangana',
            farmName: spec.farmName,
            farmSize: spec.farmSize,
            verificationStatus: VerificationStatus.VERIFIED,
          },
        },
      },
      include: { farmerProfile: true },
    });

    if (user.farmerProfile) {
      farmerProfileMap.set(spec.key, user.farmerProfile.id);
    }
  }

  console.log('[DirectFarm Seed] Seeding development customer, business, and admin accounts...');

  await prisma.user.upsert({
    where: { email: 'customer.hyderabad@dev.directfarm.local' },
    update: {},
    create: {
      fullName: 'Ananya Sharma (Dev Seed)',
      email: 'customer.hyderabad@dev.directfarm.local',
      mobileNumber: '9848020001',
      passwordHash,
      role: UserRole.CUSTOMER,
      isActive: true,
      emailVerified: true,
      customerProfile: {
        create: { preferredLanguage: 'en' },
      },
      addresses: {
        create: {
          addressLine: 'Flat 402, Road No. 36, Jubilee Hills',
          village: 'Jubilee Hills',
          district: 'Ranga Reddy',
          state: 'Telangana',
          postalCode: '500033',
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: 'business.deccan@dev.directfarm.local' },
    update: {},
    create: {
      fullName: 'Karthik Reddy (Dev Seed)',
      email: 'business.deccan@dev.directfarm.local',
      mobileNumber: '9848030001',
      passwordHash,
      role: UserRole.BUSINESS,
      isActive: true,
      emailVerified: true,
      businessProfile: {
        create: {
          businessName: 'Deccan Spice Kitchens & Provisions',
          businessType: 'Restaurant / Hotel Kitchen',
          district: 'Ranga Reddy',
          state: 'Telangana',
          verificationStatus: VerificationStatus.VERIFIED,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@dev.directfarm.local' },
    update: {},
    create: {
      fullName: 'DirectFarm Dev Admin',
      email: 'admin@dev.directfarm.local',
      mobileNumber: '9848090001',
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
      emailVerified: true,
    },
  });

  console.log('[DirectFarm Seed] Seeding development Telangana agricultural products...');

  const productSeeds = [
    {
      slug: 'sona-masoori-rice-nizamabad',
      farmerKey: 'venkateshwar',
      categorySlug: 'rice',
      productName: 'Sona Masoori Rice',
      cropVariety: 'Aged Single-Polish BPT-5204',
      description:
        'Development seed listing: Lightweight, aromatic aged Sona Masoori rice harvested from Nizamabad canal-irrigated fields. Single-polished to preserve grain integrity without artificial gloss.',
      pricePerKg: '42.00',
      availableQuantityKg: '1850.00',
      minimumOrderQuantityKg: '5.00',
      qualityGrade: 'Grade A · 12.4% moisture',
      harvestDate: new Date('2026-10-18T00:00:00.000Z'),
      village: 'Bodhan Mandal',
      district: 'Nizamabad',
      imageUrl: '/src/assets/images/product_sona_masoori_rice_1796106222059.jpg',
    },
    {
      slug: 'jowar-white-sorghum-warangal',
      farmerKey: 'padmavathi',
      categorySlug: 'jowar',
      productName: 'Jowar (White Sorghum)',
      cropVariety: 'Maldandi Rainfed White Jowar',
      description:
        'Development seed listing: Pearly white Jowar harvested from rainfed black cotton soils of Warangal. Naturally gluten-free, cleaned and winnowed at the farm courtyard.',
      pricePerKg: '38.00',
      availableQuantityKg: '920.00',
      minimumOrderQuantityKg: '2.00',
      qualityGrade: 'FAQ Cleaned · 11.2% moisture',
      harvestDate: new Date('2026-11-05T00:00:00.000Z'),
      village: 'Narsampet',
      district: 'Warangal',
      imageUrl: '/src/assets/images/product_jowar_wheat_grains_1796106222695.jpg',
    },
    {
      slug: 'sharbati-wheat-karimnagar',
      farmerKey: 'srinivas',
      categorySlug: 'wheat',
      productName: 'Wheat (Whole Amber)',
      cropVariety: 'Whole Amber Chakki Wheat',
      description:
        'Development seed listing: Plump golden-amber whole wheat grains selected for high-fiber chakki atta milling straight from Karimnagar family farms.',
      pricePerKg: '32.00',
      availableQuantityKg: '1400.00',
      minimumOrderQuantityKg: '5.00',
      qualityGrade: 'Grade A · Stone-free',
      harvestDate: new Date('2026-10-10T00:00:00.000Z'),
      village: 'Huzurabad',
      district: 'Karimnagar',
      imageUrl: '/src/assets/images/product_jowar_wheat_grains_1796106222695.jpg',
    },
    {
      slug: 'yellow-maize-khammam',
      farmerKey: 'narasimha',
      categorySlug: 'maize',
      productName: 'Maize (Sun-Dried Yellow)',
      cropVariety: 'Telangana Yellow Flint Maize',
      description:
        'Development seed listing: Vibrant golden-yellow shelled maize kernels sun-dried on clean farm yards in Khammam. Suitable for makka atta, grits, and wholesale procurement.',
      pricePerKg: '25.00',
      availableQuantityKg: '2600.00',
      minimumOrderQuantityKg: '5.00',
      qualityGrade: 'FAQ Yellow · 13.0% moisture',
      harvestDate: new Date('2026-11-12T00:00:00.000Z'),
      village: 'Madhira',
      district: 'Khammam',
      imageUrl: '/src/assets/images/product_maize_groundnuts_1796106223642.jpg',
    },
    {
      slug: 'unpolished-toor-dal-nalgonda',
      farmerKey: 'lakshmi',
      categorySlug: 'pulses',
      productName: 'Toor Dal (Unpolished)',
      cropVariety: 'Red-Soil Kandi Pappu',
      description:
        'Development seed listing: Naturally rich, unpolished split pigeon peas processed in small village dal mills without oil or marble powder polish.',
      pricePerKg: '110.00',
      availableQuantityKg: '640.00',
      minimumOrderQuantityKg: '1.00',
      qualityGrade: 'Unpolished Sortex Grade A',
      harvestDate: new Date('2026-11-18T00:00:00.000Z'),
      village: 'Miryalaguda',
      district: 'Nalgonda',
      imageUrl: '/src/assets/images/product_toor_dal_pulses_1796106223381.jpg',
    },
    {
      slug: 'raw-groundnuts-nalgonda',
      farmerKey: 'lakshmi',
      categorySlug: 'groundnuts',
      productName: 'Groundnuts (Raw Pod & Kernel)',
      cropVariety: 'Bold Telangana G20 Groundnut',
      description:
        'Development seed listing: Bold, naturally sweet Telangana raw groundnuts harvested from sandy loam soils in Nalgonda, hand-sorted for roasting and wood-pressed oil.',
      pricePerKg: '85.00',
      availableQuantityKg: '1120.00',
      minimumOrderQuantityKg: '2.00',
      qualityGrade: 'Oil & Roasting Grade · 8.9% moisture',
      harvestDate: new Date('2026-11-08T00:00:00.000Z'),
      village: 'Miryalaguda',
      district: 'Nalgonda',
      imageUrl: '/src/assets/images/product_maize_groundnuts_1796106223642.jpg',
    },
    {
      slug: 'single-polish-brown-sona-rice',
      farmerKey: 'srinivas',
      categorySlug: 'rice',
      productName: 'Telangana Sona Brown Rice',
      cropVariety: 'RNR-15048 Low-GI Brown Sona',
      description:
        'Development seed listing: Whole-grain low-glycemic Telangana Sona rice milled with its nutritious bran layer intact in small batches.',
      pricePerKg: '56.00',
      availableQuantityKg: '540.00',
      minimumOrderQuantityKg: '2.00',
      qualityGrade: 'Grade A · Minimal Milling',
      harvestDate: new Date('2026-11-02T00:00:00.000Z'),
      village: 'Huzurabad',
      district: 'Karimnagar',
      imageUrl: '/src/assets/images/product_sona_masoori_rice_1796106222059.jpg',
    },
    {
      slug: 'whole-green-moong-warangal',
      farmerKey: 'padmavathi',
      categorySlug: 'pulses',
      productName: 'Whole Green Moong',
      cropVariety: 'Kharif Intercrop Pesalu',
      description:
        'Development seed listing: High-germination whole green gram cultivated as a nitrogen-fixing intercrop in Warangal.',
      pricePerKg: '98.00',
      availableQuantityKg: '480.00',
      minimumOrderQuantityKg: '1.00',
      qualityGrade: 'Unpolished Whole Grade A',
      harvestDate: new Date('2026-10-25T00:00:00.000Z'),
      village: 'Narsampet',
      district: 'Warangal',
      imageUrl: '/src/assets/images/product_toor_dal_pulses_1796106223381.jpg',
    },
    {
      slug: 'country-tomatoes-ranga-reddy',
      farmerKey: 'padmavathi',
      categorySlug: 'vegetables',
      productName: 'Country Farm Tomatoes',
      cropVariety: 'Open-Field Naatu Tomato',
      description:
        'Development seed listing: Tangy, vine-ripened country tomatoes picked at dawn from peri-urban Telangana farms for same-day dispatch.',
      pricePerKg: '28.00',
      availableQuantityKg: '360.00',
      minimumOrderQuantityKg: '2.00',
      qualityGrade: 'Fresh Morning Harvest',
      harvestDate: new Date('2026-11-30T00:00:00.000Z'),
      village: 'Shabad Belt',
      district: 'Ranga Reddy',
      imageUrl: '',
    },
    {
      slug: 'orchard-raw-mangoes-khammam',
      farmerKey: 'narasimha',
      categorySlug: 'fruits',
      productName: 'Orchard Banganapalli (Seasonal Lot)',
      cropVariety: 'Carbide-Free Banganapalli',
      description:
        'Development seed listing: Carbide-free orchard fruit reservation lot from Khammam groves, naturally ripened in paddy straw.',
      pricePerKg: '65.00',
      availableQuantityKg: '420.00',
      minimumOrderQuantityKg: '3.00',
      qualityGrade: 'Orchard Grade A',
      harvestDate: new Date('2026-11-15T00:00:00.000Z'),
      village: 'Madhira',
      district: 'Khammam',
      imageUrl: '',
    },
  ];

  for (const item of productSeeds) {
    const farmerId = farmerProfileMap.get(item.farmerKey);
    const categoryId = categoryMap.get(item.categorySlug);
    if (!farmerId || !categoryId) continue;

    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        pricePerKg: item.pricePerKg,
        availableQuantityKg: item.availableQuantityKg,
        status: ProductStatus.ACTIVE,
      },
      create: {
        farmerId,
        categoryId,
        productName: item.productName,
        slug: item.slug,
        description: item.description,
        cropVariety: item.cropVariety,
        pricePerKg: item.pricePerKg,
        availableQuantityKg: item.availableQuantityKg,
        minimumOrderQuantityKg: item.minimumOrderQuantityKg,
        qualityGrade: item.qualityGrade,
        harvestDate: item.harvestDate,
        village: item.village,
        district: item.district,
        state: 'Telangana',
        status: ProductStatus.ACTIVE,
        images: item.imageUrl
          ? {
              create: [{ imageUrl: item.imageUrl }],
            }
          : undefined,
      },
    });
  }

  console.log('[DirectFarm Seed] Completed development seed successfully.');
}

main()
  .catch((error) => {
    console.error('[DirectFarm Seed] Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
