import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import manifest from '../src/courses/synthetic-aperture-radar-imaging/course.js';
import { caseScene } from '../src/courses/synthetic-aperture-radar-imaging/content/case.js';
import { halfPowerWidth, pointResponse } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/aperture.js';
import { BANDS, dbToPower, powerToDb } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/common.js';
import { fitMotion, lineOfSight } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/deformation.js';
import { ridgeProjection } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/distortion.js';
import { coherenceWindows, estimateCoherence, heightOfAmbiguity, motionPhase, phaseDisplacement, phaseNoise, phaseScene } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/phase.js';
import { floodScene, scatteringPowers } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/scattering.js';
import { speckleScene, theoreticalContrast } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/speckle.js';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

test('SAR lesson order, equations and assessment links match the published plan', () => {
  const plan = readFileSync(new URL('../docs/synthetic-aperture-radar-imaging-course-plan.md', import.meta.url), 'utf8');
  const units = manifest.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const plannedIds = [...plan.matchAll(/^\d+\. `([a-z0-9-]+)` ·/gm)].map(match => match[1]);
  assert.equal(plannedIds.length, 36);
  assert.deepEqual(lessons.map(lesson => lesson.id), plannedIds);
  for (const unit of units) {
    const lessonIds = new Set(unit.lessons.map(lesson => lesson.id));
    for (const question of unit.assessment.questions) assert.ok(lessonIds.has(question.lessonId), question.id);
  }
  const texts = lessons.flatMap(lesson => [
    ...lesson.concepts.map(concept => concept.text),
    ...(lesson.examples ?? []).map(example => example.text),
    ...lesson.questions.map(question => question.answer),
  ]).concat(manifest.reference.equations.map(entry => entry.text));
  for (const value of texts.filter(Boolean)) {
    for (const [, formula] of value.matchAll(/\$([^$\n]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }), formula);
    }
  }
});

test('a wider coherent aperture narrows the response and illuminated ridge branches share slant cells', () => {
  const sensor = { wavelength: 0.0555, range: 800_000, antennaLength: 12.3 };
  const full = halfPowerWidth(pointResponse(sensor));
  const half = halfPowerWidth(pointResponse({ ...sensor, apertureFraction: 0.5 }));
  const real = halfPowerWidth(pointResponse({ ...sensor, mode: 'incoherent', halfWidth: 4_000 }));
  assert.ok(full > 4 && full < 7);
  assert.ok(half > 1.7 * full);
  near(real, 0.8859 * 0.0555 * 800_000 / 12.3, 2);

  const fold = ridgeProjection({ incidenceDeg: 35, frontSlopeDeg: 50, backSlopeDeg: 25 });
  const foregroundOverlap = fold.points.filter(point => point.x < fold.footLeft && point.slant > 125);
  assert.ok(foregroundOverlap.length > 0);
  assert.ok(foregroundOverlap.every(point => point.layover && !point.reversed && !point.shadow));
  const equality = ridgeProjection({ incidenceDeg: 35, frontSlopeDeg: 35, backSlopeDeg: 25 });
  assert.ok(equality.points.every(point => !point.layover));
});

test('interferometric displacement, signed residual height and reference conventions are consistent', () => {
  const wavelength = 0.056;
  near(motionPhase(0.014, wavelength), -Math.PI);
  near(phaseDisplacement(Math.PI, wavelength), -0.014);
  const config = { wavelength, displacement: -0.033, baseline: 100, heightError: 12 };
  near(heightOfAmbiguity(config), 128.481121743, 1e-6);
  assert.equal(heightOfAmbiguity({ ...config, baseline: 0 }), null);
  assert.equal(phaseScene({ ...config, wavelength: 0 }), null);
  const edge = phaseScene(config);
  const centre = phaseScene({ ...config, reference: 'centre' });
  near(centre.transect[centre.referenceCol].phase, 0);
  edge.transect.forEach((sample, index) => {
    near(sample.phase - centre.transect[index].phase, edge.transect[centre.referenceCol].phase);
  });
  const heightOnly = { ...config, displacement: 0 };
  const positive = phaseScene(heightOnly).transect[28].phase;
  const negative = phaseScene({ ...heightOnly, baseline: -100 }).transect[28].phase;
  near(positive, -negative);
});

