import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import writing from '../src/courses/technical-writing-communication/course.js';
import { elapsedLabel, expectedIds, runs } from '../src/courses/technical-writing-communication/content/parkline.js';
import {
  gateVerdict, judgeRun, lowestPlausible, pilotGate, readNote, shareDown, shareTheLink, treatMissing, verdictFor,
} from '../src/courses/technical-writing-communication/labs/models.js';
import { revisionCase, summariseRun, timingClass } from '../src/courses/technical-writing-communication/labs/revision-model.js';

const plan = readFileSync(new URL('../docs/technical-writing-communication-course-plan.md', import.meta.url), 'utf8');

test('technical writing follows the planned units and resolves its preparation links', () => {
  const catalog = createCatalog([...definitions.filter(course => course.id !== writing.id), writing]);
  const course = catalog.coursesById.get(writing.id);
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const coveredLessons = [...outline.matchAll(/^\| `([a-z-]+)` ·/gm)].map(([, id]) => id);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), coveredLessons);
  assert.equal(course.lessons.reduce((total, lesson) => total + lesson.minutes, 0), writing.overview.minutes);
  assert.equal(course.overview.discipline, 'technical-leadership');
  assert.equal(catalog.resolveRoute('#course/' + writing.id).lesson.id, 'writing-for-a-decision');

  const known = new Set();
  const registeredLabs = new Set(Object.keys(writing.labs));
  for (const unit of writing.curriculum.flatMap(group => group.units)) {
    const [intro, firstPractice] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    assert.ok(firstPractice.prerequisites.includes(intro.id));
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));

    for (const lesson of unit.lessons) {
      assert.ok(lesson.sources.length > 0, lesson.id);
      for (const ref of lesson.sources) assert.ok(plan.includes(ref.url), ref.url);
      for (const prerequisite of lesson.prerequisites ?? []) assert.ok(known.has(prerequisite), lesson.id);
      for (const [, courseId, lessonId] of (lesson.relevance ?? '').matchAll(/#course\/([^/]+)\/([a-z\d-]+)/g)) {
        assert.equal(catalog.resolveRoute(`#course/${courseId}/${lessonId}`).lesson.id, lessonId);
      }
      if (lesson.lab) assert.ok(registeredLabs.delete(lesson.lab));
      known.add(lesson.id);
    }
  }
  assert.equal(registeredLabs.size, 0);

  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const line of coverage.split('\n').filter(line => line.startsWith('|'))) {
    const destinations = line.split('|')[3];
    for (const [id] of destinations.matchAll(/\b[a-z]+(?:-[a-z]+){2,}\b/g)) {
      assert.ok(known.has(id), 'Coverage destination ' + id);
    }
  }
});

test('Parkline classifies inclusive bounds and preserves absent measurements', () => {
  assert.deepEqual([19, 20, 21, 22, null].map(timingClass), ['timely', 'unresolved', 'unresolved', 'late', 'absent']);
  assert.equal(elapsedLabel(null), 'No ack by 30 s');
  const expected = [
    { timely: 2, late: 2, unresolved: 0, absent: 0 },
    { timely: 4, late: 0, unresolved: 0, absent: 0 },
    { timely: 2, late: 0, unresolved: 1, absent: 1 },
  ];
  for (const [index, run] of Object.values(runs).entries()) {
    assert.equal(run.elapsed.length, expectedIds.length);
    assert.deepEqual(summariseRun(run), expected[index]);
  }
  assert.deepEqual(summariseRun({ elapsed: [13, 18, 21, 28] }), { timely: 2, late: 1, unresolved: 1, absent: 0 });
  assert.deepEqual(summariseRun({ elapsed: [11, 16, 19, 20] }), { timely: 3, late: 0, unresolved: 1, absent: 0 });
});

test('the revision task changes the supported scope and requested action', () => {
  const normal = revisionCase('normal', 'verifier');
  const busy = revisionCase('busy', 'verifier');
  const sponsor = revisionCase('busy', 'sponsor');
  assert.deepEqual(normal.runs, [runs.baseline, runs.normal]);
  assert.deepEqual(busy.runs, [runs.baseline, runs.normal, runs.busy]);
  assert.match(busy.result, /ID 43 spans 19–21 s.*ID 44 has no acknowledgement/);
  assert.match(busy.example, /no busy-load baseline/);
  assert.equal(sponsor.result, busy.result);
  assert.match(sponsor.example, /^Approve matched busy-load bench tests/);
  assert.notDeepEqual(sponsor.choices, busy.choices);
});

