import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/distributed-systems/course.js';
import { diagrams } from '../src/courses/distributed-systems/content/diagrams.js';
import {
  capacityHistory, clockHistory, compareVectors, electionHistory, exchangeHistory, replicaHistory, replicaMajority,
} from '../src/courses/distributed-systems/labs/models.js';

const { courses: [indexed] } = indexCatalog([course]);
const lessons = indexed.lessons;
const units = course.curriculum.flatMap(group => group.units);

test('the standalone course has linked practice, assessments and media in prerequisite order', () => {
  assert.equal(indexed.id, 'distributed-systems');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 8);
  assert.equal(lessons.length, 24);
  assert.equal(indexed.assessments.size, 33);
  assert.equal(lessons.reduce((minutes, lesson) => minutes + lesson.minutes, 120), course.overview.minutes);
  assert.deepEqual(Object.keys(course.labs), lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab));
  assert.deepEqual(Object.keys(diagrams), lessons.filter(lesson => lesson.figureAfter).map(lesson => lesson.id));

  const seen = new Set();
  for (const lesson of lessons) {
    assert.ok(lesson.prerequisites?.every(id => seen.has(id)) ?? true, lesson.id);
    assert.equal(lesson.questions.length, 2, lesson.id);
    assert.equal(lesson.examples.length, 1, lesson.id);
    assert.ok(lesson.sources.length > 0, lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    if (lesson.lab) {
      assert.equal(lesson.labOptions.mode, lesson.lab);
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
    }
    if (lesson.figureAfter) {
      assert.ok(lesson.illustration && lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    }
    seen.add(lesson.id);
  }
  for (const unit of units) {
    assert.deepEqual(unit.assessment.questions.map(question => question.lessonId), unit.lessons.map(lesson => lesson.id));
  }
  assert.equal(course.capstone.questions.length, 4);
  assert.equal(course.capstone.criteria.length, 5);
  assert.ok(course.capstone.task.includes('120 lookups/s'));
  assert.ok(!course.overview.prerequisites.some(prerequisite => prerequisite.courseId === 'distributed-simulation'));
});

test('the outline follows the course order and coverage resolves every lesson and source', () => {
  const plan = readFileSync(new URL('../docs/distributed-systems-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  assert.deepEqual([...outline.matchAll(/\| \x60([a-z-]+)\x60 — /g)].map(([, id]) => id), lessons.map(lesson => lesson.id));
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const destinations = new Set([...coverage.matchAll(/\x60([a-z-]+)\x60/g)].map(([, id]) => id));
  assert.deepEqual([...destinations].sort(), lessons.map(lesson => lesson.id).sort());

  for (const lesson of lessons) {
    for (const { label, url } of lesson.sources) {
      assert.ok(label && url.startsWith('https://') && plan.includes(url), lesson.id);
    }
  }
});

test('lesson and reference equations parse under KaTeX', () => {
  const options = { throwOnError: true, strict: 'error' };
  const prose = lessons.flatMap(lesson => [
    ...lesson.concepts.map(concept => concept.text),
    ...lesson.examples.map(example => example.text),
    ...lesson.questions.map(question => question.answer),
  ]);
  for (const text of prose) {
    for (const [, inline] of text.matchAll(/\$([^$]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(inline, options));
    }
  }
  for (const { text, lessonId } of course.reference.equations) {
    assert.ok(indexed.lessonsById.has(lessonId));
    for (const [, display, inline] of text.matchAll(/\\\[([^]*?)\\\]|\\\(([^]*?)\\\)/g)) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, { ...options, displayMode: Boolean(display) }));
    }
  }
});

test('missing requests and missing replies have identical caller outcomes and different durable states', () => {
  const missingRequest = exchangeHistory('request').at(-1);
  const missingReply = exchangeHistory('reply').at(-1);
  assert.deepEqual([missingRequest.atMs, missingRequest.caller, missingRequest.holds], [100, 'Unknown', 0]);
  assert.deepEqual([missingReply.atMs, missingReply.caller, missingReply.holds], [100, 'Unknown', 1]);
  assert.deepEqual(exchangeHistory().map(frame => frame.atMs), [0, 20, 40, 60]);
  assert.equal(exchangeHistory('healthy', 60).at(-1).caller, 'Confirmed');
  assert.deepEqual(exchangeHistory('slow', 100).slice(-2).map(frame => [frame.atMs, frame.caller]),
    [[100, 'Unknown'], [140, 'Unknown']]);
  assert.deepEqual(exchangeHistory('slow', 140).slice(-1).map(frame => [frame.atMs, frame.caller]), [[140, 'Confirmed']]);
});

