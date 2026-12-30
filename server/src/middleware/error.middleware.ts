import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { env } from '../config/env.ts';
import { AppError, sendError } from '../utils/apiResponse.ts';

function isPrismaInitializationError(err: unknown): boolean {
  const Ctor = (Prisma as { PrismaClientInitializationError?: unknown })?.PrismaClientInitializationError;
  return typeof Ctor === 'function' && err instanceof (Ctor as new (...args: never[]) => Error);
}

function isPrismaKnownRequestError(
  err: unknown
): err is { code: string; meta?: Record<string, unknown> } {
  const Ctor = (Prisma as { PrismaClientKnownRequestError?: unknown })?.PrismaClientKnownRequestError;
  return typeof Ctor === 'function' && err instanceof (Ctor as new (...args: never[]) => Error);
}

function isDatabaseConnectivityError(err: unknown): boolean {
  if (isPrismaInitializationError(err)) {
    return true;
  }
  if (isPrismaKnownRequestError(err)) {
    return ['P1001', 'P1002', 'P1003', 'P1017'].includes(err.code);
  }
  if (err instanceof Error && err.message.includes('@prisma/client did not initialize yet')) {
    return true;
  }
  return false;
}

export function notFoundHandler(_req: Request, res: Response) {
  return sendError(res, 404, 'API endpoint not found.');
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400 &&
    'body' in err
  ) {
    return sendError(res, 400, 'Malformed JSON request body.');
  }

  if (err instanceof ZodError) {
    const errors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || 'request';
      if (!errors[key]) errors[key] = [];
      errors[key].push(issue.message);
    }
    return sendError(res, 400, 'Request validation failed.', errors);
  }

  if (isDatabaseConnectivityError(err)) {
    return sendError(
      res,
      503,
      'MySQL database is currently unavailable. Configure DATABASE_URL and ensure the directfarm MySQL server is running.'
    );
  }

  if (isPrismaKnownRequestError(err)) {
    if (err.code === 'P2002') {
      const target = String(err.meta?.target ?? '');
      if (target.includes('email') || target.includes('mobileNumber') || target.includes('mobile')) {
        return sendError(
          res,
          409,
          'An account could not be created with the provided email or mobile number.'
        );
      }
      return sendError(res, 409, 'A record with these unique details already exists.');
    }

    if (err.code === 'P2003') {
      return sendError(res, 400, 'Referenced record does not exist.');
    }

    if (err.code === 'P2014') {
      return sendError(res, 400, 'Invalid relationship between records.');
    }

    if (err.code === 'P2025') {
      return sendError(res, 404, 'Requested record was not found.');
    }
  }

  if (!env.IS_TEST) {
    console.error('[DirectFarm API Error]', err instanceof Error ? err.message : err);
  }

  return sendError(res, 500, 'An unexpected internal error occurred. Please try again later.');
}