test('coherence of one nonzero pair equals one and is undefined when no power is present', () => {
  const observed = estimateCoherence([[1, 0]], [[0, -2]]);
  near(observed.coherence, 1);
  near(observed.phase, Math.PI / 2);
  assert.deepEqual(estimateCoherence([[0, 0]], [[1, 0]]), { coherence: null, phase: null });
  const options = { coherence: 0.4, count: 256, seed: 664 };
  assert.equal(phaseNoise(1.5, 16), null);
  assert.equal(coherenceWindows({ ...options, coherence: 1.5, looks: 16 }), null);
  near(coherenceWindows({ ...options, looks: 1 }).mean, 1);
  const many = coherenceWindows({ ...options, looks: 32 });
  near(many.mean, 0.4, 0.05);
  assert.deepEqual(many, coherenceWindows({ ...options, looks: 32 }));
});

test('SAR scattering, seeded speckle, flood confusion and deformation have independent witnesses', () => {
  near(BANDS.l.wavelength / 2, 0.11925, 0.00001);
  near(powerToDb(dbToPower(-17)), -17);
  assert.deepEqual(scatteringPowers({ surface: 0, doubleBounce: 0, volume: 1, band: 'c' }).pauli, [0.25, 0.25, 0.5]);
  near(theoreticalContrast(16), 0.25);
  const single = speckleScene({ looks: 1 });
  const averaged = speckleScene({ looks: 16 });
  assert.ok(averaged.byClass.every((entry, index) => entry.cv < single.byClass[index].cv * 0.4));

  const config = { wind: 0, vegetation: 0, cloud: 0, night: false };
  const strict = floodScene({ ...config, threshold: -24 });
  const loose = floodScene({ ...config, threshold: -17 });
  assert.equal(strict.extras, 0);
  assert.ok(loose.extras > 0 && loose.misses < strict.misses);
  assert.ok(loose.values.filter(cell => cell.detected && !cell.flooded).every(cell => cell.harvested));
  assert.equal(floodScene({ ...config, threshold: -17, night: true }).visible, 0);

  near(lineOfSight({ east: 4, up: 0, incidence: 30, heading: 0 }).displacement, -2);
  near(lineOfSight({ east: 4, up: 0, incidence: 30, heading: 180 }).displacement, 2);
  const points = Array.from({ length: 12 }, (_, i) => {
    const time = i / 8;
    return { time, observed: 3 - 5 * time + 2 * Math.sin(2 * Math.PI * time) };
  });
  const fitted = fitMotion(points, true);
  near(fitted.velocity, -5);
  near(fitted.annualAmplitude, 2);
  near(fitted.rms, 0);
});

test('bundled archive browse images match the indexed observations and inspected originals', () => {
  const [before, after, complexBefore, complexAfter] = caseScene.products;
  assert.equal(after.orbit - before.orbit, 2 * 175);
  assert.equal(caseScene.track, 117);
  assert.equal(caseScene.frame, 143);
  assert.equal(before.datatake, complexBefore.datatake);
  assert.equal(after.datatake, complexAfter.datatake);
  for (const [file, expected] of [
    ['before.jpg', '0073c20f58582a385327b05bd2a3463d9c7296fe149e45a5cb0e2cf1df57967f'],
    ['after.jpg', 'b2a9ec6ee3cb0cae9f90f6912eed05a7f561024affb1e89ae4e37184a44925f4'],
  ]) {
    const asset = new URL(`../src/courses/synthetic-aperture-radar-imaging/assets/${file}`, import.meta.url);
    assert.equal(createHash('sha256').update(readFileSync(asset)).digest('hex'), expected);
  }
});
