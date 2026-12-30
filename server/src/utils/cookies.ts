import type { CookieOptions, Request, Response } from 'express';
import { env } from '../config/env.ts';

export const REFRESH_COOKIE_NAME = 'df_refresh_token';

function isSecureRequest(req: Request): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string') {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return req.secure || env.IS_PROD;
}

function buildCookieOptions(req: Request, maxAge?: number): CookieOptions {
  const secure = isSecureRequest(req);
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/api/auth',
    ...(secure ? { partitioned: true } : {}),
    ...(typeof maxAge === 'number' ? { maxAge } : {}),
  } as CookieOptions;
}

export function setRefreshTokenCookie(
  req: Request,
  res: Response,
  refreshToken: string
): void {
  res.cookie(
    REFRESH_COOKIE_NAME,
    refreshToken,
    buildCookieOptions(req, env.JWT_REFRESH_TTL_MS)
  );
}

export function clearRefreshTokenCookie(req: Request, res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, buildCookieOptions(req));
}

export function verifyCsrfHeaderOrOrigin(req: Request): boolean {
  const origin = req.headers.origin;
  const hasCustomHeader = req.headers['x-requested-with'] === 'DirectFarm';

  // If Origin is present, ALWAYS validate it against the explicit allowlist or Host header
  // (prevents an untrusted cross-origin caller from bypassing CSRF solely with X-Requested-With).
  if (origin) {
    const normalizedOrigin = origin.replace(/\/$/, '');
    if (env.ALLOWED_ORIGINS.has(normalizedOrigin)) {
      return true;
    }

    // Do not trust arbitrary X-Forwarded-Host headers; compare strictly against Host.
    const hostHeader = req.headers.host;
    if (hostHeader) {
      try {
        const originHost = new URL(normalizedOrigin).host;
        if (originHost === hostHeader) {
          return true;
        }
      } catch {
        return false;
      }
    }

    return false;
  }

  // Non-browser / same-origin requests without an Origin header:
  // Require the custom X-Requested-With header in production to prevent simple form/CSRF posts.
  if (env.IS_PROD) {
    return hasCustomHeader;
  }

  return true;
}
