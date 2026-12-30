import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import { AppError } from '../utils/apiResponse.ts';

type ValidationTarget = 'body' | 'query' | 'params';

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'request';
    if (!formatted[key]) {
      formatted[key] = [];
    }
    formatted[key].push(issue.message);
  }
  return formatted;
}

export function validate(schema: ZodTypeAny, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const errors = formatZodErrors(result.error);
      const firstError =
        Object.values(errors)[0]?.[0] || 'Request validation failed.';
      return next(new AppError(400, firstError, errors));
    }

    if (target === 'body') {
      req.body = result.data;
    } else if (target === 'query') {
      (req as Request & { validatedQuery?: unknown }).validatedQuery = result.data;
    } else {
      (req as Request & { validatedParams?: unknown }).validatedParams = result.data;
    }

    return next();
  };
}
