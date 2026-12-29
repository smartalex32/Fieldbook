import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import course from '../src/courses/scientific-machine-learning-physics-informed-modeling/course.js';
import { definitions } from '../src/courses.js';
import {
  exactTemperature, finiteDifference, rmsError, seededUniform,
} from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/heat-model.js';
import { fitConstraints } from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/constraint-model.js';
import {
  fitReading, inverseEstimate, maxAlpha, scalarAssimilation,
} from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/inverse-model.js';
import {
  midpointGp, midpointTraining, surrogateComparison,
} from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/surrogate-model.js';
import { applyOperator, learnedGains } from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/operator-model.js';
import { coolingAt, lossAndGradient, network, trainCooling } from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/network-model.js';
import {
  blendedForecast, conditionCheck, costRoutes, differenceSlope, dyeRun, keepFrequencies, motionRun, neighbourRate, routeRuns, sensitivitySteps, splitStudy,
} from '../src/courses/scientific-machine-learning-physics-informed-modeling/labs/study-models.js';

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} within ${tolerance} of ${expected}`);
}

const units = course.curriculum.flatMap(group => group.units);
const lessons = units.flatMap(unit => unit.lessons);
const planned = readFileSync(new URL('../docs/scientific-machine-learning-physics-informed-modeling-course-plan.md', import.meta.url), 'utf8');
const courseMap = new Map([...definitions, course].map(definition =>
  [definition.id, new Set(definition.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons.map(l => l.id))))],
));

test('implemented order follows the planned sequence with only backward prerequisites', () => {
  const outline = planned.split('## Outline')[1].split('## Labs')[0];
  const plannedIds = [...outline.matchAll(/^\| (?:[^|]* · )?`([a-z-]+)` \(/gm)].map(match => match[1]);
  assert.deepEqual(lessons.map(lesson => lesson.id), plannedIds);
  assert.equal(course.overview.minutes, lessons.reduce((total, lesson) => total + lesson.minutes, 0));
  const seen = new Set();
  for (const unit of units) {
    const intro = unit.lessons[0];
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(intro.id));
    assert.ok(unit.assessment.questions.length >= 3);
    for (const lesson of unit.lessons) {
      assert.ok(!seen.has(lesson.id));
      assert.ok(lesson.summary && lesson.outcome, lesson.id);
      assert.notEqual(lesson.summary, lesson.outcome, lesson.id);
      for (const predecessor of lesson.prerequisites ?? []) assert.ok(seen.has(predecessor), predecessor);
      assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
      if (lesson.intro) {
        assert.deepEqual(lesson.questions, []);
        assert.equal(lesson.knowledgeCheck, undefined);
      } else {
        assert.ok(lesson.examples.length);
        assert.ok(lesson.questions.length);
        assert.ok(lesson.knowledgeCheck);
      }
      seen.add(lesson.id);
    }
  }
  assert.deepEqual([...new Set(lessons.flatMap(l => l.lab ?? []))].sort(), Object.keys(course.labs).sort());
  for (const item of course.overview.prerequisites) {
    if (item.lessonId) assert.ok(courseMap.get(item.courseId)?.has(item.lessonId), item.lessonId);
  }
  const routeLinks = [...JSON.stringify(lessons).matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g)];
  for (const [, courseId, id] of routeLinks) {
    if (courseId === course.id && id === 'sources') assert.ok(course.Sources);
    else assert.ok(courseMap.get(courseId)?.has(id), courseId + '/' + id);
  }
});

test('the explicit sine calculation matches an independent recurrence and converges under refinement', () => {
  close(exactTemperature(0.5, 0.5, 0.1), 0.6104980252657972);
  const checks = [
    [10, 20, 0.609252167050785],
    [20, 80, 0.6101878641727457],
    [40, 320, 0.6104205659335578],
  ];
  let error = Infinity;
  for (const [intervals, steps, centre] of checks) {
    const result = finiteDifference(0.5, 0.1, intervals);
    close(result.values[intervals / 2], centre);
    assert.equal(result.steps, steps);
    assert.equal(result.updates, steps * (intervals - 1));
    assert.equal(result.values[0], 0);
    assert.equal(result.values.at(-1), 0);
    close(result.diffusionNumber, 0.25);
    const current = Math.abs(result.values[intervals / 2] - 0.6104980252657972);
    assert.ok(current < error / 3.9);
    error = current;
  }
  const start = finiteDifference(0, 0.1, 10);
  assert.equal(start.steps, 0);
  assert.equal(start.values[5], 1);
  assert.equal(finiteDifference(1, 0.2, 40).steps, 1280);
});

test('the POD fit and Gaussian process expose different shift and uncertainty evidence', () => {
  const [start, repeat] = [seededUniform(42), seededUniform(42)];
  assert.equal(start(), repeat());
  close(midpointTraining[0].value, 0.8122897026152603);
  const one = surrogateComparison({ time: 0.5, alpha: 0.11, rank: 1, shifted: false });
  const two = surrogateComparison({ time: 0.5, alpha: 0.11, rank: 2, shifted: false });
  const shifted = surrogateComparison({ time: 0.5, alpha: 0.11, rank: 2, shifted: true });
  assert.ok(rmsError(two.reduced, two.exact) < rmsError(one.reduced, one.exact));
  assert.ok(rmsError(shifted.reduced, shifted.exact) > rmsError(two.reduced, two.exact));
  assert.deepEqual(shifted.gp, two.gp);
  assert.notEqual(shifted.exact[10], two.exact[10]);
  assert.ok(shifted.withinRange);
  assert.equal(surrogateComparison({ time: 1, alpha: 0.25, rank: 2, shifted: false }).withinRange, false);

  const gp = midpointGp(0.055);
  // Independent NumPy dense solve on the seven seeded rows.
  close(gp.mean, 0.5749307379686669);
  close(gp.latentSd, 0.008680250230074536);
  close(gp.observationSd, 0.013241855763325316);
  close(gp.observationSd ** 2 - gp.latentSd ** 2, 0.0001);
  assert.ok(midpointGp(0.25).latentSd > gp.latentSd);

  const query = { time: 0.5, alpha: 0.05, rank: 1 };
  const nominalProbe = surrogateComparison({ ...query, shifted: false });
  const shiftedProbe = surrogateComparison({ ...query, shifted: true });
  close(nominalProbe.exact[10], 0.7813437305474442);
  close(shiftedProbe.exact[10], 0.6945138561599495);
  close(nominalProbe.gp.mean, 0.7697157581246609);
  close(nominalProbe.gp.latentSd, 0.010414759330138981);
  assert.deepEqual(shiftedProbe.gp, nominalProbe.gp);
  assert.ok(shiftedProbe.withinRange);
  assert.ok(Math.abs(nominalProbe.exact[10] - nominalProbe.gp.mean) < 1.96 * nominalProbe.gp.latentSd);
  assert.ok(Math.abs(shiftedProbe.exact[10] - shiftedProbe.gp.mean) > 1.96 * shiftedProbe.gp.latentSd);
});

test('surrogate products use exact training coordinates at both inclusive bounds', () => {
  for (const [alpha, time, z, withinRange] of [
    [0.19, 0.1, 0.019, false],
    [0.04, 0.5, 0.020, true],
    [0.21, 0.1, 0.021, true],
    [0.13, 0.6, 0.078, true],
    [0.10, 0.8, 0.080, true],
    [0.20, 0.4, 0.080, true],
    [0.09, 0.9, 0.081, false],
  ]) {
    const result = surrogateComparison({ alpha, time, rank: 2, shifted: false });
    assert.equal(result.z, z);
    assert.equal(result.withinRange, withinRange);
    if (z === 0.02 || z === 0.08) {
      assert.equal(midpointTraining.filter(point => point.z === result.z).length, 1);
      close(rmsError(result.reduced, result.exact), 0);
    }
  }
});

test('constraint modes preserve independent residual, initial, endpoint and field errors', () => {
  const soft = fitConstraints(1, 'soft');
  const weighted = fitConstraints(20, 'soft');
  const hard = fitConstraints(1, 'hard');
  const unweighted = fitConstraints(0, 'soft');
  const zero = fitConstraints(0, 'zero');
  assert.ok(weighted.equationError < soft.equationError);
  assert.ok(weighted.initialError > soft.initialError);
  assert.ok(soft.boundaryError > 0.01);
  assert.equal(hard.boundaryError, 0);
  assert.equal(hard.initialError, 0);
  assert.ok(hard.equationError > soft.equationError);
  assert.ok(hard.fieldError < soft.fieldError);
  assert.equal(zero.equationError, 0);
  close(zero.fieldError, 0.6104980252657972 * Math.sqrt(10 / 21));
  close(zero.initialError, Math.sqrt(10 / 21));
  assert.ok(zero.residualSlice.every(value => value === 0));
  assert.equal(zero.objective, null);
  close(unweighted.equationError, 0.27752731122149277);
  close(unweighted.objective.terms.equation.loss, 0.052528276383034256);
  assert.equal(unweighted.objective.terms.equation.contribution, 0);
  close(unweighted.objective.coefficientPenalty, 1.2879994274026557e-8, 1e-13);
  close(unweighted.objective.total, 1.287999713701176e-8, 1e-13);
  close(weighted.objective.terms.equation.contribution, 20 * weighted.objective.terms.equation.loss, 1e-13);
  const weightedSum = Object.values(weighted.objective.terms)
    .reduce((sum, { contribution }) => sum + contribution, weighted.objective.coefficientPenalty);
  close(weighted.objective.total, weightedSum, 1e-13);
  assert.equal(hard.objective.terms.initial.contribution, 0);
  assert.equal(hard.objective.terms.endpoint.contribution, 0);
});

test('inverse fitting distinguishes time zero, known start, one reading and two readings', () => {
  close(fitReading(0.7, 0.5), 0.10032927538954697);
  assert.equal(fitReading(0, 1), null);
  const none = inverseEstimate(0, 0.08);
  assert.equal(none.estimate, null);
  assert.equal(none.amplitude, 1);
  assert.ok(none.losses.every(value => value.y === none.losses[0].y));
  const oneAtZero = inverseEstimate(0, 0.08, true);
  assert.equal(oneAtZero.estimate, null);
  close(oneAtZero.amplitude, oneAtZero.observation);
  close(oneAtZero.minimumLoss, 0);
  const twoAtZero = inverseEstimate(0, 0.08, true, true);
  const [first, second] = twoAtZero.observations;
  assert.equal(twoAtZero.estimate, null);
  close(twoAtZero.amplitude, (first + second) / 2);
  close(twoAtZero.minimumLoss, (first - second) ** 2 / 4);
  assert.ok(twoAtZero.losses.every(({ y, amplitude }) => y === twoAtZero.minimumLoss && amplitude === twoAtZero.amplitude));
  const known = inverseEstimate(0.7, 0);
  close(known.estimate, 0.1);
  close(known.sensitivity, -3.462228717417739);
  close(known.minimumLoss, 0);

  const ambiguous = inverseEstimate(0.7, 0, true, false);
  assert.equal(ambiguous.estimate, null);
  assert.ok(ambiguous.tied.some(candidate => candidate.x === 0.1));
  assert.ok(ambiguous.tied.length > 1);
  const resolved = inverseEstimate(0.7, 0, true, true);
  close(resolved.estimate, 0.1);
  close(resolved.amplitude, 1);
  close(resolved.minimumLoss, 0);
  const firstReading = inverseEstimate(0.01, 0.08);
  close(firstReading.estimate, maxAlpha);
  assert.match(firstReading.status, /search bound/);
  close(scalarAssimilation(0.6, 0.04, 0.5, 0.01).estimate, 0.52);
  close(scalarAssimilation(0.6, 0.04, 0.5, 0.01).variance, 0.008);
});

test('the learned operator recovers trained gains and loses an orthogonal unseen mode', () => {
  close(learnedGains[0], 0.7813437305474442);
  close(learnedGains[1], 0.37270783885343794);
  const retained = applyOperator(0.7, 0.1, 0);
  const shifted = applyOperator(0.7, 0.1, 0.8);
  close(rmsError(retained.fitted, retained.reference), 0);
  close(rmsError(shifted.fitted, shifted.reference), 0.8 * 0.10853734298436828 * Math.sqrt(10 / 21));
  assert.ok(rmsError(shifted.numerical, shifted.reference) < 0.002);
  close(rmsError(shifted.fitted, retained.fitted), 0);
  assert.equal(shifted.fitted[0], 0);
  assert.equal(shifted.fitted.at(-1), 0);
});

test('the capstone prescreen assigns all 100 starts to an accuracy-matched route', () => {
  let accepted = 0;
  for (let i = 0; i < 100; i++) {
    const third = i < 70 ? 0 : i < 80 ? 0.4 : 0.8;
    const { fitted, numerical, reference } = applyOperator(0.60 + 0.002 * i, 0.10, third);
    const inScope = Math.abs(third) <= 0.4;
    assert.equal(rmsError(fitted, reference) <= 0.03, inScope);
    if (inScope) accepted++;
    const selected = inScope ? fitted : numerical;
    assert.ok(rmsError(selected, reference) <= 0.03);
    assert.ok(Math.max(Math.abs(selected[0]), Math.abs(selected.at(-1))) <= 0.01);
    assert.ok(rmsError(numerical, reference) <= 0.03);
  }
  assert.equal(accepted, 80);
  assert.equal(200 + accepted + 5 * (100 - accepted), 380);
});

test('a point moves towards the average of its neighbours', () => {
  const peak = neighbourRate([0.8, 1, 0.8]);
  close(peak.curvature, -40);
  close(peak.rate, -4);
  close(peak.next, 0.96);
  close(neighbourRate([0.6, 0.8, 1]).rate, 0);
  assert.ok(neighbourRate([0.6, 0.6, 1]).rate > 0);
});

test('held-out points have neighbours from their own run and held-out runs have none', () => {
  const points = splitStudy('points', null);
  assert.equal(points.sameRun, 1);
  for (let run = 0; run < 10; run++) assert.equal(splitStudy('runs', run).sameRun, 0);
  assert.ok(splitStudy('runs', 8).error > 1.9 * points.error);
});

test('the small network has a true gradient and needs the rule to extrapolate', () => {
  const readings = [[0.2, 0.8], [0.8, 0.5]];
  const weights = Float64Array.from({ length: 25 }, (_, k) => Math.sin(3 * k + 1) / 2);
  const { gradient } = lossAndGradient(weights, readings, true);
  gradient.forEach((slope, k) => {
    const shifted = by => { const copy = weights.slice(); copy[k] += by; return lossAndGradient(copy, readings, true).loss; };
    close((shifted(1e-5) - shifted(-1e-5)) / 2e-5, slope, 1e-6);
  });
  close(network(weights, 0.7).slope, (network(weights, 0.7001).value - network(weights, 0.6999).value) / 0.0002, 1e-6);
  const last = mode => trainCooling(mode, 0.03).snapshots.at(-1);
  const [alone, guided] = [last('readings'), last('both')];
  assert.ok(alone.loss < 1e-4 && alone.error > 0.2);
  assert.ok(guided.error < 0.005 && guided.residual < 0.02);
  assert.ok(Math.abs(network(guided.weights, 2).value - coolingAt(2)) < 0.005);
});

test('a finite difference loses to bending at long steps and to rounding at short ones', () => {
  const miss = (n, kind) => Math.abs(differenceSlope(0.5, 10 ** -n, kind).error);
  close(miss(1, 'forward'), 0.4, 1e-5);
  assert.ok(miss(4, 'forward') < miss(3, 'forward') && miss(7, 'forward') > miss(1, 'forward'));
  assert.ok(miss(1, 'centred') < 1e-6);
});

test('sensitivity through the steps matches the closed form', () => {
  for (const steps of [1, 2, 4, 10]) {
    const { rows, check } = sensitivitySteps(0.1, steps);
    close(rows.at(-1).sensitivity, -2 * steps * 0.8 ** (steps - 1));
    close(rows.at(-1).sensitivity, check, 0.05);
  }
});

test('readings correct a forecast, and a sensor offset stays hidden from its spread', () => {
  const [honest, biased, blind] = [blendedForecast(0.2, 0.1, 0), blendedForecast(0.2, 0.1, 0.2), blendedForecast(0.2, 0.1, 0, false)];
  close(honest[0].gain, 0.8);
  const miss = step => Math.abs(step.updated - step.truth);
  assert.ok(miss(honest[2]) < 0.02 && miss(biased[2]) > 0.1 && miss(blind[2]) > 0.15);
  honest.forEach((step, k) => assert.equal(step.updatedSd, biased[k].updatedSd));
});

test('a wrong rate and a crude solver fail in different ways', () => {
  const swing = rows => Math.max(...rows.map(({ q }) => Math.abs(q)));
  const miss = rows => Math.abs(rows.at(-1).q - rows.at(-1).exact);
  assert.ok(swing(motionRun(0, 0.05, 'euler')) > 0.79);
  assert.ok(miss(motionRun(0, 0.05, 'midpoint')) < 0.01);
  close(miss(motionRun(-0.1, 0.05, 'midpoint')), miss(motionRun(-0.1, 0.01, 'midpoint')), 0.01);
});

test('a coarse grid turns frequency nine into seven', () => {
  close(keepFrequencies(32, 9).error, 0, 1e-9);
  const sizes = keepFrequencies(16, 8).parts.map(({ size }) => size);
  close(sizes[7], 0.35);
  close(keepFrequencies(16, 8).error, 0.35, 1e-6);
});

test('a shared transfer keeps the total at every share, and a mismatch does not', () => {
  const total = row => row.reduce((a, b) => a + b, 0);
  for (const share of [0, 0.5, 1, 1.2]) dyeRun(share, 0, 6).forEach(row => close(total(row), 8));
  close(total(dyeRun(0.5, 0.2, 6)[1]), 7.2);
  close(Math.min(...dyeRun(1.2, 0, 6)[1]), -1.2);
});

test('pooled errors, break-even and the route limit follow from the same fitted map', () => {
  const few = conditionCheck(2);
  assert.ok(few.pooled < 0.03 && few.changed > 0.03);
  assert.ok(conditionCheck(5).pooled > 0.03);
  assert.equal(conditionCheck(0).changed, null);
  const costs = costRoutes(200, 5, 1);
  assert.equal(costs.meet, 50);
  assert.equal(costs.solver(50), costs.fitted(50));
  assert.equal(costRoutes(200, 5, 5).meet, null);
  const { accepted, failing, needless, cost } = routeRuns(0.4);
  assert.deepEqual({ accepted, failing, needless, cost }, { accepted: 21, failing: 0, needless: 0, cost: 166 });
  assert.equal(routeRuns(0.5).failing, 5);
});
