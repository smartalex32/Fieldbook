import { learningOperation, operationResult, snapshot } from '../../shared/contracts/learning.ts';
import { matchingKeys, readJSON, removeValue, writeJSON } from './storage.js';

const emptySnapshot = { etag: '', courses: {} };
const accountKey = id => 'fieldbook-account-v1:' + encodeURIComponent(id);
const outboxKey = id => 'fieldbook-outbox-v1:' + encodeURIComponent(id) + ':';
const retryLimit = 300_000;

export function clearAccountSnapshot(storage, accountId) {
  removeValue(storage, accountKey(accountId));
}

export function clearAccountStorage(storage, accountId) {
  clearAccountSnapshot(storage, accountId);
  for (const key of matchingKeys(storage, outboxKey(accountId))) removeValue(storage, key);
}

function readSnapshot(storage, accountId) {
  const parsed = snapshot.safeParse(readJSON(storage, accountKey(accountId)));
  return parsed.success ? parsed.data : null;
}

function localView(latest, pending, catalog) {
  const progress = {};
  const records = {};
  for (const [courseId, data] of Object.entries(latest.courses)) {
    const course = catalog.coursesById.get(courseId);
    if (!course) continue;
    progress[courseId] = data.completed.map(item => item.lessonId).filter(id => course.lessonsById.has(id));
    const scores = Object.fromEntries(Object.entries(data.latest).flatMap(([id, attempt]) => {
      const assessment = course.assessments.get(id);
      if (!assessment || (assessment.revision ?? 1) !== attempt.revision) return [];
      const { correct, total, revision } = attempt;
      return [[id, { correct, total, revision }]];
    }));
    records[courseId] = {
      lastLesson: course.lessonsById.has(data.lastLessonId) ? data.lastLessonId : undefined,
      scores,
    };
  }
  for (const operation of pending) {
    const { courseId, epoch, type } = operation;
    if (!catalog.coursesById.has(courseId) || epoch !== (latest.courses[courseId]?.epoch ?? 0)) continue;
    if (type === 'lesson.set') {
      const completed = new Set(progress[courseId]);
      if (operation.completed) completed.add(operation.lessonId);
      else completed.delete(operation.lessonId);
      progress[courseId] = [...completed];
    } else if (type === 'course.visit') {
      records[courseId] = { ...records[courseId], lastLesson: operation.lessonId };
    } else {
      const { assessmentId, correct, total, revision } = operation;
      const current = catalog.coursesById.get(courseId).assessments.get(assessmentId);
      if (!current || (current.revision ?? 1) !== revision) continue;
      const record = records[courseId];
      records[courseId] = { ...record, scores: { ...record?.scores, [assessmentId]: { correct, total, revision } } };
    }
  }
  return { progress, records };
}

