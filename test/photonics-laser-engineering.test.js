import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import { courses } from '../src/courses.js';
import course from '../src/courses/photonics-laser-engineering/course.js';
import {
  cavityProfile, cavitySpacing, cavityTransmission, detectorReading,
  FIRST_HIGHER_MODE_CUTOFF, fibreLink, fibreVNumber, fringePower, gaussianBeam,
  mirrorFringes, photodiodeResponsivity, photonEnergy,
  absorbanceReading, airyAngleMrad, airyBrightness, FIBRE_FAMILIES, fibreMode, guidedFamilies, harmonicBuildup, harmonicPower,
  modeSumPower, modulatorPower, phaseSpread, poisson, polarizedLight, pulseTrain, PHASE_CHAIN_BASE, PHASE_CHAIN_SCALE, qSwitchedPulse, ringSpacingGHz, ringStored, ringThrough,
  roundTripPhase, roundTrips, slitBrightness, smoothedSquare, surfaceRay, thinLens, weakLightTrace,
} from '../src/courses/photonics-laser-engineering/labs/models.js';

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) <= tolerance, String(actual) + ' differs from ' + expected);
}

test('photonics curriculum follows the committed preparation order and has valid scoring and media', () => {
  const plan = readFileSync(new URL('../docs/photonics-laser-engineering-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Ordered outline')[1].split('## Model witnesses')[0];
  const { coursesById, resolveRoute } = createCatalog([...courses.filter(entry => entry.id !== course.id), course]);
  const indexed = coursesById.get(course.id);
  assert.deepEqual(indexed.lessons.map(lesson => lesson.id),
    [...outline.matchAll(/^\| \x60([a-z-]+)\x60 · /gm)].map(match => match[1]));
  const completed = new Set();
  for (const { units } of course.curriculum) {
    for (const { lessons, assessment } of units) {
      assert.equal(lessons[0].intro, true);
      assert.ok(lessons.find(entry => !entry.intro).prerequisites.includes(lessons[0].id));
      assert.equal(assessment.questions.length, 3);
      assert.ok(assessment.questions.every(item => lessons.some(lesson => lesson.id === item.lessonId)));
      for (const lesson of lessons) {
        assert.ok(lesson.prerequisites.every(id => completed.has(id)), lesson.id);
        if (lesson.intro) {
          assert.equal(lesson.questions.length, 0);
          assert.equal(lesson.knowledgeCheck, undefined);
        } else {
          assert.equal(lesson.examples.length, 1);
          assert.equal(lesson.questions.length, 2);
          assert.ok(lesson.knowledgeCheck);
        }
        assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
        assert.equal(resolveRoute('#course/' + course.id + '/' + lesson.id).lesson.id, lesson.id);
        completed.add(lesson.id);
      }
    }
  }
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  for (const assessment of indexed.assessments.values()) {
    for (const item of assessment.questions) {
      assert.ok(item.correct >= 0 && item.correct < item.choices.length);
      assert.ok(completed.has(item.lessonId));
      assert.ok(item.explanation.length);
    }
  }
});

test('photon energy, interference and phase ambiguity have independent analytical witnesses', () => {
  near(photonEnergy(632.8), 3.139137e-19, 1e-25);
  assert.equal(photonEnergy(450), 2 * photonEnergy(900));
  assert.equal(fringePower(0, 1), 1);
  assert.equal(fringePower(.5, 1), 0);
  assert.equal(fringePower(1.5, 0), .5);
  near(fringePower(.5, .6), .20, 1e-12);
});

test('Gaussian waist, Rayleigh length and divergence share the intensity radius convention', () => {
  const waist = gaussianBeam(632.8, .5, 0);
  near(waist.rayleighM, 1.2411475, .000001);
  near(waist.divergenceMrad, .402853, .000001);
  assert.equal(waist.radiusMm, .5);
  assert.equal(waist.curvatureM, null);
  near(gaussianBeam(632.8, .5, waist.rayleighM).curvatureM, 2.482295, .000002);
  near(gaussianBeam(632.8, .5, waist.rayleighM).radiusMm, .7071068, .000001);
  assert.equal(gaussianBeam(632.8, .25, 0).rayleighM, waist.rayleighM / 4);
  for (const wavelength of [450, 850]) {
    for (const radius of [.25, .8]) {
      for (const distance of [0, 4]) {
        const result = gaussianBeam(wavelength, radius, distance);
        assert.ok(Object.values(result).every(value => value === null || Number.isFinite(value)));
        assert.ok(result.divergenceMrad < 100);
      }
    }
  }
});

test('symmetric cavity peaks, valleys and exact half-power width agree', () => {
  const profile = cavityProfile(.15, .90);
  near(profile.spacingHz, 999308193.333, .01);
  near(profile.finesse, 29.78996, .01);
  near(profile.linewidthHz / 1e6, 33.545, .015);
  assert.equal(cavityTransmission(0, .9), 1);
  near(cavityTransmission(.5, .9), 1 / 361, 1e-12);
  near(cavityTransmission(profile.linewidthHz / profile.spacingHz / 2, .9), .5, 1e-12);
  assert.equal(cavitySpacing(.30), profile.spacingHz / 2);
  for (const length of [.05, .5]) {
    for (const reflectance of [.50, .98]) {
      assert.ok(Object.values(cavityProfile(length, reflectance)).every(Number.isFinite));
    }
  }
});

test('ideal mode cutoff and link power and timing are independent checks', () => {
  near(fibreVNumber(4.1, 1550), 1.994, .001);
  near(fibreVNumber(4.1, 850), 3.637, .001);
  assert.ok(fibreVNumber(4.1, 1550) < FIRST_HIGHER_MODE_CUTOFF);
  assert.ok(fibreVNumber(4.1, 850) > FIRST_HIGHER_MODE_CUTOFF);
  const cutoffNm = 2 * Math.PI * 4.1 * 1000 * .12 / FIRST_HIGHER_MODE_CUTOFF;
  near(fibreVNumber(4.1, cutoffNm), FIRST_HIGHER_MODE_CUTOFF, 1e-12);
  assert.deepEqual(fibreLink(20, .4), {
    fibreLossDb: 5, receivedDbm: -12, reserveDb: 3, spreadPs: 136, powerPass: true, timingPass: false,
  });
  assert.equal(fibreLink(20, .25).spreadPs, 85);
  assert.equal(fibreLink(20, .25).timingPass, true);
  assert.equal(fibreLink(32, .25).reserveDb, 0);
  assert.equal(fibreLink(32, .25).powerPass, true);
  assert.equal(fibreLink(60, 1).powerPass, false);
  assert.equal(fibreLink(0, .05).spreadPs, 0);
});

test('detector noise uses the square-root bandwidth law and clipping suppresses inferred SNR', () => {
  near(photodiodeResponsivity(1550, .85), 1.062635, .00001);
  const linear = detectorReading(1, 1000);
  assert.equal(linear.signalUa, .4);
  near(linear.shotPa, 11.3354, .001);
  near(linear.electronicsPa, 632.4555, .001);
  near(detectorReading(1, 4000).noisePa, 2 * linear.noisePa, 1e-9);
  assert.equal(detectorReading(0, 100).signalToNoise, 0);
  const clip = detectorReading(30, 1000);
  assert.equal(clip.signalUa, 12);
  assert.equal(clip.outputUa, 10);
  assert.equal(clip.clipped, true);
  assert.equal(clip.signalToNoise, null);
});

test('Michelson displacement measures twice the mirror motion and quadrature keeps the sign', () => {
  assert.equal(mirrorFringes(316.4).cycles, 1);
  assert.equal(mirrorFringes(711.9).cycles, 2.25);
  near(mirrorFringes(79.1).cosine, 0, 1e-12);
  near(mirrorFringes(-79.1).cosine, 0, 1e-12);
  assert.equal(mirrorFringes(79.1).sine, 1);
  assert.equal(mirrorFringes(-79.1).sine, -1);
  near(mirrorFringes(316.4, 632.8, 1.00027).cycles, 1.00027, 1e-12);
});

test('polarizer, surface and lens models match hand results and conserve power', () => {
  near(polarizedLight(0, 0, 60).passed, .25, 1e-12);
  near(polarizedLight(0, .25, 60).passed, .25, 1e-12);
  for (const analyser of [0, 30, 77, 145]) {
    near(polarizedLight(45, .25, analyser).passed, .5, 1e-12);
    for (const delay of [0, .1, .4]) {
      near(polarizedLight(25, delay, analyser).passed + polarizedLight(25, delay, analyser + 90).passed, 1, 1e-12);
    }
  }
  near(surfaceRay(1, 1.5, 30).transmittedDeg, 19.4712, 1e-4);
  near(surfaceRay(1, 1.5, 0).reflected, .04, 1e-12);
  near(surfaceRay(1.5, 1, 30).criticalDeg, 41.8103, 1e-4);
  assert.equal(surfaceRay(1.5, 1, 45).transmittedDeg, null);
  assert.equal(surfaceRay(1.5, 1, 45).reflected, 1);
  near(surfaceRay(1.5, 1, 41.81).reflected, 1, .03);
  assert.deepEqual(thinLens(50, 100), { imageMm: 100, magnification: -1 });
  near(thinLens(50, 200).imageMm, 66.6667, 1e-4);
  near(thinLens(50, 40).imageMm, -200, 1e-9);
  assert.equal(thinLens(50, 50).imageMm, null);
});

test('diffraction patterns have their dark rings and total power where theory puts them', () => {
  near(airyAngleMrad(550, 2), .3355, 1e-9);
  assert.equal(airyBrightness(0), 1);
  near(airyBrightness(1.2197), 0, 1e-6);
  near(airyBrightness(2.2331), 0, 1e-6);
  near(airyBrightness(1.635), .0175, 1e-4);
  // All of the light through the slit reaches the screen: two half-widths of open beam.
  const step = .05;
  let total = 0;
  for (let x = -30; x <= 30; x += step) total += slitBrightness(x, 1) * step;
  near(total, 2, .03);
});

test('cavity power settles where saturated gain equals loss', () => {
  const below = roundTrips(1.25, .75, 60);
  near(below.product, .9375, 1e-12);
  assert.ok(below.powers.every((power, k, all) => k === 0 || power < all[k - 1]));
  const above = roundTrips(1.4, .75, 200);
  near(above.thresholdGain, 4 / 3, 1e-12);
  near(above.powers.at(-1), above.settled, 1e-3);
  near(above.settled, .2, 1e-9);
  near(1 + (1.4 - 1) / (1 + above.settled), 4 / 3, 1e-9);
});

test('pulses keep their average power when modes lose step', () => {
  const phases = [.1, .7, .35, .9, .2];
  const average = list => Array.from({ length: 200 }, (_, k) => modeSumPower(5, k / 200, list)).reduce((sum, value) => sum + value, 0) / 200;
  near(modeSumPower(5, 0), 25, 1e-9);
  near(average([]), 5, 1e-9);
  near(average(phases), 5, 1e-9);
  const train = pulseTrain(2e-9, 5000, 20e-9);
  near(train.averageW, 1e-5, 1e-15);
  near(train.peakW, .1, 1e-12);
  const light = qSwitchedPulse().map(([, , , value]) => value);
  assert.ok(Math.max(...light) > 100 * light[0]);
  near(modulatorPower(0), 1, 1e-12);
  near(modulatorPower(1), 0, 1e-12);
});

test('fibre families start at their cutoffs and join smoothly at the core edge', () => {
  assert.equal(guidedFamilies(fibreVNumber(4.1, 1550)).length, 1);
  assert.equal(guidedFamilies(fibreVNumber(4.1, 850)).length, 2);
  assert.equal(guidedFamilies(5.2).length, 5);
  for (const family of guidedFamilies(5.3)) {
    const { u, w, field } = fibreMode(5.3, family);
    near(u * u + w * w, 5.3 ** 2, 1e-6);
    near(field(.9999), field(1.0001), 1e-3);
    near((field(1) - field(.999)) / .001, (field(1.001) - field(1)) / .001, .02);
  }
  assert.equal(fibreMode(2, FIBRE_FAMILIES[1]), null);
});

test('receiver, counting and absorbance models follow their limits', () => {
  assert.equal(smoothedSquare(.2, 0), 1);
  near(smoothedSquare(.4999, .3), smoothedSquare(.5001, .3), 1e-3);
  near(smoothedSquare(.9999, .3), smoothedSquare(1.0001, .3), 1e-3);
  const chances = Array.from({ length: 80 }, (_, k) => poisson(k, 25));
  near(chances.reduce((sum, p) => sum + p, 0), 1, 1e-9);
  near(chances.reduce((sum, p, k) => sum + p * (k - 25) ** 2, 0), 25, 1e-6);
  near(absorbanceReading(-Math.log10(.25)).shownAbsorbance, .60206, 1e-5);
  near(absorbanceReading(4.8, .01).shownAbsorbance, 2.0036, 1e-3);
  const wide = weakLightTrace(2.5, 4000);
  const narrow = weakLightTrace(2.5, 250);
  assert.equal(wide.points.length, 320);
  assert.equal(narrow.points.length, 20);
  near(wide.noisePa / narrow.noisePa, 4, 1e-9);
  const scatter = ({ points }) => Math.sqrt(points.reduce((sum, [t, pa]) => sum + (pa - (Math.floor(t / 10) % 2 ? 0 : 1000)) ** 2, 0) / points.length);
  assert.ok(scatter(wide) / wide.noisePa > .85 && scatter(wide) / wide.noisePa < 1.15);
  assert.ok(scatter(narrow) / narrow.noisePa > .7 && scatter(narrow) / narrow.noisePa < 1.3);
});

test('ring, harmonic and coherence helpers match closed forms', () => {
  near(ringSpacingGHz(100, 4), 749.481, 1e-3);
  near(ringSpacingGHz(200, 4), 374.741, 1e-3);
  near(ringThrough(0, .95, .95), 0, 1e-12);
  near(ringThrough(.3, .9, 1), 1, 1e-12);
  assert.equal(harmonicPower(1, 0), 1);
  near(harmonicPower(1, .5), .405285, 1e-6);
  near(harmonicPower(1, 1), 0, 1e-12);
  near(harmonicBuildup(24, .5).power, harmonicPower(1, .5), .002);
  for (const coherence of [0, .25, .6, .95]) {
    const x = 2 * Math.PI * phaseSpread(coherence);
    near(Math.sin(x) / x, coherence, 1e-9);
  }
  assert.equal(phaseSpread(1), 0);
});

test('waves drawn between two mirrors repeat when whole halves fit and cancel at a half extra', () => {
  const sum = (halves, u) => Math.sin(Math.PI * halves * u) + Math.sin(Math.PI * halves * u + roundTripPhase(halves));
  const peak = halves => Math.max(...Array.from({ length: 401 }, (_, k) => Math.abs(sum(halves, k / 400))));
  for (const halves of [3, 4, 5]) near(peak(halves), 2, 1e-3);
  near(peak(3.5), 0, 1e-9);
});

test('the laser lab settles where its prompt says, and light at threshold barely changes', () => {
  const { powers, settled } = roundTrips(1.6, .75, 60);
  near(powers.at(-1) / settled, 1, .02);
  const step = 1 + .6 / (1 + powers.at(-1));
  // The lab calls a change below 0.3% a trip steady.
  near(step * .75, 1, .003);
  near((1 + .25 / 1.01) * .8, 1, .003);
  // The weakest gain above threshold must still read as growth, at the start and at the last trip.
  const weak = roundTrips(1.55, .65, 60).powers;
  for (const power of [weak[0], weak.at(-1)]) assert.ok((1 + .55 / (1 + power)) * .65 > 1.003);
});

test('the ring stores most when the coupler passes what the loop loses, and energy is conserved', () => {
  const kept = .95;
  const at = coupled => ringStored(Math.sqrt(1 - coupled), kept);
  const best = 1 - kept ** 2;
  assert.ok(at(best) > at(.02) && at(best) > at(.5));
  for (const coupled of [.02, .1, .3, .5]) near(at(coupled) * (1 - kept ** 2), 1 - ringThrough(0, Math.sqrt(1 - coupled), kept), 1e-9);
});

test('the chain of slices stays inside its picture at every slip', () => {
  for (const slices of [8, 24]) for (let slip = 0; slip <= 2; slip += .05) {
    const highest = Math.max(...harmonicBuildup(slices, slip).points.map(([, y]) => y));
    assert.ok(PHASE_CHAIN_BASE - PHASE_CHAIN_SCALE * highest > 10, `${slices} slices at ${slip}`);
  }
});

test('two or three modes with random timing still meet once a trip, and four or more do not', () => {
  // The same repeatable timing as `spread(15, 7)` in OpticsFigure.jsx, which a plain Node test cannot import.
  const timing = Array.from({ length: 15 }, (_, k) => { const v = Math.sin((k + 1) * 12.9898 + 7 * 78.233) * 43758.5453; return v - Math.floor(v); });
  const best = count => Math.max(...Array.from({ length: 481 }, (_, k) => modeSumPower(count, k / 480, timing) / count)) / count;
  for (const count of [2, 3]) assert.ok(best(count) > .8, `${count} modes`);
  for (let count = 4; count <= 15; count += 1) assert.ok(best(count) < .8, `${count} modes`);
});
