import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import environmental from '../src/courses/environmental-modeling/course.js';
import { darcyTransect, multiYearExceedance, routeStorm } from '../src/courses/environmental-modeling/labs/water-models.js';
import { airBox, coexistence, energyResponse, interactionRates, logisticCount, predatorPrey } from '../src/courses/environmental-modeling/labs/dynamics-models.js';
import { transportPulse } from '../src/courses/environmental-modeling/labs/transport-model.js';
import { compareStormUncertainty, corridorEdges, leastCostRoute } from '../src/courses/environmental-modeling/labs/spatial-models.js';

const near = (actual, expected, tolerance = 1e-9) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
};

test('environmental course indexes its complete staged curriculum and independent preparation', () => {
  const catalog = createCatalog([environmental]);
  const [course] = catalog.courses;
  const route = relative => catalog.resolveRoute('#course/environmental-modeling' + relative);
  assert.equal(course.id, 'environmental-modeling');
  assert.equal(course.defaultLessonId, 'what-crosses-the-boundary');
  assert.equal(catalog.domainOf(course).id, 'energy');
  assert.equal(route('').lesson.id, course.defaultLessonId);
  for (const page of ['overview', 'reference', 'sources']) assert.equal(route('/' + page).page, page);
  assert.equal(route('/assessment/' + course.capstone.id).assessment.scope, 'Capstone');
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.equal(course.lessons.length, 39);
  assert.equal(course.lessons.filter(lesson => lesson.intro).length, 12);
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 7);
  assert.equal(course.assessments.size, 12);
  assert.deepEqual(course.lessons.filter(lesson => lesson.knowledgeCheck).map(lesson => lesson.id), [
    'conservation-and-equilibrium', 'air-pressure-and-energy', 'advection-diffusion-decay',
  ]);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 85));
  assert.ok(course.overview.prerequisites.every(item => !item.courseId));

  const units = course.curriculum.flatMap(group => group.units);
  for (const unit of units) {
    const opening = unit.lessons[0];
    const practice = unit.lessons.find(lesson => !lesson.intro);
    assert.ok(opening.intro);
    assert.ok(practice.prerequisites.includes(opening.id));
    assert.equal(route('/assessment/' + unit.assessment.id).assessment.scope, 'Unit assessment');
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }

  const usedLabs = new Set(course.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : []));
  assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
  assert.equal(usedLabs.size, 9);
  assert.equal(course.lessonsById.get('air-pressure-and-energy').lab, 'energy');
  assert.equal(course.lessonsById.get('species-interactions').lab, 'predator-prey');
  for (const lesson of course.lessons) {
    assert.equal(route('/' + lesson.id).lesson.id, lesson.id);
    assert.ok(lesson.sources.length > 0);
    assert.ok(lesson.sources.every(source => new URL(source.url).protocol === 'https:'));
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote);
    if (!lesson.intro) assert.ok(lesson.examples.length && lesson.questions.length);
  }
  assert.equal(course.Illustration.$$typeof, Symbol.for('react.lazy'));
  assert.equal(course.Sources.$$typeof, Symbol.for('react.lazy'));
});

test('a uniform event gives the continuous linear-reservoir reference and closes at bounded extremes', () => {
  const reference = routeStorm({ rainMm: 40, imperviousFraction: 1, perviousLossMm: 12, routingHours: 2 });
  const stormEnd = reference.points.find(point => point.hour === 4);
  near(reference.peakM3s * 3_600, 17_293.294335267746);
  near(stormEnd.storageM3, 34_586.58867053549);
  near(stormEnd.releasedM3, 45_413.41132946451);
  near(reference.releasedM3 + reference.storageM3, 80_000);
  near(reference.residualM3, 0);

  const routed = routeStorm({ rainMm: 40, imperviousFraction: 0.3, perviousLossMm: 12, routingHours: 2 });
  const slower = routeStorm({ rainMm: 40, imperviousFraction: 0.3, perviousLossMm: 12, routingHours: 12 });
  near(routed.retainedM3, 16_800);
  near(routed.runoffM3, 63_200);
  near(slower.runoffM3, routed.runoffM3);
  assert.ok(slower.peakM3s < routed.peakM3s && slower.storageM3 > routed.storageM3);

  const dry = routeStorm({ rainMm: 0, imperviousFraction: 1, perviousLossMm: 40, routingHours: 12 });
  assert.ok(dry.points.every(point => point.storageM3 === 0 && point.dischargeM3s === 0));
  const retained = routeStorm({ rainMm: 15, imperviousFraction: 0, perviousLossMm: 40, routingHours: 1 });
  near(retained.retainedM3, 30_000);
  assert.equal(retained.runoffM3, 0);

  for (const routingHours of [1, 12]) {
    const maximum = routeStorm({ rainMm: 80, imperviousFraction: 1, perviousLossMm: 0, routingHours });
    near(maximum.runoffM3, 160_000);
    near(maximum.residualM3, 0);
    assert.ok(maximum.points.every(point => Number.isFinite(point.storageM3) && point.storageM3 >= 0));
  }
});

