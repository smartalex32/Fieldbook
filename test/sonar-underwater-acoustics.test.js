import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import katex from 'katex';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import { createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import course from '../src/courses/sonar-underwater-acoustics/course.js';
import { arrayResponse, elementTurns, elementWeights, highestSideLobe, mainLobe } from '../src/courses/sonar-underwater-acoustics/labs/array-model.js';
import {
  AIR_TO_WATER_REFERENCE_SHIFT, absorptionCoefficient, adcpProfile, addLevels, bandwidthRangeResolution,
  beamFootprint, depthFromTravelTime, dopplerRecord, echoTrace, halfPowerBeamwidth, harmonicMeanSpeed,
  hydrophoneRecord, impedance, lblFix, lineArrayPattern, mackenzieSoundSpeed, maximumTvu,
  monostaticDoppler, multipathDelay, oneWayReceivedFrequency, phaseDifference, planeWaveIntensity,
  profileSummary, pulseRangeResolution, rangeFromEchoTime, rayFan, rayleighReflection, rayPresets,
  reduceSounding, shadowHeight, sonarBudget, soundPressureLevel, sourceLevelFromPower, spectrogram, spectrumBetween,
  sphereTargetStrength, swathReconstruction, tonalSnr, traceProfileRay, traceRay, transmissionLoss, tvuBudget, usblFix,
  wavelength, withinMackenzieRange,
} from '../src/courses/sonar-underwater-acoustics/labs/models.js';
import { returnStrength, sideScan } from '../src/courses/sonar-underwater-acoustics/labs/side-scan-model.js';

const near = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected + ' by more than ' + tolerance);

const catalog = createCatalog([...definitions.filter(entry => entry.id !== course.id), course]);
const indexed = catalog.coursesById.get(course.id);
const units = indexed.curriculum.flatMap(group => group.units);

test('the prepared curriculum, practice, reviews and lazy routes are complete', async () => {
  const plan = await readFile(new URL('../docs/sonar-underwater-acoustics-course-plan.md', import.meta.url), 'utf8');
  const [, coverageAndOutline] = plan.split('## Coverage map');
  const [coverage, remaining] = coverageAndOutline.split('## Outline');
  const [outline] = remaining.split('## Labs');
  const planned = [...outline.matchAll(/^\d+\. \x60([a-z-]+)\x60/gm)].map(([, id]) => id);
  assert.equal(planned.length, 36);
  assert.deepEqual(indexed.lessons.map(lesson => lesson.id), planned);
  assert.equal(indexed.curriculum.length, 3);
  assert.equal(units.length, 9);
  for (const [, id] of coverage.matchAll(/\x60([a-z-]+)\x60/g)) assert.ok(indexed.lessonsById.has(id), id);
  for (const unit of units) {
    const [intro, first, ...rest] = unit.lessons;
    assert.equal(intro.intro, true);
    assert.deepEqual(intro.questions, []);
    assert.ok(!intro.examples?.length && !intro.knowledgeCheck && !intro.lab);
    assert.ok(first.prerequisites.includes(intro.id));
    assert.ok(unit.assessment.questions.length >= 3);
    assert.equal(catalog.resolveRoute('#course/' + course.id + '/assessment/' + unit.assessment.id).assessment.id, unit.assessment.id);
    for (const lesson of [first, ...rest]) {
      assert.ok(!lesson.intro && lesson.examples.length && lesson.questions.length);
      assert.equal(lesson.knowledgeCheck.questions.length, 1);
      assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
      for (const id of lesson.prerequisites ?? []) assert.ok(planned.indexOf(id) < planned.indexOf(lesson.id));
    }
  }
  assert.deepEqual(new Set(indexed.lessons.filter(lesson => lesson.lab).map(lesson => lesson.lab)), new Set(Object.keys(course.labs)));
  assert.ok(indexed.lessons.filter(lesson => lesson.lab).every(lesson => lesson.labPrompt && lesson.labModelNote));
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute('#course/' + course.id + '/' + page).page, page);
  }
  assert.equal(indexed.assessments.get(course.capstone.id).scope, 'Capstone');
  assert.equal(course.capstone.questions.length, 5);
  assert.ok(course.capstone.task && course.capstone.criteria.length >= 5);
  assert.equal(course.overview.minutes, indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 9 * 6 + 60);
});

