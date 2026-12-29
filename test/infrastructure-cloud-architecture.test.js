import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import definition from '../src/courses/infrastructure-cloud-architecture/course.js';
import {
  estimateCapacity, estimateMonthlyCost, estimateRecovery, estimateStorage, lowestCostOptions, queueOutcome, storageTicks, traceRequest,
} from '../src/courses/infrastructure-cloud-architecture/labs/models.js';

const prefix = '#course/' + definition.id;
const published = definitions.some(course => course.id === definition.id);
const catalog = createCatalog(published ? definitions : [...definitions, definition], { legacyCourseId: 'radar' });

test('the course plan, prerequisite order and learner routes agree', () => {
  const plan = readFileSync(new URL('../docs/infrastructure-cloud-architecture-course-plan.md', import.meta.url), 'utf8');
  const plannedRows = [...plan.matchAll(/^\|[^|]+\| `([a-z-]+)` — [^|]+\|([^|]+)\|([^|]+)\|$/gm)];
  const units = definition.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  assert.equal(definition.curriculum.length, 3);
  assert.equal(units.length, 7);
  assert.equal(lessons.length, 28);
  assert.deepEqual(plannedRows.map(([, id]) => id), lessons.map(lesson => lesson.id));
  const seen = new Set();
  for (const [index, lesson] of lessons.entries()) {
    const [, , prerequisites, media] = plannedRows[index];
    assert.deepEqual([...prerequisites.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id), lesson.prerequisites);
    for (const earlier of lesson.prerequisites) assert.ok(seen.has(earlier), earlier);
    seen.add(lesson.id);
    assert.equal(/figure/.test(media), lesson.illustration);
    assert.equal(/lab/.test(media), Boolean(lesson.lab));
    assert.equal(catalog.resolveRoute(prefix + '/' + lesson.id).lesson.id, lesson.id);
    assert.ok(lesson.sources.length);
    for (const source of lesson.sources) assert.ok(plan.includes(source.url), source.url);
    if (!lesson.intro) {
      assert.ok(lesson.knowledgeCheck.questions.length);
      assert.ok(lesson.questions.length);
    }
  }
  assert.deepEqual(new Set(lessons.map(lesson => lesson.lab).filter(Boolean)), new Set(Object.keys(definition.labs)));
  assert.deepEqual(['overview', 'reference', 'sources'].map(page => catalog.resolveRoute(prefix + '/' + page).page),
    ['overview', 'reference', 'sources']);
  for (const assessment of [...units.map(unit => unit.assessment), definition.capstone]) {
    assert.equal(catalog.resolveRoute(prefix + '/assessment/' + assessment.id).assessment.id, assessment.id);
  }
  const scored = [...lessons.filter(lesson => !lesson.intro).map(lesson => lesson.knowledgeCheck), ...units.map(unit => unit.assessment), definition.capstone];
  assert.equal(scored.length, 29);
  assert.equal(scored.flatMap(assessment => assessment.questions).length, 38);
  assert.equal(definition.overview.minutes, 28 + 21 * 13 + 7 * 6 + 45);
});

