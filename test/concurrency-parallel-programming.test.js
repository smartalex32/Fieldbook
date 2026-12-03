import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { assessmentHref, courseHref, createCatalog } from '../src/catalog.js';
import { diagrams } from '../src/courses/concurrency-parallel-programming/content/diagrams.js';
import { jsEventLoop, jsLatestRequest } from '../src/courses/concurrency-parallel-programming/content/examples.js';
import course from '../src/courses/concurrency-parallel-programming/course.js';
import {
  cacheTrace, eventLoopTrace, executionTimeline, lockTrace, occupancy, queueTrace,
  raceTrace, scaling, spanBound,
} from '../src/courses/concurrency-parallel-programming/labs/models.js';

const { courses: [indexed], resolveRoute } = createCatalog([course]);
const units = course.curriculum.flatMap(group => group.units);
const plan = readFileSync(new URL('../docs/concurrency-parallel-programming-course-plan.md', import.meta.url), 'utf8');

test('the standalone curriculum preserves handoff IDs and covers media and assessments', () => {
  assert.equal(indexed.id, 'concurrency-parallel-programming');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(indexed.lessons.length, 18);
  assert.equal(indexed.assessments.size, 25);
  assert.equal(course.capstone.questions.length, 8);
  assert.equal(indexed.overview.minutes, 135 + indexed.lessons.reduce((sum, row) => sum + row.minutes, 0));
  assert.deepEqual(
    indexed.lessons.map(row => row.id),
    [...plan.split('## Outline')[1].split('## Labs')[0].matchAll(/^\| \x60(conc-[a-z-]+)\x60 \|/gm)].map(match => match[1]),
  );
  assert.deepEqual(indexed.lessons.filter(row => row.illustration).map(row => row.id), Object.keys(diagrams));
  assert.deepEqual([...new Set(indexed.lessons.flatMap(row => row.lab ?? []))].sort(), Object.keys(course.labs).sort());
  for (let sourceId = 1; sourceId <= 10; sourceId++) {
    assert.match(plan, new RegExp('CONC-' + String(sourceId).padStart(2, '0') + ' \\|'));
  }
  const seen = new Set();
  for (const lesson of indexed.lessons) {
    assert.ok(lesson.prerequisites?.every(id => seen.has(id)) ?? true, lesson.id);
    assert.ok(lesson.outcome && lesson.intuition && lesson.questions.length && lesson.examples.length, lesson.id);
    assert.equal(lesson.knowledgeCheck.questions.length, 2, lesson.id);
    assert.ok(lesson.knowledgeCheck.questions.every(question => question.lessonId === lesson.id), lesson.id);
    assert.ok(lesson.sources.length && lesson.sources.every(({ url }) => plan.includes(url)), lesson.id);
    if (lesson.lab) assert.ok(lesson.labModelNote && lesson.labPrompt, lesson.id);
    if (lesson.figureAfter) {
      assert.ok(lesson.illustration && lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    }
    seen.add(lesson.id);
  }
  assert.ok(seen.has('conc-mutual-exclusion-primitives'));
  assert.ok(seen.has('conc-races-deadlocks-liveness'));
  for (const unit of units) {
    assert.deepEqual(new Set(unit.assessment.questions.map(q => q.lessonId)), new Set(unit.lessons.map(lesson => lesson.id)));
  }
});

test('direct standalone routes resolve lesson bookmarks, reviews and course resources', () => {
  assert.equal(resolveRoute(courseHref(course)).lesson.id, 'conc-concurrency-vs-parallelism');
  for (const lesson of indexed.lessons) {
    assert.equal(resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
  }
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(resolveRoute(courseHref(course) + '/' + page).page, page);
  }
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    assert.equal(resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
  }
});

test('lesson and linked reference formulas parse under KaTeX', () => {
  for (const lesson of indexed.lessons) {
    for (const { text } of lesson.concepts) {
      for (const [, formula] of text.matchAll(/\$\$([^$]+)\$\$/g)) {
        assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true, displayMode: true }));
      }
    }
  }
  for (const { lessonId, text } of course.reference.equations) {
    assert.ok(indexed.lessonsById.has(lessonId));
    for (const [, display, inline] of text.matchAll(/\\\[([^]*?)\\\]|\\\(([^]*?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, { throwOnError: true, displayMode: Boolean(display) }));
    }
  }
});

test('one core interleaves and overlaps I/O, while two cores can execute concurrently', () => {
  const single = executionTimeline(1);
  const dual = executionTimeline(2);
  assert.deepEqual(single.map(frame => frame.running), [['A'], ['B'], ['A'], ['B'], ['B'], [], ['A']]);
  assert.deepEqual(single.map(frame => frame.waiting), [false, false, false, true, true, true, false]);
  assert.deepEqual(dual.map(frame => frame.running), [['A', 'B'], ['B', 'A'], ['B'], [], [], ['A']]);
  assert.deepEqual(dual.map(frame => frame.waiting), [false, false, true, true, true, false]);
});

test('fixed, scaled, occupancy and work-span models retain their separate baselines', () => {
  const settings = { parallel: 0.9, scaledSerial: 0.1, cores: 16, overhead: 0 };
  const result = scaling(settings);
  assert.ok(Math.abs(result.fixed - 6.4) < 1e-10);
  assert.ok(Math.abs(result.ceiling - 10) < 1e-10);
  assert.equal(result.scaled, 14.5);
  assert.equal(scaling({ ...settings, cores: 1, overhead: 0.05 }).fixed, 1);
  assert.equal(scaling({ ...settings, parallel: 1 }).fixed, 16);
  assert.equal(scaling({ ...settings, parallel: 1 }).ceiling, Infinity);
  assert.equal(scaling({ ...settings, parallel: 0 }).fixed, 1);
  assert.equal(scaling({ ...settings, scaledSerial: 1 }).scaled, 1);
  assert.ok(scaling({ ...settings, cores: 8, overhead: 0.01 }).fixed >
    scaling({ ...settings, overhead: 0.01 }).fixed);
  assert.equal(occupancy(500, 0.04), 20);
  assert.equal(occupancy(0, 0.04), 0);
  assert.deepEqual([1, 2, 4].map(spanBound), [16, 10, 10]);
});