test('lesson and reference equations parse as KaTeX', () => {
  for (const lesson of indexed.lessons) {
    for (const { text } of lesson.concepts) {
      const equations = [...text.matchAll(/(\$\$?)([^$]+)\1/g)];
      const markup = renderToStaticMarkup(React.createElement(Markdown, {
        remarkPlugins: [remarkMath],
        components: {
          code({ className, children }) {
            if (!className?.includes('language-math')) return null;
            katex.renderToString(children.trim(), { throwOnError: true });
            return React.createElement('span', { className: 'parsed-equation' });
          },
        },
        children: text,
      }));
      assert.equal([...markup.matchAll(/class="parsed-equation"/g)].length, equations.length, lesson.id);
    }
  }
  for (const { text } of course.reference.equations) {
    for (const [, formula] of text.matchAll(/\\\(([\s\S]*?)\\\)/g)) katex.renderToString(formula, { throwOnError: true });
  }
});

test('pressure, impedance, phase and decibel witnesses agree with power ratios', () => {
  near(impedance(), 1537500);
  near(planeWaveIntensity(1e-6), 6.50406504065e-19, 1e-25);
  near(wavelength(12000), 0.125);
  near(phaseDifference(0.03125, 12000), 90);
  near(soundPressureLevel(40e-6), 32.04119982656);
  near(AIR_TO_WATER_REFERENCE_SHIFT, 26.02059991328);
  near(sourceLevelFromPower(1), 170.8762738305, 0.01);
  near(addLevels([80, 80]), 83.01029995664);
  near(10 ** (-0.1), 0.7943282347);
});

const polynomial = (coefficients, value) => coefficients.reduceRight((acc, coefficient) => acc * value + coefficient, 0);

// Independent Chen–Millero UNESCO formula with Wong–Zhu temperature-scale coefficients
// from NPL Technical Guides — Speed of Sound in Sea-Water, pages 2–3.
function unescoSoundSpeed(temperature, salinity, kilopascals) {
  const t = temperature;
  const p = kilopascals / 100;
  const c = [
    [1402.388, 5.03830, -5.81090e-2, 3.3432e-4, -1.47797e-6, 3.1419e-9],
    [0.153563, 6.8999e-4, -8.1829e-6, 1.3632e-7, -6.1260e-10],
    [3.1260e-5, -1.7111e-6, 2.5986e-8, -2.5353e-10, 1.0415e-12],
    [-9.7729e-9, 3.8513e-10, -2.3654e-12],
  ].map(coefficients => polynomial(coefficients, t));
  const a = [
    [1.389, -1.262e-2, 7.166e-5, 2.008e-6, -3.21e-8],
    [9.4742e-5, -1.2583e-5, -6.4928e-8, 1.0515e-8, -2.0142e-10],
    [-3.9064e-7, 9.1061e-9, -1.6009e-10, 7.994e-12],
    [1.100e-10, 6.651e-12, -3.391e-13],
  ].map(coefficients => polynomial(coefficients, t));
  const b = -1.922e-2 - 4.42e-5 * t + p * (7.3637e-5 + 1.7950e-7 * t);
  const d = 1.727e-3 - 7.9836e-6 * p;
  return polynomial(c, p) + polynomial(a, p) * salinity + b * salinity ** 1.5 + d * salinity ** 2;
}

test('Mackenzie check value and independent coastal UNESCO pressure cases', () => {
  near(mackenzieSoundSpeed(25, 35, 1000), 1550.744, 0.0001);
  near(mackenzieSoundSpeed(15, 35, 0), 1506.692225);
  near(mackenzieSoundSpeed(4, 35, 1000), 1482.955198);
  assert.ok(withinMackenzieRange(2, 25, 0));
  assert.ok(!withinMackenzieRange(1.9, 25, 0));
  for (const [t, salinity, depth] of [[5, 30, 0], [10, 32, 30], [15, 35, 60], [25, 35, 100]]) {
    const hydrostaticPressureKPa = 1025 * 9.81 * depth / 1000;
    near(mackenzieSoundSpeed(t, salinity, depth), unescoSoundSpeed(t, salinity, hydrostaticPressureKPa), 0.5);
  }
  const cast = profileSummary({ surfaceTemperature: 4, bottomTemperature: 2, surfaceSalinity: 25 });
  assert.equal(cast.valid, true);
  near(depthFromTravelTime(cast.twoWayTime, cast.mean), 40);
  near(harmonicMeanSpeed([{ z: 0, c: 1480 }, { z: 5, c: 1520 }]), 1500);
});

