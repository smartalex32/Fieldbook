import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { caseScene } from '../src/courses/synthetic-aperture-radar-imaging/content/case.js';
import { halfPowerWidth, pointResponse } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/aperture.js';
import { ridgeProjection } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/distortion.js';
import { coherenceWindows, estimateCoherence, heightOfAmbiguity, motionPhase, phaseDisplacement, phaseScene } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/phase.js';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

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
  near(coherenceWindows({ ...options, looks: 1 }).mean, 1);
  const many = coherenceWindows({ ...options, looks: 32 });
  near(many.mean, 0.4, 0.05);
  assert.deepEqual(many, coherenceWindows({ ...options, looks: 32 }));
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