test('vector precedence matches the transitive event graph despite physical clock offsets', () => {
  const events = clockHistory();
  const skewed = clockHistory(-10);
  assert.deepEqual(skewed.map(event => event.scalar), [1, 1, 2, 1, 3]);
  assert.deepEqual(skewed.map(event => event.vector), [[1, 0, 0], [0, 1, 0], [2, 0, 0], [0, 0, 1], [2, 2, 0]]);
  assert.deepEqual(events.map(event => event.vectors), skewed.map(event => event.vectors));
  assert.equal(skewed[3].wallMs, 15);
  assert.equal(events[3].wallMs, 25);

  // Adjacency is independent of the clock algorithm: local order plus the send/receive edge.
  const causalGraph = [[2], [4], [4], [], []];
  function reaches(from, to) {
    return causalGraph[from].some(next => next === to || reaches(next, to));
  }
  for (const [i, left] of events.entries()) {
    for (const [j, right] of events.entries()) {
      const relative = i === j ? 'Equal' : reaches(i, j) ? 'Before' : reaches(j, i) ? 'After' : 'Concurrent';
      assert.equal(compareVectors(left.vector, right.vector), relative, i + ' vs. ' + j);
      if (relative === 'Before') assert.ok(left.scalar < right.scalar);
    }
  }
});

test('partitioned reads expose stale data or unavailability until repair', () => {
  const local = replicaHistory(true);
  const quorum = replicaHistory(true, true);
  assert.deepEqual(local[2].copies, [1, 1, 0]);
  assert.equal(local[2].writeCopies, 2);
  assert.equal(local[3].readVersion, 0);
  assert.equal(quorum[3].readVersion, null);
  assert.equal(local.at(-1).readVersion, 1);
  assert.equal(quorum.at(-1).readVersion, 1);
  assert.equal(replicaHistory(false, true)[3].readVersion, 1);
});

test('the election requires a voting majority and a majority storing the current entry', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(replicaMajority), [1, 2, 2, 3, 3, 4]);
  for (const scenario of ['healthy', 'partition', 'unavailable']) {
    const frames = electionHistory(scenario);
    const commits = frames.filter(frame => frame.committed);
    assert.ok(commits.every(frame => frame.copies >= 2 && frame.votes >= 2), scenario);
    assert.ok(frames.filter(frame => frame.copies === 1).every(frame => !frame.committed), scenario);
    assert.equal(commits.length, scenario === 'unavailable' ? 0 : 1, scenario);
  }
  const partitioned = electionHistory('partition');
  assert.deepEqual(partitioned.at(-1).roles, ['Leader (term 1)', 'Leader', 'Follower']);
  assert.equal(partitioned.at(-1).term, 2);
  assert.equal(electionHistory('unavailable').at(-1).votes, 1);
});

test('the outage accumulates and drains queue by window while backpressure defers the excess', () => {
  const outage = capacityHistory({ workerFault: true });
  assert.deepEqual(outage.slice(1).map(frame => frame.capacity), [50, 50, 50, 100, 100, 100]);
  assert.deepEqual(outage.slice(1).map(frame => frame.queued), [30, 30, 30, 20, 10, 0]);
  assert.deepEqual(outage.slice(1).map(frame => frame.rejected), [10, 40, 40, 0, 0, 0]);
  const throttled = capacityHistory({ workerFault: true, backpressure: true });
  assert.deepEqual(throttled.slice(1).map(frame => frame.deferred), [40, 40, 40, 0, 0, 0]);
  assert.ok(throttled.every(frame => frame.queued === 0 && frame.rejected === 0));
});

test('every queue window conserves work across control settings', () => {
  for (const workerFault of [false, true]) {
    for (const backpressure of [false, true]) {
      for (let offersPerSecond = 0; offersPerSecond <= 150; offersPerSecond += 10) {
        const frames = capacityHistory({ offersPerSecond, workerFault, backpressure });
        for (const [index, frame] of frames.slice(1).entries()) {
          assert.equal(frames[index].queued + frame.offered, frame.served + frame.queued + frame.rejected + frame.deferred);
          assert.ok(frame.queued >= 0 && frame.queued <= 30);
          assert.ok(frame.served >= 0 && frame.served <= frame.capacity);
        }
      }
    }
  }
});