test('signed Darcy flow matches the head boundary and no-gradient limits', () => {
  const sample = darcyTransect({ bankHeadM: 104, streamHeadM: 100, conductivityMd: 4 });
  near(sample.fluxMd, 0.08);
  near(sample.dischargeM3d, 8);
  near(sample.poreVelocityMd, 0.32);
  near(darcyTransect({ bankHeadM: 104, streamHeadM: 106, conductivityMd: 4 }).dischargeM3d, -4);
  near(darcyTransect({ bankHeadM: 100, streamHeadM: 100, conductivityMd: 8 }).dischargeM3d, 0);
  near(darcyTransect({ bankHeadM: 106, streamHeadM: 94, conductivityMd: 0 }).dischargeM3d, 0);
});

test('annual exceedance uses fixed independent years and their complement', () => {
  near(multiYearExceedance(0.01, 30), 0.2602996266117198);
  near(multiYearExceedance(0, 30), 0);
  near(multiYearExceedance(1, 1), 1);
  near(multiYearExceedance(0.2, 0), 0);
});

test('ventilation and one-box energy balance follow their references and limits', () => {
  near(airBox({ windMs: 2, depthM: 100 }).enhancementMicrogramsM3, 50);
  near(airBox({ windMs: 2, depthM: 200 }).enhancementMicrogramsM3, 25);
  near(airBox({ windMs: 2, depthM: 100, sourceGs: 0 }).enhancementMicrogramsM3, 0);
  assert.equal(airBox({ windMs: 0, depthM: 100 }).enhancementMicrogramsM3, null);

  const halfway = energyResponse({ forcingWm2: 4, feedbackWm2K: 2, years: 10 * Math.log(2) });
  near(halfway.warmingK, 1);
  near(halfway.equilibriumK, 2);
  near(halfway.imbalanceWm2, 2);
  const equilibrium = energyResponse({ forcingWm2: 4, feedbackWm2K: 2, years: 1_000 });
  near(equilibrium.warmingK, 2);
  near(equilibrium.imbalanceWm2, 0);
  assert.deepEqual(energyResponse({ forcingWm2: 0, feedbackWm2K: 0.5, years: 40 }),
    { warmingK: 0, equilibriumK: 0, imbalanceWm2: 0 });
});

test('logistic and interacting populations sustain equilibrium and demonstrate directional feedback', () => {
  const settings = { capacity: 120, growthPerMonth: 0.3, months: 24 };
  near(logisticCount({ initialCount: 0, ...settings }), 0);
  near(logisticCount({ initialCount: 120, ...settings }), 120);
  near(logisticCount({ initialCount: 180, ...settings, growthPerMonth: 0 }), 180);
  assert.ok(logisticCount({ initialCount: 60, ...settings }) > 60);
  assert.ok(logisticCount({ initialCount: 180, ...settings }) < 180);

  near(coexistence.prey, 20);
  near(coexistence.predators, 15);
  for (const point of predatorPrey({ initialPrey: 20, initialPredators: 15 })) {
    near(point.prey, 20);
    near(point.predators, 15);
  }
  near(interactionRates(21, 15).predators, 0.075);
  assert.ok(interactionRates(21, 16).prey < 0);
  assert.ok(predatorPrey({ initialPrey: 40, initialPredators: 15 }).at(-1).prey < 40);

  const preyOnly = predatorPrey({ initialPrey: 60, initialPredators: 0 }).at(-1);
  near(preyOnly.prey, 60 * Math.exp(0.3 * 18), 1e-8);
  near(preyOnly.predators, 0);
  const predatorsOnly = predatorPrey({ initialPrey: 0, initialPredators: 35 }).at(-1);
  near(predatorsOnly.predators, 35 * Math.exp(-0.1 * 18));
  near(predatorsOnly.prey, 0);
});

test('transport preserves mass, handles zero motion and closes at the maximum coefficients', () => {
  const still = transportPulse({ speedMs: 0, diffusivityM2s: 0, decayPerHour: 0 });
  assert.deepEqual(still.massKg, still.initialProfile);
  near(still.remainingKg, 1);
  near(still.exportedKg, 0);
  near(still.transformedKg, 0);
  const closed = transportPulse({ speedMs: 0, diffusivityM2s: 25, decayPerHour: 0 });
  near(closed.remainingKg, 1);
  assert.ok(closed.massKg[0] > 0 && closed.massKg[1] < 1);
  const decay = transportPulse({ speedMs: 0, diffusivityM2s: 0, decayPerHour: Math.log(2), steps: 60 });
  near(decay.remainingKg, 0.5);
  near(decay.transformedKg, 0.5);

  const maximum = { speedMs: 0.6, diffusivityM2s: 25, decayPerHour: 1 };
  const first = transportPulse({ ...maximum, steps: 1 });
  near(first.courant, 0.36);
  near(first.diffusion, 0.15);
  near(first.courant + 2 * first.diffusion, 0.66);
  const retained = Math.exp(-1 / 60);
  [0.15, 0.34, 0.51].forEach((mass, index) => near(first.massKg[index], mass * retained));
  near(first.remainingKg, retained);

  const routed = transportPulse(maximum);
  assert.ok(routed.massKg.every(mass => Number.isFinite(mass) && mass >= 0));
  assert.ok(routed.exportedKg > 0 && routed.transformedKg > 0 && routed.remainingKg > 0);
  near(routed.remainingKg + routed.exportedKg + routed.transformedKg, 1);
  near(routed.residualKg, 0);
});

