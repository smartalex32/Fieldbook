import { readFile, readdir } from 'node:fs/promises';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { catalogIndex } from '../../shared/catalog-index.ts';
import { pathSeed } from '../../shared/contracts/paths.ts';
import * as schema from '../db/schema/index.ts';
import { catalogCourseIds, seedPaths } from '../services/paths.ts';

const definitions = new URL('../../data/learning-paths/', import.meta.url);

export async function loadPathSeeds() {
  const files = (await readdir(definitions)).filter(file => file.endsWith('.json')).sort();
  const seeds = await Promise.all(files.map(async file => {
    const raw = await readFile(new URL(file, definitions), 'utf8');
    try {
      return pathSeed.parse(JSON.parse(raw));
    } catch (error) {
      throw new Error(`Invalid learning path seed in ${file}`, { cause: error });
    }
  }));
  if (new Set(seeds.map(seed => seed.seedKey)).size !== seeds.length
      || new Set(seeds.map(seed => seed.slug)).size !== seeds.length) {
    throw new Error('Learning path seeds must have unique seed keys and slugs.');
  }
  return seeds;
}

async function main() {
  const file = process.env.DATABASE_URL_FILE;
  if (file && process.env.DATABASE_URL) throw new Error('Set only one of DATABASE_URL or DATABASE_URL_FILE.');
  const connectionString = file ? (await readFile(file, 'utf8')).trim() : process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Set DATABASE_URL or DATABASE_URL_FILE before seeding.');
  const raw = await readFile(new URL('../../shared/generated/catalog-index.json', import.meta.url), 'utf8');
  const index = catalogIndex.parse(JSON.parse(raw));
  const seeds = await loadPathSeeds();
  const pool = new pg.Pool({ connectionString, max: 1 });
  try {
    const { inserted, skipped } = await seedPaths(drizzle(pool, { schema }), catalogCourseIds(index), seeds);
    console.log(`Learning paths: ${inserted} inserted, ${skipped} skipped.`);
  } finally {
    await pool.end();
  }
}

if (import.meta.main) {
  main().catch(error => {
    // Driver errors can include database connection settings or SQL parameters.
    const message = error instanceof Error && error.name === 'PlatformError'
      ? error.message
      : 'Check the seed files, generated catalog, database configuration and migrations.';
    console.error(`Learning path seeding failed. ${message}`);
    process.exitCode = 1;
  });
}
