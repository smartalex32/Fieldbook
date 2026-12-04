import type { Context } from 'hono';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { z } from 'zod';
import type { CatalogIndex } from '../shared/catalog-index.ts';
import { expectedAccountHeader } from '../shared/contracts/common.ts';
import type * as schema from './db/schema/index.ts';

export type Database = NodePgDatabase<typeof schema>;

export type Actor = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  isAdmin: boolean;
  fresh: boolean;
};

export type PlatformEnv = {
  Variables: {
    db: Database;
    actor: Actor | null;
    catalog: CatalogIndex;
    guestAccess: boolean;
  };
};
export type PlatformContext = Context<PlatformEnv>;

export class PlatformError extends Error {
  readonly status: 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 503;
  readonly code: string;
  readonly details: unknown;

  constructor(status: PlatformError['status'], code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'PlatformError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function requireAccount(context: PlatformContext): Actor {
  const actor = context.get('actor');
  if (!actor) throw new PlatformError(401, 'unauthenticated', 'Sign in to continue.');
  const method = context.req.method;
  const expected = context.req.header(expectedAccountHeader);
  const mutation = method !== 'GET' && method !== 'HEAD';
  if ((mutation || expected !== undefined) && expected !== actor.id) {
    throw new PlatformError(409, 'account_changed', 'The active account changed. Refresh and try again.');
  }
  return actor;
}

export function requireAdmin(context: PlatformContext): Actor {
  const actor = requireAccount(context);
  if (!actor.isAdmin) throw new PlatformError(403, 'forbidden', 'Administrator access is required.');
  if (context.req.method !== 'GET' && context.req.method !== 'HEAD') requireFresh(actor);
  return actor;
}

export function requireFresh(actor: Actor): void {
  if (!actor.fresh) throw new PlatformError(403, 'fresh_session_required', 'Sign in again to continue.');
}

export async function parseBody<T>(context: PlatformContext, schema: z.ZodType<T>): Promise<T> {
  const contentType = context.req.header('content-type')?.split(';', 1)[0]?.trim().toLowerCase();
  if (contentType !== 'application/json') {
    throw new PlatformError(400, 'invalid_request', 'Send a JSON request.');
  }
  let body: unknown;
  try {
    body = await context.req.json();
  } catch {
    throw new PlatformError(400, 'invalid_request', 'The request body is invalid JSON.');
  }
  return parseValue(body, schema);
}

export function parseValue<T>(value: unknown, schema: z.ZodType<T>): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new PlatformError(400, 'invalid_request', 'Check the request fields.', result.error.issues.map(issue => ({
      path: issue.path.map(String),
      message: issue.message,
    })));
  }
  return result.data;
}
