import { parseArgs } from 'node:util';
import { and, eq } from 'drizzle-orm';
import { account, adminAuditEvent, appRole, session, user } from '../db/schema/index.ts';
import { connectDatabase } from '../entry/database.ts';
import { readDatabaseUrl, readNodeEnv } from '../entry/node-config.ts';
import type { Database } from '../http.ts';

type Target = { userId: string } | { providerId: string; subject: string };

export async function changeAdminRole(
  db: Database, action: 'grant' | 'revoke', target: Target, operator: string, confirmation?: string,
) {
  return db.transaction(async tx => {
    const [selected] = 'userId' in target
      ? await tx.select({ id: user.id }).from(user).where(eq(user.id, target.userId)).for('update')
      : await tx.select({ id: user.id }).from(user).innerJoin(account, eq(account.userId, user.id))
        .where(and(eq(account.providerId, target.providerId), eq(account.accountId, target.subject))).for('update', { of: user });
    if (!selected) return { state: 'missing' as const };
    const { id } = selected;
    if (confirmation !== id) return { state: 'unconfirmed' as const, id };
    const changed = action === 'grant'
      ? await tx.insert(appRole).values({ userId: id, role: 'admin', grantedBy: operator }).onConflictDoNothing().returning()
      : await tx.delete(appRole).where(eq(appRole.userId, id)).returning();
    if (!changed.length) return { state: 'unchanged' as const, id };

    await tx.delete(session).where(eq(session.userId, id));
    await tx.insert(adminAuditEvent).values({
      targetUserId: id, action: `admin.${action}`, detail: { method: 'cli', operator },
    });
    return { state: 'changed' as const, id };
  });
}

async function run() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      'user-id': { type: 'string' },
      provider: { type: 'string' },
      subject: { type: 'string' },
      operator: { type: 'string' },
      'confirm-user': { type: 'string' },
    },
  });
  const [action] = positionals;
  if (positionals.length !== 1 || (action !== 'list' && action !== 'grant' && action !== 'revoke')) {
    throw new Error('Expected list, grant or revoke.');
  }
  const { 'user-id': userId, provider, subject, operator, 'confirm-user': confirmation } = values;
  const target = userId && !provider && !subject ? { userId }
    : !userId && provider && subject ? { providerId: provider, subject } : undefined;
  if (action !== 'list' && (!target || !operator?.trim() || operator.length > 120)) {
    throw new Error('Specify --operator and either --user-id or both --provider and --subject.');
  }

  const { db, pool } = connectDatabase(readDatabaseUrl(readNodeEnv()), 1, () => console.error('Database pool error.'));
  try {
    if (action === 'list') {
      const roles = await db.select({
        userId: user.id, grantedBy: appRole.grantedBy, grantedAt: appRole.grantedAt,
      }).from(appRole).innerJoin(user, eq(appRole.userId, user.id)).orderBy(user.id);
      console.log(JSON.stringify(roles));
      return;
    }
    const result = await changeAdminRole(db, action, target!, operator!.trim(), confirmation);
    console.log(JSON.stringify(result));
    if (result.state === 'unconfirmed') console.log('Repeat with --confirm-user set to the reported user ID.');
    if (result.state === 'unconfirmed' || result.state === 'missing') process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

if (import.meta.main) {
  try {
    await run();
  } catch (error) {
    const message = error instanceof Error && /^(Expected list|Specify |Missing or invalid configuration:|Could not read )/.test(error.message)
      ? error.message : 'Administrator command failed.';
    console.error(message);
    process.exitCode = 1;
  }
}
