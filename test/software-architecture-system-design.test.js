import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/software-architecture-system-design/course.js';
import {
  bookingCapacity,
  compareDesigns,
  eventProjection,
  eventSequences,
  runtimeDependency,
} from '../src/courses/software-architecture-system-design/labs/models.js';

const plan = readFileSync(new URL('../docs/software-architecture-system-design-course-plan.md', import.meta.url), 'utf8');

test('software architecture curriculum is indexed with the planned route order, checks and labs', () => {
  const catalog = createCatalog([course]);
  const [indexed] = catalog.courses;
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const plannedIds = [...outline.matchAll(/\| `([a-z-]+)` — /g)].map(([, id]) => id);
  assert.deepEqual(plannedIds, lessons.map(({ id }) => id));
  assert.deepEqual(indexed.lessons.map(({ id }) => id), plannedIds);

  const units = course.curriculum.flatMap(({ units: entries }) => entries);
  for (const unit of units) {
    const unitIds = new Set(unit.lessons.map(({ id }) => id));
    assert.ok(unit.assessment.questions.length >= 2);
    assert.ok(unit.assessment.questions.every(({ lessonId }) => unitIds.has(lessonId)));
  }
  for (const lesson of lessons) {
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    assert.ok(lesson.sources.every(({ url }) => new URL(url).protocol === 'https:'));
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote);
  }
  assert.equal(indexed.assessments.size, lessons.length + units.length + 1);
  assert.deepEqual([...new Set(lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab))].sort(),
    Object.keys(course.labs).sort());
  assert.equal(course.overview.minutes, lessons.reduce((total, lesson) => total + lesson.minutes, 0) + 3 * units.length + 150);
});

test('both independent syllabus maps have destinations from the curriculum or reasons to defer', () => {
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const lessonIds = new Set(course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons.map(({ id }) => id))));
  for (const reference of ['CMU', 'UW']) {
    const rows = coverage.split('\n').filter(line => line.includes('| ' + reference + ' '));
    assert.equal(rows.length, 11, reference);
    for (const row of rows) {
      const destinations = [...row.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);
      assert.ok(destinations.length || row.includes('deferred;'), row);
      for (const id of destinations) assert.ok(lessonIds.has(id), id);
    }
  }
});

test('the capacity and preference equations parse in standard and Markdown lessons', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const texts = [
    ...lessons.flatMap(lesson => lesson.concepts.map(({ text }) => ({ text, markdown: lesson.markdown }))),
    ...course.reference.equations,
  ];
  const standardDelimiters = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;
  const markdownDelimiters = /\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g;
  let displayCount = 0;
  for (const { text, markdown } of texts) {
    const delimiters = markdown ? markdownDelimiters : standardDelimiters;
    for (const [, display, inline] of text.matchAll(delimiters)) {
      if (display) displayCount++;
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, {
        displayMode: Boolean(display), throwOnError: true, strict: 'error',
      }));
    }
    const prose = text.replace(delimiters, '');
    assert.doesNotMatch(prose, /\\[()[\]]/);
    if (markdown) assert.doesNotMatch(prose, /\$/);
  }
  assert.equal(displayCount, 2 * course.reference.equations.length);
});

test('a reminder crash only permits confirmation with a separate process and deferred handoff', () => {
  for (const mode of ['shared', 'separate']) {
    for (const handoff of ['blocking', 'deferred']) {
      const healthy = runtimeDependency({ mode, handoff, failed: false });
      assert.equal(healthy.confirms, true);
      assert.equal(healthy.intentPending, false);

      const failed = runtimeDependency({ mode, handoff, failed: true });
      const separate = mode === 'separate';
      const continues = separate && handoff === 'deferred';
      assert.equal(failed.bookingUp, separate);
      assert.equal(failed.reminderUp, false);
      assert.equal(failed.confirms, continues);
      assert.equal(failed.intentPending, continues);
    }
  }
});

test('the projection keeps latest state after duplicate and out-of-order deliveries', () => {
  assert.deepEqual(eventProjection('ordered', 0), { status: 'Unknown', version: 0, steps: [] });
  assert.equal(eventProjection('ordered', 1).status, 'Booked');
  assert.deepEqual(eventProjection('replay', 3).steps.map(({ result }) => result),
    ['Applied', 'Duplicate', 'Applied']);
  const reverse = eventProjection('reversed', 2);
  assert.deepEqual(reverse.steps.map(({ result }) => result), ['Applied', 'Stale version']);
  assert.deepEqual(reverse.steps.map(({ version }) => version), [2, 2]);
  for (const [sequence, events] of Object.entries(eventSequences)) {
    const { version, status } = eventProjection(sequence, events.length);
    assert.equal(version, 2);
    assert.equal(status, 'Cancelled');
  }
});

test('scaling the application shifts the bottleneck to storage and caps throughput', () => {
  assert.deepEqual(bookingCapacity(70, 1), {
    applicationRate: 40, capacity: 40, bottleneck: 'Application', backlog: 1800,
  });
  assert.equal(bookingCapacity(70, 2).backlog, 0);
  assert.deepEqual(bookingCapacity(100, 3), {
    applicationRate: 120, capacity: 90, bottleneck: 'Booking store', backlog: 600,
  });
  assert.equal(bookingCapacity(100, 4).backlog, 600);
  assert.equal(bookingCapacity(90, 3).backlog, 0);
  assert.equal(bookingCapacity(100, 3, 0).backlog, 0);
  assert.equal(bookingCapacity(0, 1).backlog, 0);
});

test('connection screening precedes ranking, with inclusive feasibility boundaries and an exact tie', () => {
  assert.deepEqual(compareDesigns(31, 80).leaders, []);
  assert.deepEqual(compareDesigns(32, 80).leaders, ['Joint release']);
  assert.deepEqual(compareDesigns(39, 80).results.map(({ score }) => score), [3.4, null]);
  assert.deepEqual(compareDesigns(40, 80).leaders, ['Independent service']);
  assert.deepEqual(compareDesigns(48, 50).results.map(({ score }) => score), [4, 3.5]);
  assert.deepEqual(compareDesigns(48, 60).results.map(({ score }) => score), [3.8, 3.8]);
  assert.deepEqual(compareDesigns(48, 60).leaders, ['Joint release', 'Independent service']);
  assert.deepEqual(compareDesigns(48, 0).results.map(({ score }) => score), [5, 2]);
  assert.deepEqual(compareDesigns(48, 100).results.map(({ score }) => score), [3, 5]);
});
