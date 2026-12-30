import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

// Load server/.env first when present, then root .env without overwriting existing vars
dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isTestEnv = process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
const nodeEnv = (isTestEnv ? 'test' : process.env.NODE_ENV || 'development') as
  | 'development'
  | 'production'
  | 'test';

function parsePort(raw: string | undefined, fallback: number): number {
  const value = raw?.trim();
  if (!value) return fallback;
  if (!/^\d+$/.test(value)) {
    throw new Error(`Invalid PORT value: "${value}". Must be an integer between 1 and 65535.`);
  }
  const parsed = Number.parseInt(value, 10);
  if (parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT value: ${parsed}. Must be between 1 and 65535.`);
  }
  return parsed;
}

function parseOriginList(values: Array<string | undefined>): Set<string> {
  const origins = new Set<string>();
  for (const raw of values) {
    if (!raw || !raw.trim()) continue;
    for (const part of raw.split(',')) {
      const trimmed = part.trim().replace(/\/$/, '');
      if (!trimmed) continue;
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          origins.add(parsed.origin);
        }
      } catch {
        throw new Error(`Invalid origin in CORS configuration: "${trimmed}".`);
      }
    }
  }
  return origins;
}

function resolveJwtSecret(envKey: 'JWT_SECRET' | 'JWT_REFRESH_SECRET'): string {
  const value = process.env[envKey]?.trim();
  const minLen = nodeEnv === 'production' ? 32 : 16;
  if (value && value.length >= minLen) {
    return value;
  }

  if (nodeEnv === 'production') {
    throw new Error(
      `Missing or insecure ${envKey}. Configure a strong random secret (>= 32 chars) in environment variables before running in production.`
    );
  }

  // Ephemeral in-memory secret for local development/testing when not yet configured
  return crypto.randomBytes(32).toString('hex');
}

const jwtSecret = resolveJwtSecret('JWT_SECRET');
const jwtRefreshSecret = resolveJwtSecret('JWT_REFRESH_SECRET');

if (nodeEnv === 'production' && jwtSecret === jwtRefreshSecret) {
  throw new Error(
    'JWT_SECRET and JWT_REFRESH_SECRET must be distinct values in production.'
  );
}

const databaseUrl = process.env.DATABASE_URL?.trim() || '';
if (nodeEnv === 'production' && !databaseUrl) {
  throw new Error(
    'Missing DATABASE_URL environment variable required for production startup.'
  );
}

const devOrigins =
  nodeEnv === 'production'
    ? []
    : [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:5173',
      ];

const allowedOrigins = parseOriginList([
  process.env.CORS_ORIGINS,
  process.env.CLIENT_URL,
  process.env.APP_URL,
  ...devOrigins,
]);

export const env = {
  NODE_ENV: nodeEnv,
  IS_PROD: nodeEnv === 'production',
  IS_TEST: nodeEnv === 'test',
  PORT: parsePort(process.env.PORT, 5000),
  DATABASE_URL: databaseUrl,
  JWT_SECRET: jwtSecret,
  JWT_REFRESH_SECRET: jwtRefreshSecret,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  JWT_REFRESH_TTL_MS: 7 * 24 * 60 * 60 * 1000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  ALLOWED_ORIGINS: allowedOrigins,
} as const;
