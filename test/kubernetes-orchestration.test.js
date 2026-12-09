import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import course from '../src/courses/kubernetes-orchestration/course.js';
import containerization from '../src/courses/containerization/course.js';
import cloud from '../src/courses/infrastructure-cloud-architecture/course.js';
import { placePod, traceRequest } from '../src/courses/kubernetes-orchestration/labs/topology.js';
import { advanceRecovery, advanceRollout, reconcile, startReconciliation,
  startRecovery, startRollout } from '../src/courses/kubernetes-orchestration/labs/steps.js';

test('the course follows the planned order, preparation, media and assessment targets', () => {
  const plan = readFileSync(new URL('../docs/kubernetes-orchestration-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const entries = [...outline.matchAll(/^\| `([a-z-]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)];
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const labIds = new Set();
  const ids = new Set();
  assert.equal(course.id, 'kubernetes-orchestration');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(lessons.length, 30);
  assert.deepEqual(entries.map(row => row[1]), lessons.map(lesson => lesson.id));

  const keyCounts = [0, 0, 0];
  for (const unit of units) {
    const [introduction] = unit.lessons;
    assert.equal(introduction.intro, true);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(introduction.id));
    assert.equal(unit.assessment.questions.length, 3);
    for (const question of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === question.lessonId), question.id);
      assert.equal(question.choices.length, 3);
      keyCounts[question.correct]++;
    }
  }

  for (const [index, lesson] of lessons.entries()) {
    const [, id, description, preparation, media] = entries[index];
    assert.equal(Boolean(lesson.intro), /, (intro|bridge)\)/.test(description), id);
    assert.equal(lesson.minutes, Number(description.match(/\((\d+)/)[1]), id);
    const expectedPreparation = preparation.trim() === 'Entry skills' ? [] : preparation.trim().split(', ');
    assert.deepEqual(lesson.prerequisites ?? [], expectedPreparation, id);
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(ids.has(prerequisite), prerequisite);
    ids.add(id);
    assert.ok(lesson.sources.every(source => source.label && source.url.startsWith('https://')));
    if (lesson.intro) {
      assert.deepEqual(lesson.questions, []);
      assert.equal(lesson.examples, undefined);
      assert.equal(lesson.lab, undefined);
    } else {
      assert.ok(lesson.examples.length >= 1 && lesson.questions.length >= 2, id);
    }
    assert.equal(lesson.illustration, /figure/.test(media), id);
    if (lesson.lab) {
      labIds.add(lesson.lab);
      assert.ok(lesson.labPrompt && course.labs[lesson.lab], id);
    }
  }

  assert.deepEqual(labIds, new Set(Object.keys(course.labs)));
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 6);
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const match of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(ids.has(match[1]), match[1]);
  for (const question of course.capstone.questions) {
    assert.ok(ids.has(question.lessonId));
    keyCounts[question.correct]++;
  }
  for (const question of lessons.find(lesson => lesson.knowledgeCheck).knowledgeCheck.questions) keyCounts[question.correct]++;
  assert.deepEqual(keyCounts, [9, 9, 9]);
  assert.equal(lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), 373);
  assert.equal(course.overview.minutes, 413);

  const published = new Map([containerization, cloud].map(preparationCourse => [
    preparationCourse.id,
    new Set(preparationCourse.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons.map(lesson => lesson.id)))),
  ]));
  for (const lesson of lessons) {
    for (const match of (lesson.relevance ?? '').matchAll(/\(#course\/([^/]+)\/([^)]+)\)/g)) {
      assert.ok(published.get(match[1])?.has(match[2]), match[0]);
    }
  }
  for (const [preparationCourse, lessonIds] of [
    [containerization, ['what-is-a-container', 'registry-and-platforms']],
    [cloud, ['cloud-network-topology', 'ha-and-failure-domains', 'infrastructure-as-code', 'recovery-objectives']],
  ]) {
    for (const id of lessonIds) assert.ok(published.get(preparationCourse.id).has(id), id);
  }
});

test('node ledger reconciles resource quantities and explains exact-fit and Pending cases', () => {
  const initial = placePod({ cpu: 500, memory: 512, location: 'any' });
  assert.equal(initial.selected, 'East');
  assert.equal(initial.totalSpareCpu, 1250);
  assert.deepEqual(initial.nodes.map(node => [node.spareCpu, node.spareMemory, node.exclusions]), [
    [750, 768, []], [500, 1024, []],
  ]);
  const exact = placePod({ cpu: 500, memory: 1024, location: 'any' });
  assert.equal(exact.selected, 'West');
  const blocked = placePod({ cpu: 750, memory: 512, location: 'West' });
  assert.equal(blocked.selected, null);
  assert.deepEqual(blocked.nodes.map(node => node.exclusions), [
    ['Required location differs.'], ['CPU short by 250 mCPU.'],
  ]);
  const limit = placePod({ cpu: 1500, memory: 1536, location: 'any' });
  assert.deepEqual(limit.nodes.map(node => node.exclusions), [
    ['CPU short by 750 mCPU.', 'Memory short by 768 MiB.'],
    ['CPU short by 1000 mCPU.', 'Memory short by 512 MiB.'],
  ]);
});

