import type { PrismaClient, UserRole } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/prisma.ts';
import { AppError } from '../utils/apiResponse.ts';
import { formatDecimalFixed } from '../utils/decimal.ts';
import {
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.ts';
import { hashPassword, verifyPassword } from '../utils/password.ts';
import type { LoginInput, RegisterInput } from '../validators/auth.validator.ts';

export interface SafeUserDTO {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  farmerProfile: {
    id: string;
    village: string;
    district: string;
    state: string;
    farmName: string;
    farmSize: string;
    verificationStatus: string;
  } | null;
  customerProfile: {
    id: string;
    preferredLanguage: string;
  } | null;
  businessProfile: {
    id: string;
    businessName: string;
    businessType: string;
    GSTIN: string | null;
    district: string;
    state: string;
    verificationStatus: string;
  } | null;
}

const USER_WITH_PROFILES_SELECT = {
  id: true,
  fullName: true,
  email: true,
  mobileNumber: true,
  role: true,
  isActive: true,
  emailVerified: true,
  createdAt: true,
  farmerProfile: {
    select: {
      id: true,
      village: true,
      district: true,
      state: true,
      farmName: true,
      farmSize: true,
      verificationStatus: true,
    },
  },
  customerProfile: {
    select: {
      id: true,
      preferredLanguage: true,
    },
  },
  businessProfile: {
    select: {
      id: true,
      businessName: true,
      businessType: true,
      GSTIN: true,
      district: true,
      state: true,
      verificationStatus: true,
    },
  },
} as const;

export function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case 'FARMER':
      return '/dashboard/farmer';
    case 'BUSINESS':
      return '/dashboard/business';
    case 'ADMIN':
      return '/dashboard/admin';
    case 'CUSTOMER':
    default:
      return '/dashboard/customer';
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeSafeUser(user: any): SafeUserDTO {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    mobileNumber: user.mobileNumber,
    role: user.role,
    isActive: user.isActive,
    emailVerified: user.emailVerified,
    createdAt:
      user.createdAt instanceof Date
        ? user.createdAt.toISOString()
        : String(user.createdAt),
    farmerProfile: user.farmerProfile
      ? {
          id: user.farmerProfile.id,
          village: user.farmerProfile.village,
          district: user.farmerProfile.district,
          state: user.farmerProfile.state,
          farmName: user.farmerProfile.farmName,
          farmSize: formatDecimalFixed(user.farmerProfile.farmSize, 2),
          verificationStatus: user.farmerProfile.verificationStatus,
        }
      : null,
    customerProfile: user.customerProfile
      ? {
          id: user.customerProfile.id,
          preferredLanguage: user.customerProfile.preferredLanguage,
        }
      : null,
    businessProfile: user.businessProfile
      ? {
          id: user.businessProfile.id,
          businessName: user.businessProfile.businessName,
          businessType: user.businessProfile.businessType,
          GSTIN: user.businessProfile.GSTIN ?? null,
          district: user.businessProfile.district,
          state: user.businessProfile.state,
          verificationStatus: user.businessProfile.verificationStatus,
        }
      : null,
  };
}

export interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

