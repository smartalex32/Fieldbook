import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import { indexCatalog } from '../src/catalog/manifest.js';
import definition from '../src/courses/power-systems-engineering/course.js';
import {
  compensatedPower, feederLoading, frequencyStep, microgridCase, threePhaseCase, waveformCase,
} from '../src/courses/power-systems-engineering/labs/steady-state.js';
import { residualTolerancePu, twoBusFlow, voltageRoots } from '../src/courses/power-systems-engineering/labs/power-flow.js';

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'Expected ' + actual + ' within ' + tolerance + ' of ' + expected);
}

test('Power Systems Engineering manifest indexes with its assessments and maps every planned lesson', () => {
  const { courses: [course] } = indexCatalog([definition]);
  const plan = readFileSync(new URL('../docs/power-systems-engineering-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline\n')[1].split('\n## ')[0];
  const rows = Array.from(outline.matchAll(/`([a-z-]+)` — /g), ([, id]) => id);
  const coverage = plan.split('## Coverage map\n')[1].split('\n## ')[0];
  const mapped = new Set(Array.from(coverage.matchAll(/`([a-z-]+)`/g), ([, id]) => id));
  assert.equal(course.overview.discipline, 'energy');
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), rows);
  assert.deepEqual(mapped, new Set(rows));
  assert.equal(course.assessments.size, rows.length + 7 + 1);
  for (const lesson of course.lessons) {
    assert.ok(lesson.outcome && lesson.sources.length && lesson.questions.length && lesson.knowledgeCheck);
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
  }
  assert.deepEqual(new Set(course.lessons.map(lesson => lesson.lab).filter(Boolean)), new Set(Object.keys(course.labs)));
});

test('waveform timing and independently sampled RMS agree with analytic sine values', () => {
  const wave = waveformCase(60, 30);
  near(wave.periodMs, 50 / 3);
  near(wave.lagMs, 25 / 18);
  near(wave.sample(wave.lagMs).amps, Math.sqrt(200));
  const samples = Array.from({ length: 720 }, (_, index) => wave.sample(index * wave.periodMs / 720));
  for (const [quantity, rms] of [['volts', 120], ['amps', 10]]) {
    near(Math.sqrt(samples.reduce((total, sample) => total + sample[quantity] ** 2, 0) / samples.length), rms);
  }
  near(waveformCase(50, -45).lagMs, -2.5);
});

