import assert from 'node:assert/strict';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/electrical-engineering-fundamentals/course.js';
import {
  cornerRatios, divider, firstOrderStep, ohmicLoad, rcLowPass, seriesRlcFilter,
  fork, transformer, limiter, sampledTone, switchDrive, halfPowerEdges,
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
  const db = ratio => 20 * Math.log10(rcLowPass(ratio * corner, resistance, capacitance).magnitude);
  close(db(1) - db(10), 17.03, 0.005);
  close(db(100) - db(1000), 20, 0.001);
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

test('all 69 circuits and traces follow the named concepts', () => {
  const [indexed] = indexCatalog([course]).courses;
  const drawings = new Set();
  for (const lesson of indexed.lessons) {
    const entries = [[lesson.figureAfter, lesson.figureId], ...Object.entries(lesson.conceptFigures)];
    assert.ok(entries.length >= 2);
    for (const [title, id] of entries) {
      assert.ok(lesson.concepts.some(c => c.title === title), title);
      assert.ok(!drawings.has(id), id);
      drawings.add(id);
    }
  }
  assert.equal(drawings.size, 69);
  assert.equal(indexed.lessons.filter(lesson => lesson.lab).length, 16);
});

test('a stiff source holds the first branch current and the transformer conserves power', () => {
  for (let n = 1; n <= 6; n++) {
    const split = fork(n);
    close(split.first, 6);
    close(split.second * n, 6);
    close(split.total, 6 + 6 / n);
    const winding = transformer(n);
    close(winding.turns, n * 2);
    close(winding.secondary * n, 12);
    close(12 * winding.inputCurrent, winding.power);
    close(4 * winding.outputCurrent ** 2, winding.power);
  }
  close(transformer(3).power, 4);
  close(transformer(6).power, 1);
});

test('the limiter respects the knee and the switch mean equals volt-seconds per period', () => {
  for (let n = 0; n <= 33; n++) {
    const s = limiter(n / 10);
    close(s.output + s.milliamps, s.input);
    assert.ok(s.milliamps >= 0 && s.output <= .7);
    if (n <= 7) close(s.milliamps, 0);
    else close(s.output, .7);
  }
  close(limiter(2).milliamps, 1.3);
  for (let n = 20; n <= 90; n++) {
    const s = switchDrive(n / 100);
    close(s.duty + s.off, 1);
    close((5 - s.average) * s.duty - s.average * s.off, 0);
  }
});

test('the aliased cosine agrees at all sample instants, including the Nyquist boundary', () => {
  for (let rate = 60; rate <= 160; rate += 5) {
    const s = sampledTone(rate);
    assert.ok(s.apparent <= rate / 2);
    for (const [time, volts] of s.samples) {
      close(volts, Math.cos(2 * Math.PI * s.apparent * time / 1000));
    }
  }
  close(sampledTone(80).apparent, 30);
  close(sampledTone(120).apparent, 50);
});

test('the plotted bandwidth markers enclose the resonance at every selectable resistance', () => {
  for (let r = 5; r <= 40; r++) {
    const { low, high, centre, width } = halfPowerEdges(r, .01, .0001);
    close(high - low, width);
    close(width, r / (.02 * Math.PI));
    assert.ok(low > 0 && low < centre && centre < high && high < 5 * centre);
    for (const hz of [low, high]) close(seriesRlcFilter(hz, r, .01, .0001).magnitude ** 2, .5);
  }
});

test('corner control spans three decades and includes each worked frequency ratio', () => {
  assert.equal(cornerRatios[0], 0.1);
  assert.equal(cornerRatios.at(-1), 100);
  for (const value of [.5,1,10,12.5]) assert.ok(cornerRatios.includes(value));
  for (let i=1;i<cornerRatios.length;i++) {
    close(Math.log10(cornerRatios[i]/cornerRatios[i-1]), .1, .01);
  }
  const db = ratio => 20*Math.log10(rcLowPass(ratio/(2*Math.PI*.04),400,.0001).magnitude);
  close(db(10)-db(100), 19.96, .005);
});

test('fixed response windows include the peak at low resistance and show the slow tail at high resistance', () => {
  close(firstOrderStep(.010,50*.0001,0,1),.864665,.000001);
  close(seriesRlcStep(.025,seriesRlcParameters(50,.01,.0001)),.994,.001);
  for (let r=5;r<=50;r++) {
    const params = seriesRlcParameters(r,.01,.0001);
    assert.ok(1+seriesRlcOvershoot(params)<1.6);
    for (let t=0;t<=25;t+=.1) {
      const value=seriesRlcStep(t/1000,params);
      assert.ok(value>=-1e-12 && value<1.6);
    }
  }
});

test('correction preserves active power and halves the supply current at 5 V', () => {
  const before = sinusoidalPower(5,.4,60);
  const after = sinusoidalPower(5,.2,0);
  close(before.active,1);
  close(after.active,before.active);
  close(after.reactive,0);
  close(after.apparent,before.apparent/2);
});
