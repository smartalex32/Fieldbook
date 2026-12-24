import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import course from '../src/courses/instrumentation-measurement-science/course.js';
import {
  calibrationEndpoints, calibrationLine, calibrationPoint, fitCalibrationLine, inverseTemperature,
  directionalErrors, mechanicalStep, thermalRise, signedAlias, quantizeVoltage, toneSamples,
  normalDensity, spreadOfMean, pairedBudget, stationBudget,
  conditionedSignal, normalSeries, operatorStudy, settlingTime, readingGroups, sharedShiftTrials, studyOrders,
} from '../src/courses/instrumentation-measurement-science/labs/models.js';

const close = (actual, expected, tolerance = 1e-8) => {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' versus ' + expected);
};

test('instrumentation curriculum follows the committed plan and resolves preparation', () => {
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const plan = readFileSync(new URL('../docs/instrumentation-measurement-science-course-plan.md', import.meta.url), 'utf8');
  const plannedIds = Array.from(plan.matchAll(/^\| \x60([a-z-]+)\x60 · /gm), match => match[1]);
  const order = lessons.map(({ id }) => id);
  assert.deepEqual(order, plannedIds);
  assert.equal(new Set(order).size, 22);
  assert.equal(lessons.reduce((total, lesson) => total + lesson.minutes, 0), course.overview.minutes);
  for (const unit of units) {
    assert.equal(unit.lessons[0].intro, true);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(unit.lessons[0].id));
    assert.equal(unit.assessment.questions.length, 3);
  }
  for (const [index, lesson] of lessons.entries()) {
    assert.ok(lesson.sources.length > 0);
    for (const before of lesson.prerequisites ?? []) assert.ok(order.slice(0, index).includes(before));
    if (lesson.intro) {
      assert.equal(lesson.questions.length, 0);
      assert.equal(lesson.knowledgeCheck, undefined);
    } else {
      assert.ok(lesson.examples.length > 0);
      assert.ok(lesson.questions.length > 0);
      assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    }
  }
  assert.deepEqual(new Set(lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));
  assert.ok(lessons.every(lesson => lesson.illustration !== false));
  assert.equal(course.capstone.questions.length, 4);
  for (const { courseId, lessonId } of course.overview.prerequisites.filter(item => item.courseId)) {
    const linkedCourse = catalog.coursesById.get(courseId);
    assert.ok(linkedCourse, courseId);
    if (lessonId) assert.ok(linkedCourse.lessons.some(lesson => lesson.id === lessonId), lessonId);
  }
});

test('endpoint calibration predicts, inverts and detects held-out curvature', () => {
  const line = calibrationLine();
  close(line.slope, 0.05);
  close(line.intercept, 0.6);
  close(inverseTemperature(1.623), 20.46);
  close(inverseTemperature(1.623) - 0.40, 20.06);
  close(inverseTemperature(1.62) - 20, 0.4);
  close(calibrationPoint(20, 0.04).indication, 1.64);
  for (const { temperature, voltage } of calibrationEndpoints) {
    close(calibrationPoint(temperature, 0.1).indication, voltage);
    close(inverseTemperature(voltage), temperature);
  }
});

test('multi-point fit agrees with the independent witness and identifies insufficient data', () => {
  const points = [0.04, 1.03, 2.06, 3.04, 4.08].map((voltage, index) => ({ temperature: index * 25, voltage }));
  const fit = fitCalibrationLine(points);
  close(fit.slope, 0.04036);
  close(fit.intercept, 0.032);
  close(fit.residualSpread, 0.01623, 0.00001);
  close(fit.residuals[3], -0.019);
  assert.equal(fitCalibrationLine(calibrationEndpoints).residualSpread, null);
  assert.equal(fitCalibrationLine([points[0], points[0], points[0]]), null);
  assert.equal(fitCalibrationLine([]), null);
  close(fitCalibrationLine([{ temperature: 0, voltage: 0 }, { temperature: 1, voltage: 2 }, { temperature: 2, voltage: 4 }]).residualSpread, 0);
});