test('DNS remains true through selector mismatch and readiness loss', () => {
  const healthy = traceRequest({ selectorMatches: true, podsReady: true });
  const mismatch = traceRequest({ selectorMatches: false, podsReady: true });
  const notReady = traceRequest({ selectorMatches: true, podsReady: false });
  assert.deepEqual([healthy.matched, healthy.ready, healthy.firstStoppedHop], [2, 2, null]);
  assert.deepEqual([mismatch.matched, mismatch.ready, mismatch.firstStoppedHop], [0, 0, 'Service selector']);
  assert.deepEqual([notReady.matched, notReady.ready, notReady.firstStoppedHop], [2, 0, 'Endpoint readiness']);
  assert.deepEqual(healthy.hops[0], mismatch.hops[0]);
  assert.deepEqual(healthy.hops[0], notReady.hops[0]);
});

test('replicas pass through placement and startup and stop advancing during loss of API', () => {
  let state = startReconciliation();
  const actual = [];
  for (const reachable of [true, false, true, true, true, true]) {
    state = reconcile(state, reachable);
    actual.push([state.stage, state.available]);
  }
  assert.deepEqual(actual, [
    ['created', 2], ['created', 2], ['assigned', 2], ['running', 2], ['available', 3], ['available', 3],
  ]);
  const alreadyConverged = reconcile(startReconciliation(2), true);
  assert.equal(alreadyConverged.stage, 'missing');
  assert.match(alreadyConverged.event, /No action/);
});

function rolloutTrace(options, steps) {
  const trace = [startRollout()];
  for (let index = 0; index < steps; index++) trace.push(advanceRollout(trace.at(-1), options));
  return trace;
}

test('rollout witness satisfies the availability floor and ends with three available v2 copies', () => {
  const trace = rolloutTrace({ spare: 1, unavailable: 0, passesReadiness: true }, 13);
  assert.deepEqual(trace.slice(0, 5).map(state => [state.old, state.updated, state.candidate, state.available]), [
    [3, 0, null, 3], [3, 0, 'Pending', 3], [3, 0, 'Assigned', 3], [3, 1, null, 4], [2, 1, null, 3],
  ]);
  assert.ok(trace.every(state => state.available >= 3 && state.available <= 4));
  assert.deepEqual([trace.at(-1).old, trace.at(-1).updated, trace.at(-1).available], [0, 3, 3]);
  assert.match(trace.at(-1).event, /Rollout complete/);
});

test('rollout distinguishes an unscheduled surge Pod, an unready surge Pod, and floor relaxation', () => {
  const constrained = rolloutTrace({ spare: 0, unavailable: 0, passesReadiness: true }, 4);
  const unready = rolloutTrace({ spare: 1, unavailable: 0, passesReadiness: false }, 4);
  const relaxed = rolloutTrace({ spare: 0, unavailable: 1, passesReadiness: true }, 13);
  assert.equal(constrained.at(-1).candidate, 'Pending');
  assert.match(constrained.at(-1).event, /Blocked by placement/);
  assert.equal(unready.at(-1).candidate, 'Unready');
  assert.match(unready.at(-1).event, /Blocked by readiness/);
  assert.equal(unready.at(-1).available, 3);
  assert.deepEqual(relaxed.slice(0, 5).map(state => state.available), [3, 3, 2, 2, 3]);
  assert.deepEqual([relaxed.at(-1).old, relaxed.at(-1).updated], [0, 3]);
});

test('recovery trace shows a failed intervention and verifies the request separately', () => {
  for (const [fault, evidence, incorrect, correct] of [
    ['release', /Readiness check fails/, 'capacity', 'revert'],
    ['worker', /no eligible capacity/, 'revert', 'capacity'],
  ]) {
    const initial = startRecovery(fault);
    const observed = advanceRecovery(initial, incorrect);
    const stalled = advanceRecovery(observed, incorrect);
    const repaired = advanceRecovery(stalled, correct);
    const verified = advanceRecovery(repaired, correct);
    assert.match(observed.event, evidence);
    assert.match(stalled.event, /Still blocked/);
    assert.deepEqual([stalled.available, stalled.request], [2, 'Untested']);
    assert.deepEqual([repaired.available, repaired.request], [3, 'Untested']);
    assert.deepEqual([verified.available, verified.request], [3, 'Passed']);
    assert.equal(advanceRecovery(verified, incorrect), verified);
  }
});