test('split increment loses one update only if both reads precede a write', () => {
  for (const schedule of ['AABB', 'ABAB', 'ABBA', 'BAAB', 'BABA', 'BBAA']) {
    const split = raceTrace(schedule, false);
    assert.equal(split.count, schedule === 'AABB' || schedule === 'BBAA' ? 2 : 1, schedule);
    assert.deepEqual(split.enabled, []);
    assert.equal(raceTrace(schedule, true).count, 2, schedule);
  }
  assert.deepEqual(raceTrace('ABAB', false).steps, ['A reads 0', 'B reads 0', 'A writes 1', 'B writes 1']);
  assert.equal(raceTrace('AA', true).count, 1);
});

test('both wait edges are required and consistent lock ordering eliminates all reachable cycles', () => {
  const contention = lockTrace('ABA', false);
  assert.deepEqual(contention.edges, [{ worker: 'A', blocker: 'B', lock: 'M2' }]);
  assert.equal(contention.deadlock, false);
  const cycle = lockTrace('ABAB', false);
  assert.deepEqual(cycle.edges, [
    { worker: 'A', blocker: 'B', lock: 'M2' },
    { worker: 'B', blocker: 'A', lock: 'M1' },
  ]);
  assert.equal(cycle.deadlock, true);

  function explore(ordered, schedule = '') {
    assert.ok(schedule.length <= 8, 'each of two workers takes at most four enabled steps');
    const state = lockTrace(schedule, ordered);
    if (state.enabled.length) return state.enabled.flatMap(worker => explore(ordered, schedule + worker));
    assert.equal(Boolean(state.owner.M1 || state.owner.M2), state.deadlock, schedule);
    return [state.deadlock];
  }
  assert.deepEqual(new Set(explore(false)), new Set([true, false]));
  assert.deepEqual(new Set(explore(true)), new Set([false]));
  const completed = lockTrace('ABAA', true);
  assert.deepEqual(completed.enabled, ['B']);
  assert.deepEqual(completed.edges, []);
});

test('the event loop model drains even nested microtasks before the timer', () => {
  const expected = ['packet start', 'packet end', 'fulfilled promise', 'next task'];
  assert.deepEqual(eventLoopTrace('default').at(-1).output, expected);
  assert.deepEqual(eventLoopTrace('nested').at(-1).output,
    ['packet start', 'packet end', 'first reaction', 'nested reaction', 'next task']);
  const frames = eventLoopTrace('blocking');
  const parse = frames.filter(frame => frame.active.startsWith('Parse tick'));
  assert.equal(parse.length, 4);
  assert.ok(parse.every(frame => frame.tasks.length === 1 &&
    frame.microtasks.length === 1 && frame.output.length === 1));
  assert.deepEqual(frames.at(-1).output, expected);
});

test('the authored Node examples reproduce task order and reject a stale publication', () => {
  const run = script => execFileSync(process.execPath, ['--input-type=module'], { input: script, encoding: 'utf8' }).trim();
  assert.deepEqual(run(jsEventLoop).split('\n'), eventLoopTrace('default').at(-1).output);
  assert.equal(run(jsLatestRequest), 'south data');
  assert.equal(run(jsLatestRequest.split('// Deferred requests')[0] + `
    const published = [];
    let newest;
    const refresh = latestOnly((station, signal) => {
      if (station === 'north') {
        return new Promise(resolve => signal.addEventListener('abort', () => {
          newest = refresh('west');
          resolve('north');
        }, { once: true }));
      }
      return Promise.resolve(station);
    }, report => published.push(report));
    const oldest = refresh('north');
    await refresh('south');
    await Promise.all([oldest, newest]);
    console.log(published.join(', '));
  `), 'west');
});

test('only alternating writes to a common line invalidate the peer on cold start', () => {
  for (let writes = 0; writes <= 16; writes++) {
    assert.equal(cacheTrace(writes, false).invalidations, Math.max(0, writes - 1));
    assert.equal(cacheTrace(writes, true).invalidations, 0);
  }
  assert.deepEqual(cacheTrace(0, false).states, ['I', 'I']);
  assert.deepEqual(cacheTrace(2, false).states, ['I', 'M']);
  assert.deepEqual(cacheTrace(2, true).states, ['M', 'M']);
});

test('bounded queues conserve offers and admitted work, including the capstone fixture', () => {
  for (const capacity of [1, 8, 16]) {
    for (const offered of [0, 6, 12]) {
      for (const service of [0, 4, 12]) {
        const trace = queueTrace({ capacity, offered, service, seconds: 8 });
        let prior = 0;
        for (const row of trace) {
          assert.ok(row.queued >= 0 && row.queued <= capacity);
          assert.equal(row.admitted + row.rejected, offered);
          assert.equal(row.queued, prior + row.admitted - row.completed);
          prior = row.queued;
        }
      }
    }
  }
  const fixture = queueTrace({ capacity: 8, offered: 6, service: 4, seconds: 8 });
  const totals = ['admitted', 'completed', 'rejected'].map(key => fixture.reduce((sum, row) => sum + row[key], 0));
  assert.deepEqual(totals, [36, 28, 12]);
  assert.equal(fixture.at(-1).queued, 8);
});
