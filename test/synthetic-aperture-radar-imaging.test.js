import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import manifest from '../src/courses/synthetic-aperture-radar-imaging/course.js';
import { caseScene } from '../src/courses/synthetic-aperture-radar-imaging/content/case.js';
import { burstBrightness, burstOn, dopplerShift, foldedDoppler, halfPowerWidth, minimumPrf, MODE_BLOCKS, modeTiming, pointResponse, recordResponse } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/aperture.js';
import { BANDS, dbToPower, powerToDb } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/common.js';
import { fitMotion, lineOfSight } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/deformation.js';
import { reliefShift, ridgeImage, ridgeProjection, slopeBrightnessDb } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/distortion.js';
import { coherenceWindows, estimateCoherence, heightOfAmbiguity, motionPhase, phaseDisplacement, phaseNoise, phaseScene, stackedLine, stackVerdict, windowArrows } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/phase.js';
import { areaConventions, bankComparison, cropReturn, floodScene, mirrorShare, scatteringPowers, smoothBoundary, textureMatch } from '../src/courses/synthetic-aperture-radar-imaging/labs/models/scattering.js';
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
  assert.deepEqual(scatteringPowers({ surface: 0, doubleBounce: 0, volume: 1, band: 'c' }).pauli, [0.5, 0.25, 0.25]);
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

test('Doppler shifts fold only when the pulse rate is below the span of the beam', () => {
  const setup = { wavelength: BANDS.c.wavelength, range: 850_000, speed: 7_510 };
  const edge = setup.wavelength * setup.range / 12.3 / 2 / setup.speed;
  const first = dopplerShift({ ...setup, time: -edge });
  near(first, minimumPrf(7_510, 12.3) / 2, 0.1);
  near(dopplerShift({ ...setup, time: edge }), -first, 1e-9);
  assert.equal(foldedDoppler(first, 1_300), first);
  near(foldedDoppler(first, 800), first - 800);
  for (const shift of [-2_000, -400, 0, 399, 1_777]) {
    const folded = foldedDoppler(shift, 800);
    assert.ok(folded > -400 && folded <= 400);
    near((shift - folded) / 800, Math.round((shift - folded) / 800));
  }
});

test('following the delay keeps the whole echo and a phase error widens and lowers the peak', () => {
  const top = record => Math.max(...record.response.map(([, value]) => value));
  const best = recordResponse({});
  near(best.collected, 1);
  near(top(best), 1);
  const fixedBin = recordResponse({ follow: false });
  assert.ok(fixedBin.collected > 0.4 && fixedBin.collected < 0.7);
  near(top(fixedBin), fixedBin.collected);
  // The lab draws every fourth pulse, and its spoken label counts the arrows left when one bin is read.
  const arrows = record => record.pulses.filter((_, k) => k % 4 === 0).map(({ strength }) => strength > 0.05);
  assert.deepEqual([arrows(best), arrows(fixedBin)].map(list => [list.length, list.filter(Boolean).length]), [[9, 9], [9, 5]]);
  const wrong = recordResponse({ phaseErrorDeg: 180 });
  assert.ok(top(wrong) < 0.8);
  assert.ok(halfPowerWidth(wrong.response) > halfPowerWidth(best.response));
  assert.deepEqual(modeTiming({ antennaLength: 12, strips: 3 }), { share: 1 / 3, resolution: 18 });
  near(modeTiming({ antennaLength: 12, staring: 3 }).resolution, 2);
});

