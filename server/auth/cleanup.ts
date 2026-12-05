import { sql } from 'drizzle-orm';
import type { Database } from '../http.ts';

export async function cleanExpiredData(db: Database) {
  await db.transaction(async tx => {
    await tx.execute(sql`delete from session where expires_at <= now()`);
    await tx.execute(sql`delete from verification where expires_at <= now()`);
    await tx.execute(sql`delete from rate_limit where last_request <= extract(epoch from now() - interval '1 day') * 1000`);
    await tx.execute(sql`delete from learning_operation_receipt where received_at <= now() - interval '31 days'`);
    await tx.execute(sql`delete from feedback_receipt where received_at <= now() - interval '2 minutes'`);
    await tx.execute(sql`delete from path_suggestion where reviewed_at <= now() - interval '180 days'`);
    await tx.execute(sql`delete from admin_audit_event where at <= now() - interval '1 year'`);
  });
}