test('lesson and reference equations parse and render through the shared math formats', () => {
  const { courses: [course] } = indexCatalog([definition]);
  const lessonMath = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const referenceMath = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;
  for (const lesson of course.lessons) {
    const passages = [
      ...lesson.concepts.flatMap(concept => [concept.text, concept.derivation].filter(Boolean)),
      ...lesson.examples.map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ];
    for (const passage of passages) {
      const formulas = [...passage.matchAll(lessonMath)];
      assert.doesNotMatch(passage.replace(lessonMath, ''), /\$/, lesson.id);
      if (!formulas.length) continue;
      const markup = renderToStaticMarkup(createElement(Markdown, { remarkPlugins: [remarkMath] }, passage));
      assert.equal([...markup.matchAll(/class="language-math math-/g)].length, formulas.length, lesson.id);
      for (const [, display, inline] of formulas) {
        katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
      }
    }
  }
  for (const { title, text } of course.reference.equations) {
    const formulas = [...text.matchAll(referenceMath)];
    assert.ok(formulas.length, title);
    for (const [, display, inline] of formulas) {
      katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
    }
  }
});

test('balanced three-phase currents cancel and unequal wye currents have a neutral return', () => {
  const balanced = threePhaseCase(10);
  near(balanced.neutralAmps, 0);
  near(balanced.totalKw, 3.6);
  near(balanced.lineVolts, 207.8460969);
  near(balanced.sampleAmps(balanced.phases[1], balanced.periodMs / 3), 10 * Math.SQRT2);
  for (const time of [0, 2, 6, 13]) {
    near(balanced.phases.reduce((sum, phase) => sum + balanced.sampleAmps(phase, time), 0), 0);
  }
  const openPhase = threePhaseCase(0);
  near(openPhase.neutralAmps, 10);
  near(openPhase.totalKw, 2.4);
  near(threePhaseCase(15).neutralAmps, 5);
});

test('compensation reduces apparent demand to active power and reverses the Q sign beyond balance', () => {
  const uncompensated = compensatedPower(80, 60, 0);
  assert.equal(uncompensated.apparentKva, 100);
  assert.equal(uncompensated.powerFactor, 0.8);
  near(compensatedPower(80, 60, 30).apparentKva, 85.44003745);
  assert.deepEqual(compensatedPower(80, 60, 60), { netKvar: 0, apparentKva: 80, powerFactor: 1, character: 'unity' });
  assert.equal(compensatedPower(80, 60, 80).character, 'leading');
  assert.equal(compensatedPower(0, 0, 0).powerFactor, null);
});

test('balanced line loading obeys the current, copper loss and regulation checks', () => {
  const tenKv = feederLoading(10, 0.9);
  near(tenKv.lineCurrentA, 57.73502692);
  near(tenKv.lossKw, 3);
  near(tenKv.dropVolts, 44.43559577);
  near(tenKv.ratingPercent, 80);
  const twentyKv = feederLoading(20, 0.9);
  near(twentyKv.lineCurrentA, tenKv.lineCurrentA / 2);
  near(twentyKv.lossKw, 0.75);
  near(twentyKv.ratingPercent, 80);
  assert.equal(feederLoading(10, 0).lossKw, 0);
});

test('flat-start Gauss–Seidel and Newton recover the independent upper voltage solution', () => {
  const result = twoBusFlow(1, 0.5);
  near(result.roots.highPu, 0.8030871524);
  near(result.roots.highAngleDegrees, -21.93524486);
  near(result.dcAngleDegrees, -0.3 * 180 / Math.PI);
  for (const solved of [result.gaussSeidel, result.newton]) {
    assert.equal(solved.converged, true);
    assert.ok(solved.residualPu < residualTolerancePu);
    near(solved.voltagePu, 0.8030871524);
  }
  assert.ok(result.newton.iterations < result.gaussSeidel.iterations);
  near(twoBusFlow(1, 0.3).roots.highPu, 0.914870846);
});

test('power flow reports no-load, fold and beyond-fold cases without manufacturing a solution', () => {
  const unloaded = twoBusFlow(0, 0.5);
  assert.equal(unloaded.roots.highPu, 1);
  assert.equal(unloaded.gaussSeidel.iterations, 0);
  assert.equal(unloaded.newton.iterations, 0);

  const { foldMultiplier } = twoBusFlow(1, 0.5);
  near(foldMultiplier, 1.2012653668);
  const fold = voltageRoots(foldMultiplier, 0.5);
  near(fold.highPu, fold.lowPu, 1e-7);
  const beyond = twoBusFlow(1.25, 0.5);
  assert.equal(beyond.roots, null);
  assert.equal(beyond.gaussSeidel, null);
  assert.equal(beyond.newton, null);
  assert.ok(Number.isFinite(beyond.dcAngleDegrees));
  const nearFold = twoBusFlow(foldMultiplier * 0.999, 0.5);
  assert.equal(nearFold.newton.converged, true);
  assert.equal(nearFold.gaussSeidel.converged, false);
  assert.ok(nearFold.gaussSeidel.residualPu > residualTolerancePu);
});

test('frequency response separates initial inertia and primary equilibrium', () => {
  const response = frequencyStep(10, 5, 20);
  near(response.initialRateHzPerSecond, -0.6);
  near(response.equilibriumHz, 59.6);
  near(response.hzAt(0), 60);
  near(response.timeConstantSeconds, 2 / 3);
  near(response.hzAt(2 / 3), 59.747151776);
  near(response.hzAt(60), 59.6);
  near(frequencyStep(10, 10, 20).initialRateHzPerSecond, -0.3);
  near(frequencyStep(10, 10, 20).equilibriumHz, 59.6);
  near(frequencyStep(0, 2, 0).hzAt(10), 60);
});

test('microgrid distinguishes grid import, feasible island pickup and failed island screens', () => {
  const base = { connected: true, localReference: true, loadKw: 80, inverterKw: 36 };
  const connected = microgridCase(base);
  assert.equal(connected.importKw, 44);
  assert.equal(connected.importKvar, 0);
  assert.equal(connected.availableKvar, 48);
  assert.equal(connected.inverterKvar, 35);
  assert.equal(connected.inverterMarginKvar, 13);
  assert.equal(connected.frequencyPass, null);
  const island = microgridCase({ ...base, connected: false });
  assert.equal(island.importKw, 0);
  assert.equal(island.pickupKw, 44);
  assert.equal(island.headroomKw, 56);
  near(island.steadyHz, 59.56);
  assert.equal(island.frequencyPass, true);
  const extraLoad = microgridCase({ ...base, connected: false, loadKw: 136 });
  assert.equal(extraLoad.pickupKw, 100);
  assert.equal(extraLoad.steadyHz, 59);
  assert.equal(extraLoad.frequencyPass, false);
  const unavailable = microgridCase({ ...base, connected: false, localReference: false });
  assert.equal(unavailable.frequencyPass, null);
  assert.equal(microgridCase({ ...base, inverterKw: 60 }).importKvar, 35);
  assert.equal(microgridCase({ ...base, connected: false, localReference: false }).steadyHz, null);
  assert.equal(microgridCase({ ...base, connected: false, inverterKw: 55 }).steadyHz, null);
  assert.equal(microgridCase({ ...base, connected: false, inverterKw: 0, loadKw: 150 }).steadyHz, null);
  assert.equal(microgridCase({ ...base, connected: false, loadKw: 20 }).steadyHz, null);
  assert.equal(microgridCase({ ...base, loadKw: 20 }).importKw, -16);
});
