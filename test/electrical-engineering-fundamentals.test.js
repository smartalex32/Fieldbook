import assert from 'node:assert/strict';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/electrical-engineering-fundamentals/course.js';
import {
  divider, firstOrderStep, ohmicLoad, rcLowPass, seriesRlcFilter,
  seriesRlcOvershoot, seriesRlcParameters, seriesRlcStep, sinusoidalPower,
} from '../src/courses/electrical-engineering-fundamentals/labs/models.js';

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

test('course indexes independently with backward prerequisites and scored project questions', () => {
  const [indexed] = indexCatalog([course]).courses;
  assert.equal(indexed.lessons.length, 27);
  assert.equal(indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), 322);
  assert.equal(indexed.assessments.size, 27);
  const usedLabs = new Set();
  for (const lesson of indexed.lessons) {
    assert.ok(lesson.sources.length, lesson.id);
    if (!lesson.intro) {
      assert.ok(lesson.outcome && lesson.examples.length && lesson.questions.length, lesson.id);
      assert.ok(lesson.knowledgeCheck.questions.every(item => item.lessonId === lesson.id), lesson.id);
    }
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      usedLabs.add(lesson.lab);
    }
  }
  assert.deepEqual(usedLabs, new Set(Object.keys(course.labs)));
  assert.ok(course.capstone.task && course.capstone.criteria.length > 0);
  assert.ok(course.capstone.questions.every(item => indexed.lessonsById.has(item.lessonId)));
});

test('Ohm lab gives zero at zero volts and 25 mW at 5 V across 1 kΩ', () => {
  assert.deepEqual(ohmicLoad(0, 1000), { current: 0, power: 0 });
  assert.deepEqual(ohmicLoad(5, 1000), { current: 0.005, power: 0.025 });
});

test('divider matches open-circuit and finite-load oracles and conserves branch current', () => {
  const open = divider(5, 10000, 10000);
  const loaded = divider(5, 10000, 10000, 10000);
  const matched = divider(5, 10000, 10000, 5000);
  close(open.outputVoltage, 2.5);
  close(open.outputResistance, 5000);
  close(open.loadCurrent, 0);
  close(loaded.outputVoltage, 5 / 3);
  close(loaded.sourceCurrent, loaded.lowerCurrent + loaded.loadCurrent);
  close(matched.outputVoltage, 1.25);
  close(divider(0, 10000, 10000, 10000).sourceCurrent, 0);
});

test('first-order response preserves endpoints and reaches the analytical one-tau fraction', () => {
  const tauRc = 10 * 100e-6;
  close(firstOrderStep(0, tauRc, 0, 5), 0);
  close(firstOrderStep(tauRc, tauRc, 0, 5), 5 * (1 - 1 / Math.E));
  close(firstOrderStep(Infinity, tauRc, 0, 5), 5);
  const tauRl = 10e-3 / 5;
  close(firstOrderStep(0, tauRl, 0.5, 0), 0.5);
  close(firstOrderStep(tauRl, tauRl, 0.5, 0), 0.5 / Math.E);
  close(firstOrderStep(Infinity, tauRl, 0.5, 0), 0);
});

test('series RLC classifies damping and agrees with analytic critical and underdamped values', () => {
  const cases = [[10, 'Underdamped'], [20, 'Critical'], [40, 'Overdamped']];
  for (const [resistance, expected] of cases) {
    const circuit = seriesRlcParameters(resistance, 10e-3, 100e-6);
    assert.equal(circuit.damping, expected);
    close(circuit.criticalResistance, 20);
    close(circuit.naturalAngularFrequency, 1000);
    close(seriesRlcStep(0, circuit), 0);
    close(seriesRlcStep(0.15, circuit), 1);
  }
  const critical = seriesRlcParameters(20, 0.01, 0.0001);
  close(seriesRlcStep(0.001, critical), 1 - 2 / Math.E);
  assert.equal(seriesRlcOvershoot(critical), 0);
  const under = seriesRlcParameters(10, 0.01, 0.0001);
  const firstPeakTime = Math.PI / Math.sqrt(1000 ** 2 - 500 ** 2);
  close(seriesRlcStep(firstPeakTime, under), 1 + Math.exp(-500 * firstPeakTime));
  close(seriesRlcOvershoot(under), Math.exp(-Math.PI / Math.sqrt(3)));
  const over = seriesRlcParameters(40, 0.01, 0.0001);
  assert.ok(seriesRlcStep(firstPeakTime, over) < 1);
  assert.equal(seriesRlcOvershoot(over), 0);
});

test('sinusoidal power respects RMS amplitude, leading sign and phase endpoints', () => {
  const resistive = sinusoidalPower(5, 0.4, 0);
  assert.deepEqual(resistive, { active: 2, reactive: 0, apparent: 2, factor: 1 });
  const lagging = sinusoidalPower(5, 0.4, 90);
  close(lagging.active, 0);
  close(lagging.reactive, 2);
  close(lagging.factor, 0);
  close(sinusoidalPower(5, 0.4, -90).reactive, -2);
  close(sinusoidalPower(5, 0.4, 60).active, 1);
});

test('RC low-pass agrees with the DC, corner and high-frequency oracles', () => {
  const resistance = 400;
  const capacitance = 100e-6;
  const corner = 1 / (2 * Math.PI * resistance * capacitance);
  close(rcLowPass(0, resistance, capacitance).magnitude, 1);
  assert.equal(rcLowPass(0, resistance, capacitance).impedanceMagnitude, Infinity);
  const cutoff = rcLowPass(corner, resistance, capacitance);
  close(cutoff.magnitude, Math.SQRT1_2);
  close(cutoff.phaseDegrees, -45);
  close(cutoff.impedanceMagnitude, Math.SQRT2 * resistance);
  const high = rcLowPass(1e6 * corner, resistance, capacitance);
  close(high.magnitude, 1e-6);
  close(high.impedanceMagnitude, resistance, 1e-8);
});

test('series RLC resistor output agrees at resonance and both half-power points', () => {
  const resistance = 5;
  const inductance = 0.01;
  const capacitance = 0.0001;
  const omega0 = 1000;
  const atOmega = value => seriesRlcFilter(value / (2 * Math.PI), resistance, inductance, capacitance);
  const dc = atOmega(0);
  assert.equal(dc.phaseDegrees, null);
  close(dc.magnitude, 0);
  close(atOmega(omega0).magnitude, 1);
  close(atOmega(omega0).impedanceMagnitude, resistance);
  close(atOmega(omega0).phaseDegrees, 0);
  const halfWidth = resistance / (2 * inductance);
  const midpoint = Math.hypot(omega0, halfWidth);
  close(atOmega(midpoint - halfWidth).magnitude, Math.SQRT1_2);
  close(atOmega(midpoint - halfWidth).phaseDegrees, 45);
  close(atOmega(midpoint + halfWidth).magnitude, Math.SQRT1_2);
  close(atOmega(midpoint + halfWidth).phaseDegrees, -45);
  assert.ok(atOmega(1e6 * omega0).magnitude < 1e-6);
});
