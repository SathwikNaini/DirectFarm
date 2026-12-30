import { Prisma } from '@prisma/client';

/**
 * Exact Decimal formatting & conversion utilities.
 * Uses Prisma.Decimal (decimal.js) so financial prices and agricultural weights
 * avoid IEEE-754 floating-point precision loss.
 *
 * Internal quantity unit: kilograms (kg).
 * Display conversion: 1 quintal = 100 kg.
 */

export type DecimalLike = Prisma.Decimal | string | number;

export function toDecimal(value: DecimalLike): Prisma.Decimal {
  return value instanceof Prisma.Decimal ? value : new Prisma.Decimal(value);
}

export function formatDecimalFixed(value: DecimalLike, decimals = 2): string {
  return toDecimal(value).toFixed(decimals);
}

export function kgToQuintals(kg: DecimalLike): string {
  return toDecimal(kg).div(100).toFixed(2);
}

export function calculateLineTotalInr(
  pricePerKg: DecimalLike,
  quantityKg: DecimalLike
): string {
  return toDecimal(pricePerKg).mul(toDecimal(quantityKg)).toFixed(2);
}
