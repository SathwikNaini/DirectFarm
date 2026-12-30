import rateLimit from 'express-rate-limit';
import { env } from '../config/env.ts';

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.IS_TEST,
  message: {
    success: false,
    message: 'Too many API requests from this client. Please try again shortly.',
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.IS_TEST,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
  },
});