export function createAccountStore({
  accountId, storage, catalog, api, onSessionChanged = () => {},
  clock = () => new Date(), id = () => crypto.randomUUID(), random = Math.random,
}) {
  const cacheKey = accountKey(accountId);
  const prefix = outboxKey(accountId);
  const listeners = new Set();
  const volatile = new Map();
  const controller = new AbortController();
  let latest = readSnapshot(storage, accountId) ?? emptySnapshot;
  let status = latest === emptySnapshot ? 'loading' : 'saved';
  let notice = '';
  let timer;
  let transmitting;
  let retry = 1_000;
  let lastIntentTime = 0;
  let refresh = 0;
  let disposed = false;
  let view;

  function pending() {
    const operations = new Map(volatile);
    for (const key of matchingKeys(storage, prefix)) {
      const parsed = learningOperation.safeParse(readJSON(storage, key));
      if (parsed.success && key === prefix + parsed.data.opId) operations.set(parsed.data.opId, parsed.data);
    }
    return [...operations.values()].sort((a, b) =>
      Date.parse(a.occurredAt) - Date.parse(b.occurredAt) || a.opId.localeCompare(b.opId));
  }

  function publish(nextStatus = status) {
    status = nextStatus;
    view = {
      ...localView(latest, pending(), catalog),
      snapshot: latest,
      sync: status,
      notice,
    };
    for (const listener of listeners) listener();
  }

  function remove(opId) {
    volatile.delete(opId);
    removeValue(storage, prefix + opId);
  }

  function network(path, options = {}) {
    return api.request(path, { ...options, accountId, signal: controller.signal });
  }

  async function hydrate() {
    const sequence = ++refresh;
    const headers = latest.etag ? { 'If-None-Match': latest.etag } : undefined;
    const data = await network('/api/me/learning', { headers });
    if (disposed || sequence !== refresh || data === null) return;
    latest = snapshot.parse(data);
    writeJSON(storage, cacheKey, latest);
  }

  function schedule(delay) {
    if (disposed) return;
    clearTimeout(timer);
    timer = setTimeout(() => void flush(), delay);
  }

  function queue(operation) {
    if (disposed) return;
    lastIntentTime = Math.max(clock().getTime(), lastIntentTime + 1);
    const next = learningOperation.parse({
      ...operation,
      opId: id(),
      occurredAt: new Date(lastIntentTime).toISOString(),
      epoch: latest.courses[operation.courseId]?.epoch ?? 0,
    });
    if (!writeJSON(storage, prefix + next.opId, next)) volatile.set(next.opId, next);
    notice = '';
    publish('saving');
    schedule(2_000);
  }

  function flush() {
    if (transmitting) return transmitting;
    if (disposed) return Promise.resolve(false);
    clearTimeout(timer);
    transmitting = (async () => {
      const operations = pending().slice(0, 100);
      try {
        if (operations.length) {
          const { results } = await network('/api/me/learning/ops', { method: 'POST', body: { ops: operations } });
          if (disposed) return false;
          await hydrate();
          if (disposed) return false;
          let discarded = 0;
          let reset = 0;
          let expired = 0;
          let limited = 0;
          const submitted = new Set(operations.map(item => item.opId));
          const acknowledgments = results.map(item => operationResult.parse(item));
          for (const result of acknowledgments) {
            if (!submitted.delete(result.opId)) throw new Error('Unexpected learning operation response.');
          }
          if (submitted.size) throw new Error('Incomplete learning operation response.');
          for (const result of acknowledgments) {
            if (result.status === 'stale_epoch') reset += 1;
            if (result.reason === 'expired') expired += 1;
            else if (result.reason === 'attempt_limit') limited += 1;
            else if (result.status === 'rejected') discarded += 1;
            remove(result.opId);
          }
          if (reset) notice = 'Some changes were skipped because progress was reset on another device.';
          else if (expired) notice = 'Some learning changes were older than the 30-day offline window and were skipped.';
          else if (limited) notice = 'Your account reached the practice history limit. Existing results are still available.';
          else if (discarded) notice = 'Some learning changes could not be saved. The current record has been refreshed.';
        } else {
          await hydrate();
          if (disposed) return false;
        }
        retry = 1_000;
        const remaining = pending().length;
        publish(notice ? 'attention' : remaining ? 'saving' : 'saved');
        if (remaining) schedule(0);
        return !remaining;
      } catch (error) {
        if (disposed) return false;
        if (error.status === 401 || error.code === 'account_changed') {
          onSessionChanged();
          return false;
        }
        if (error.status >= 400 && error.status < 500 && ![408, 429].includes(error.status)) {
          notice = 'Fieldbook couldn’t apply these changes. Your local changes are still available.';
          publish('attention');
          return false;
        }
        publish('offline');
        schedule(Math.min(retryLimit, retry * (0.75 + random() * 0.5)));
        retry = Math.min(retryLimit, retry * 2);
        return false;
      }
    })().finally(() => { transmitting = undefined; });
    return transmitting;
  }

  async function importProgress(progress) {
    const courses = new Set([
      ...Object.keys(progress.completion), ...Object.keys(progress.resume), ...Object.keys(progress.latestScores),
    ]);
    const epochs = Object.fromEntries([...courses].map(courseId => [courseId, latest.courses[courseId]?.epoch ?? 0]));
    const result = await network('/api/me/learning/import', { method: 'POST', body: { progress, epochs } });
    await hydrate();
    if (!disposed) publish(pending().length ? 'saving' : 'saved');
    return result;
  }

  publish();
  return {
    getSnapshot: () => view,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    visit(courseId, lessonId) {
      if (view.records[courseId]?.lastLesson !== lessonId) queue({ type: 'course.visit', courseId, lessonId });
    },
    setComplete(courseId, lessonId, completed) {
      queue({ type: 'lesson.set', courseId, lessonId, completed });
    },
    saveScore(courseId, assessmentId, score, answers) {
      queue({ type: 'assessment.submit', courseId, assessmentId, ...score, answers, attemptId: id() });
    },
    importProgress,
    async reset(scope) {
      await network('/api/me/learning/reset', { method: 'POST', body: scope });
      if (disposed) return;
      for (const operation of pending()) {
        if (scope.scope === 'all' || operation.courseId === scope.courseId) remove(operation.opId);
      }
      await hydrate();
      if (!disposed) publish('saved');
    },
    flush,
    pendingCount: () => pending().length,
    storageChanged(key) {
      if (key === cacheKey) {
        const updated = readSnapshot(storage, accountId);
        if (!updated) return;
        latest = updated;
        publish();
      }
      if (key?.startsWith(prefix)) {
        const remaining = pending().length;
        publish(remaining ? 'saving' : status);
        if (remaining && !transmitting) schedule(2_000);
      }
    },
    dispose() {
      disposed = true;
      controller.abort();
      clearTimeout(timer);
      volatile.clear();
      listeners.clear();
    },
  };
}