test('a constant reference separates directional gap from daily midpoint shift', () => {
  const errors = directionalErrors(3, 0.4, 0.05);
  close(errors.rising, -0.05);
  close(errors.falling, 0.35);
  close(errors.midpoint, 0.15);
  const noDirection = directionalErrors(6, 0, -0.1);
  assert.equal(noDirection.rising, noDirection.falling);
});

test('thermal pulse and damped mechanical step meet independent response witnesses', () => {
  close(thermalRise(5, 5), 6.321205588);
  close(thermalRise(15, 5), 9.502129316);
  close(thermalRise(2, 5, 2), 3.29679954);
  close(20 + thermalRise(4, 4, Infinity, 20), 32.64241118);
  close(20 + thermalRise(12, 4, Infinity, 20), 39.00425863);
  assert.ok(thermalRise(10, 5, 2) < thermalRise(2, 5, 2));
  close(mechanicalStep(2, 1, 1), 0.5939941503);
  assert.ok(mechanicalStep(4, 1, 0.3) > 1);
  assert.ok(mechanicalStep(4, 1, 1.5) < mechanicalStep(4, 1, 1));
  for (const damping of [0.1, 0.99999, 1, 1.00001, 1.5]) {
    close(mechanicalStep(0, 1, damping), 0);
    assert.ok(Number.isFinite(mechanicalStep(10, 1, damping)));
  }
});

test('alias and converter models handle phase boundary, clipping and ideal removal', () => {
  assert.equal(signedAlias(7, 10), -3);
  assert.equal(signedAlias(7, 20), 7);
  close(quantizeVoltage(2, 8).binWidth * 1000, 15.625);
  close(quantizeVoltage(2, 12, 3.3).binWidth * 1000, 0.8056640625);
  close(quantizeVoltage(2, 12, 3.3).binWidth * 1000 / Math.sqrt(12), 0.232575, 0.0001);
  assert.equal(quantizeVoltage(4, 8).code, 255);
  assert.equal(quantizeVoltage(4.01, 8).clipped, true);
  assert.equal(quantizeVoltage(-0.01, 8).code, 0);
  for (const point of toneSamples(14, 8, false)) {
    assert.equal(point.voltage, 2);
    assert.equal(point.code, 128);
  }
  for (const point of toneSamples(10, 8, true)) close(point.voltage, 2);
  assert.ok(toneSamples(10, 8, false, 2).some(point => point.clipped));
  assert.equal(toneSamples(24, 16, false).length, 25);
  // At a 2 V span the zero crossings sit exactly at the top of the span, so they are not clipped.
  assert.equal(toneSamples(20, 8, false, 2).filter(point => point.clipped).length, 9);
  for (let rate = 8; rate <= 24; rate += 2) {
    for (const point of toneSamples(rate, 8, false, 2)) assert.equal(point.clipped, point.voltage - 2 > 1e-6);
  }
});

test('a repeated mean narrows independent spread while a fixed shift moves its centre', () => {
  close(spreadOfMean(0.4, 4), 0.2);
  close(spreadOfMean(0.4, 1), 0.4);
  close(normalDensity(20.3, 20.3, 0.2), normalDensity(20, 20, 0.2));
  assert.ok(normalDensity(20, 20.3, 0.2) < normalDensity(20.3, 20.3, 0.2));
});

test('station budget combines independent effects after conversion to temperature units', () => {
  const independent = stationBudget(2);
  close(independent.combined, 0.3741657387);
  close(independent.expanded, 0.7483314774);
  assert.deepEqual(stationBudget(3, { repeat: 0, reference: 0, enclosure: 0 }),
    { variance: 0, combined: 0, expanded: 0 });
  const sensitivity = 1 / calibrationLine().slope;
  const scaled = stationBudget(2, { repeat: 0.020 * sensitivity, reference: 0.30, enclosure: 0.10 });
  close(scaled.expanded, 2 * Math.sqrt(0.26));
});

