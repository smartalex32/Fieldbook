import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Pool } from 'pg';
import { connectDatabase } from '../entry/database.ts';
import { readDatabaseUrl, readNodeEnv } from '../entry/node-config.ts';

const migrationsFolder = fileURLToPath(new URL('../db/migrations/', import.meta.url));

export async function migrateDatabase(pool: Pool) {
  const client = await pool.connect();
  let locked = false;
  let destroy = false;
  try {
    await client.query("select pg_advisory_lock(hashtext('fieldbook-migrate'))");
    locked = true;
    await migrate(drizzle(client), { migrationsFolder });
  } finally {
    try {
      if (locked) await client.query("select pg_advisory_unlock(hashtext('fieldbook-migrate'))");
    } catch {
      // Destroy the connection so a failed unlock cannot strand the lock.
      destroy = true;
      throw new Error('Could not release the migration lock.');
    } finally {
      // On lock acquisition failure, a timed out query may still hold a lock.
      client.release(destroy || !locked);
    }
  }
}

if (import.meta.main) {
  try {
    const { pool } = connectDatabase(readDatabaseUrl(readNodeEnv()), 1, () => console.error('Database pool error.'), 0);
    try {
      await migrateDatabase(pool);
      console.log('Fieldbook migrations applied.');
    } finally {
      await pool.end();
    }
  } catch (error) {
    console.error('Fieldbook migration failed.', error instanceof Error && error.cause instanceof Error
      ? { type: error.cause.name, code: 'code' in error.cause ? error.cause.code : undefined }
      : { type: error instanceof Error ? error.name : 'Unknown' });
    process.exitCode = 1;
  }
}
