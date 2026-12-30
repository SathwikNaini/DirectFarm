import path from 'path';
import { env } from './config/env.ts';
import { checkDatabaseHealth, disconnectDatabase } from './config/prisma.ts';
import { createApiMiddlewareApp } from './app.ts';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.ts';
import { mountProductionFrontend } from './middleware/spaStatic.middleware.ts';

const app = createApiMiddlewareApp({
  mountNotFound: false,
  mountErrorHandler: false,
});

// Always return JSON 404 for unmatched /api/* routes before SPA fallback
app.use('/api', notFoundHandler);

// Serve the built React frontend (dist/) only in production when SERVE_FRONTEND !== 'false'
// Split deployments (e.g., Render backend + Vercel frontend) set SERVE_FRONTEND=false.
const serveFrontend = env.IS_PROD && process.env.SERVE_FRONTEND !== 'false';
const distDir = path.resolve(import.meta.dirname, '../../dist');
const frontendMount = mountProductionFrontend(app, {
  enabled: serveFrontend,
  distDir,
});

app.use(errorHandler);

async function startStandaloneServer() {
  if (frontendMount.mounted) {
    console.log(`[DirectFarm Backend] Serving built frontend from ${frontendMount.distDir}`);
  } else if (process.env.SERVE_FRONTEND === 'false') {
    console.log('[DirectFarm Backend] API-only mode (SERVE_FRONTEND=false).');
  } else if (frontendMount.reason === 'not_production') {
    console.log(
      '[DirectFarm Backend] Production frontend serving disabled (NODE_ENV !== "production").'
    );
  } else {
    console.warn(
      `[DirectFarm Backend] Frontend build not found at ${frontendMount.indexHtmlPath}. Run "npm run build" first.`
    );
  }

  const dbHealth = await checkDatabaseHealth();
  if (dbHealth.connected) {
    console.log('[DirectFarm Backend] Connected to MySQL database.');
  } else {
    console.warn(
      `[DirectFarm Backend] MySQL not connected yet (${dbHealth.error}). API will return 503 for database routes until MySQL is configured and running.`
    );
  }

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(
      `[DirectFarm Backend] Express server running on http://localhost:${env.PORT}`
    );
  });

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[DirectFarm Backend] Received ${signal}. Closing server...`);
    const forceTimer = setTimeout(() => {
      console.error('[DirectFarm Backend] Shutdown timed out; forcing exit.');
      process.exit(1);
    }, 10_000);
    forceTimer.unref();

    server.close(async () => {
      clearTimeout(forceTimer);
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void startStandaloneServer();