test('paired probe average and difference use the same covariance with different sensitivities', () => {
  const zeroCorrelation = pairedBudget(0.2, 0.3, 0, 2);
  close(zeroCorrelation.covariance, 0);
  close(zeroCorrelation.average.combined, Math.sqrt(0.0375));
  close(zeroCorrelation.difference.combined, Math.sqrt(0.15));

  const positive = pairedBudget(0.2, 0.3, 1, 2);
  close(positive.covariance, 0.06);
  close(positive.average.crossTerm, 0.03);
  close(positive.difference.crossTerm, -0.12);
  close(positive.average.expanded, 2 * Math.sqrt(0.0675));
  close(positive.difference.expanded, 2 * Math.sqrt(0.03));

  const negative = pairedBudget(0.2, 0.3, -1, 2);
  // The lab's sliders stop at 0.30 °C, which keeps the running totals inside its fixed scales of 0.10 and 0.40 °C².
  close(pairedBudget(0.3, 0.3, 1, 3).average.variance, 0.095);
  close(pairedBudget(0.3, 0.3, -1, 3).difference.variance, 0.38);
  assert.ok(pairedBudget(0.3, 0.3, -1, 3).difference.expanded < 2);
  close(negative.average.variance, 0.0075);
  close(negative.difference.variance, 0.27);
  close(pairedBudget(0.3, 0.3, 1, 2).difference.variance, 0.02);
  close(pairedBudget(0, 0.3, 1, 2).difference.variance, 0.11);
});

test('direct calibration, response and paired-budget calls reject invalid model inputs', () => {
  assert.throws(() => calibrationLine([calibrationEndpoints[0], calibrationEndpoints[0]]), RangeError);
  assert.throws(() => inverseTemperature(1.6, { slope: 0, intercept: 1 }), RangeError);
  assert.throws(() => thermalRise(1, 0), RangeError);
  assert.throws(() => thermalRise(1, -1), RangeError);
  assert.throws(() => mechanicalStep(1, 1, -0.5), RangeError);
  assert.throws(() => mechanicalStep(-1, 1, 0.5), RangeError);
  for (const correlation of [-1.5, 1.5, NaN]) {
    assert.throws(() => pairedBudget(0.2, 0.3, correlation, 2), RangeError);
  }
});

test('a filter before the amplifier trades hum for event height and headroom', () => {
  const times = Array.from({ length: 2501 }, (_, index) => index / 1000);
  const plain = conditionedSignal({ gain: 25, filterSeconds: 0, humVolts: 0.01, times });
  close(plain.highest, 1.5);
  close(plain.room, 0.5);
  const clipped = conditionedSignal({ gain: 40, filterSeconds: 0, humVolts: 0.01, times });
  close(clipped.highest, 2.4);
  assert.equal(clipped.clipped, true);
  assert.equal(Math.max(...clipped.points.map(point => point.output)), 2);
  assert.equal(conditionedSignal({ gain: 35, filterSeconds: 0, humVolts: 0.01, times }).clipped, true);
  const filtered = conditionedSignal({ gain: 35, filterSeconds: 0.1, humVolts: 0.01, times });
  close(filtered.humLeft, 1 / Math.sqrt(1 + (2 * Math.PI) ** 2));
  close(filtered.eventKept, 1 - Math.exp(-10));
  assert.equal(filtered.clipped, false);
  // The settled hum satisfies the filter equation: tau dy/dt + y = x.
  const step = 1e-5;
  const only = time => conditionedSignal({ gain: 1, filterSeconds: 0.1, humVolts: 0.01, times: [time] }).points[0].wanted;
  close(0.1 * (only(0.2 + step) - only(0.2 - step)) / (2 * step) + only(0.2), 0.01 * Math.sin(20 * Math.PI * 0.2), 1e-6);
});

