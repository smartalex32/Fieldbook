import { sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import type { MiddlewareHandler } from 'hono';
import type { CatalogIndex } from '../shared/catalog-index.ts';
import { feedbackSubmission } from '../shared/contracts/feedback.ts';
import type { Auth } from './auth/create-auth.ts';
import { guestScript, guestScriptPath, guestShell } from './auth/guest-shell.ts';
import { handleAuth } from './auth/routes.ts';
import { bindSessionAuth, resolveActor } from './auth/session.ts';
import type { AppConfig } from './config.ts';
import { parseBody, PlatformError, requireAccount, requireAdmin } from './http.ts';
import type { Database, PlatformEnv } from './http.ts';
import { publishFeedback } from './services/feedback.ts';

type AppDependencies = {
  config: AppConfig;
  catalog: CatalogIndex;
  version: string;
  database: () => Database;
  auth: () => Auth;
  oauth: () => Auth;
  assets?: MiddlewareHandler<PlatformEnv>;
  routers?: Hono<PlatformEnv>[];
  log?: (event: Record<string, string>) => void;
};

const csp = [
  "default-src 'self'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
  "form-action 'self'", "connect-src 'self'",
  // SHA-256 of the theme bootstrap in index.html.
  "script-src 'self' 'sha256-iWWFgx6aBkpTDBanK2xC4h68n2dYRqnHm482GiSNuNg='",
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:", "worker-src 'self' blob:",
].join('; ');

const isRead = (method: string) => method === 'GET' || method === 'HEAD';
const isApi = (path: string) => path === '/api' || path.startsWith('/api/');
const isAuth = (path: string) => path === '/api/auth' || path.startsWith('/api/auth/');
const minute = 60_000;

function requestLimit(path: string): number {
  if (isAuth(path)) return 16 * 1024;
  if (path === '/api/me/feedback') return 32 * 1024;
  if (path === '/api/me/learning/ops') return 64 * 1024;
  if (path === '/api/admin/paths/import') return 4 * 1024 * 1024;
  return 2 * 1024 * 1024;
}

export function createApp({ config, catalog, version, database, auth, oauth, assets, routers = [], log }: AppDependencies) {
  const app = new Hono<PlatformEnv>();
  app.onError((error, context) => {
    if (error instanceof PlatformError) {
      const { status, code, message, details } = error;
      return context.json({ error: { code, message, details } }, status);
    }
    const code = databaseErrorCode(error);
    log?.({ event: 'request_failed', requestId: context.res.headers.get('X-Request-Id') ?? '', code });
    if (code === 'database_unavailable') {
      return context.json({ error: { code: 'unavailable', message: 'The service is temporarily unavailable.' } }, 503);
    }
    return context.json({ error: { code: 'internal_error', message: 'The request could not be completed.' } }, 500);
  });
  app.notFound(context => context.json({ error: { code: 'not_found', message: 'This endpoint does not exist.' } }, 404));

  app.use('*', async (context, next) => {
    const { path, method } = context.req;
    context.header('X-Request-Id', crypto.randomUUID());
    context.header('X-Content-Type-Options', 'nosniff');
    context.header('Referrer-Policy', isAuth(path) ? 'no-referrer' : 'strict-origin-when-cross-origin');
    if (config.origin.startsWith('https:')) context.header('Strict-Transport-Security', 'max-age=31536000');
    if (!isApi(path) && path !== '/healthz') context.header('Content-Security-Policy', csp);
    if (isApi(path) || path === '/healthz' || !config.guestAccess) {
      context.header('Cache-Control', 'no-store');
      context.header('Vary', 'Cookie', { append: true });
    }
    context.set('catalog', catalog);
    context.set('guestAccess', config.guestAccess);
    context.set('actor', null);
    bindSessionAuth(context, auth);

    if (isApi(path) && !isRead(method)) {
      if (context.req.header('Origin') !== config.origin) {
        throw new PlatformError(403, 'forbidden', 'The request origin is not permitted.');
      }
      if (context.req.header('Content-Type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
        throw new PlatformError(400, 'invalid_request', 'Send a JSON request.');
      }
      return bodyLimit({
        maxSize: requestLimit(path),
        onError: () => { throw new PlatformError(413, 'too_large', 'The request body is too large.'); },
      })(context, next);
    }
    await next();
  });

  app.get('/healthz', async context => {
    const ready = context.req.query('live') !== '1';
    try {
      if (ready) await database().execute(sql`select 1 from public."user" limit 0`);
      return context.json({ status: 'ok', db: 'ok', version });
    } catch (error) {
      log?.({ event: 'readiness_check_failed', code: databaseErrorCode(error) });
      return context.json({ status: 'degraded', db: 'unreachable', version }, 503);
    }
  });
  app.get('/api/config', context => context.json({
    profile: config.profile,
    guestAccess: config.guestAccess,
    providers: config.providers.map(({ id, name, kind }) => ({ id, name, kind })),
    catalogVersion: catalog.generatedFrom,
    ...(config.feedback && { feedbackEnabled: true }),
  }));

  app.use('/api/*', async (context, next) => {
    const { path, method } = context.req;
    const inside = (prefix: string) => path === prefix || path.startsWith(prefix + '/');
    const accountRoute = inside('/api/me');
    const adminRoute = inside('/api/admin');
    const privateAuth = path === '/api/auth/revoke-other-sessions' && method === 'POST';
    const appRoute = !isAuth(path);
    if (appRoute || privateAuth) {
      const db = database();
      context.set('db', db);
      if (context.req.header('Cookie')) context.set('actor', await resolveActor(context, db, auth()));
      if (accountRoute || privateAuth) requireAccount(context);
      if (adminRoute) requireAdmin(context);
      const actor = context.get('actor');
      if (appRoute && actor && !isRead(method)) {
        const category = adminRoute ? 'admin' : path === '/api/me/path-suggestions' ? 'suggestions'
          : path === '/api/me/feedback' ? 'feedback' : 'learning';
        const max = category === 'feedback' ? 4 : category === 'suggestions' ? 12 : 120;
        await consumeWrite(db, actor.id, category, max);
      }
      if (!config.guestAccess && !actor) {
        throw new PlatformError(403, 'guest_access_disabled', 'Sign in to access this deployment.');
      }
    }
    await next();
  });

  app.all('/api/auth/*', context => handleAuth(context, config, auth, oauth));
  app.get('/api/me', context => {
    const { id, name, email, image, isAdmin } = requireAccount(context);
    return context.json({ user: { id, name, email, image }, roles: isAdmin ? ['admin'] : [] });
  });
  app.post('/api/me/feedback', async context => {
    if (!config.feedback) throw new PlatformError(503, 'feedback_unavailable', 'Feedback is unavailable on this site.');
    const input = await parseBody(context, feedbackSubmission);
    if ('courseId' in input) {
      const course = catalog.courses.find(course => course.id === input.courseId);
      if (input.kind === 'lesson-error' && !course?.lessonIds.includes(input.lessonId)) {
        throw new PlatformError(404, 'unknown_lesson', 'Fieldbook couldn’t find this lesson.');
      }
      if (!course) throw new PlatformError(404, 'unknown_course', 'Fieldbook couldn’t find this course.');
    }
    const result = await publishFeedback(context.get('db'), config.feedback, config.origin, input);
    return context.json(result, result.status === 'created' ? 201 : 200);
  });
  for (const router of routers) app.route('/', router);

  app.use('*', async (context, next) => {
    const { path, method } = context.req;
    if (!isRead(method) || isApi(path) || path === '/healthz') return next();
    if (!config.guestAccess) {
      if (path === guestScriptPath) return context.body(guestScript, 200, { 'Content-Type': 'text/javascript; charset=utf-8' });
      const actor = context.req.header('Cookie') ? await resolveActor(context, database(), auth()) : null;
      if (!actor) {
        if (path === '/' || path === '/index.html') return context.html(guestShell);
        throw new PlatformError(403, 'guest_access_disabled', 'Sign in to access this deployment.');
      }
    }
    if (assets) return assets(context, next);
    await next();
  });

  return app;
}

export function databaseErrorCode(error: unknown): string {
  let current = error;
  while (current instanceof Error) {
    const code = 'code' in current ? current.code : undefined;
    if (typeof code === 'string' && /^(08\w{3}|57P0[123]|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN)$/.test(code)) {
      return 'database_unavailable';
    }
    if (['Query read timeout', 'timeout exceeded when trying to connect'].includes(current.message)) {
      return 'database_unavailable';
    }
    if ('statusCode' in current && current.statusCode === 500 && 'body' in current &&
        (current.body as { code?: string })?.code === 'FAILED_TO_GET_SESSION') {
      return 'database_unavailable';
    }
    current = current.cause;
  }
  return 'internal_error';
}

async function consumeWrite(db: Database, userId: string, category: string, max: number) {
  const now = Date.now();
  const cutoff = now - minute;
  const key = `fieldbook:${category}:${userId}`;
  const result = await db.execute(sql`
    insert into rate_limit (id, key, count, last_request)
    values (${crypto.randomUUID()}, ${key}, 1, ${now})
    on conflict (key) do update set
      count = case when rate_limit.last_request <= ${cutoff} then 1 else rate_limit.count + 1 end,
      last_request = greatest(rate_limit.last_request, ${now})
    where rate_limit.last_request <= ${cutoff} or rate_limit.count < ${max}
    returning 1
  `);
  if (!result.rowCount) throw new PlatformError(429, 'rate_limited', 'Too many requests. Try again later.');
}
