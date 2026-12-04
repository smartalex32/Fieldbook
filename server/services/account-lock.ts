import { eq } from 'drizzle-orm';
import { user } from '../db/schema/index.ts';
import { PlatformError, type Database } from '../http.ts';

export type AccountTransaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export async function lockAccount(tx: AccountTransaction, userId: string): Promise<void> {
  // Serialize account-wide resets and multi-course writes, including receipt and attempt IDs
  // shared across courses. The lock permits unrelated foreign-key reads on the account.
  const [account] = await tx.select({ id: user.id }).from(user)
    .where(eq(user.id, userId)).for('no key update');
  if (!account) throw new PlatformError(401, 'unauthenticated', 'Sign in to continue.');
}
