import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import type { Hono } from 'hono';
import metadata from '../../package.json' with { type: 'json' };
import catalogFile from '../../shared/generated/catalog-index.json' with { type: 'json' };
import { catalogIndex } from '../../shared/catalog-index.ts';
import { createApp, databaseErrorCode } from '../app.ts';
import { cleanExpiredData } from '../auth/cleanup.ts';
import { createAuth } from '../auth/create-auth.ts';
import { migrateDatabase } from '../cli/migrate.ts';
import type { PlatformEnv } from '../http.ts';
import { platformRoutes } from '../routes/platform.ts';
import { connectDatabase } from './database.ts';
import { readNodeConfig } from './node-config.ts';

const clientIpHeader = 'x-fieldbook-remote-address';
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const day = 86_400_000;

function log(event: Record<string, string>) {
  console.log(JSON.stringify(event));
}

export async function startNode(routers: Hono<PlatformEnv>[] = platformRoutes()) {
  const { app: config, DATABASE_URL, PORT, HOST, MIGRATE_ON_START } = readNodeConfig();
  const catalog = catalogIndex.parse(catalogFile);
  const poolError = () => log({ event: 'database_pool_error' });
  if (MIGRATE_ON_START === 'true') {
    const migration = connectDatabase(DATABASE_URL, 1, poolError, 0);
    try {
      await migrateDatabase(migration.pool);
    } catch (error) {
      log({ event: 'startup_migration_failed', code: databaseErrorCode(error) });
      throw error;
    } finally {
      await migration.pool.end();
    }
  }
  const { pool, db } = connectDatabase(DATABASE_URL, 10, poolError);

  const authOptions = { clientIpHeader, log: (event: string) => log({ event }) };
  let sessionAuth: ReturnType<typeof createAuth> | undefined;
  let oauthAuth: ReturnType<typeof createAuth> | undefined;
  const app = createApp({
    config, catalog, version: metadata.version,
    database: () => db,
    auth: () => sessionAuth ??= createAuth(config, db, { ...authOptions, loadProviders: false }),
    oauth: () => oauthAuth ??= createAuth(config, db, authOptions),
    assets: serveStatic({ root: dist }),
    routers, log,
  });
  const cleanup = () => void cleanExpiredData(db).catch(() => log({ event: 'data_retention_failed' }));
  const server = serve({
    fetch: (request, incoming) => {
      if (!new URL(request.url).pathname.startsWith('/api/auth/')) return app.fetch(request);
      const headers = new Headers(request.headers);
      // A configured proxy must overwrite its header and be the only direct
      // client of the origin. Otherwise use the socket's real peer address.
      const address = config.proxyHeader ? headers.get(config.proxyHeader) : incoming.incoming.socket.remoteAddress;
      headers.delete(clientIpHeader);
      if (address) headers.set(clientIpHeader, address);
      return app.fetch(new Request(request, { headers }));
    },
    port: PORT, hostname: HOST,
  }, () => {
    log({ event: 'listening', profile: config.profile, host: HOST, port: String(PORT) });
    cleanup();
  });

  const timer = setInterval(cleanup, day).unref();
  server.once('error', () => {
    log({ event: 'listen_failed' });
    clearInterval(timer);
    void pool.end();
    process.exitCode = 1;
  });
  let stopping = false;
  function stop() {
    if (stopping) return;
    stopping = true;
    clearInterval(timer);
    const deadline = setTimeout(() => process.exit(1), 20_000).unref();
    server.close(() => {
      void pool.end().then(() => clearTimeout(deadline));
    });
  }
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  return server;
}

if (import.meta.main) {
  try {
    await startNode();
  } catch (error) {
    console.error(JSON.stringify({
      event: 'startup_failed',
      message: error instanceof Error && /^(Missing or invalid configuration:|Specify only one|Could not read )/.test(error.message)
        ? error.message : 'Fieldbook could not start.',
    }));
    process.exitCode = 1;
  }
}
