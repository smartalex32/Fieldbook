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