test('surface, area and crop models reproduce the numbers in their lessons', () => {
  near(smoothBoundary(55.5, 39), 2.23, 0.005);
  near(smoothBoundary(240, 39), 9.65, 0.005);
  assert.equal(mirrorShare({ height: 0, wavelength: 55, incidenceDeg: 39 }), 1);
  assert.ok(mirrorShare({ height: 5, wavelength: 55.5, incidenceDeg: 39 }) < mirrorShare({ height: 5, wavelength: 240, incidenceDeg: 39 }));
  const { gammaDb, betaDb } = areaConventions({ sigmaDb: -15, incidenceDeg: 39 });
  near(gammaDb, -13.9, 0.01);
  near(10 ** (betaDb / 10) * Math.sin(39 * Math.PI / 180), 10 ** -1.5);
  const [bare, grown, cut] = [0, 140, 170].map(day => cropReturn({ day }));
  near(bare.ratio, 0.1);
  near(grown.ratio, 0.4);
  near(cut.ratio, 0.1);
  near(cropReturn({ day: 0, wetSoil: true }).vv, 2 * bare.vv);
});

test('terrain moves and brightens a slope, and the ridge image accounts for all lit ground', () => {
  near(reliefShift(100, 45), 100);
  assert.equal(reliefShift(0, 35), 0);
  near(slopeBrightnessDb({ incidenceDeg: 39, slopeDeg: 0 }), 0);
  assert.ok(slopeBrightnessDb({ incidenceDeg: 39, slopeDeg: 20 }) > 0);
  assert.ok(slopeBrightnessDb({ incidenceDeg: 39, slopeDeg: -20 }) < 0);
  assert.equal(slopeBrightnessDb({ incidenceDeg: 35, slopeDeg: 35 }), null);
  for (const [incidenceDeg, frontSlopeDeg, backSlopeDeg] of [[35, 20, 45], [35, 50, 80], [20, 70, 20], [65, 20, 80]]) {
    const { places, strip } = ridgeImage({ incidenceDeg, frontSlopeDeg, backSlopeDeg });
    const inside = places.filter(place => !place.shadow && place.image >= -3 && place.image < 3.4).length;
    near(strip.reduce((sum, value) => sum + value, 0), inside * 64 / 1280, 1e-6);
    const summit = places.reduce((best, place) => place.z > best.z ? place : best);
    near(summit.x - summit.image, summit.z / Math.tan(incidenceDeg * Math.PI / 180), 1e-9);
  }
});

test('shifted pixels change only the edges of the bank and the best texture match is the true movement', () => {
  assert.ok(bankComparison({}).change.every(value => value === 0));
  const shifted = bankComparison({ shift: 1 }).change;
  assert.deepEqual(shifted.flatMap((value, cell) => Math.abs(value) > 1e-9 ? [cell] : []), [9, 12]);
  assert.ok(shifted[9] < 0 && shifted[12] > 0);
  const real = bankComparison({ changeDb: 2 }).change;
  assert.ok(real.slice(0, 12).every(value => value === 0));
  real.slice(12).forEach(value => near(value, 2));
  for (const moved of [0, 3, 8]) {
    const scores = Array.from({ length: 9 }, (_, trial) => textureMatch({ moved, trial }));
    near(scores[moved], 1);
    assert.ok(scores.every((score, trial) => trial === moved || score < 0.4));
  }
  assert.ok(textureMatch({ moved: 3, trial: 3, changed: 1 }) < 0.4);
});

test('window arrows add to the coherence estimate and averaging pairs leaves a shared ramp', () => {
  const options = { coherence: 0.6, looks: 8 };
  const { estimates } = coherenceWindows(options);
  for (const index of [0, 17, 63]) {
    const arrows = windowArrows({ ...options, index });
    assert.equal(arrows.length, 8);
    const [re, im] = arrows.reduce(([a, b], [length, turn]) => [a + length * Math.cos(turn), b + length * Math.sin(turn)], [0, 0]);
    near(Math.hypot(re, im), estimates[index].coherence, 1e-9);
    near(Math.atan2(im, re), estimates[index].error, 1e-9);
  }
  const setup = { motionMm: -12, weather: 1.5, ramp: 0, wavelength: BANDS.c.wavelength };
  const [one, many] = [1, 16].map(pairs => stackedLine({ ...setup, pairs }));
  near(one.singleError, one.stackedError);
  assert.ok(many.stackedError < 0.35 * one.stackedError);
  const calm = stackedLine({ ...setup, weather: 0, pairs: 3 });
  near(calm.stackedError, 0);
  assert.ok(calm.line[40].truth > 0, 'Motion away from the radar gives positive phase');
  const ramp = [1, 16].map(pairs => stackedLine({ ...setup, weather: 0, ramp: 2, pairs }).stackedError);
  near(ramp[0], ramp[1]);
});

