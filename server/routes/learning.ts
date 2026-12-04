import { Hono } from 'hono';
import { z } from 'zod';
import {
  assessmentHistoryQuery, importProgress, learningBatch, resetLearning, writePreferences,
} from '../../shared/contracts/learning.ts';
import { parseBody, parseValue, requireAccount, requireFresh, type PlatformContext, type PlatformEnv } from '../http.ts';
import { deleteAccount, exportAccount, getPreferences, putPreferences } from '../services/account-data.ts';
import { mergePortableProgress } from '../services/learning-import.ts';
import { readAttemptPage, readSnapshot } from '../services/learning-read.ts';
import { applyOperations, resetProgress } from '../services/learning.ts';

const deleteRequest = z.strictObject({ confirm: z.literal('delete') });

function matchesETag(header: string | undefined, etag: string): boolean {
  return header?.split(',').some(tag => {
    const value = tag.trim();
    return value === '*' || value === etag || value === `W/${etag}`;
  }) ?? false;
}

export function createLearningRoutes({
  clearSessionCookies,
}: {
  clearSessionCookies: (context: PlatformContext) => Promise<Headers>;
}): Hono<PlatformEnv> {
  const routes = new Hono<PlatformEnv>();

  routes.get('/api/me/learning', async context => {
    const { id } = requireAccount(context);
    const data = await readSnapshot(context.get('db'), id, context.get('catalog'));
    context.header('ETag', data.etag);
    if (matchesETag(context.req.header('If-None-Match'), data.etag)) return context.body(null, 304);
    return context.json(data);
  });

  routes.post('/api/me/learning/ops', async context => {
    const { id } = requireAccount(context);
    const { ops } = await parseBody(context, learningBatch);
    const result = await applyOperations(context.get('db'), id, context.get('catalog'), ops);
    return context.json(result);
  });

  routes.post('/api/me/learning/reset', async context => {
    const { id } = requireAccount(context);
    const input = await parseBody(context, resetLearning);
    return context.json(await resetProgress(context.get('db'), id, context.get('catalog'), input));
  });

  routes.get('/api/me/assessment-attempts', async context => {
    const { id } = requireAccount(context);
    const query = parseValue(context.req.query(), assessmentHistoryQuery);
    return context.json(await readAttemptPage(context.get('db'), id, context.get('catalog'), query));
  });

  routes.post('/api/me/learning/import', async context => {
    const { id } = requireAccount(context);
    const input = await parseBody(context, importProgress);
    return context.json(await mergePortableProgress(context.get('db'), id, context.get('catalog'), input));
  });

  routes.get('/api/me/preferences', async context => {
    const { id } = requireAccount(context);
    return context.json(await getPreferences(context.get('db'), id));
  });

  routes.put('/api/me/preferences', async context => {
    const { id } = requireAccount(context);
    const input = await parseBody(context, writePreferences);
    return context.json(await putPreferences(context.get('db'), id, input));
  });

  routes.get('/api/me/export', async context => {
    const actor = requireAccount(context);
    requireFresh(actor);
    const data = await exportAccount(context.get('db'), actor.id, context.get('catalog'));
    context.header('Content-Disposition', 'attachment; filename="fieldbook-account.json"');
    return context.json(data);
  });

  routes.delete('/api/me', async context => {
    const actor = requireAccount(context);
    requireFresh(actor);
    await parseBody(context, deleteRequest);
    await deleteAccount(context.get('db'), actor.id);
    for (const cookie of (await clearSessionCookies(context)).getSetCookie()) {
      context.header('Set-Cookie', cookie, { append: true });
    }
    return context.body(null, 204);
  });

  return routes;
}
