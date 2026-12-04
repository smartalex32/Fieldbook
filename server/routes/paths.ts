import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import { slug } from '../../shared/contracts/common.ts';
import { pathExport, pathStatus, pathVersion, pathWrite, suggestionStatus, suggestionWrite, updatePath } from '../../shared/contracts/paths.ts';
import { parseBody, parseValue, PlatformError, requireAccount, requireAdmin } from '../http.ts';
import type { PlatformContext, PlatformEnv } from '../http.ts';
import * as paths from '../services/paths.ts';
import * as suggestions from '../services/suggestions.ts';

const id = z.uuid();
const exportIds = z.array(id).min(1).max(100);
const pathBodyLimit = (maxSize: number) => bodyLimit({
  maxSize,
  onError: () => { throw new PlatformError(413, 'too_large', 'The request body is too large.'); },
});
const writeLimit = pathBodyLimit(32 * 1024);
const importLimit = pathBodyLimit(4 * 1024 * 1024);

function requireBrowsing(context: PlatformContext) {
  if (!context.get('actor') && !context.get('guestAccess')) {
    throw new PlatformError(403, 'guest_access_disabled', 'Sign in to browse learning paths.');
  }
}

function availableCourses(context: PlatformContext) {
  return paths.catalogCourseIds(context.get('catalog'));
}

async function parsePathBody<T>(context: PlatformContext, schema: z.ZodType<T>): Promise<T> {
  try {
    return await parseBody(context, schema);
  } catch (error) {
    // The shared schemas identify these semantic errors as refinements.
    if (error instanceof PlatformError && Array.isArray(error.details)) {
      if (error.details.some(issue => issue.message === 'A course can appear only once')) {
        throw new PlatformError(422, 'duplicate_course', 'A course can appear only once.', error.details);
      }
      if (error.details.some(issue => issue.message === 'Choose at least one course')) {
        throw new PlatformError(422, 'empty_path', 'Choose at least one course.', error.details);
      }
    }
    throw error;
  }
}

function validateText({ name, description }: { name: string; description: string }) {
  // PostgreSQL text cannot store a NUL.
  for (const [field, value] of Object.entries({ name, description })) {
    if (value.includes('\0')) {
      throw new PlatformError(400, 'invalid_request', 'Check the request fields.', [
        { path: [field], message: 'Text cannot contain a null character.' },
      ]);
    }
  }
}

export function createPathRoutes(): Hono<PlatformEnv> {
  const routes = new Hono<PlatformEnv>();

  routes.get('/api/paths', async context => {
    requireBrowsing(context);
    const result = await paths.listPublishedPaths(context.get('db'), availableCourses(context));
    return context.json({ paths: result });
  });

  routes.get('/api/paths/:slug', async context => {
    requireBrowsing(context);
    const path = await paths.getPublishedPath(context.get('db'), availableCourses(context), parseValue(context.req.param('slug'), slug));
    return context.json(path);
  });

  routes.get('/api/me/saved-paths', async context => {
    const actor = requireAccount(context);
    return context.json({ pathIds: await paths.listSavedPaths(context.get('db'), actor.id) });
  });

  routes.put('/api/me/saved-paths/:pathId', async context => {
    const actor = requireAccount(context);
    await paths.savePath(context.get('db'), actor.id, parseValue(context.req.param('pathId'), id));
    return context.body(null, 204);
  });

  routes.delete('/api/me/saved-paths/:pathId', async context => {
    const actor = requireAccount(context);
    await paths.unsavePath(context.get('db'), actor.id, parseValue(context.req.param('pathId'), id));
    return context.body(null, 204);
  });

  routes.get('/api/me/path-suggestions', async context => {
    const actor = requireAccount(context);
    return context.json({ suggestions: await suggestions.listOwnSuggestions(context.get('db'), actor.id) });
  });

  routes.post('/api/me/path-suggestions', writeLimit, async context => {
    const actor = requireAccount(context);
    const input = await parsePathBody(context, suggestionWrite);
    validateText(input);
    const result = await suggestions.submitSuggestion(context.get('db'), availableCourses(context), actor.id, input);
    return context.json(result, 201);
  });

  routes.get('/api/admin/paths', async context => {
    requireAdmin(context);
    const status = parseValue(context.req.query('status'), pathStatus.optional());
    return context.json({ paths: await paths.listAdminPaths(context.get('db'), availableCourses(context), status) });
  });

  routes.post('/api/admin/paths', writeLimit, async context => {
    const actor = requireAdmin(context);
    const input = await parsePathBody(context, pathWrite);
    validateText(input);
    return context.json(await paths.createPath(context.get('db'), availableCourses(context), actor.id, input), 201);
  });

  routes.get('/api/admin/paths/export', async context => {
    requireAdmin(context);
    const query = context.req.query('ids');
    const ids = query === undefined ? undefined : [...new Set(parseValue(query.split(','), exportIds).map(value => value.toLowerCase()))];
    return context.json(await paths.exportPaths(context.get('db'), ids));
  });

  routes.post('/api/admin/paths/import', importLimit, async context => {
    const actor = requireAdmin(context);
    const input = await parsePathBody(context, pathExport);
    input.paths.forEach(validateText);
    return context.json(await paths.importPaths(context.get('db'), availableCourses(context), actor.id, input), 201);
  });

  routes.get('/api/admin/paths/:id', async context => {
    requireAdmin(context);
    const pathId = parseValue(context.req.param('id'), id);
    return context.json(await paths.getAdminPath(context.get('db'), availableCourses(context), pathId));
  });

  routes.put('/api/admin/paths/:id', writeLimit, async context => {
    const actor = requireAdmin(context);
    const pathId = parseValue(context.req.param('id'), id);
    const input = await parsePathBody(context, updatePath);
    validateText(input);
    return context.json(await paths.updatePath(context.get('db'), availableCourses(context), actor.id, pathId, input));
  });

  for (const action of ['publish', 'archive', 'unarchive'] as const) {
    routes.post(`/api/admin/paths/:id/${action}`, writeLimit, async context => {
      const actor = requireAdmin(context);
      const pathId = parseValue(context.req.param('id'), id);
      const { version } = await parseBody(context, pathVersion);
      return context.json(await paths.transitionPath(context.get('db'), availableCourses(context), actor.id, pathId, version, action));
    });
  }

  routes.post('/api/admin/paths/:id/duplicate', async context => {
    const actor = requireAdmin(context);
    const pathId = parseValue(context.req.param('id'), id);
    return context.json(await paths.duplicatePath(context.get('db'), availableCourses(context), actor.id, pathId), 201);
  });

  routes.get('/api/admin/suggestions', async context => {
    requireAdmin(context);
    const status = parseValue(context.req.query('status'), suggestionStatus.optional());
    return context.json({ suggestions: await suggestions.listAdminSuggestions(context.get('db'), status) });
  });

  routes.post('/api/admin/suggestions/:id/dismiss', async context => {
    const actor = requireAdmin(context);
    await suggestions.dismissSuggestion(context.get('db'), actor.id, parseValue(context.req.param('id'), id));
    return context.body(null, 204);
  });

  routes.post('/api/admin/suggestions/:id/convert', async context => {
    const actor = requireAdmin(context);
    const suggestionId = parseValue(context.req.param('id'), id);
    return context.json(await suggestions.convertSuggestion(context.get('db'), availableCourses(context), actor.id, suggestionId), 201);
  });

  return routes;
}
