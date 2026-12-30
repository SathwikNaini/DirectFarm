import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApiMiddlewareApp } from '../src/app.ts';
import { env } from '../src/config/env.ts';
import { createInMemoryPrisma } from './helpers/inMemoryPrisma.ts';

describe('Cross-Origin Auth, CORS & Cookie Behavior (Split Staging Deployment)', () => {
  const prisma = createInMemoryPrisma();
  const app = createApiMiddlewareApp({ prismaClient: prisma });
  const allowedOrigin = 'http://localhost:5173';
  const rejectedOrigin = 'https://evil-staging-spoof.vercel.app';

  it('allows credentialed CORS preflight for explicitly allowlisted origins only', async () => {
    const okPreflight = await request(app)
      .options('/api/auth/refresh')
      .set('Origin', allowedOrigin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'X-Requested-With, Content-Type');

    expect(okPreflight.status).toBe(204);
    expect(okPreflight.headers['access-control-allow-origin']).toBe(allowedOrigin);
    expect(okPreflight.headers['access-control-allow-credentials']).toBe('true');

    const badPreflight = await request(app)
      .options('/api/auth/refresh')
      .set('Origin', rejectedOrigin)
      .set('Access-Control-Request-Method', 'POST');

    expect(badPreflight.status).toBe(403);
    expect(badPreflight.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sets HttpOnly, Secure, SameSite=None, Partitioned refresh cookie on HTTPS requests', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', allowedOrigin)
      .set('X-Forwarded-Proto', 'https')
      .send({
        role: 'CUSTOMER',
        fullName: 'Staging Cookie Tester',
        email: 'cookie.tester@staging.test',
        mobileNumber: '9848001122',
        password: 'TestPassword123!',
        preferredLanguage: 'en',
      });

    expect(res.status).toBe(201);
    const setCookieHeader = res.headers['set-cookie'];
    expect(setCookieHeader).toBeDefined();
    const cookieStr = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;

    expect(cookieStr).toContain('df_refresh_token=');
    expect(cookieStr).toContain('HttpOnly');
    expect(cookieStr).toContain('Secure');
    expect(cookieStr).toContain('SameSite=None');
    expect(cookieStr).toContain('Partitioned');
    expect(cookieStr).toContain('Path=/api/auth');
  });

  it('blocks cross-origin logout and refresh from non-allowlisted origins even with X-Requested-With', async () => {
    const badRefresh = await request(app)
      .post('/api/auth/refresh')
      .set('Origin', rejectedOrigin)
      .set('X-Requested-With', 'DirectFarm');
    expect(badRefresh.status).toBe(403);

    const badLogout = await request(app)
      .post('/api/auth/logout')
      .set('Origin', rejectedOrigin)
      .set('X-Requested-With', 'DirectFarm');
    expect(badLogout.status).toBe(403);
  });

  it('does not include wildcard origins in env.ALLOWED_ORIGINS', () => {
    for (const origin of env.ALLOWED_ORIGINS) {
      expect(origin).not.toContain('*');
      expect(origin.endsWith('/')).toBe(false);
    }
  });
});
