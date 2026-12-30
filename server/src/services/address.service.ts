import type { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';
import { AppError } from '../utils/apiResponse.ts';
import type { CreateAddressInput } from '../validators/address.validator.ts';

function composeAddressLine(addressLine: string, landmark?: string): string {
  const combined = landmark ? `${addressLine} (Landmark: ${landmark})` : addressLine;
  return combined.slice(0, 255);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeAddress(address: any, fallbackContact?: { fullName?: string; phone?: string }) {
  return {
    id: address.id,
    addressLine: address.addressLine,
    village: address.village,
    district: address.district,
    state: address.state,
    postalCode: address.postalCode,
    fullName: fallbackContact?.fullName ?? null,
    phone: fallbackContact?.phone ?? null,
    createdAt:
      address.createdAt instanceof Date
        ? address.createdAt.toISOString()
        : String(address.createdAt),
    updatedAt:
      address.updatedAt instanceof Date
        ? address.updatedAt.toISOString()
        : String(address.updatedAt),
  };
}

export function createAddressService(db: PrismaClient = defaultPrisma) {
  return {
    async listAddressesForUser(userId: string) {
      const [user, addresses] = await Promise.all([
        db.user.findUnique({
          where: { id: userId },
          select: { id: true, fullName: true, mobileNumber: true },
        }),
        db.address.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      const fallbackContact = user
        ? { fullName: user.fullName, phone: user.mobileNumber }
        : undefined;

      return addresses.map((addr) => serializeAddress(addr, fallbackContact));
    },

    async createAddressForUser(userId: string, input: CreateAddressInput) {
      const addressLine = composeAddressLine(input.addressLine, input.landmark);

      const created = await db.address.create({
        data: {
          userId,
          addressLine,
          village: input.village,
          district: input.district,
          state: input.state,
          postalCode: input.postalCode,
        },
      });

      return serializeAddress(created, {
        fullName: input.fullName,
        phone: input.phone,
      });
    },

    async deleteAddressForUser(userId: string, addressId: string) {
      const existing = await db.address.findUnique({
        where: { id: addressId },
        select: { id: true, userId: true },
      });

      if (!existing || existing.userId !== userId) {
        throw new AppError(404, 'Address was not found.');
      }

      await db.address.delete({
        where: { id: existing.id },
      });

      return { id: existing.id };
    },
  };
}
