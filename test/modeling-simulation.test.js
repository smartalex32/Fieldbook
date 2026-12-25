import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assessmentHref, createCatalog, courseHref } from '../src/catalog.js';
import course from '../src/courses/modeling-simulation/course.js';
import {
  compareIntake, createStream, drawWaves, eventTimes, intakeExperiment, intakeTrace, queueAt, simulateIntake, simulateTank, tankReadings,
  tankVolume, tankWithInflow, worstGap,
} from '../src/courses/modeling-simulation/labs/models.js';

test('the Modeling & Simulation manifest resolves its course, lessons and assessments independently', () => {
  const catalog = createCatalog([course]);
  const indexed = catalog.coursesById.get('modeling-simulation');
  const root = courseHref(indexed);
  assert.equal(catalog.resolveRoute(root).lesson.id, 'intended-use');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(root + '/' + page).page, page);
  }
  assert.equal(indexed.curriculum.length, 2);
  const units = indexed.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 4);
  assert.equal(indexed.lessons.length, 10);
  assert.equal(indexed.assessments.size, 15);
  for (const lesson of indexed.lessons) {
    assert.equal(catalog.resolveRoute(courseHref(indexed, lesson)).lesson, lesson);
    assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
    assert.ok(lesson.examples.length, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    assert.equal(indexed.assessments.get(lesson.knowledgeCheck.id).scope, 'Knowledge check');
  }
  for (const assessment of [...units.map(unit => unit.assessment), indexed.capstone]) {
    assert.equal(catalog.resolveRoute(assessmentHref(indexed, assessment)).assessment.id, assessment.id);
  }
  assert.ok(indexed.lessonsById.get('replication-and-uncertainty').searchText.includes('common random numbers'));
});