test('Snell rays match the independent two-layer solution and handle unequal layers, turning and cardinal angles', () => {
  const layers = [{ top: 0, bottom: 20, c: 1480 }, { top: 20, bottom: 50, c: 1520 }];
  const result = traceRay({ layers, sourceDepth: 0, launchAngleDeg: 60, stopAtBottom: true });
  near(result.x, 29.500317852);
  near(result.time * 2000, 77.210377598);
  near(result.rayParameter, 0.5 / 1480);
  const [entry, seabed] = result.points.slice(-2);
  const refractionAngle = Math.atan2(seabed[0] - entry[0], seabed[1] - entry[1]);
  near(Math.sin(refractionAngle) / 1520, result.rayParameter);
  const secondLayer = traceRay({ layers, sourceDepth: 45, launchAngleDeg: 60, stopAtBottom: true });
  near(secondLayer.x, 5 / Math.sqrt(3));
  near(secondLayer.time, 5 / (1520 * Math.sqrt(3) / 2));
  const horizontal = traceRay({ layers, sourceDepth: 25, launchAngleDeg: 0, maxRange: 500 });
  assert.deepEqual(horizontal.points, [[0, 25], [500, 25]]);
  const nadir = traceRay({ layers, sourceDepth: 0, launchAngleDeg: 90, stopAtBottom: true });
  assert.equal(nadir.x, 0);
  near(nadir.time, 20 / 1480 + 30 / 1520);
  const turn = traceRay({ layers, sourceDepth: 0, launchAngleDeg: 10, maxRange: 150 });
  assert.equal(turn.events.turns, 1);
  assert.ok(!turn.events.hitBottom);
  for (const preset of Object.keys(rayPresets)) {
    const fan = rayFan({ preset, spreadDeg: 25, sourceDepth: 1 });
    assert.equal(fan.traced.length, 7);
    assert.ok(fan.shadowFraction >= 0 && fan.shadowFraction <= 1);
    assert.ok(fan.traced.every(ray => ray.points.every(([x, z]) => Number.isFinite(x) && Number.isFinite(z))));
  }
});

// Independent Francois–Garrison at 10 °C, practical salinity 35, pH 8 and nominal surface pressure.
// Equations 2.20–2.23 in Lurton, An Introduction to Underwater Acoustics, second edition.
function francoisGarrison(frequency) {
  const t = 10;
  const speed = 1412 + 3.21 * t + 1.19 * 35;
  const boric = 8.86 / speed * 10 ** (0.78 * 8 - 5);
  const magnesium = 21.44 * 35 / speed * (1 + 0.025 * t);
  const viscosity = polynomial([4.937e-4, -2.59e-5, 9.11e-7, -1.5e-8], t);
  const fBoric = 2.8 * 10 ** (4 - 1245 / (t + 273));
  const fMagnesium = 8.17 * 10 ** (8 - 1990 / (t + 273));
  const f2 = frequency ** 2;
  return boric * fBoric * f2 / (fBoric ** 2 + f2) + magnesium * fMagnesium * f2 / (fMagnesium ** 2 + f2) + viscosity * f2;
}

test('reflection and loss cover the independent fluid and seawater witnesses', () => {
  const params = { density1: 1000, speed1: 1500, density2: 1500, speed2: 2000 };
  const normal = rayleighReflection({ ...params, grazingDeg: 90 });
  near(normal.signed, 1 / 3);
  near(normal.bottomLossDb, 9.5424250944);
  near(rayleighReflection({ ...params, grazingDeg: 10 }).magnitude, 1);
  const air = rayleighReflection({ density2: 1.2, speed2: 343, grazingDeg: 90 });
  near(air.signed, -0.99946472865, 1e-6);
  assert.equal(Math.abs(air.phaseDeg), 180);
  for (const grazingDeg of [0, 90]) {
    const matched = rayleighReflection({ density2: 1025, speed2: 1500, grazingDeg });
    assert.equal(matched.magnitude, 0);
    assert.equal(matched.phaseDeg, null);
    assert.equal(matched.bottomLossDb, null);
  }
  for (const f of [1, 10, 50, 100, 200, 300]) {
    const expected = francoisGarrison(f);
    near(absorptionCoefficient({ frequencyKHz: f }).total, expected, expected * 0.2);
  }
  near(transmissionLoss({ range: 1000, frequencyKHz: 10 }).spreadingDb, 60);
  near(transmissionLoss({ range: 1000, frequencyKHz: 10, spreading: 'cylindrical' }).spreadingDb, 50);
  assert.equal(absorptionCoefficient({ frequencyKHz: 0, salinity: 0 }).total, 0);
  assert.throws(() => absorptionCoefficient({ frequencyKHz: 10, salinity: -1 }), RangeError);
  assert.throws(() => transmissionLoss({ range: 100, frequencyKHz: 10, spreading: 'cylindrical', transitionRange: 0 }), RangeError);
  const echo = sonarBudget({ mode: 'active', sourceLevel: 210, transmissionLoss: 65, targetStrength: -10, noiseLevel: 60, directivityIndex: 15, detectionThreshold: 10 });
  assert.deepEqual(echo, { receivedLevel: 70, noiseTerm: 45, snr: 25, signalExcess: 15 });
});

