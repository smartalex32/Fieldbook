import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { catalog as publishedCatalog } from '../src/courses.js';
import course from '../src/courses/technical-project-management/course.js';
import { baselineFinish } from '../src/courses/technical-project-management/content/case.js';
import { birchStatus } from '../src/courses/technical-project-management/content/status-model.js';
import { pertEstimate } from '../src/courses/technical-project-management/labs/estimate-model.js';
import { benchCapacity, birchSchedule } from '../src/courses/technical-project-management/labs/schedule-model.js';

const plan = readFileSync(new URL('../docs/technical-project-management-course-plan.md', import.meta.url), 'utf8');
const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);

test('Birch lesson order, preparation, media and assessment routes agree with the plan', () => {
  const plannedOrder = [...plan.split('## Outline')[1].matchAll(/\| `([a-z-]+)` \| (?:Entry|`)/g)].map(match => match[1]);
  assert.deepEqual(lessons.map(lesson => lesson.id), plannedOrder);
  assert.equal(course.overview.minutes, lessons.reduce((sum, lesson) => sum + lesson.minutes, 35));

  for (const unit of units) {
    const [introduction] = unit.lessons;
    assert.equal(introduction.intro, true);
    assert.deepEqual(introduction.questions, []);
    assert.ok(unit.lessons.find(lesson => lesson.questions.length).prerequisites.includes(introduction.id));
    for (const question of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === question.lessonId));
    }
  }

  const encountered = new Set();
  const labs = new Set();
  for (const lesson of lessons) {
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(encountered.has(prerequisite), prerequisite);
    assert.ok(lesson.sources.length, lesson.id);
    encountered.add(lesson.id);
    if (lesson.lab) labs.add(lesson.lab);
    for (const match of lesson.relevance?.matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g) ?? []) {
      assert.ok(publishedCatalog.coursesById.get(match[1])?.lessons.some(item => item.id === match[2]), match[0]);
    }
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));

  const registered = createCatalog([course]).coursesById.get(course.id);
  assert.equal(registered.assessments.size, 5);
  assert.equal([...registered.assessments.values()].reduce((sum, assessment) => sum + assessment.questions.length, 0), 17);
  assert.equal(registered.capstone.id, course.capstone.id);
});

test('PERT weights the most likely estimate and preserves equal endpoints', () => {
  assert.deepEqual(pertEstimate(2, 3, 4), { expected: 3, spread: 1 / 3 });
  assert.deepEqual(pertEstimate(2, 3, 10), { expected: 4, spread: 4 / 3 });
  assert.deepEqual(pertEstimate(3, 3, 3), { expected: 3, spread: 0 });
  assert.throws(() => pertEstimate(2, 5, 4), RangeError);
  assert.throws(() => pertEstimate(-1, 2, 4), RangeError);
  assert.throws(() => pertEstimate(1, 2, Infinity), RangeError);
});

test('Birch forward and backward passes expose shared float, both ties, and a changed driver', () => {
  const baseline = birchSchedule();
  assert.equal(baseline.finish, baselineFinish);
  assert.deepEqual(baseline.paths, [['A', 'B', 'D', 'F', 'G']]);
  assert.deepEqual(baseline.rows.map(row => [
    row.id, row.earlyStart, row.earlyFinish, row.lateStart, row.lateFinish, row.totalFloat, row.freeFloat,
  ]), [
    ['A', 0, 2, 0, 2, 0, 0],
    ['B', 2, 6, 2, 6, 0, 0],
    ['C', 2, 5, 3, 6, 1, 0],
    ['D', 6, 8, 6, 8, 0, 0],
    ['E', 5, 7, 6, 8, 1, 1],
    ['F', 8, 11, 8, 11, 0, 0],
    ['G', 11, 12, 11, 12, 0, 0],
  ]);
  const tie = birchSchedule({ fixtureDays: pertEstimate(2, 3, 10).expected });
  assert.equal(tie.finish, 12);
  assert.ok(tie.rows.every(row => row.totalFloat === 0));
  assert.deepEqual(tie.paths, [['A', 'B', 'D', 'F', 'G'], ['A', 'C', 'E', 'F', 'G']]);

  const fixtureDriver = birchSchedule({ fixtureDays: 5 });
  assert.equal(fixtureDriver.finish, 13);
  assert.deepEqual(fixtureDriver.paths, [['A', 'C', 'E', 'F', 'G']]);
  assert.equal(birchSchedule({ fixtureDays: 1 }).finish, 12);
  assert.equal(birchSchedule({ fixtureDays: 9 }).finish, 17);
});

test('capacity checking detects per-day conflicts and propagates a feasible serial move', () => {
  assert.equal(benchCapacity().feasibleFinish, 12);
  assert.equal(benchCapacity({ fixtureDelay: 1 }).feasibleFinish, 12);
  const overload = benchCapacity({ available: 4 });
  assert.equal(overload.feasibleFinish, null);
  assert.deepEqual(overload.demand.filter(row => row.excess).map(row => [row.day, row.hours, row.excess]), [
    [2, 8, 4], [3, 8, 4], [4, 8, 4],
  ]);
  assert.equal(benchCapacity({ available: 4, fixtureDelay: 3 }).conflictDays, 1);
  const levelled = benchCapacity({ available: 4, fixtureDelay: 4 });
  assert.equal(levelled.feasibleFinish, 15);
  assert.equal(levelled.conflictDays, 0);
  assert.equal(levelled.candidate.rows.find(row => row.id === 'C').earlyStart, 6);
});

test('day-6 earned value and both recovery options match independent case witnesses', () => {
  const current = birchStatus();
  assert.deepEqual([current.planned, current.earned, current.actual], [24, 16, 20]);
  assert.equal(current.budget, 50);
  assert.equal(current.scheduleVariance, -8);
  assert.equal(current.costVariance, -4);
  assert.equal(current.scheduleIndex, 2 / 3);
  assert.equal(current.costIndex, 0.8);
  assert.equal(current.toComplete, 31);
  assert.equal(current.costAtCompletion, 51);
  assert.equal(current.persistentCostIndexForecast, 62.5);
  assert.deepEqual([...current.forecast.values()].map(row => row.finish), [2, 6, 7, 8, 9, 12, 13]);

  const recovered = birchStatus({ expediteQualification: true });
  assert.equal(recovered.actual, current.actual);
  assert.equal(recovered.earned, current.earned);
  assert.equal(recovered.toComplete, 33);
  assert.equal(recovered.costAtCompletion, 53);
  assert.equal(recovered.finish, 12);
  assert.equal(recovered.forecast.get('D').finish, recovered.forecast.get('E').finish);
});