test('a mixed order removes a steady trend that a separated order hides', () => {
  for (const order of Object.values(studyOrders)) assert.deepEqual([...order].sort().join(''), 'AAAABBBB');
  close(operatorStudy({ order: 'separate', trueGap: 0.2, drift: 0.4 }).estimate, 0.2 + 0.4 * 4 / 7);
  close(operatorStudy({ order: 'mixed', trueGap: 0.2, drift: 0.4 }).estimate, 0.2);
  close(operatorStudy({ order: 'mixed', trueGap: 0, drift: 0.6 }).estimate, 0);
});

test('a shared shift cancels in a difference and stays in an average', () => {
  const deviation = values => Math.sqrt(values.reduce((sum, value) => sum + value ** 2, 0) / values.length);
  const shared = sharedShiftTrials({ sharedSpread: 0.3, ownSpread: 0 });
  for (const trial of shared.trials) close(trial.difference, 0);
  close(deviation(shared.trials.map(trial => trial.average)), 0.3);
  const both = sharedShiftTrials({ sharedSpread: 0.3, ownSpread: 0.1 });
  const paired = pairedBudget(Math.sqrt(0.1), Math.sqrt(0.1), both.correlation, 1);
  close(both.correlation, 0.9);
  close(both.difference ** 2, paired.difference.variance - 2 * 0.1 ** 2);
  close(both.average ** 2, paired.average.variance - 0.1 ** 2 / 2);
  close(deviation(both.trials.map(trial => trial.difference)), both.difference, 0.03);
  close(deviation(both.trials.map(trial => trial.average)), both.average, 0.03);
  assert.equal(sharedShiftTrials({ sharedSpread: 0, ownSpread: 0 }).correlation, null);
});

test('the shared-shift trials stay on the scale of the lab and hold no freak value', () => {
  const { trials } = sharedShiftTrials({ sharedSpread: 0.5, ownSpread: 0.5 });
  for (const trial of trials) for (const value of Object.values(trial)) assert.ok(Math.abs(value) < 2);
  const shared = sharedShiftTrials({ sharedSpread: 1, ownSpread: 0 }).trials.map(trial => Math.abs(trial.a));
  assert.ok(Math.max(...shared) < 2.6);
});

test('settling time is the last entry into the band, or null when the curve ends outside it', () => {
  assert.equal(settlingTime([[0, 0], [1, 0.98], [2, 1.2], [3, 1.01], [4, 1]], 1, 0.05), 3);
  assert.equal(settlingTime([[0, 0], [1, 1], [2, 0.5]], 1, 0.05), null);
  const curve = Array.from({ length: 401 }, (_, k) => [k / 40, mechanicalStep(k / 40, 1, 1)]);
  const time = settlingTime(curve, 1, 0.05);
  assert.ok(mechanicalStep(time, 1, 1) >= 0.95 && mechanicalStep(time - 1 / 40, 1, 1) < 0.95);
});

test('the noise drawing has no repeat', () => {
  const values = normalSeries(80, 359);
  for (let lag = 1; lag < 40; lag++) {
    const pairs = values.slice(lag).map((value, k) => value * values[k]);
    assert.ok(Math.abs(pairs.reduce((sum, value) => sum + value, 0) / pairs.length) < 0.4, `lag ${lag}`);
  }
});

test('group means scatter less than readings and keep a common shift', () => {
  const deviation = values => { const mean = values.reduce((sum, value) => sum + value, 0) / values.length; return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length); };
  const groups = readingGroups({ count: 16, readingSpread: 0.4, centre: 20.3 });
  assert.equal(groups.length, 8);
  close(groups.reduce((sum, group) => sum + group.mean, 0) / 8, 20.3);
  close(deviation(groups.flatMap(group => group.readings)), 0.4);
  assert.ok(deviation(groups.map(group => group.mean)) < 0.2);
  for (const { readings, mean } of readingGroups({ count: 1, readingSpread: 0.4, centre: 20 })) close(readings[0], mean);
});
