import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (env.IS_TEST) {
    return next();
  }

  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    // Log only non-sensitive metadata (never log Authorization headers, cookies, or body payloads)
    console.log(
      `[DirectFarm API] ${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${durationMs}ms`
    );
  });

  next();
}
