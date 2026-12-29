import assert from 'node:assert/strict';
import test from 'node:test';
import { checkPublicSite } from '../scripts/check-public-site.mjs';

const ready = { '/healthz': [200, '{"status":"ok","db":"ok"}'], '/': [200, '<div id="root"></div>'] };
const check = pages => checkPublicSite('https://site.test', {
  attempts: 2, pause: 0,
  fetchPage: async url => { const [status, body] = pages[new URL(url).pathname]; return new Response(body, { status }); },
});

test('a healthy site passes', async () => assert.deepEqual(await check(ready), []));

test('a Cloudflare refusal is reported without failing the deploy', async () => {
  assert.deepEqual(await check({ '/healthz': [403, 'challenge'], '/': [403, 'challenge'] }), ['/healthz', '/']);
  await assert.rejects(check({ '/healthz': [403, 'challenge'], '/': [500, ''] }), /\/ answered 500/);
});

test('an unhealthy app still fails the deploy', async () => {
  await assert.rejects(check({ ...ready, '/healthz': [503, '{"status":"degraded","db":"unreachable"}'] }), /answered 503/);
  await assert.rejects(check({ ...ready, '/healthz': [200, '{"status":"ok","db":"unreachable"}'] }), /expected content/);
  await assert.rejects(check({ ...ready, '/healthz': [200, '<html>'] }), /could not be read/);
  await assert.rejects(check({ ...ready, '/': [200, 'empty'] }), /expected content/);
});

test('a brief failure is tried again', async () => {
  let calls = 0;
  const blocked = await checkPublicSite('https://site.test', {
    pause: 0,
    fetchPage: async url => {
      calls += 1;
      if (calls === 1) throw new Error('connection reset');
      const [status, body] = ready[new URL(url).pathname];
      return new Response(body, { status });
    },
  });
  assert.deepEqual([blocked, calls], [[], 3]);
});
