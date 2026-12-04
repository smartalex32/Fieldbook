import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import { createApi } from '../src/api/client.js';
import { createGuestStore, exportProgress } from '../src/learning-store/guest.js';
import { clearAccountStorage, createAccountStore } from '../src/learning-store/account.js';

class MemoryStorage {
  values = new Map();
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
  removeItem(key) { this.values.delete(key); }
}

const course = catalog.coursesById.get('radar');
const [lesson] = course.lessons;
const time = '2026-12-04T00:00:00.000Z';

test('portable guest progress keeps legacy Radar completion and merges by published course and lesson ID', () => {
  const storage = new MemoryStorage();
  storage.setItem('radar-fieldbook-progress', JSON.stringify([lesson.id]));
  const guest = createGuestStore(storage, catalog);
  const exported = exportProgress(guest.getSnapshot());
  assert.deepEqual(exported.completion.radar, [lesson.id]);

  const other = createGuestStore(new MemoryStorage(), catalog);
  other.importProgress({ ...exported, completion: { radar: [lesson.id, 'removed-lesson'] } });
  assert.deepEqual(other.getSnapshot().progress.radar, [lesson.id]);
});

test('a static host fallback leaves the guest catalog independent of the API', async () => {
  const api = createApi(async () => new Response('<!doctype html>', { headers: { 'content-type': 'text/html' } }));
  assert.equal(await api.config(), null);
});

test('queued operations remain isolated by account and use the session guard header', async () => {
  const storage = new MemoryStorage();
  const requests = [];
  const api = createApi(async (path, options) => {
    requests.push([path, options.headers.get('x-fieldbook-account')]);
    const data = {
      etag: '"v1"',
      courses: { radar: { epoch: 0, completed: [], latest: {} } },
    };
    return Response.json(data);
  });
  const first = createAccountStore({ storage, api, accountId: 'first', catalog });
  const second = createAccountStore({ storage, api, accountId: 'second', catalog });
  try {
    await first.flush();
    first.setComplete('radar', lesson.id, true);
    assert.deepEqual(first.getSnapshot().progress.radar, [lesson.id]);
    assert.equal(second.getSnapshot().progress.radar, undefined);
    assert.equal(second.pendingCount(), 0);
    await second.flush();
    assert.deepEqual(requests, [['/api/me/learning', 'first'], ['/api/me/learning', 'second']]);

    clearAccountStorage(storage, 'first');
    assert.equal(first.pendingCount(), 0);
    assert.ok(storage.getItem('fieldbook-account-v1:second'));
  } finally {
    first.dispose();
    second.dispose();
  }
});

test('a stale epoch discards the acknowledged operation and explains the remote reset', async () => {
  const storage = new MemoryStorage();
  const current = { radar: { epoch: 3, completed: [], latest: {} } };
  const updated = { radar: { epoch: 4, completed: [], latest: {} } };
  let epoch = 3;
  const api = {
    async request(path, { body } = {}) {
      if (path.endsWith('/ops')) {
        const [op] = body.ops;
        assert.equal(op.epoch, 3);
        epoch = 4;
        return { results: [{ opId: op.opId, status: 'stale_epoch' }] };
      }
      return { etag: '"v' + epoch + '"', courses: epoch === 3 ? current : updated };
    },
  };
  const store = createAccountStore({ storage, api, accountId: 'learner', catalog, clock: () => new Date(time) });
  try {
    await store.flush();
    store.setComplete('radar', lesson.id, true);
    assert.equal(await store.flush(), true);
    assert.equal(store.getSnapshot().sync, 'attention');
    assert.match(store.getSnapshot().notice, /reset on another device/);
    assert.deepEqual(store.getSnapshot().progress.radar, []);
    assert.equal(store.pendingCount(), 0);
  } finally {
    store.dispose();
  }
});

test('a changed user cookie pauses synchronization without moving work into another account', async () => {
  const storage = new MemoryStorage();
  let changed = false;
  const api = createApi(async () => Response.json(
    { error: { code: 'account_changed', message: 'The active account changed.' } }, { status: 409 },
  ));
  const store = createAccountStore({ storage, api, accountId: 'prior', catalog, onSessionChanged: () => { changed = true; } });
  try {
    store.setComplete('radar', lesson.id, true);
    assert.equal(await store.flush(), false);
    assert.equal(changed, true);
    assert.equal(store.pendingCount(), 1);
  } finally {
    store.dispose();
  }
});