test('a cloud of thin dipoles returns a third as much HV as VV and keeps its total power', () => {
  const volume = scatteringPowers({ surface: 0, doubleBounce: 0, volume: 1, band: 'c' });
  near(volume.ratio, 1 / 3);
  for (const weights of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.4, 0.4, 0.2]]) {
    const { hh, hv, vv, pauli } = scatteringPowers({ surface: weights[0], doubleBounce: weights[1], volume: weights[2], band: 'c' });
    near(pauli.reduce((sum, power) => sum + power, 0), hh + 2 * hv + vv);
    near(pauli[2], 2 * hv);
  }
});

test('burst pictures light the marked place and dim the ground between still beams', () => {
  const middle = (MODE_BLOCKS - 1) / 2;
  for (let strips = 1; strips <= 5; strips++) {
    assert.ok(burstOn(middle, 0, strips));
    for (let block = 0; block < MODE_BLOCKS; block++) {
      assert.equal(Array.from({ length: strips }, (_, strip) => burstOn(block, strip, strips)).filter(Boolean).length, 1);
    }
  }
  [-1, 0, 1].forEach(offset => near(burstBrightness(offset), 1));
  [-0.5, 0.5].forEach(offset => near(burstBrightness(offset), 0.4));
});

test('the cloud setting is the share of cells hidden and leaves the flood result alone', () => {
  const setup = { wind: 0, vegetation: 0.35, night: false, threshold: -17 };
  const clear = floodScene({ ...setup, cloud: 0 });
  for (const cloud of [0, 10, 20, 50, 85, 100]) {
    const scene = floodScene({ ...setup, cloud });
    near(100 - 100 * scene.visible / scene.values.length, cloud, 0.02);
    assert.deepEqual([scene.hits, scene.misses, scene.extras], [clear.hits, clear.misses, clear.extras]);
  }
});

test('the averaging verdict names the larger remaining error', () => {
  const setup = { wavelength: BANDS.c.wavelength, motionMm: -12, weather: 1.5, ramp: 0, pairs: 1 };
  assert.equal(stackVerdict(setup), 'weather hides the motion');
  assert.equal(stackVerdict({ ...setup, weather: 0, ramp: 3 }), 'a slope remains');
  assert.equal(stackVerdict({ ...setup, pairs: 20, ramp: 2 }), 'a slope remains');
  assert.equal(stackVerdict({ ...setup, motionMm: 0 }), 'no motion, only errors');
  assert.equal(stackVerdict({ ...setup, weather: 0 }), 'close to the true motion');
  assert.equal(stackVerdict({ ...setup, pairs: 20 }), 'the motion shows through');
});

test('doubling the baseline doubles the lines drawn on the hill, with none at the very top', () => {
  const lines = [150, 300].map(baseline => 190 / heightOfAmbiguity({ wavelength: BANDS.c.wavelength, baseline }));
  assert.deepEqual(lines.map(Math.floor), [2, 4]);
  lines.forEach(count => assert.ok(count % 1 > 0.1));
});

test('a shift adds a difference only at the edges when the field really changes', () => {
  const own = bankComparison({ shift: 0, changeDb: 3 }).change;
  const moved = bankComparison({ shift: 1, changeDb: 3 }).change.map((value, cell) => value - own[cell]);
  assert.deepEqual(moved.flatMap((value, cell) => Math.abs(value) > 1e-9 ? [cell] : []), [9, 12]);
});
