import type { NextFunction, Response } from 'express';
import type { PrismaClient } from '@prisma/client';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { createAuthService } from '../services/auth.service.ts';
import { AppError, sendSuccess } from '../utils/apiResponse.ts';
import {
  clearRefreshTokenCookie,
  REFRESH_COOKIE_NAME,
  setRefreshTokenCookie,
  verifyCsrfHeaderOrOrigin,
} from '../utils/cookies.ts';
import type { LoginInput, RegisterInput } from '../validators/auth.validator.ts';

export function createAuthController(db?: PrismaClient) {
  const authService = createAuthService(db);

  return {
    register: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const result = await authService.register(req.body as RegisterInput, {
          userAgent: req.headers['user-agent'],
          ipAddress: req.ip,
        });

        setRefreshTokenCookie(req, res, result.refreshToken);

        return sendSuccess(
          res,
          {
            user: result.user,
            accessToken: result.accessToken,
            redirectPath: result.redirectPath,
          },
          'Account registered successfully.',
          201
        );
      } catch (err) {
        return next(err);
      }
    },

    login: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const result = await authService.login(req.body as LoginInput, {
          userAgent: req.headers['user-agent'],
          ipAddress: req.ip,
        });

        setRefreshTokenCookie(req, res, result.refreshToken);

        return sendSuccess(
          res,
          {
            user: result.user,
            accessToken: result.accessToken,
            redirectPath: result.redirectPath,
          },
          'Signed in successfully.',
          200
        );
      } catch (err) {
        return next(err);
      }
    },

    refresh: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        if (!verifyCsrfHeaderOrOrigin(req)) {
          return next(new AppError(403, 'Invalid request origin for session refresh.'));
        }

        const rawToken =
          (req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined) ||
          (typeof req.body?.refreshToken === 'string'
            ? req.body.refreshToken
            : undefined);

        if (!rawToken) {
          return next(new AppError(401, 'Refresh token is missing.'));
        }

        const result = await authService.refresh(rawToken, {
          userAgent: req.headers['user-agent'],
          ipAddress: req.ip,
        });

        setRefreshTokenCookie(req, res, result.refreshToken);

        return sendSuccess(
          res,
          {
            user: result.user,
            accessToken: result.accessToken,
            redirectPath: result.redirectPath,
          },
          'Session refreshed successfully.',
          200
        );
      } catch (err) {
        clearRefreshTokenCookie(req, res);
        return next(err);
      }
    },

    logout: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        if (!verifyCsrfHeaderOrOrigin(req)) {
          return next(new AppError(403, 'Invalid request origin for logout.'));
        }

        const rawToken =
          (req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined) ||
          (typeof req.body?.refreshToken === 'string'
            ? req.body.refreshToken
            : undefined);

        await authService.logout(rawToken);
        clearRefreshTokenCookie(req, res);

        return sendSuccess(res, { loggedOut: true }, 'Signed out successfully.', 200);
      } catch (err) {
        return next(err);
      }
    },

    me: async (
      req: AuthenticatedRequest,
      res: Response,
      next: NextFunction
    ) => {
      try {
        if (!req.user) {
          return next(new AppError(401, 'Authentication required.'));
        }

        const result = await authService.getCurrentUser(req.user.id);
        return sendSuccess(res, result, 'Authenticated user profile loaded.', 200);
      } catch (err) {
        return next(err);
      }
    },
  };
}
