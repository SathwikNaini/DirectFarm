import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApiMiddlewareApp } from '../src/app.ts';
import { errorHandler, notFoundHandler } from '../src/middleware/error.middleware.ts';
import { mountProductionFrontend } from '../src/middleware/spaStatic.middleware.ts';
import { createInMemoryPrisma } from './helpers/inMemoryPrisma.ts';

describe('Production Frontend Static & SPA Fallback Middleware', () => {
  let tempDistDir = '';

  beforeAll(() => {
    tempDistDir = fs.mkdtempSync(path.join(os.tmpdir(), 'df-dist-test-'));
    fs.mkdirSync(path.join(tempDistDir, 'assets'), { recursive: true });
    fs.writeFileSync(
      path.join(tempDistDir, 'index.html'),
      '<!doctype html><html><body><div id="root">DirectFarm SPA</div></body></html>',
      'utf-8'
    );
    fs.writeFileSync(
      path.join(tempDistDir, 'assets', 'app.js'),
      'console.log("ok");',
      'utf-8'
    );
  });

  afterAll(() => {
    if (tempDistDir && fs.existsSync(tempDistDir)) {
      fs.rmSync(tempDistDir, { recursive: true, force: true });
    }
  });

  function buildApp(options: { enabled: boolean; distDir: string }) {
    const prisma = createInMemoryPrisma();
    const app = createApiMiddlewareApp({
      prismaClient: prisma,
      mountNotFound: false,
      mountErrorHandler: false,
    });
    app.use('/api', notFoundHandler);
    const result = mountProductionFrontend(app, options);
    app.use(errorHandler);
    return { app, result };
  }

  it('serves index.html for /, /about, and /business when enabled and build exists', async () => {
    const { app, result } = buildApp({ enabled: true, distDir: tempDistDir });
    expect(result.mounted).toBe(true);

    for (const route of ['/', '/about', '/business']) {
      const res = await request(app).get(route);
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/html/);
      expect(res.text).toContain('DirectFarm SPA');
    }
  });

  it('serves existing static assets directly and returns 404 for missing assets', async () => {
    const { app } = buildApp({ enabled: true, distDir: tempDistDir });

    const existingAsset = await request(app).get('/assets/app.js');
    expect(existingAsset.status).toBe(200);
    expect(existingAsset.text).toContain('console.log("ok")');

    for (const missing of ['/assets/missing.js', '/styles/missing.css', '/images/nope.png']) {
      const res = await request(app).get(missing);
      expect(res.status).toBe(404);
      expect(res.text).not.toContain('DirectFarm SPA');
    }
  });

  it('executes /api routes and /api JSON 404 before SPA fallback', async () => {
    const { app } = buildApp({ enabled: true, distDir: tempDistDir });

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.success).toBe(true);

    const api404 = await request(app).get('/api/nonexistent-endpoint');
    expect(api404.status).toBe(404);
    expect(api404.headers['content-type']).toMatch(/application\/json/);
    expect(api404.body.success).toBe(false);
  });

  it('does not mount SPA fallback when production mode is disabled', async () => {
    const { app, result } = buildApp({ enabled: false, distDir: tempDistDir });
    expect(result.mounted).toBe(false);
    expect(result.reason).toBe('not_production');

    const res = await request(app).get('/');
    expect(res.status).toBe(404);
  });

  it('does not mount SPA fallback when dist/index.html is missing', async () => {
    const missingDir = path.join(tempDistDir, 'does-not-exist');
    const { app, result } = buildApp({ enabled: true, distDir: missingDir });
    expect(result.mounted).toBe(false);
    expect(result.reason).toBe('dist_missing');

    const res = await request(app).get('/');
    expect(res.status).toBe(404);
  });
});
