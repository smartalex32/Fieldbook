import { and, eq, gt } from 'drizzle-orm';
import { appRole, session } from '../db/schema/index.ts';
import type { Actor, Database, PlatformContext } from '../http.ts';
import { sessionFreshAge } from './create-auth.ts';
import type { Auth } from './create-auth.ts';

const authForRequest = new WeakMap<PlatformContext, () => Auth>();

export function bindSessionAuth(context: PlatformContext, auth: () => Auth) {
  authForRequest.set(context, auth);
}

export async function clearSessionCookies(context: PlatformContext): Promise<Headers> {
  const auth = authForRequest.get(context);
  if (!auth) throw new Error('Session auth is unavailable for this request.');
  // Called after account deletion has committed. No session needs revoking.
  return (await auth().api.signOut({ headers: context.req.raw.headers, asResponse: true })).headers;
}

export function appendCookies(context: PlatformContext, headers: Headers) {
  for (const cookie of headers.getSetCookie()) context.header('Set-Cookie', cookie, { append: true });
}

export async function resolveActor(context: PlatformContext, db: Database, auth: Auth): Promise<Actor | null> {
  const lookup = await auth.api.getSession({
    headers: context.req.raw.headers,
    returnHeaders: true,
    query: { disableCookieCache: true },
  });
  appendCookies(context, lookup.headers);
  const record = lookup.response;
  if (!record) return null;

  // Join against the current session so a role change that revoked this
  // session between the two lookups cannot activate the new role.
  const now = new Date();
  const [current] = await db.select({ admin: appRole.role }).from(session)
    .leftJoin(appRole, eq(appRole.userId, session.userId))
    .where(and(eq(session.id, record.session.id), gt(session.expiresAt, now)));
  if (!current) return null;
  const { id, name, email, image } = record.user;
  return { id, name, email, image, isAdmin: current.admin === 'admin',
    fresh: now.getTime() - record.session.createdAt.getTime() < sessionFreshAge * 1000 };
}
