import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema/index.ts';

export function connectDatabase(
  connectionString: string, max: number, onError: (error: Error) => void, queryTimeout = 15_000,
) {
  const pool = new pg.Pool({
    connectionString, max, connectionTimeoutMillis: 5000, query_timeout: queryTimeout,
  });
  pool.on('error', onError);
  return { pool, db: drizzle(pool, { schema }) };
}
