import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/rf-electromagnetic-engineering/course.js';
import {
  impedance, inputReflection, linkBudget, normalisedField, planeWave, reflection,
  reflectionMetrics, standingExtrema, standingVoltage, VACUUM_SPEED,
} from '../src/courses/rf-electromagnetic-engineering/labs/models.js';

function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'Expected ' + actual + ' within ' + tolerance + ' of ' + expected);
}

test('first standing-wave extrema match the envelope for resistive and reactive loads', () => {
  const high = standingExtrema(reflection(100, 0));
  const low = standingExtrema(reflection(25, 0));
  close(high.maxAt, 0);
  close(low.maxAt, 0.25);
  close(standingExtrema(reflection(0, 0)).minAt, 0);
  assert.equal(standingExtrema(reflection(50, 0)).maxAt, null);
  for (const load of [reflection(100, 0), reflection(25, 0), reflection(60, -25)]) {
    const { maximum, minimum, maxAt, minAt } = standingExtrema(load);
    close(standingVoltage(load, maxAt), maximum);
    close(standingVoltage(load, minAt), minimum);
  }
});

test('RF curriculum indexes with complete assessments, documented destinations and referenced labs', () => {
  const [indexed] = indexCatalog([course]).courses;
  const units = indexed.curriculum.flatMap(group => group.units);
  assert.equal(indexed.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(indexed.lessons.length, 23);
  assert.equal(indexed.assessments.size, 16 + units.length + 1);
  const assessmentMinutes = 45;
  assert.equal(indexed.overview.minutes, indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, assessmentMinutes));
  assert.deepEqual(new Set(indexed.lessons.map(lesson => lesson.lab).filter(Boolean)), new Set(Object.keys(indexed.labs)));

  const plan = readFileSync(new URL('../docs/rf-electromagnetic-engineering-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.slice(plan.indexOf('## Coverage map'), plan.indexOf('## Outline'));
  const destinations = new Set([...coverage.matchAll(/`([a-z-]+)`/g)].map(match => match[1]));
  assert.deepEqual(destinations, new Set(indexed.lessonsById.keys()));
  for (const lesson of indexed.lessons) {
    assert.ok(lesson.sources.length >= 1, lesson.id);
    if (!lesson.intro) {
      assert.ok(lesson.sources.length >= 2, lesson.id);
      assert.ok(lesson.examples.length && lesson.questions.length >= 2 && lesson.knowledgeCheck, lesson.id);
    }
    assert.ok(lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
  }
});

test('RF lesson and reference equations render with KaTeX', () => {
  const [indexed] = indexCatalog([course]).courses;
  const passages = [
    ...indexed.lessons.flatMap(lesson => [
      ...lesson.concepts.map(concept => concept.text),
      ...(lesson.examples ?? []).map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ]),
    ...course.reference.equations.map(entry => entry.text),
    ...course.reference.sheet.map(entry => entry.text),
  ];
  let total = 0;
  for (const passage of passages) {
    const equations = [...passage.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)];
    const delimiters = passage.match(/\\[()[\]]/g) ?? [];
    assert.equal(delimiters.length, equations.length * 2);
    for (const [, inline, display] of equations) {
      assert.doesNotThrow(() => katex.renderToString(inline ?? display, { displayMode: display !== undefined }));
      total += 1;
    }
  }
  assert.ok(total >= 100);
});

test('a lossless non-magnetic dielectric changes wavelength and phase speed at fixed frequency', () => {
  const air = planeWave(300e6, 1);
  const dielectric = planeWave(300e6, 4);
  close(air.speed, VACUUM_SPEED);
  close(air.wavelength, 1, 0.001);
  close(dielectric.speed, air.speed / 2);
  close(dielectric.wavelength, air.wavelength / 2);
  close(normalisedField(air.wavelength / 4, air.wavelength, 0), 0);
  close(normalisedField(air.wavelength / 4, air.wavelength, 90), 1);
  close(normalisedField(air.wavelength, air.wavelength, 0), 1);
});

test('standing waves reproduce matches, shorts and equal-power reflections of opposite sign', () => {
  const match = reflection(50, 0);
  const short = reflection(0, 0);
  const high = reflection(100, 0);
  const low = reflection(25, 0);
  close(standingVoltage(match, 0.3), 1);
  assert.equal(reflectionMetrics(match).returnLossDb, Infinity);
  close(standingVoltage(short, 0), 0);
  close(standingVoltage(short, 0.25), 2);
  assert.equal(reflectionMetrics(short).vswr, Infinity);
  close(reflectionMetrics(high).powerFraction, 1 / 9);
  close(reflectionMetrics(low).powerFraction, 1 / 9);
  close(reflectionMetrics(high).vswr, 2);
  close(standingVoltage(high, 0), 4 / 3);
  close(standingVoltage(low, 0), 2 / 3);
  const reactive = reflectionMetrics(reflection(0, 65));
  close(reactive.powerFraction, 1);
  assert.equal(reactive.vswr, Infinity);
});

test('Smith chart transforms impedance and preserves radius on a lossless line', () => {
  const load = reflection(100, 0);
  const eighthWave = inputReflection(load, 0.125);
  const [resistance, reactance] = impedance(eighthWave);
  close(resistance, 40);
  close(reactance, -30);
  close(Math.hypot(...eighthWave), Math.hypot(...load));
  close(impedance(inputReflection(load, 0.25))[0], 25);
  close(impedance(inputReflection(load, 0.50))[0], 100);
  assert.equal(impedance(inputReflection(reflection(0, 0), 0.25))[0], Infinity);

  const [loadR, loadX] = impedance(reflection(25, 60));
  close(loadR, 25);
  close(loadX, 60);
});

test('civil link model reproduces the worked example and separates propagation from receiver noise', () => {
  const baseline = { frequencyHz: 2.4e9, distanceM: 1000, bandwidthHz: 1e6, extraLossDb: 3 };
  const result = linkBudget(baseline);
  close(result.pathLossDb, 100.052, 0.002);
  close(result.receiveDbm, -71.052, 0.002);
  close(result.noiseDbm, -108.975, 0.002);
  close(result.sensitivityDbm, -95.975, 0.002);
  const doubledDistance = linkBudget({ ...baseline, distanceM: 2000 });
  close(doubledDistance.pathLossDb - result.pathLossDb, 20 * Math.log10(2));
  close(doubledDistance.noiseDbm, result.noiseDbm);
  const halfBandwidth = linkBudget({ ...baseline, bandwidthHz: 500e3 });
  close(halfBandwidth.receiveDbm, result.receiveDbm);
  close(halfBandwidth.marginDb - result.marginDb, 10 * Math.log10(2));
  const capstoneScenario = linkBudget({ ...baseline, distanceM: 2000, extraLossDb: 3 + 12 + 10 * Math.log10(2) });
  assert.equal(Math.round(capstoneScenario.marginDb), 4);
});