test('array, echo and Doppler witnesses reproduce limits and seeded traces', () => {
  const width = halfPowerBeamwidth({ length: 0.20, wavelength: 0.015 });
  near(lineArrayPattern({ length: 0.20, wavelength: 0.015, angleDeg: width / 2 }), 0.5);
  near(Math.sin(width * Math.PI / 360), 0.442946471 / (0.20 / 0.015));
  near(beamFootprint(1, 8), 0.1398536239);
  near(sphereTargetStrength(1), -6.02059991328);
  near(rangeFromEchoTime(0.024), 18);
  near(pulseRangeResolution(0.0008), 0.60);
  near(bandwidthRangeResolution(10000), 0.075);
  const trace = echoTrace({ school: false, noiseRms: 0, method: 'threshold' });
  near(trace.reportedDepth, 20, 0.04);
  assert.deepEqual(echoTrace({}), echoTrace({}));
  for (const method of ['threshold', 'matched']) {
    const deep = echoTrace({ depth: 200, noiseRms: 0, school: false, method });
    assert.equal(deep.bottomCaptured, true);
    near(deep.reportedDepth, 200, 0.04);
    const clipped = echoTrace({ depth: 250, method });
    assert.ok(clipped.schoolTime < clipped.captureEnd && clipped.bottomTime > clipped.captureEnd);
    assert.equal(clipped.bottomCaptured, false);
    assert.equal(clipped.reportedDepth, null);
    assert.equal(clipped.detectedTime, null);
  }
  near(monostaticDoppler(3, 100000), 400);
  near(oneWayReceivedFrequency(3, 100000), 100200.4008016, 1e-6);
  near(multipathDelay({ horizontalRange: 40, sourceDepth: 15, receiverDepth: 15, waterDepth: 40, path: 'surface' }).delay,
    (50 - 40) / 1500);
});

test('a horizontal launch in a linear sound-speed gradient follows the analytic circular arc', () => {
  const launch = { sourceDepth: 12, waterDepth: 40, launchAngleDeg: 0, maxRange: 400 };
  const ray = traceProfileRay({ ...launch, speedAt: depth => 1500 - depth });
  const radius = 1488;
  const drop = launch.waterDepth - launch.sourceDepth;
  near(ray.events.firstTurnOrBottom, Math.sqrt(2 * radius * drop - drop ** 2), 0.002);
  assert.ok(ray.events.hitBottom);
  const straight = traceProfileRay({ ...launch, speedAt: () => 1500 });
  assert.equal(straight.events.minDepth, launch.sourceDepth);
  assert.equal(straight.events.maxDepth, launch.sourceDepth);
  const channel = rayFan({ preset: 'channel', sourceDepth: 500 }).traced[3];
  assert.ok(channel.events.turns > 0 && channel.events.maxDepth > 1300);
});

