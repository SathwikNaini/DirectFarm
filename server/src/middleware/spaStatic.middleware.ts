import express, { type Express } from 'express';
import fs from 'fs';
import path from 'path';

export interface MountProductionFrontendOptions {
  enabled: boolean;
  distDir: string;
}

export interface MountProductionFrontendResult {
  mounted: boolean;
  reason?: 'not_production' | 'dist_missing';
  distDir: string;
  indexHtmlPath: string;
}

/**
 * Mounts compiled Vite static assets and SPA fallback on the Express app.
 *
 * Must be called AFTER `/api` routes and `/api` JSON 404 handler, and BEFORE
 * the single global `errorHandler`.
 *
 * - Only mounts when `enabled` is true (production mode) AND `dist/index.html` exists.
 * - Serves existing static assets from `distDir`.
 * - Returns HTTP 404 (not `index.html`) for missing asset files (paths with extensions).
 * - Serves `dist/index.html` for all other GET routes (`/`, `/about`, `/business`, etc.).
 */
export function mountProductionFrontend(
  app: Express,
  options: MountProductionFrontendOptions
): MountProductionFrontendResult {
  const distDir = path.resolve(options.distDir);
  const indexHtmlPath = path.join(distDir, 'index.html');

  if (!options.enabled) {
    return {
      mounted: false,
      reason: 'not_production',
      distDir,
      indexHtmlPath,
    };
  }

  if (!fs.existsSync(indexHtmlPath)) {
    return {
      mounted: false,
      reason: 'dist_missing',
      distDir,
      indexHtmlPath,
    };
  }

  app.use(express.static(distDir, { index: false }));

  app.get('*', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) {
      return next();
    }

    // Missing static assets (e.g. /assets/missing.js, /logo.png) must return 404, not index.html
    if (path.extname(req.path)) {
      return res.status(404).type('text/plain').send('Asset not found.');
    }

    return res.sendFile(indexHtmlPath);
  });

  return {
    mounted: true,
    distDir,
    indexHtmlPath,
  };
}
