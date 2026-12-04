import { sql } from 'drizzle-orm';
import type { Database } from '../http.ts';

export async function cleanExpiredAuthData(db: Database) {
  await db.transaction(async tx => {
    await tx.execute(sql`delete from session where expires_at <= now()`);
    await tx.execute(sql`delete from verification where expires_at <= now()`);
    await tx.execute(sql`delete from rate_limit where last_request <= extract(epoch from now() - interval '1 day') * 1000`);
  });
}
