import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { catalog as publishedCatalog } from '../src/courses.js';
import course from '../src/courses/technical-project-management/course.js';
import { baselineFinish } from '../src/courses/technical-project-management/content/case.js';
import { birchStatus } from '../src/courses/technical-project-management/content/status-model.js';
import { pertEstimate } from '../src/courses/technical-project-management/labs/estimate-model.js';
import {
  costToFinish, earnedValue, effortToDays, feedbackCost, gateState, handoffSchedule, recoveryPlan, referenceChecks, statusForecast,
} from '../src/courses/technical-project-management/labs/models.js';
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

test('the handoff lab agrees with the course schedule at its planned durations', () => {
  const planned = handoffSchedule({});
  assert.equal(planned.finish, baselineFinish);
  assert.deepEqual(planned.rows.map(row => [row.id, row.start, row.finish]), birchSchedule().rows.map(row => [row.id, row.earlyStart, row.earlyFinish]));
  assert.deepEqual(planned.last, ['firmware']);
  assert.equal(handoffSchedule({ durations: { C: 5 } }).finish, birchSchedule({ fixtureDays: 5 }).finish);
  assert.deepEqual(handoffSchedule({ delivery: 9 }).last, ['delivery']);
  assert.equal(handoffSchedule({ delivery: 9 }).finish, 13);
});

test('the day-6 labs reproduce the worked status, cost and recovery figures', () => {
  const forecast = statusForecast({ remaining: 1 });
  assert.equal(forecast.finish, birchStatus().finish);
  assert.equal(statusForecast({ remaining: 2 }).finish, 14);
  assert.equal(statusForecast({ remaining: 1, verify: 1 }).finish, 13);

  const day6 = earnedValue({ accepted: ['A', 'B'], spent: 20 });
  assert.deepEqual([day6.sv, day6.cv, day6.cpi], [-8, -4, 0.8]);
  assert.equal(earnedValue({ accepted: ['A', 'B', 'C'], spent: 20 }).cv, 4);
  assert.equal(earnedValue({ accepted: ['A', 'B'], openCredit: 0.5, spent: 20 }).earned, 20);

  assert.equal(costToFinish({ efficiency: 0.8 }).atEfficiency, 62.5);
  assert.equal(costToFinish({ efficiency: 0.8 }).fromOwners, 51);
  assert.equal(costToFinish({ efficiency: 1, extra: 1.5 }).fromOwners, 52.5);

  const recovery = recoveryPlan({ station: true, stationCost: 2, overtime: false });
  assert.deepEqual([recovery.finish, recovery.cost, recovery.affordable], [12, 53, true]);
  assert.equal(recoveryPlan({ station: true, stationCost: 4, overtime: false }).affordable, false);
  assert.equal(recoveryPlan({ station: false, stationCost: 2, overtime: true }).finish, 13);
});

test('effort becomes whole days on the calendar', () => {
  const planned = effortToDays({ setup: 2, configurations: 2, each: 5, perDay: 4, inputDay: 2 });
  assert.deepEqual(planned, { effort: 12, days: 3, start: 2, finish: 5, unused: 0 });
  assert.equal(effortToDays({ setup: 2, configurations: 2, each: 5, perDay: 5, inputDay: 0 }).unused, 3);
  // The lab prompt: a third configuration at 4 h a day, then the free hours that bring day 5 back.
  assert.deepEqual([4, 5, 6].map(perDay => effortToDays({ setup: 2, configurations: 3, each: 5, perDay, inputDay: 2 }).finish), [7, 6, 5]);
});

test('sparse reference checks can miss a repeating gap', () => {
  const day = { offset: 0.1, drift: 0.2, swing: 0.4 };
  assert.deepEqual([3, 4, 6].map(checks => referenceChecks({ ...day, checks })).map(({ passes, sound }) => [passes, sound]), [[true, false], [false, false], [true, false]]);
  assert.ok(referenceChecks({ offset: 0.1, drift: 0.2, swing: 0, checks: 3 }).sound);
});

test('showing work has a best interval between two costs', () => {
  const at = every => feedbackCost({ length: 20, every, showing: 0.5, wrongGuesses: 2 }).total;
  assert.equal(at(20), 20.5);
  assert.ok(at(4) < at(1) && at(4) < at(20));
});

test('the trial gate opens only when every input matches', () => {
  assert.equal(gateState({ firmware: 'v1', fixture: 'v1', station: true, witness: true }).open, true);
  assert.deepEqual(gateState({ firmware: 'v1', fixture: 'v2', station: true, witness: false }).missing.map(({ name }) => name), ['No test record for fixture v2', 'Witness has not confirmed']);
  assert.equal(gateState({ firmware: 'v1', fixture: 'v1', station: true, witness: true }).items[0].name, 'Firmware v1 is tested');
});

test('the steps named in the lab prompts lead where the prompts say', () => {
  const before = earnedValue({ accepted: ['A', 'B'], spent: 20 });
  const after = earnedValue({ accepted: ['A', 'B', 'C'], spent: 20 });
  assert.deepEqual([before.sv, before.cv, after.sv, after.cv], [-8, -4, 0, 4]);
  // Every setting of the lab keeps its dot inside a frame of ±22 by ±34.
  for (const accepted of [['A'], ['A', 'B'], ['A', 'C'], ['A', 'B', 'C']]) for (const openCredit of [0, 0.5]) for (const spent of [8, 34]) {
    const { sv, cv } = earnedValue({ accepted, openCredit, spent });
    assert.ok(Math.abs(sv) <= 20 && Math.abs(cv) <= 30, `${sv} and ${cv}`);
  }
  // The forecasts almost agree at €1.10 and at no other step of 0.05.
  const gap = efficiency => { const { atEfficiency, fromOwners } = costToFinish({ efficiency }); return Math.abs(atEfficiency - fromOwners); };
  assert.ok(gap(1.1) < 0.1 && gap(1.05) > 1 && gap(1.15) > 1);
  // Shortening the firmware build hands the trial to the fixture, which can wait for the instrument until day 7.
  const waits = (B, delivery) => handoffSchedule({ durations: { B, C: 3, D: 2 }, delivery });
  assert.deepEqual([waits(3, 4).last, waits(2, 4).last, waits(2, 7).finish, waits(2, 8).finish], [['firmware', 'fixture'], ['fixture'], 11, 12]);
  // The slowest settings still end on the lab's axis, which stops at day 20.
  assert.ok(statusForecast({ remaining: 5, verify: 6, qualify: 4 }).finish <= 20);
});