test('short-time spectra locate a known tone and handle absent displayed bins', () => {
  const samples = Float64Array.from({ length: 8000 }, (_, i) => Math.sin(2 * Math.PI * 125 * i / 4000));
  const result = spectrogram(samples, { fftLength: 512, sampleRate: 4000 });
  near(result.binSpacing, 7.8125);
  near(result.frameDuration, 0.128);
  const bins = Array.from(result.frames[0].bins);
  assert.equal(bins.indexOf(Math.max(...bins)), 16);
  assert.ok(tonalSnr(result, 125, 50, 600) > 30);
  assert.equal(tonalSnr(result, 125, 20, 22), null);
  assert.equal(tonalSnr(spectrogram([], {}), 125), null);
  assert.deepEqual(hydrophoneRecord({ scene: 'marine-life' }), hydrophoneRecord({ scene: 'marine-life' }));
  const doppler = dopplerRecord({ speed: -3, noiseRms: 0 });
  near(doppler.observation(1).received, 99600);
  const analysis = spectrogram(doppler.samples, { fftLength: 4096, sampleRate: doppler.sampleRate });
  const activeBins = Array.from(analysis.frames[0].bins);
  near(activeBins.indexOf(Math.max(...activeBins)) * analysis.binSpacing + doppler.mixer, 99600, analysis.binSpacing / 2);
  const pass = dopplerRecord({ mode: 'passive', frequencyHz: 300 });
  assert.ok(pass.observation(0).shift > 0 && pass.observation(4).shift < 0);
  near(pass.observation(2).shift, 0);
  // The lab's passing boat must move its line by several bins, or the recording cannot show the change of sign.
  const beacon = dopplerRecord({ mode: 'passive', frequencyHz: 6000, speed: 8, noiseRms: 0.3 });
  const view = spectrogram(beacon.samples, { fftLength: 512, sampleRate: beacon.sampleRate });
  for (const [time, sign] of [[1, 1], [3, -1]]) {
    const frame = view.frames.reduce((best, row) => (Math.abs(row.time - time) < Math.abs(best.time - time) ? row : best));
    const levels = Array.from(frame.bins);
    const peak = levels.indexOf(Math.max(...levels)) * view.binSpacing + beacon.mixer;
    assert.ok(sign * (peak - 6000) > 2 * view.binSpacing);
    near(peak, beacon.observation(frame.time).received, view.binSpacing);
  }
});

test('one spectrogram frame always reaches both edges of its chart', () => {
  // With a 16 ms window only the 6000 Hz bin lies inside the passing boat's chart.
  const beacon = dopplerRecord({ mode: 'passive', frequencyHz: 6000, speed: 8, noiseRms: 0.3 });
  for (const fftLength of [64, 128, 256, 512, 1024]) {
    const { frames, binSpacing } = spectrogram(beacon.samples, { fftLength, sampleRate: beacon.sampleRate });
    const line = spectrumBetween(frames[0].bins, { binSpacing, mixer: beacon.mixer, bottom: 5940, top: 6060 });
    assert.equal(line[0][0], 5940);
    assert.equal(line.at(-1)[0], 6060);
    assert.ok(line.length >= 3 && line.every(([frequency, level], k) => Number.isFinite(level) && (!k || frequency > line[k - 1][0])));
  }
  assert.deepEqual(spectrumBetween([0, 10, 30], { binSpacing: 10, mixer: 100, bottom: 105, top: 115 }), [[105, 5], [110, 10], [115, 20]]);
  assert.deepEqual(spectrumBetween([0, 10, 30], { binSpacing: 10, bottom: 0, top: 20 }), [[0, 0], [10, 10], [20, 30]]);
});

