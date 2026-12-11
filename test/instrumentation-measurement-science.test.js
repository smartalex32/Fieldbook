import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalog } from '../src/courses.js';
import course from '../src/courses/instrumentation-measurement-science/course.js';
import {
  calibrationEndpoints, calibrationLine, calibrationPoint, fitCalibrationLine, inverseTemperature,
  directionalErrors, mechanicalStep, thermalRise, signedAlias, quantizeVoltage, toneSamples,
  normalDensity, spreadOfMean, pairedBudget, stationBudget,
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
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 9);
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
  close(errors.rising, 0.35);
  close(errors.falling, -0.05);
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
