import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiMiddlewareApp } from './server/src/app.ts';
import { checkDatabaseHealth, disconnectDatabase } from './server/src/config/prisma.ts';
import { errorHandler, notFoundHandler } from './server/src/middleware/error.middleware.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startUnifiedServer() {
  const app = createApiMiddlewareApp({
    mountNotFound: false,
    mountErrorHandler: false,
  });

  // Catch unmatched /api/* routes with JSON 404 before SPA fallback
  app.use('/api', notFoundHandler);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return res.status(404).send('Build output not found. Run npm run build first.');
    });
  }

  app.use(errorHandler);

  const dbHealth = await checkDatabaseHealth();
  if (dbHealth.connected) {
    console.log('[DirectFarm] Connected to MySQL database.');
  } else {
    console.warn(
      `[DirectFarm] MySQL is not connected in this runtime (${dbHealth.error}). Configure DATABASE_URL to enable live database operations.`
    );
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[DirectFarm] Full-stack server running on http://0.0.0.0:${PORT}`);
  });

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceTimer = setTimeout(() => {
      console.error('[DirectFarm] Shutdown timed out; forcing exit.');
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    httpServer.close(async () => {
      clearTimeout(forceTimer);
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

void startUnifiedServer();