test('survey geometry recovers a flat bed, reference positions and current components', () => {
  for (const errorType of ['uniform', 'probe', 'profile']) {
    const result = swathReconstruction({ errorType, speedBias: 0, halfAngleDeg: 65 });
    assert.ok(result.rows.every(row => row.error === 0 && row.pass));
  }
  const biased = swathReconstruction({ depth: 20, errorType: 'uniform', speedBias: 30, halfAngleDeg: 60, order: 'special' });
  near(biased.nadir.error, 19 * 30 / 1500);
  const actual = Math.asin((1500 / 1530) * Math.sin(Math.PI / 3));
  near(biased.outer.error, 19 * ((1530 / 1500) * Math.cos(Math.PI / 3) / Math.cos(actual) - 1));
  assert.equal(biased.pass, false);
  const duct = swathReconstruction({ depth: 100, speedBias: 0, halfAngleDeg: 89, preset: 'duct', errorType: 'profile', beams: 3 });
  assert.equal(duct.outer.actualBeam, 89);
  assert.equal(duct.outer.hitBottom, false);
  assert.equal(duct.outer.twoWayTime, null);
  assert.equal(duct.outer.estimatedDepth, null);
  assert.equal(duct.nadir.error, 0);
  const fast = swathReconstruction({ depth: 20, speedBias: 800, preset: 'constant', errorType: 'profile', beams: 3 });
  near(fast.nadir.estimatedDepth, 1 + 19 * 2300 / 1500);
  const current = adcpProfile();
  const cell = current.cells.find(entry => entry.depth === 10);
  near(cell.eastEstimate, 0.627503761649);
  near(cell.northEstimate, 0.362289465706);
  near(cell.doppler[0], -171.6951411973);
  assert.ok(current.cells.every(({ errorVelocity, verticalEstimate }) => errorVelocity === 0 && verticalEstimate === 0));
  assert.ok(adcpProfile({ shear: 0.02 }).cells.at(-1).errorVelocity > 0);
  assert.throws(() => adcpProfile({ beamAngleDeg: 0 }), RangeError);
  near(shadowHeight({ altitude: 12, shadowEndGroundRange: 24, shadowLength: 6 }), 3);
  const beacons = [[0, 0], [10, 0], [0, 10]];
  const solution = lblFix(beacons, beacons.map(([x, y]) => Math.hypot(x - 3, y - 4)));
  near(solution[0], 3);
  near(solution[1], 4);
  near(usblFix({ slantRange: 300, bearingDeg: 90, depressionDeg: 30 }).depth, 150);
  near(usblFix({ slantRange: 100, bearingDeg: 0, depressionDeg: 90, angleSigmaDeg: 0, rangeSigma: 2 }).lateralSigma, 0);
});

test('independent Kestrel Bay capstone values and S-44 Table 1 screens', () => {
  const upper = mackenzieSoundSpeed(15, 32, 5);
  const lower = mackenzieSoundSpeed(8, 35, 15);
  near(upper, 1503.21498, 1e-5);
  near(lower, 1482.65953, 1e-5);
  const effective = 18 / (9 / upper + 9 / lower);
  near(effective, 1492.86650, 1e-5);
  const ray = traceRay({ layers: [{ top: 0, bottom: 9, c: upper }, { top: 9, bottom: 18, c: lower }], sourceDepth: 0, launchAngleDeg: 30, stopAtBottom: true });
  const angle = Math.atan((ray.x - ray.points[1][0]) / 9) * 180 / Math.PI;
  near(angle, 58.66960288);
  near(transmissionLoss({ range: 25, frequencyKHz: 100 }).total, 28.81732571);
  near(transmissionLoss({ range: 25, frequencyKHz: 10 }).total, 27.98346448);
  const depth = reduceSounding({
    measuredBelowTransducer: rangeFromEchoTime(0.0241147, effective),
    staticDraft: 1, settlementSquat: 0.15, heaveUp: 0.1, waterLevelAboveDatum: 1,
  });
  near(depth, 18.05, 2e-5);
  const budget = tvuBudget({ depth, soundSpeedSigma: 0.03 * 1500 / depth, heaveSigma: 0.12,
    waterLevelSigma: 0.10, draftSigma: 0.04, detectionSigmaPercent: 100 * 0.04 / depth });
  near(budget.tvu95, 0.3308860831, 1e-6);
  assert.ok(budget.orders.find(order => order.key === 'order1a').pass);
  assert.ok(!budget.orders.find(order => order.key === 'special').pass);
  near(maximumTvu('special', 20), 0.2915475947);
  near(maximumTvu('order1a', 20), 0.5635601121);
  near(maximumTvu('special', 10), 0.2610076627);
});

test('the array model matches the closed form for equal elements and keeps its shading trade', () => {
  const array = { elements: 8, spacing: 0.5 };
  for (const angleDeg of [3, 11, 25, 48, 80]) {
    const x = Math.PI * 0.5 * Math.sin(angleDeg * Math.PI / 180);
    near(arrayResponse({ ...array, angleDeg }), (Math.sin(8 * x) / (8 * Math.sin(x))) ** 2, 1e-12);
    near(arrayResponse({ ...array, angleDeg }), arrayResponse({ ...array, angleDeg: -angleDeg }), 1e-12);
  }
  near(arrayResponse({ ...array, steerDeg: 25, angleDeg: 25 }), 1);
  near(Math.sqrt(arrayResponse({ ...array, angleDeg: 25 })), 0.17, 0.01);
  near(mainLobe(array).width, 12.80, 0.005);
  const lobe = mainLobe(array);
  for (const edge of [lobe.from, lobe.to]) near(arrayResponse({ ...array, angleDeg: edge }), 0.5, 1e-6);
  near(mainLobe({ ...array, elements: 16 }).width, 6.4, 0.06);
  near(highestSideLobe(array), -12.8, 0.05);
  assert.ok(highestSideLobe({ ...array, shaded: true }) < -40 && mainLobe({ ...array, shaded: true }).width > mainLobe(array).width);
  assert.equal(highestSideLobe({ elements: 2, spacing: 0.25 }), null);
  const turns = elementTurns({ ...array, angleDeg: 30 });
  near(turns[1] - turns[0], 0.25);
  assert.deepEqual(elementWeights(3), [1, 1, 1]);
});