export function createAuthService(db: PrismaClient = defaultPrisma) {
  async function issueTokens(user: SafeUserDTO, meta: SessionMeta) {
    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    const refresh = signRefreshToken(user.id);

    await db.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refresh.tokenHash,
        expiresAt: refresh.expiresAt,
        userAgent: meta.userAgent?.slice(0, 250),
        ipAddress: meta.ipAddress?.slice(0, 60),
      },
    });

    return {
      accessToken,
      refreshToken: refresh.token,
    };
  }

  return {
    async register(input: RegisterInput, meta: SessionMeta) {
      const existingEmail = await db.user.findUnique({
        where: { email: input.email },
        select: { id: true },
      });
      if (existingEmail) {
        throw new AppError(
          409,
          'An account could not be created with the provided email or mobile number.'
        );
      }

      const existingMobile = await db.user.findUnique({
        where: { mobileNumber: input.mobileNumber },
        select: { id: true },
      });
      if (existingMobile) {
        throw new AppError(
          409,
          'An account could not be created with the provided email or mobile number.'
        );
      }

      const passwordHash = await hashPassword(input.password);

      const createdUser = await db.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            fullName: input.fullName,
            email: input.email,
            mobileNumber: input.mobileNumber,
            passwordHash,
            role: input.role,
            isActive: true,
            emailVerified: false,
          },
        });

        if (input.role === 'FARMER') {
          await tx.farmerProfile.create({
            data: {
              userId: user.id,
              village: input.village,
              district: input.district,
              state: input.state || 'Telangana',
              farmName: input.farmName,
              farmSize: input.farmSize,
            },
          });
        } else if (input.role === 'BUSINESS') {
          await tx.businessProfile.create({
            data: {
              userId: user.id,
              businessName: input.businessName,
              businessType: input.businessType,
              GSTIN: input.GSTIN ?? null,
              district: input.district,
              state: input.state || 'Telangana',
            },
          });
        } else {
          await tx.customerProfile.create({
            data: {
              userId: user.id,
              preferredLanguage: input.preferredLanguage || 'en',
            },
          });
        }

        return tx.user.findUniqueOrThrow({
          where: { id: user.id },
          select: USER_WITH_PROFILES_SELECT,
        });
      });

      const safeUser = serializeSafeUser(createdUser);
      const tokens = await issueTokens(safeUser, meta);

      return {
        user: safeUser,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        redirectPath: getRoleDashboardPath(safeUser.role),
      };
    },

    async login(input: LoginInput, meta: SessionMeta) {
      const userRecord = await db.user.findUnique({
        where: { email: input.email },
        select: {
          ...USER_WITH_PROFILES_SELECT,
          passwordHash: true,
        },
      });

      if (!userRecord) {
        throw new AppError(401, 'Invalid email or password.');
      }

      // Verify credentials BEFORE checking account status to prevent unauthenticated status enumeration
      const validPassword = await verifyPassword(
        input.password,
        userRecord.passwordHash
      );
      if (!validPassword) {
        throw new AppError(401, 'Invalid email or password.');
      }

      if (!userRecord.isActive) {
        throw new AppError(403, 'This account is currently deactivated.');
      }

      const safeUser = serializeSafeUser(userRecord);
      const tokens = await issueTokens(safeUser, meta);

      return {
        user: safeUser,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        redirectPath: getRoleDashboardPath(safeUser.role),
      };
    },

    async refresh(rawRefreshToken: string, meta: SessionMeta) {
      let decoded;
      try {
        decoded = verifyRefreshToken(rawRefreshToken);
      } catch {
        throw new AppError(401, 'Invalid or expired refresh token.');
      }

      const tokenHash = hashRefreshToken(rawRefreshToken);
      const storedToken = await db.refreshToken.findUnique({
        where: { tokenHash },
      });

      if (!storedToken || storedToken.userId !== decoded.sub) {
        throw new AppError(401, 'Refresh session is invalid or has expired.');
      }

      // Replay detection: presenting an already-revoked token revokes all active sessions for that user only
      if (storedToken.revokedAt !== null) {
        await db.refreshToken.updateMany({
          where: { userId: storedToken.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        throw new AppError(401, 'Refresh session is invalid or has expired.');
      }

      if (storedToken.expiresAt.getTime() <= Date.now()) {
        throw new AppError(401, 'Refresh session is invalid or has expired.');
      }

      const userRecord = await db.user.findUnique({
        where: { id: decoded.sub },
        select: USER_WITH_PROFILES_SELECT,
      });

      if (!userRecord || !userRecord.isActive) {
        throw new AppError(401, 'User account is unavailable.');
      }

      const safeUser = serializeSafeUser(userRecord);
      const nextRefresh = signRefreshToken(safeUser.id);
      const nextAccessToken = signAccessToken({
        sub: safeUser.id,
        email: safeUser.email,
        role: safeUser.role,
      });

      const rotated = await db.$transaction(async (tx) => {
        // Atomic compare-and-swap ensures only one concurrent refresh can rotate this token
        const revokeResult = await tx.refreshToken.updateMany({
          where: {
            id: storedToken.id,
            userId: safeUser.id,
            revokedAt: null,
          },
          data: {
            revokedAt: new Date(),
            replacedByTokenHash: nextRefresh.tokenHash,
          },
        });

        if (revokeResult.count !== 1) {
          return false;
        }

        await tx.refreshToken.create({
          data: {
            userId: safeUser.id,
            tokenHash: nextRefresh.tokenHash,
            expiresAt: nextRefresh.expiresAt,
            userAgent: meta.userAgent?.slice(0, 250),
            ipAddress: meta.ipAddress?.slice(0, 60),
          },
        });

        return true;
      });

      if (!rotated) {
        // Lost concurrent rotation race — reject without minting a second session chain
        throw new AppError(401, 'Refresh session is invalid or has expired.');
      }

      return {
        user: safeUser,
        accessToken: nextAccessToken,
        refreshToken: nextRefresh.token,
        redirectPath: getRoleDashboardPath(safeUser.role),
      };
    },

    async logout(rawRefreshToken?: string) {
      if (!rawRefreshToken) {
        return;
      }
      const tokenHash = hashRefreshToken(rawRefreshToken);
      await db.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    },

    async getCurrentUser(userId: string) {
      const userRecord = await db.user.findUnique({
        where: { id: userId },
        select: USER_WITH_PROFILES_SELECT,
      });

      if (!userRecord || !userRecord.isActive) {
        throw new AppError(401, 'Authenticated user no longer exists or is inactive.');
      }

      const safeUser = serializeSafeUser(userRecord);
      return {
        user: safeUser,
        redirectPath: getRoleDashboardPath(safeUser.role),
      };
    },
  };
}