test('preparation links resolve to published lessons in all seven neighbouring courses', () => {
  const syllabus = JSON.stringify(definition.curriculum);
  const links = [...syllabus.matchAll(/#course\/([a-z-]+)\/([a-z0-9-]+)/g)];
  assert.deepEqual(new Set(links.map(([, id]) => id)), new Set([
    'os', 'containerization', 'computer-networking', 'distributed-systems', 'hpc',
    'observability-reliability-engineering', 'devsecops-ci-cd',
  ]));
  for (const [hash, courseId, lessonId] of links) {
    const route = catalog.resolveRoute(hash);
    assert.equal(route.course?.id, courseId, hash);
    assert.equal(route.lesson?.id, lessonId, hash);
  }
});

test('topology preserves first failure and marks later checks unreachable', () => {
  const open = { dns: true, route: true, ingress: true, archiveRead: true };
  assert.deepEqual(traceRequest(open).map(hop => hop.status), Array(6).fill('Passed'));
  for (const [control, index] of Object.entries({ dns: 0, route: 2, ingress: 3, archiveRead: 5 })) {
    const expected = [...Array(index).fill('Passed'), 'Blocked', ...Array(5 - index).fill('Not reached')];
    assert.deepEqual(traceRequest({ ...open, [control]: false }).map(hop => hop.status), expected);
  }
  assert.deepEqual(traceRequest({ ...open, route: false, archiveRead: false }).map(hop => hop.status),
    ['Passed', 'Passed', 'Blocked', 'Not reached', 'Not reached', 'Not reached']);
});

test('storage upper bounds switch from service time to operations and byte ceilings', () => {
  assert.deepEqual(estimateStorage('block', 4, 1), {
    opsPerSecond: 1000, mbPerSecond: 4, limits: ['In-flight operations / service time'],
  });
  assert.deepEqual(estimateStorage('block', 64, 8), {
    opsPerSecond: 6250, mbPerSecond: 400, limits: ['Byte path'],
  });
  assert.deepEqual(estimateStorage('block', 50, 8), {
    opsPerSecond: 8000, mbPerSecond: 400,
    limits: ['Fixture operation rate', 'In-flight operations / service time', 'Byte path'],
  });
  assert.equal(estimateStorage('file', 1, 32).opsPerSecond, 3000);
  assert.equal(estimateStorage('object', 256, 32).mbPerSecond, 384);
});

test('startup backlog, ready capacity and drain timing handle zero and capped supply', () => {
  assert.deepEqual(estimateCapacity(140, 30, 4), {
    requestedReplicas: 4, readyReplicas: 4, capacity: 200, backlog: 1200, drainSeconds: 20,
  });
  assert.deepEqual(estimateCapacity(140, 30, 2), {
    requestedReplicas: 4, readyReplicas: 2, capacity: 100, backlog: 1200, drainSeconds: null,
  });
  assert.equal(estimateCapacity(200, 30, 4).drainSeconds, null);
  assert.equal(estimateCapacity(100, 120, 2).drainSeconds, 0);
  assert.equal(estimateCapacity(0, 120, 12).requestedReplicas, 2);
  assert.equal(estimateCapacity(200, 0, 2).drainSeconds, null);
  assert.equal(estimateCapacity(200, 0, 4).drainSeconds, 0);
});

test('one-pool loss and site loss distinguish capacity, time, data age and unavailable paths', () => {
  assert.deepEqual(estimateRecovery('normal', 2, 20, 1.2), { survivingCapacity: 120, shortfall: 0 });
  assert.deepEqual(estimateRecovery('pool-loss', 2, 20, 1.2), { survivingCapacity: 60, shortfall: 30 });
  assert.deepEqual(estimateRecovery('pool-loss', 1, 20, 1.2), { survivingCapacity: 0, shortfall: 90 });
  const planned = estimateRecovery('site-loss', 2, 20, 1.2);
  assert.ok(Math.abs(planned.restoreMinutes - 58.33333333333333) < 1e-9);
  assert.equal(planned.dataAgeMinutes, 25);
  assert.deepEqual([planned.meetsTime, planned.meetsPoint], [true, true]);
  assert.deepEqual(estimateRecovery('site-loss', 2, 20, 0.2),
    { restoreMinutes: 125, dataAgeMinutes: 25, meetsTime: false, meetsPoint: true });
  assert.deepEqual(estimateRecovery('site-loss', 2, 30, 1.2).meetsPoint, false);
  assert.deepEqual(estimateRecovery('site-loss', 2, 25, 16 / 45),
    { restoreMinutes: 90, dataAgeMinutes: 30, meetsTime: true, meetsPoint: true });
  assert.deepEqual(estimateRecovery('site-loss', 2, 20, 0),
    { restoreMinutes: null, dataAgeMinutes: 25, meetsTime: false, meetsPoint: true });
});

test('monthly fixture preserves fixed costs, transfer sensitivity and the hybrid tie', () => {
  assert.deepEqual(estimateMonthlyCost(60, 2000), {
    owned: 2500, cloud: 1744, hybrid: 2156, transfer: 160, cloudBurstSlotHours: 480, hybridBurstSlotHours: 240, baselineSlotHours: 2880,
  });
  assert.deepEqual(estimateMonthlyCost(0, 0), {
    owned: 2500, cloud: 1392, hybrid: 1900, transfer: 0, cloudBurstSlotHours: 0, hybridBurstSlotHours: 0, baselineSlotHours: 2880,
  });
  assert.equal(estimateMonthlyCost(60, 6300).hybrid, 2500);
  assert.equal(estimateMonthlyCost(60, 11450).cloud, 2500);
  assert.equal(estimateMonthlyCost(720, 20000).hybrid, 4652);
});

test('the timeline distinguishes growth, a standing queue, recovery and no queue', () => {
  const outcome = (demand, ceiling, startup = 30) => queueOutcome(demand, estimateCapacity(demand, startup, ceiling));
  assert.match(outcome(140, 2), /growing by 40 jobs\/s/);
  assert.match(outcome(140, 2, 0), /growing by 40 jobs\/s/);
  assert.match(outcome(150, 3), /stays at 1500 jobs/);
  assert.match(outcome(140, 4), /clears the queue in 20 s/);
  assert.match(outcome(80, 4), /stays empty/);
  assert.match(outcome(0, 4), /stays empty/);
});

test('storage axes show the full byte and concurrency ceilings', () => {
  assert.ok(storageTicks.ops.at(-1) >= 500 * 1000 / 1);
  assert.ok(storageTicks.bytes.at(-1) >= 32 * 1000 / 1 * 256 / 1000);
});

test('cost comparison marks all and only the lowest totals', () => {
  assert.deepEqual(lowestCostOptions(estimateMonthlyCost(320, 1100)), ['owned', 'hybrid']);
  assert.deepEqual(lowestCostOptions(estimateMonthlyCost(60, 2000)), ['cloud']);
});
