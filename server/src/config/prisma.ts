import { PrismaClient } from '@prisma/client';
import { env } from './env.ts';

const globalForPrisma = globalThis as unknown as {
  __directFarmPrisma?: PrismaClient;
};

function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.__directFarmPrisma) {
    globalForPrisma.__directFarmPrisma = new PrismaClient({
      log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }
  return globalForPrisma.__directFarmPrisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

export function isDatabaseConfigured(): boolean {
  return Boolean(env.DATABASE_URL);
}

export async function checkDatabaseHealth(
  client: PrismaClient = prisma
): Promise<{ connected: boolean; error?: string }> {
  if (client === prisma && !isDatabaseConfigured() && !env.IS_TEST) {
    return {
      connected: false,
      error: 'DATABASE_URL is not configured.',
    };
  }

  try {
    await client.$queryRaw`SELECT 1`;
    return { connected: true };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unable to reach MySQL server.',
    };
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (globalForPrisma.__directFarmPrisma) {
    await globalForPrisma.__directFarmPrisma.$disconnect();
  }
}
