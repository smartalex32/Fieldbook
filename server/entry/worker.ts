import type { Hono } from 'hono';
import metadata from '../../package.json' with { type: 'json' };
import catalogFile from '../../shared/generated/catalog-index.json' with { type: 'json' };
import { catalogIndex } from '../../shared/catalog-index.ts';
import { createApp } from '../app.ts';
import { cleanExpiredData } from '../auth/cleanup.ts';
import { createAuth } from '../auth/create-auth.ts';
import { readConfig } from '../config.ts';
import type { PlatformEnv } from '../http.ts';
import { platformRoutes } from '../routes/platform.ts';
import { connectDatabase } from './database.ts';

type WorkerBindings = Record<string, unknown> & {
  HYPERDRIVE: { connectionString: string };
  ASSETS: { fetch(request: Request): Promise<Response> };
};
type WorkerContext = { waitUntil(promise: Promise<unknown>): void };

const catalog = catalogIndex.parse(catalogFile);
const log = (event: Record<string, string>) => console.log(JSON.stringify(event));
const poolError = (error: Error) => log({ event: 'database_pool_error', type: error.name });

export function createWorker(routers: Hono<PlatformEnv>[] = platformRoutes()) {
  return {
    async fetch(request: Request, env: WorkerBindings, execution: WorkerContext) {
      const config = readConfig(env);
      let connection: ReturnType<typeof connectDatabase> | undefined;
      const database = () => (connection ??= connectDatabase(env.HYPERDRIVE.connectionString, 1, poolError)).db;
      const tasks = new Set<Promise<unknown>>();
      function backgroundTask(task: Promise<unknown>) {
        const tracked = task.catch(() => log({ event: 'auth_background_task_failed' }))
          .finally(() => tasks.delete(tracked));
        tasks.add(tracked);
        execution.waitUntil(tracked);
      }

      const authOptions = {
        clientIpHeader: 'cf-connecting-ip', backgroundTask, log: (event: string) => log({ event }),
      };
      let sessionAuth: ReturnType<typeof createAuth> | undefined;
      let oauthAuth: ReturnType<typeof createAuth> | undefined;
      try {
        return await createApp({
          config, catalog, database, version: metadata.version, routers, log,
          auth: () => sessionAuth ??= createAuth(config, database(), { ...authOptions, loadProviders: false }),
          oauth: () => oauthAuth ??= createAuth(config, database(), authOptions),
          assets: async context => {
            const response = await env.ASSETS.fetch(context.req.raw);
            // Hono preserves prepared headers when assigning a response over
            // an existing context response, including the private cache policy.
            void context.res;
            return response;
          },
        }).fetch(request);
      } finally {
        if (connection) {
          const { pool } = connection;
          execution.waitUntil((async () => {
            while (tasks.size) await Promise.all(tasks);
            await pool.end();
          })());
        }
      }
    },

    async scheduled(_event: unknown, env: WorkerBindings) {
      readConfig(env);
      const { pool, db } = connectDatabase(env.HYPERDRIVE.connectionString, 1, poolError);
      try {
        await cleanExpiredData(db);
      } finally {
        await pool.end();
      }
    },
  };
}

export default createWorker();
