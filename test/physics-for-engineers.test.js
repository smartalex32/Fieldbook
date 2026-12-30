import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/physics-for-engineers/course.js';
import { candidates, station } from '../src/courses/physics-for-engineers/content/station.js';
import {
  cooler,
  coolingSteps,
  exactCooling,
  liftPower,
  gravityAtHeight,
  mountRelease,
  modelSpeeds,
  pipeModes,
  probePressure,
  tieForces,
  cartCollision,
  crateForces,
  enclosureHeating,
  gasExpansion,
  idealWaterFlow,
  oscillatorGain,
  oscillatorPeak,
  oscillatorPhase,
  projectile,
  releaseHeightStep,
  soundAt,
} from '../src/courses/physics-for-engineers/labs/models.js';
import { stationScreen } from '../src/courses/physics-for-engineers/labs/screen.js';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

test('the release height control reaches the worked horizontal toss exactly', () => {
  const height = Math.round(1.225 / releaseHeightStep) * releaseHeightStep;
  near(height, 1.225);
  const shot = projectile(4, 0, height);
  near(shot.time, 0.5);
  near(shot.range, 2);
});

test('the published station screen agrees with independent wind, intake and thermal calculations', () => {
  const results = Object.values(candidates).map(candidate => {
    const drag = station.airDensity * station.windSpeed ** 2 / 2 * station.dragCoefficient * candidate.exposureArea;
    const outletSpeed = station.inletSpeed * (station.inletDiameterMm / candidate.outletDiameterMm) ** 2;
    const speedHeadPa = station.waterDensity * (outletSpeed ** 2 - station.inletSpeed ** 2) / 2;
    const elevationHeadPa = station.waterDensity * station.gravity * station.outletRise;
    const dropKpa = (speedHeadPa + elevationHeadPa) / 1000 + station.intakeLossKpa;
    const steadyTemperatureC = station.ambientC + station.heatPower * candidate.resistance;
    const fractionRemaining = Math.exp(-station.heatingMinutes * 60 / (candidate.resistance * station.heatCapacity));
    const temperatureC = steadyTemperatureC - (steadyTemperatureC - station.ambientC) * fractionRemaining;
    const pressureRatio = (temperatureC + 273.15) / (station.ambientC + 273.15);
    return [
      drag * station.armLength,
      station.inletPressureKpa - dropKpa - station.vapourPressureKpa,
      temperatureC,
      station.ambientPressureKpa * (pressureRatio - 1),
    ];
  });
  assert.deepEqual(results.map(row => row.map(value => value.toFixed(2))), [
    ['69.12', '17.30', '47.29', '5.70'],
    ['51.84', '22.02', '41.57', '3.82'],
  ]);
  for (const value of results.flat()) assert.ok(course.capstone.task.includes(value.toFixed(2)));

  const upperDrop = 10.7 + 2 * Math.hypot(0.2 / Math.sqrt(3), 0.15);
  const guardedMargin = station.inletPressureKpa - upperDrop - station.vapourPressureKpa;
  assert.equal(guardedMargin.toFixed(2), '21.62');
  assert.ok(guardedMargin > station.vapourMarginMinimumKpa);
  assert.equal((station.temperatureLimitC - results[1][2]).toFixed(2), '1.43');
});

