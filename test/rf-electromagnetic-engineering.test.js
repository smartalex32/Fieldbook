import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { indexCatalog } from '../src/catalog/manifest.js';
import course from '../src/courses/rf-electromagnetic-engineering/course.js';
import {
  boundaryPower, cableDelay, cablePulse, cascade, coilFlux, coilVoltage, detour, fieldTip, fresnelRadius,
  impedance, inputReflection, lineMoment, linkBudget, normalisedField, openingField, planeWave, receivedShare, reflection,
  reflectionMetrics, refractedAngle, sectionInput, sectionReflection, standingExtrema, standingVoltage, thermalNoiseDbm, twoPaths, VACUUM_SPEED,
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

test('coil voltage follows the falling and rising slope of the flux', () => {
  const setup = { peak: 2, riseMs: 1, fallMs: 2, turns: 10 };
  assert.deepEqual([0.5, 1.5, 3, 5].map(t => coilVoltage(t, setup) + 0), [-20, 0, 10, 0]);
  assert.deepEqual([0, 0.5, 1.5, 3, 5].map(t => coilFlux(t, setup)), [0, 1, 2, 1, 0]);
  for (const t of [0.4, 1.4, 2.7, 4.6]) {
    const slope = (coilFlux(t + 1e-4, setup) - coilFlux(t - 1e-4, setup)) / 2e-4;
    close(coilVoltage(t, setup), -10 * slope, 1e-6);
  }
});

test('an antenna takes the mean square of the field along it', () => {
  for (const [wave, best] of [['linear', 1], ['circular', 2]]) {
    for (const turn of [0, 35, 60, 90]) {
      const [x, y] = [Math.cos(turn * Math.PI / 180), Math.sin(turn * Math.PI / 180)];
      const along = Array.from({ length: 360 }, (_, phase) => { const [ex, ey] = fieldTip(wave, phase); return (ex * x + ey * y) ** 2; });
      close(receivedShare(wave, turn), 2 * along.reduce((sum, value) => sum + value, 0) / 360 / best, 1e-9);
    }
  }
});

test('boundary shares match normal incidence, the Brewster angle and total internal reflection', () => {
  close(boundaryPower(1, 2, 0).te, 1 / 9);
  close(boundaryPower(1, 2, 0).tm, 1 / 9);
  close(boundaryPower(1, 2, Math.atan(2) * 180 / Math.PI).tm, 0);
  close(refractedAngle(1, 2, 45), 20.705, 0.001);
  assert.deepEqual(boundaryPower(2, 1, 40), { inside: null, te: 1, tm: 1 });
  // The same pair of angles returns the same share from either side.
  const inward = boundaryPower(1, 2, 50);
  close(boundaryPower(2, 1, inward.inside).te, inward.te);
  close(boundaryPower(2, 1, inward.inside).tm, inward.tm);
});

test('the Fresnel radius is where the detour reaches half a wavelength', () => {
  const { wavelength } = planeWave(2.4e9, 1);
  close(fresnelRadius(wavelength, 500, 500), 5.588, 0.001);
  close(detour(fresnelRadius(wavelength, 200, 800), 200, 800) / wavelength, 0.5, 0.001);
  close(openingField(2, 0), 1);
  close(openingField(2, 30), 0);
});

test('a cable pulse reaches the load, and a mismatched load sends its share back', () => {
  const setup = { lengthM: 2, loadReflection: reflection(100, 0)[0] };
  close(cableDelay(2), 10);
  close(cablePulse(0, 2, setup).out, 1);
  close(cablePulse(2, 12, setup).out, 1);
  close(cablePulse(2, 12, setup).back, 1 / 3);
  close(cablePulse(0, 22, setup).back, 1 / 3);
  close(cablePulse(0, 22, { ...setup, loadReflection: 0 }).back, 0);
  // A short holds the voltage at the load at zero while the pulse arrives.
  for (const time of [10.5, 12, 13.4]) {
    const { out, back } = cablePulse(2, time, { lengthM: 2, loadReflection: -1 });
    close(out + back, 0);
  }
});

test('the moving voltage on a line touches the standing-wave outline and never leaves it', () => {
  for (const load of [reflection(100, 0), reflection(0, 60), reflection(50, 0), reflection(25, -40)]) {
    for (const distance of [0, 0.1, 0.25, 0.4]) {
      const totals = Array.from({ length: 720 }, (_, k) => lineMoment(load, distance, k / 2).total);
      close(Math.max(...totals), standingVoltage(load, distance), 1e-4);
    }
  }
});

test('a quarter-wave section matches at its design frequency and not at twice that frequency', () => {
  const [resistance, reactance] = sectionInput(100, Math.sqrt(5000), 0.25);
  close(resistance, 50);
  close(reactance, 0);
  close(sectionReflection(100, Math.sqrt(5000), 500, 500), 0);
  close(sectionReflection(100, 70.7, 1000, 500), 1 / 3);
  // The section formula agrees with rotating the reflection seen on the section's own impedance.
  const viaChart = impedance(inputReflection(reflection(80, 0, 60), 0.17), 60);
  sectionInput(80, 60, 0.17).forEach((value, k) => close(value, viaChart[k]));
});

test('two paths add as arrows', () => {
  const at = options => twoPaths({ wavelengthM: 0.125, amplitude: 0.7, ...options });
  close(at({ excessM: 0 }).amplitude, 1.7);
  close(at({ excessM: 0.0625 }).amplitude, 0.3);
  close(at({ excessM: 0.0625 }).power, 0.09);
  close(at({ excessM: 0, flipped: true }).amplitude, 0.3);
  close(at({ excessM: 0.125 }).amplitude, 1.7);
});

test('cascade noise depends on the order of cable and amplifier', () => {
  const [cable, amplifier, rest] = [{ gainDb: -3, noiseDb: 3 }, { gainDb: 20, noiseDb: 1 }, { gainDb: 0, noiseDb: 8 }];
  close(cascade([amplifier, cable, rest]).noiseDb, 1.38, 0.005);
  close(cascade([cable, amplifier, rest]).noiseDb, 4.18, 0.005);
  close(cascade([cable]).noiseDb, 3);
  close(cascade([cable, amplifier]).gainDb, 17);
  close(thermalNoiseDbm(1e6), -113.975, 0.001);
  close(thermalNoiseDbm(5e5) - thermalNoiseDbm(1e6), -10 * Math.log10(2));
});