test('the independent outline and coverage map match the manifest sequence and media', async () => {
  const plan = await readFile(new URL('../docs/modeling-simulation-course-plan.md', import.meta.url), 'utf8');
  const catalog = createCatalog([course]);
  const lessons = catalog.courses[0].lessons;
  const [coverage, outline] = plan.split('## Coverage map')[1].split('## Outline');
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` [^|]+ \| ([^|]+) \| [^|]+ \| ([^|]+) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), lessons.map(lesson => lesson.id));
  for (const [index, [, id, dependencies, medium]] of rows.entries()) {
    const lesson = lessons[index];
    const prerequisiteIds = [...dependencies.matchAll(/`([\w-]+)`/g)].map(match => match[1]);
    assert.deepEqual(lesson.prerequisites ?? [], prerequisiteIds, id);
    assert.equal(Boolean(lesson.figureAfter), medium.includes('figure'), id);
    assert.equal(Boolean(lesson.lab), medium.includes('lab'), id);
  }
  for (const [, id] of coverage.matchAll(/`([\w-]+)`/g)) {
    assert.ok(catalog.courses[0].lessonsById.has(id), id);
  }
  assert.deepEqual(
    Object.keys(course.labs).sort(),
    [...new Set(lessons.flatMap(lesson => lesson.lab ?? []))].sort(),
  );
});

test('the queue hand trace keeps arrival order at tie times and follows every truck through completion', () => {
  const { arrivals, durations } = intakeTrace;
  const single = simulateIntake(arrivals, durations, 1);
  assert.deepEqual(single.trucks.map(truck => [truck.start, truck.finish, truck.wait]), [
    [0, 80, 0], [80, 125, 50], [125, 165, 45], [165, 195, 40],
  ]);
  assert.equal(single.maxWait, 50);

  const double = simulateIntake(arrivals, durations, 2);
  assert.deepEqual(double.trucks.map(truck => truck.bay), [1, 2, 2, 1]);
  assert.equal(double.maxWait, 0);
  assert.deepEqual(simulateIntake([0, 0, 0], [10, 10, 10], 2).trucks.map(truck => [truck.bay, truck.wait]), [
    [1, 0], [2, 0], [1, 10],
  ]);
  assert.deepEqual(simulateIntake([], [], 1), { trucks: [], maxWait: 0 });
  assert.throws(() => simulateIntake([20, 10], [2, 2], 1), RangeError);
});

test('Euler drawdown agrees with its geometric recurrence and converges to exact decay', () => {
  const results = [4, 8, 16, 32].map(steps => simulateTank(steps));
  const expected = [6.25, 10.01129150390625, 11.80670870212488, 12.678878637700036];
  for (const [index, simulation] of results.entries()) {
    assert.equal(simulation.points.at(-1).time, 200);
    assert.ok(Math.abs(simulation.estimate - expected[index]) < 1e-10);
    assert.ok(Math.abs(simulation.exact - 13.53352832366127) < 1e-10);
    if (index > 0) assert.ok(simulation.error < results[index - 1].error);
  }
  assert.ok(results[1].error > 2 && results[2].error < 2 && results[3].error < 1);
  assert.equal(simulateTank(1).estimate, -100);
  assert.equal(simulateTank(2).estimate, 0);
  assert.equal(tankVolume(0), 100);
  assert.equal(simulateTank(3, { initialVolume: 25, rate: 0, horizon: 50 }).error, 0);
});

test('the teaching generator reproduces the published Park–Miller checkpoint', () => {
  const draw = createStream(1);
  let value;
  for (let index = 0; index < 10000; index++) value = draw();
  assert.equal(Math.round(value * 2147483647), 1043618065);
  assert.throws(() => createStream(0), RangeError);
});

test('the seeded paired experiment reproduces the capstone counts, prefixes and sampling error', () => {
  const baseline = { ...intakeExperiment, seed: 2031, replications: 128 };
  const scenarios = [
    [60, 0.25, 47, 0, 0.042773974706069945],
    [35, 0.25, 107, 3, 0.03463462265730888],
    [60, 0.75, 124, 0, 0.015439349844538378],
    [35, 0.75, 128, 70, 0.04417241936858356],
  ];
  for (const [arrivalSpacing, longProbability, oneCount, twoCount, expectedError] of scenarios) {
    const settings = { ...baseline, arrivalSpacing, longProbability };
    const result = compareIntake(settings);
    assert.equal(result.oneCount, oneCount);
    assert.equal(result.twoCount, twoCount);
    assert.equal(result.reduction, (oneCount - twoCount) / settings.replications);
    assert.ok(Math.abs(result.standardError - expectedError) < 1e-12);
    assert.deepEqual(compareIntake(settings), result);
    const shortRun = compareIntake({ ...settings, replications: 16 });
    assert.deepEqual(result.runningReduction.slice(0, 16), shortRun.runningReduction);
  }
});

test('deterministic experiment limits preserve the strict exceedance threshold', () => {
  // At 30 s spacing with all services 100 s, two bays reach a wait of 120 s.
  const congested = compareIntake({ ...intakeExperiment, arrivalSpacing: 30, longProbability: 1 });
  assert.equal(congested.oneCount, intakeExperiment.replications);
  assert.equal(congested.twoCount, intakeExperiment.replications);
  assert.equal(congested.reduction, 0);
  assert.equal(congested.standardError, 0);

  // At 80 s spacing with all services 100 s, both bays immediately serve every arrival.
  const longLoads = compareIntake({ ...intakeExperiment, arrivalSpacing: 80, longProbability: 1 });
  assert.equal(longLoads.reduction, 1);
  assert.equal(longLoads.twoCount, 0);

  // At 40 s spacing and 100 s service, the two-bay maximum wait is exactly 60 s.
  assert.equal(simulateIntake([0, 40, 80, 120, 160, 200, 240, 280], Array(8).fill(100), 2).maxWait, 60);
  const limit = compareIntake({ ...intakeExperiment, arrivalSpacing: 40, longProbability: 1 });
  assert.equal(limit.oneCount, intakeExperiment.replications);
  assert.equal(limit.twoCount, 0);
});

test('at every event each arrived truck is in line, in a bay or gone', () => {
  const { arrivals, durations } = intakeTrace;
  for (const bays of [1, 2]) {
    const { trucks } = simulateIntake(arrivals, durations, bays);
    for (const time of eventTimes(trucks)) {
      const { waiting, serving, left } = queueAt(trucks, time, bays);
      const seen = [...waiting, ...serving.filter(truck => truck >= 0), ...left].sort();
      assert.deepEqual(seen, trucks.flatMap(({ arrival }, index) => arrival <= time ? [index] : []));
      assert.equal(serving.length, bays);
    }
  }
  assert.deepEqual(eventTimes(simulateIntake(arrivals, durations, 1).trucks), [0, 30, 80, 125, 165, 195]);
  assert.deepEqual(queueAt(simulateIntake(arrivals, durations, 1).trucks, 80, 1), { waiting: [2], serving: [1], left: [0] });
});

test('a second bay never makes a wave worse, and the drawn waves match the counts', () => {
  for (const arrivalSpacing of [30, 45, 60, 90]) {
    for (const longProbability of [0, 0.25, 0.75, 1]) {
      const settings = { seed: 2026, replications: 128, arrivalSpacing, longProbability };
      const waves = drawWaves(settings);
      assert.ok(waves.every(({ one, two, oneOver, twoOver }) => two.maxWait <= one.maxWait && oneOver >= twoOver));
      const { oneCount, twoCount } = compareIntake(settings);
      assert.equal(waves.filter(wave => wave.oneOver).length, oneCount);
      assert.equal(waves.filter(wave => wave.twoOver).length, twoCount);
    }
  }
  const eighth = drawWaves({ ...intakeExperiment, replications: 8 }).at(-1);
  assert.deepEqual(eighth.one.trucks.map(({ wait }) => wait), [0, 0, 0, 40, 20, 0, 40, 80]);
  assert.equal(eighth.two.maxWait, 0);
});

test('the teaching-example counts quoted in the lessons and drawings hold', () => {
  const count = change => compareIntake({ ...intakeExperiment, replications: 256, ...change }).oneCount;
  assert.deepEqual([{}, { arrivalSpacing: 45 }, { longProbability: 0.5 }, { arrivalSpacing: 45, longProbability: 0.5 }].map(count), [84, 144, 201, 243]);
  assert.deepEqual([{ seed: 2027 }, { longProbability: 0.3 }, { arrivalSpacing: 55 }].map(count), [77, 111, 101]);
});

test('the tank with inflow keeps its balance and settles where inflow equals outflow', () => {
  const settings = { initialVolume: 30, rate: 0.01, inflow: 0.5 };
  for (const time of [0, 40, 180]) {
    const slope = (tankWithInflow(time + 1e-4, settings) - tankWithInflow(time - 1e-4, settings)) / 2e-4;
    assert.ok(Math.abs(slope - (0.5 - 0.01 * tankWithInflow(time, settings))) < 1e-6);
  }
  assert.ok(Math.abs(tankWithInflow(5000, settings) - 50) < 1e-9);
  assert.equal(tankWithInflow(70, { initialVolume: 100, rate: 0.01, inflow: 0 }), tankVolume(70));
});

test('tuning the outlet coefficient can pass one tank run but never both', () => {
  const times = [0, 25, 50, 75, 100, 125, 150, 175, 200];
  const [tuning, fresh] = [100, 40].map(volume => tankReadings(volume, times));
  assert.ok([...tuning, ...fresh].every(([, volume]) => volume >= 0));
  const gaps = Array.from({ length: 16 }, (_, index) => (5 + index) / 1000).map(rate => [
    rate, worstGap(tuning, { initialVolume: 100, rate }), worstGap(fresh, { initialVolume: 40, rate }),
  ]);
  assert.deepEqual(gaps.filter(([, gap]) => gap <= 8).map(([rate]) => rate), [0.014]);
  assert.ok(gaps.every(([, first, second]) => Math.max(first, second) > 8));
  assert.ok(Math.abs(gaps.find(([rate]) => rate === 0.01)[1] - 16.363) < 1e-3);
});