test('network cost selects the road, alternative and restored path at the right costs', () => {
  assert.deepEqual(leastCostRoute(5, corridorEdges(1, false), 0, 4), { cost: 1, path: [0, 4] });
  assert.deepEqual(leastCostRoute(5, corridorEdges(8, false), 0, 4), { cost: 7, path: [0, 1, 2, 4] });
  assert.deepEqual(leastCostRoute(5, corridorEdges(12, true), 0, 4), { cost: 4, path: [0, 3, 4] });
  assert.deepEqual(leastCostRoute(5, [[0, 1, 2], [3, 4, 2]], 0, 4), { cost: null, path: [] });
  assert.deepEqual(leastCostRoute(5, [], 0, 0), { cost: 0, path: [0] });
});

test('paired uncertainty runs are reproducible and collapse to deterministic runoff at zero spread', () => {
  const deterministic = compareStormUncertainty({ meanRainMm: 40, spreadMm: 0, thresholdM3: 63_200 });
  assert.equal(deterministic.baseline.exceedances, 0);
  assert.equal(deterministic.restored.exceedances, 0);
  near(deterministic.baseline.lowerM3, 63_200);
  near(deterministic.baseline.upperM3, 63_200);
  near(deterministic.restored.medianM3, 52_000);
  const spread = { meanRainMm: 40, spreadMm: 20, thresholdM3: 60_000 };
  const first = compareStormUncertainty(spread);
  assert.deepEqual(first, compareStormUncertainty(spread));
  assert.equal(first.trials, 256);
  assert.ok(first.baseline.exceedances > first.restored.exceedances);
  first.restored.sortedVolumes.forEach((size, index) => assert.ok(size <= first.baseline.sortedVolumes[index]));
  assert.ok(first.baseline.lowerM3 < first.baseline.medianM3 && first.baseline.medianM3 < first.baseline.upperM3);
  const dryTail = compareStormUncertainty({ meanRainMm: 15, spreadMm: 20, thresholdM3: 10_000 });
  near(dryTail.baseline.sortedVolumes[0], 0);
});

test('the six capstone fixtures close and detention is the only option meeting every stated criterion', () => {
  const options = [
    { perviousLossMm: 12, routingHours: 2, restored: false },
    { perviousLossMm: 20, routingHours: 2, restored: true },
    { perviousLossMm: 12, routingHours: 5, restored: false },
  ];
  const results = options.map(({ restored, ...option }) => [40, 60].map(rainMm => {
    const result = routeStorm({ ...option, rainMm, imperviousFraction: 0.3 });
    near(result.residualM3, 0);
    const corridor = leastCostRoute(5, corridorEdges(8, restored), 0, 4);
    return { ...result, pass: result.peakM3s <= 4 && result.runoffM3 <= 105_000 && corridor.cost <= 7 };
  }));
  assert.deepEqual(results.map(option => option.map(result => result.pass)), [[true, false], [true, false], [true, true]]);
  near(results[0][1].runoffM3, 103_200);
  near(results[1][1].runoffM3, 92_000);
  near(results[1][1].peakM3s, 5.52425, 0.0001);
  near(results[2][1].peakM3s, 3.94647575716, 1e-9);
});

test('lesson formulas and the equation sheet render with the appropriate delimiters', () => {
  function renderExpressions(text, pattern) {
    const spans = [...text.matchAll(pattern)];
    for (const [, inline, display] of spans) {
      katex.renderToString(inline ?? display, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
    }
    return spans.length;
  }

  const standardMath = /\\\(([^]*?)\\\)|\\\[([^]*?)\\\]/g;
  const dollarMath = /(?<!\$)\$([^$\n]+)\$(?!\$)|\$\$([^]*?)\$\$/g;
  for (const lesson of environmental.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons))) {
    for (const { text } of lesson.concepts) {
      if (lesson.markdown) {
        assert.equal((text.match(/\$/g) ?? []).length, 2 * renderExpressions(text, dollarMath));
      } else {
        assert.equal((text.match(/\\[()[\]]/g) ?? []).length, 2 * renderExpressions(text, standardMath));
      }
    }
  }
  for (const equation of environmental.reference.equations) {
    assert.ok(renderExpressions(equation.text, standardMath), equation.title);
  }
});
