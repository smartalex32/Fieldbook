import { z } from 'zod';
import { parseBody, PlatformError } from '../http.ts';
import type { PlatformContext } from '../http.ts';
import type { AppConfig } from '../config.ts';
import type { Auth } from './create-auth.ts';
import { appendCookies } from './session.ts';

const signIn = z.strictObject({
  provider: z.string(),
  callbackURL: z.string().max(2048).regex(/^\/(?:\?fieldbookAuth=1)?(?:#[^\r\n\\]*)?$/).optional(),
  disableRedirect: z.boolean().optional(),
});
const empty = z.strictObject({});
const authPrefix = '/api/auth';
const publicSession = ({ id, createdAt, updatedAt, expiresAt }: Record<string, unknown>) => ({
  id, createdAt, updatedAt, expiresAt,
});

export async function handleAuth(
  context: PlatformContext, config: AppConfig, auth: () => Auth, oauth: () => Auth,
) {
  const { method, path } = context.req;
  const endpoint = path.slice(authPrefix.length);
  const callback = endpoint.startsWith('/callback/');
  const starting = endpoint === '/sign-in/social' && method === 'POST';
  const signOut = endpoint === '/sign-out' && method === 'POST';
  const revokeOthers = endpoint === '/revoke-other-sessions' && method === 'POST';
  const read = method === 'GET' && (endpoint === '/get-session' || endpoint === '/list-sessions');
  let body: string | undefined;
  if (callback) {
    if (method !== 'GET' || !config.providers.some(provider => endpoint === `/callback/${provider.id}`)) {
      throw new PlatformError(404, 'not_found', 'This endpoint does not exist.');
    }
  } else if (starting) {
    const input = await parseBody(context, signIn);
    if (!config.providers.some(provider => provider.id === input.provider)) {
      throw new PlatformError(400, 'invalid_request', 'Choose an available sign-in provider.');
    }
    body = JSON.stringify({ ...input, callbackURL: input.callbackURL ?? '/' });
  } else if (signOut || revokeOthers) {
    await parseBody(context, empty);
    body = '{}';
  } else if (!read) {
    throw new PlatformError(404, 'not_found', 'This endpoint does not exist.');
  }

  const request = context.req.raw;
  const headers = new Headers(request.headers);
  headers.delete('Content-Length');
  const response = await (starting || callback ? oauth : auth)().handler(new Request(request.url, {
    method, headers, body,
  }));

  appendCookies(context, response.headers);
  if (response.status === 429) {
    const retryAfter = response.headers.get('X-Retry-After');
    if (retryAfter) context.header('Retry-After', retryAfter);
    throw new PlatformError(429, 'rate_limited', 'Too many requests. Try again later.');
  }
  if (callback) {
    const location = response.headers.get('Location');
    if (response.status >= 300 && response.status < 400 && location) {
      const destination = new URL(location, config.origin);
      if (destination.origin === config.origin && destination.pathname === '/' &&
          (!destination.search || destination.search === '?fieldbookAuth=1')) {
        return context.redirect(destination.pathname + destination.search + destination.hash, 302);
      }
    }
    return context.redirect('/#sign-in?error=1', 302);
  }
  if (response.status >= 500) throw new PlatformError(503, 'unavailable', 'The service is temporarily unavailable.');
  if (response.status === 401) throw new PlatformError(401, 'unauthenticated', 'Sign in to continue.');
  if (response.status === 403) throw new PlatformError(403, 'forbidden', 'The request is not permitted.');
  if (!response.ok) throw new PlatformError(400, 'invalid_request', 'The authentication request could not be completed.');

  if (endpoint === '/get-session') {
    const result = await response.json();
    return context.json(result ? { user: result.user, session: publicSession(result.session) } : null);
  }
  if (endpoint === '/list-sessions') {
    return context.json((await response.json()).map(publicSession));
  }
  const location = response.headers.get('Location');
  if (location) context.header('Location', location);
  return context.json(await response.json());
}
