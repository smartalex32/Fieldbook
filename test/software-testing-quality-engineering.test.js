import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/software-testing-quality-engineering/course.js';
import {
  atomicSchedules, boundaryResults, correctionResults, counterTrace,
  depthCases, evidenceClaims, releaseDecision, splitSchedules,
} from '../src/courses/software-testing-quality-engineering/labs/models.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);

test('software testing course outline, coverage map and learner evidence match the manifest', () => {
  const plan = readFileSync(new URL('../docs/software-testing-quality-engineering-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const outlineIds = [...outline.matchAll(/^\| [^|]+ \| `([a-z-]+)` \|/gm)].map(match => match[1]);
  assert.deepEqual(outlineIds, course.lessons.map(({ id }) => id));
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const destinations = coverage.trim().split('\n').filter(row => /^\| [^|]+ \| [A-O][, ]/.test(row))
    .flatMap(row => row.split('|')[3].trim().split(', '));
  assert.deepEqual(new Set(destinations), new Set(outlineIds));

  const units = course.curriculum.flatMap(({ units }) => units);
  assert.equal(units.length, 6);
  assert.equal(course.lessons.length, 19);
  assert.equal(course.assessments.size, course.lessons.length + units.length + 1);
  assert.equal(course.lessons.reduce((total, lesson) => total + lesson.minutes, 0), 228);
  assert.deepEqual(new Set(Object.keys(course.labs)), new Set(course.lessons.map(({ lab }) => lab).filter(Boolean)));
  assert.ok(course.capstone.task && course.capstone.criteria.length >= 5);
  for (const lesson of course.lessons) {
    assert.ok(lesson.outcome && lesson.concepts.length >= 3 && lesson.questions.length >= 1, lesson.id);
    assert.ok(lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
    assert.ok(!lesson.lab || (lesson.labPrompt && lesson.labModelNote), lesson.id);
  }
});

test('software testing routes resolve in a standalone catalog', () => {
  const base = '#course/' + course.id;
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }
  for (const { id } of course.lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + id).lesson.id, id);
  }
  for (const { id, scope } of course.assessments.values()) {
    if (scope !== 'Knowledge check') {
      assert.equal(catalog.resolveRoute(base + '/assessment/' + id).assessment.id, id);
    }
  }
});

test('software testing lesson and reference equations compile as KaTeX', () => {
  for (const lesson of course.lessons) {
    for (const { text } of lesson.concepts) {
      for (const [, equation] of text.matchAll(/\$([^$]+)\$/g)) {
        assert.doesNotThrow(() => katex.renderToString(equation, { throwOnError: true }), lesson.id);
      }
    }
  }
  for (const { title, text } of course.reference.equations) {
    const equation = text.match(/\\\[([^]*?)\\\]/)?.[1];
    assert.ok(equation, title);
    assert.doesNotThrow(() => katex.renderToString(equation, { throwOnError: true }), title);
  }
});

test('sampling every partition can leave all targeted boundaries untested', () => {
  assert.deepEqual(boundaryResults([]), { results: [], partitions: 0, boundaries: 0, mismatches: 0 });
  const representatives = boundaryResults([-20, 1500, 4000]);
  assert.equal(representatives.partitions, 3);
  assert.equal(representatives.boundaries, 0);
  assert.equal(representatives.mismatches, 0);
});

test('only the inclusive upper endpoint distinguishes the two range decisions', () => {
  const { results, partitions, boundaries, mismatches } = boundaryResults(depthCases.map(({ depth }) => depth));
  assert.equal(partitions, 3);
  assert.equal(boundaries, 4);
  assert.equal(mismatches, 1);
  assert.deepEqual(results.filter(({ expected, actual }) => actual !== expected).map(({ depth }) => depth), [3000]);
  assert.deepEqual(results.filter(({ boundary }) => boundary).map(({ expected }) => expected), [false, true, true, false]);
});

test('full branch coverage leaves all mutants alive with the integer-only oracle', () => {
  assert.equal(correctionResults([], false).coverage, 0);
  assert.equal(correctionResults([999, 1000], false).coverage, 1);
  const weak = correctionResults([999, 1000, 1001], false);
  assert.equal(weak.coverage, 2);
  assert.equal(weak.killed, 0);
});

test('strengthen the oracle and add equality without changing full branch coverage', () => {
  const exact = correctionResults([999, 1001], true);
  assert.equal(exact.coverage, 2);
  assert.equal(exact.killed, 2);
  assert.deepEqual(exact.results.map(({ detectedBy }) => detectedBy), [[], [1001], [1001]]);
  const complete = correctionResults([999, 1000, 1001], true);
  assert.equal(complete.coverage, 2);
  assert.equal(complete.killed, 3);
  assert.deepEqual(complete.results.map(({ detectedBy }) => detectedBy), [[1000], [1001], [1001]]);
});

test('split increments lose one update in four of six legal schedules', () => {
  assert.deepEqual(counterTrace([]), []);
  assert.equal(new Set(splitSchedules.map(schedule => schedule.join())).size, 6);
  for (const schedule of splitSchedules) {
    for (const worker of ['A', 'B']) {
      assert.ok(schedule.indexOf(worker + ' read') < schedule.indexOf(worker + ' write'));
    }
  }
  assert.deepEqual(splitSchedules.map(schedule => counterTrace(schedule).at(-1).counter), [1, 1, 1, 1, 2, 2]);
  assert.deepEqual(counterTrace(splitSchedules[0]).map(({ counter }) => counter), [0, 0, 1, 1]);
});

test('both atomic schedules count both contributions', () => {
  assert.deepEqual(atomicSchedules.map(schedule => counterTrace(schedule).map(({ counter }) => counter)), [[1, 2], [1, 2]]);
});

test('every mandatory release claim needs a passing result on the candidate', () => {
  const allPass = Object.fromEntries(evidenceClaims.map(({ id }) => [id, 'pass']));
  assert.equal(releaseDecision(allPass).canPromote, true);
  assert.equal(releaseDecision({}).satisfied, 0);
  for (const { id } of evidenceClaims) {
    for (const status of ['fail', 'missing', 'stale']) {
      const result = releaseDecision({ ...allPass, [id]: status });
      assert.equal(result.satisfied, 2);
      assert.equal(result.canPromote, false);
      assert.equal(result.results.find(claim => claim.id === id).status, status);
    }
  }
});
