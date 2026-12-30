import type { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';

export function createCategoryService(db: PrismaClient = defaultPrisma) {
  return {
    async listCategories() {
      const categories = await db.category.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          isActive: true,
          _count: {
            select: {
              products: {
                where: { status: 'ACTIVE' },
              },
            },
          },
        },
      });

      return categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        isActive: cat.isActive,
        productCount: cat._count.products,
      }));
    },
  };
}