test('the side-scan section returns the object height from its shadow and leaves the shadow dark', () => {
  const wreck = { altitude: 12, range: 18, height: 3 };
  const section = sideScan(wreck);
  near(section.shadowEnd, 24);
  near(section.shadowLength, 6);
  for (const altitude of [6, 12, 30]) for (const range of [5, 18, 35]) for (const height of [0.5, 3, 5]) {
    const { shadowEnd, shadowLength, topSlant, baseSlant, endSlant } = sideScan({ altitude, range, height });
    near(shadowHeight({ altitude, shadowEndGroundRange: shadowEnd, shadowLength }), height);
    assert.ok(topSlant < baseSlant && baseSlant < endSlant);
  }
  assert.equal(sideScan({ altitude: 3, range: 18, height: 3 }).shadowLength, null);
  assert.equal(returnStrength({ ...wreck, slant: 11 }), 0);
  assert.equal(returnStrength({ ...wreck, slant: 21 }), 1);
  assert.equal(returnStrength({ ...wreck, slant: 24 }), 0);
  // A tall wreck close to the track answers before the bed below the towfish does.
  const close = { altitude: 30, range: 5, height: 5 };
  near(sideScan(close).firstEcho, Math.hypot(5, 25));
  assert.equal(returnStrength({ ...close, slant: 25 }), 0);
  assert.equal(returnStrength({ ...close, slant: 27.7 }), 1);
  assert.equal(returnStrength({ ...close, slant: 27.7, present: false }), 0);
  assert.equal(sideScan(wreck).firstEcho, 12);
  assert.ok(returnStrength({ ...wreck, slant: 24, present: false }) > 0 && returnStrength({ ...wreck, slant: 30 }) > 0);
});

test('fixed lab scales hold every setting', () => {
  for (const depth of [10, 20, 50, 100]) for (const halfAngleDeg of [15, 55, 65]) for (const preset of ['constant', 'mixed', 'summer', 'duct']) {
    for (const errorType of ['uniform', 'profile', 'probe', 'no-cast']) for (const speedBias of [-30, -16, 16, 30]) {
      const small = errorType === 'no-cast' || Math.abs(speedBias) <= 16;
      const { rows, worst } = swathReconstruction({ depth, speedBias, halfAngleDeg, preset, order: 'order1a', errorType });
      assert.ok(Math.abs(worst.error) <= Math.ceil(depth * (small ? 0.6 : 1.2)) / 10, [depth, halfAngleDeg, preset, errorType, speedBias, worst.error].join());
      assert.ok(rows.every(row => Math.max(Math.abs(row.trueAcross ?? 0), Math.abs(row.estimatedAcross ?? 0)) <= 2.45 * depth));
    }
  }
  const lengths = [0.1, 0.5, 3].map(pulseMs => echoTrace({ depth: 20, pulseMs }).envelope.length);
  assert.equal(new Set(lengths).size, 1);
  assert.ok(Math.max(...[5, 20, 35, 60].flatMap(depth => [0.1, 1.5, 3].flatMap(pulseMs => echoTrace({ depth, pulseMs, noiseRms: 0.5 }).envelope))) <= 2.6);
});

test('a sounding built from a fixed bed reduces back to it whatever the boat and tide do', () => {
  for (const water of [0, 0.85, 3]) for (const draft of [0.5, 2]) for (const heave of [-0.5, 0.1]) {
    const echo = 19.7 + water - draft - 0.15 + heave;
    near(reduceSounding({ measuredBelowTransducer: echo, staticDraft: draft, settlementSquat: 0.15, heaveUp: heave, waterLevelAboveDatum: water }), 19.7);
  }
});