test('a reader reaches an action only when the words before it fit the time', () => {
  const lines = [{ words: 20 }, { words: 20 }, { words: 20, action: true }];
  assert.deepEqual(readNote({ lines, actionAt: 1, seconds: 5 }).read.map(line => line.share), [1, 0, 0]);
  assert.equal(readNote({ lines, actionAt: 3, seconds: 14 }).reached, false);
  assert.equal(readNote({ lines, actionAt: 3, seconds: 15 }).reached, true);
  assert.equal(readNote({ lines, actionAt: 2, seconds: 15 }).needed, 10);
});

test('one run passes or fails with the wording of the requirement', () => {
  assert.equal(judgeRun({ stop: 'sent', count: 'every' }).passes, true);
  assert.equal(judgeRun({ stop: 'logged', count: 'average' }).judged, 18);
  assert.equal(judgeRun({ stop: 'logged', count: 'average' }).passes, true);
  assert.equal(judgeRun({ stop: 'logged', count: 'every' }).passes, false);
  assert.deepEqual(judgeRun({ stop: 'logged', count: 'every' }).times, runs.baseline.elapsed);
});

test('the order of sending trades recovery against the wait of new readings', () => {
  const traffic = { backlog: 4, sendTime: 3, liveEvery: 5 };
  const oldFirst = shareTheLink({ ...traffic, first: 'old' });
  const liveFirst = shareTheLink({ ...traffic, first: 'live' });
  assert.deepEqual([oldFirst.recovered, oldFirst.longestLive], [12, 15]);
  assert.deepEqual([liveFirst.recovered, liveFirst.longestLive], [27, 5]);
  assert.equal(shareTheLink({ ...traffic, sendTime: 5, liveEvery: 3, first: 'live' }).recovered, null);
  for (const { sends } of [oldFirst, liveFirst]) assert.ok(sends.every((send, k) => send.from >= send.ready && (!k || send.from >= sends[k - 1].to)));
});

test('each treatment of a missing time gives a different average', () => {
  const average = way => treatMissing(runs.busy.elapsed, way).average;
  assert.ok(Math.abs(average('drop') - 49 / 3) < 1e-9);
  assert.equal(average('zero'), 12.25);
  assert.equal(average('end'), 19.75);
  assert.equal(average('show'), null);
});

test('the deadline and pilot gate use the same inclusive rule as the case', () => {
  for (const time of [9, 19, 20, 21, 22]) assert.equal(verdictFor({ time, bound: 1 }).verdict, timingClass(time));
  assert.equal(verdictFor({ time: 20, bound: 0 }).verdict, 'timely');
  const ready = { slowest: 19, liveDelay: 7, liveLimit: 8, bound: 1, done: 3, planned: 3 };
  assert.equal(pilotGate(ready).open, true);
  assert.deepEqual(pilotGate({ ...ready, slowest: 20, liveDelay: 8, done: 2 }).reasons, ['recovery', 'live', 'coverage']);
  // A limit raised after the result does not open the gate. The same limit agreed before the runs does.
  assert.deepEqual(pilotGate({ ...ready, liveDelay: 8, liveLimit: 9, agreedLimit: 8 }).reasons, ['limit']);
  assert.equal(pilotGate({ ...ready, liveDelay: 8, liveLimit: 9, agreedLimit: 9 }).open, true);
  const said = change => { const state = { ...ready, ...change }; return gateVerdict({ ...pilotGate(state), done: state.done }); };
  assert.equal(said({}), 'the gate opens');
  assert.equal(said({ liveDelay: 8, liveLimit: 9, agreedLimit: 8 }), 'limit raised after the result: agree it first, then test again');
  assert.equal(said({ slowest: 28, liveLimit: 20, agreedLimit: 8, done: 2 }), 'limit raised after the result, and stopped by an outage reading and the number of runs');
  assert.deepEqual(pilotGate({ ...ready, done: 0 }), { recovery: 'none', live: 'none', reasons: ['coverage'], open: false });
});

test('a clean record of four still allows a low success rate', () => {
  assert.equal(Math.round(lowestPlausible(4) * 100), 47);
  assert.ok(lowestPlausible(58) < 0.95 && lowestPlausible(59) > 0.95);
  // The printed share says 95% only from the point where the answer turns to yes.
  assert.deepEqual([4, 54, 58, 59].map(trials => shareDown(lowestPlausible(trials))), ['47.2%', '94.6%', '94.9%', '95.0%']);
});