test('Physics catalog routes, preparation links and labs are complete in a local catalog', () => {
  const catalog = createCatalog([...definitions.filter(definition => definition.id !== course.id), course]);
  const physics = catalog.coursesById.get(course.id);
  const route = suffix => catalog.resolveRoute(`#course/${course.id}${suffix}`);
  assert.equal(catalog.domainOf(physics).id, 'physics-materials');
  assert.equal(route('').lesson.id, 'measure-and-model');
  assert.ok(route('').lesson.intro);
  assert.equal(route('/overview').page, 'overview');
  assert.equal(route('/reference').page, 'reference');
  assert.equal(route('/sources').page, 'sources');
  const seen = new Set();
  const labs = new Set();
  for (const lesson of physics.lessons) {
    assert.equal(route('/' + lesson.id).lesson.id, lesson.id);
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(seen.has(prerequisite), prerequisite);
    assert.ok(lesson.sources.length > 0, lesson.id);
    assert.ok(lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      labs.add(lesson.lab);
    }
    seen.add(lesson.id);
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  for (const unit of physics.curriculum.flatMap(group => group.units)) {
    const assessment = route('/assessment/' + unit.assessment.id).assessment;
    assert.equal(assessment.scope, 'Unit assessment');
    assert.ok(assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  assert.equal(route('/assessment/' + course.capstone.id).assessment.scope, 'Capstone');
  for (const { courseId, lessonId } of physics.overview.prerequisites.filter(item => item.courseId)) {
    assert.equal(catalog.resolveRoute(`#course/${courseId}/${lessonId}`).lesson?.id, lessonId);
  }
});

test('lesson formulas and the equation sheet retain valid KaTeX delimiters', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const conceptualOnly = new Set(['measure-and-model', 'balance-and-closure', 'station-design-review']);
  const expressions = text => Array.from(text.matchAll(/\\\(([^]*?)\\\)|\\\[([^]*?)\\\]/g));
  function verifyFormulaSpans(text) {
    const spans = expressions(text);
    assert.equal((text.match(/\\[()[\]]/g) ?? []).length, 2 * spans.length);
    for (const [, inline, display] of spans) {
      katex.renderToString(inline ?? display, { throwOnError: true, strict: 'error', displayMode: Boolean(display) });
    }
    return spans.length;
  }

  for (const lesson of lessons) {
    const count = lesson.concepts.reduce((sum, concept) => sum + verifyFormulaSpans(concept.text), 0);
    if (!lesson.intro && !conceptualOnly.has(lesson.id)) assert.ok(count > 0, lesson.id);
  }
  for (const entry of course.reference.equations) {
    assert.ok(verifyFormulaSpans(entry.text) > 0, entry.title);
  }
});

test('release starts at rest and only the underdamped mount crosses zero', () => {
  for (const ratio of [0.1, 0.5, 1]) {
    near(mountRelease(ratio, 0), 1);
    near(mountRelease(ratio, 1e-7), 1);
    if (ratio < 1) {
      const halfPeriod = Math.PI / Math.sqrt(1000 * (1 - ratio ** 2));
      near(mountRelease(ratio, halfPeriod), -Math.exp(-ratio * Math.sqrt(1000) * halfPeriod));
    }
  }
  for (let i = 0; i < 40; i++) {
    const next = mountRelease(1, (i + 1) / 100);
    assert.ok(next > 0 && next < mountRelease(1, i / 100));
  }
});

test('the straight gravity estimate starts close but misses by over 3% at a tenth of a radius', () => {
  near(gravityAtHeight(0.01).exact, 0.9802960494);
  near(gravityAtHeight(0.01).estimate, 0.98);
  const { exact, estimate } = gravityAtHeight(0.1);
  near(exact, 100 / 121);
  near(estimate, 0.8);
  assert.ok(1 - estimate / exact > 0.03);
});

test('forces balance to breakaway and follow the kinetic branch above it', () => {
  const atLimit = crateForces(10, 49, 0.5);
  assert.equal(atLimit.sliding, false);
  assert.equal(atLimit.net, 0);
  assert.equal(atLimit.friction, 49);
  const sliding = crateForces(10, 60, 0.5);
  assert.equal(sliding.sliding, true);
  near(sliding.acceleration, 2.325);
  near(crateForces(5, 10, 0).acceleration, 2);
  assert.equal(crateForces(5, 0, 0).friction, 0);
});

test('projectile has the expected vertical peak, landing and zero-flight limits', () => {
  const vertical = projectile(9.8, 90, 0);
  near(vertical.time, 2);
  near(vertical.peak, 4.9);
  assert.deepEqual(vertical.at(0), [0, 0]);
  assert.deepEqual(vertical.at(vertical.time), [0, 0]);
  const horizontal = projectile(4, 0, 1.225);
  near(horizontal.time, 0.5);
  near(horizontal.range, 2);
  near(horizontal.at(horizontal.time)[1], 0);
  assert.equal(projectile(10, 0, 0).time, 0);
});

test('equal-mass collision bracket and unequal-mass rebound conserve total momentum', () => {
  const elastic = cartCollision(2, 2, 3, 1);
  near(elastic.incomingAfter, 0);
  near(elastic.targetAfter, 3);
  near(elastic.afterEnergy, 9);
  const sticking = cartCollision(2, 2, 3, 0);
  near(sticking.incomingAfter, 1.5);
  near(sticking.targetAfter, 1.5);
  near(sticking.afterEnergy, 4.5);
  const unequal = cartCollision(2, 6, 4, 1);
  near(unequal.incomingAfter, -2);
  near(unequal.targetAfter, 2);
  near(2 * unequal.incomingAfter + 6 * unequal.targetAfter, 8);
  near(unequal.afterEnergy, 16);
});

test('oscillator displacement lags the drive by a quarter cycle at the natural frequency', () => {
  near(oscillatorPhase(5, 0.1, 0), 0);
  near(oscillatorPhase(5, 0.1, 5), 90);
  near(oscillatorPhase(5, 0.75, 2.5), 45);
  near(oscillatorPhase(5, 0.75, 10), 135);
});

test('oscillator gain recovers static response and locates a damped peak', () => {
  near(oscillatorGain(5, 0.1, 5), 5);
  near(oscillatorGain(5, 0.1, 0), 1);
  near(oscillatorPeak(8, 0.5), 5.656854249492381);
  assert.equal(oscillatorPeak(5, 1.2), 0);
  assert.ok(oscillatorGain(8, 0.5, 5.656854249492381) > oscillatorGain(8, 0.5, 8));
});

test('ideal reducer follows area scaling and the hydrostatic limit', () => {
  const reducer = idealWaterFlow(1, 0.5, 0);
  near(reducer.outletSpeed, 4);
  near(reducer.pressureChange, -7500);
  near(idealWaterFlow(0, 0.5, 0.5).pressureChange, -4900);
  near(idealWaterFlow(0, 1.5, -1).pressureChange, 9800);
  assert.equal(idealWaterFlow(1, 1, 0).pressureChange, 0);
});

test('gas paths agree at the starting state and have independent energy benchmarks', () => {
  const isothermal = gasExpansion(100_000, 2, 'isothermal');
  near(isothermal.pressure, 50_000);
  near(isothermal.temperature, 293.15);
  near(isothermal.work, 69.31471805599453);
  // An eightfold reversible adiabatic expansion gives pressure ratio 1/32 and temperature ratio 1/4.
  const adiabatic = gasExpansion(100_000, 8, 'adiabatic');
  near(adiabatic.pressure, 3125);
  near(adiabatic.temperature, 73.2875);
  near(adiabatic.work, 112.5);
  for (const process of ['adiabatic', 'isothermal']) {
    assert.deepEqual(gasExpansion(100_000, 1, process), { pressure: 100_000, temperature: 293.15, work: 0 });
  }
});

test('thermal step starts at ambient and reaches the one-time-constant benchmark', () => {
  const state = enclosureHeating(10, 2, 300, 600);
  near(state.timeConstant, 600);
  near(state.steadyRise, 20);
  near(state.rise, 12.642411176571153);
  assert.equal(enclosureHeating(10, 2, 300, 0).rise, 0);
  assert.equal(enclosureHeating(0, 3, 1000, 3600).rise, 0);
  near(enclosureHeating(10, 2, 300, 6000).rise, 19.99909200140475);
});

test('spherical spreading and Doppler recover independent distance and motion limits', () => {
  near(soundAt(4, 0.5, 0).levelChange, 0);
  near(soundAt(8, 0, 0).levelChange, -6.020599913279624);
  near(soundAt(8, 0.1, 0).levelChange, -6.420599913279624);
  near(soundAt(8, 0, 0).frequency, 500);
  near(soundAt(8, 0, 17).frequency, 526.3157894736842);
  near(soundAt(8, 0, -17).frequency, 476.1904761904762);
});

test('every physics concept figure has a unique key and an adjacent explanation', () => {
  const figures = [];
  for (const lesson of course.curriculum.flatMap(g => g.units.flatMap(u => u.lessons))) {
    const names = [lesson.figureAfter, ...Object.keys(lesson.conceptFigures)];
    assert.ok(names.length >= 2);
    for (const name of names) assert.ok(lesson.concepts.some(c => c.title === name), name);
    figures.push(lesson.figureId, ...Object.values(lesson.conceptFigures));
  }
  assert.equal(figures.length, 85);
  assert.equal(new Set(figures).size, 85);
  assert.equal(Object.keys(course.labs).length, 16);
});

test('a shorter lift doubles power and a longer arm reduces tie load', () => {
  assert.deepEqual(liftPower(4, 75), { input: 98, useful: 73.5, waste: 24.5 });
  assert.deepEqual(liftPower(2, 75), { input: 196, useful: 147, waste: 49 });
  for (let time = 2; time <= 8; time += 0.5) {
    assert.equal(liftPower(time, 100).waste, 0);
    near(liftPower(time, 50).input * time, 588);
  }
  for (const arm of [0.2, 0.4, 0.8, 1]) {
    const { tension, pivot } = tieForces(arm);
    near(tension * arm, 40);
    near(tension + pivot, 32);
  }
});

test('pressure references, flow similarity and reversible work at the control limits', () => {
  near(probePressure(0, 95).absolute, 95);
  near(probePressure(0.8, 100).absolute, 107.84);
  near(probePressure(0.8, 105).absolute, 112.84);
  near(probePressure(2, 105).excess, 19.6);
  for (const scale of [0.25, 0.5, 1]) {
    const { reynolds, froude } = modelSpeeds(scale);
    near(scale * reynolds, 1);
    near(froude ** 2 / scale, 1);
  }
  for (const hot of [300, 310, 330]) {
    const { work, rejected } = cooler(hot);
    near(rejected - work, 58);
    near(rejected / hot, 58 / 290);
  }
});

test('pipe ends enforce a pressure node or antinode and select the correct harmonics', () => {
  for (const length of [0.425, 0.85, 1.7]) {
    for (const closed of [false, true]) {
      const modes = pipeModes(length, closed);
      for (const [i, mode] of modes.entries()) {
        near(mode.frequency * length / 0.85, (closed ? 100 : 200) + 200 * i);
        near(mode.amplitude(0), 0);
        near(Math.abs(mode.amplitude(1)), closed ? 1 : 0);
        for (const node of mode.nodes) near(mode.amplitude(node), 0);
      }
    }
  }
});

test('Euler refinement approaches the exponential from below at 600 s', () => {
  near(exactCooling(600), 3.67879441171);
  let prior = -1;
  for (const count of [1, 2, 4, 8]) {
    const points = coolingSteps(count);
    assert.deepEqual(points[0], [0, 10]);
    for (let i = 1; i <= count; i++) {
      const [time, value] = points[i];
      const [last, before] = points[i - 1];
      near(value, before - before / 600 * (time - last));
    }
    const [, end] = points.at(-1);
    assert.ok(prior < end && end < exactCooling(600));
    prior = end;
  }
});

test('all four station checks use the same housing and the right side of each limit', () => {
  for (const [name, expected] of [['A', [69.12, 47.29, 5.70, 17.30]], ['B', [51.84, 41.57, 3.82, 22.02]]]) {
    const result = stationScreen(name);
    near(result.temperature(0), 30);
    near(result.drag, name === 'A' ? 69.12 : 51.84);
    for (const [i, check] of result.checks.entries()) {
      near(check.value, expected[i], 0.005);
      assert.equal(check.pass, name === 'B');
      assert.equal(check.minimum, i === 3);
    }
  }
});
