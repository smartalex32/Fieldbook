import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import katex from 'katex';
import { courseHref, createCatalog } from '../src/catalog.js';
import course from '../src/courses/electro-optical-infrared-engineering/course.js';
import {
  blackbodyBand, buildingBand, buildingPatches, circularPupilMtf, directTransmission,
  exposureBudget, imageGrating, peakWavelengthM, planckRadiance, thermalRadiance, thinLens,
} from '../src/courses/electro-optical-infrared-engineering/labs/models.js';

const catalog = createCatalog([course]);
const indexed = catalog.coursesById.get(course.id);
const base = '#course/' + course.id;

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≈ ' + expected);
}

test('the standalone EO/IR course resolves lesson, reference, source and assessment routes', () => {
  assert.equal(catalog.resolveRoute(base).lesson.id, 'light-and-bands');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }
  const units = course.curriculum.flatMap(group => group.units);
  assert.deepEqual([course.curriculum.length, units.length, indexed.lessons.length], [3, 6, 21]);
  for (const lesson of indexed.lessons) {
    assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson, lesson);
    if (!lesson.intro) {
      assert.ok(lesson.outcome && lesson.examples.length && lesson.questions.length >= 2, lesson.id);
      assert.ok(lesson.knowledgeCheck.questions.length, lesson.id);
    }
    assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt, lesson.id);
  }
  for (const assessment of [course.capstone, ...units.map(unit => unit.assessment)]) {
    assert.equal(catalog.resolveRoute(base + '/assessment/' + assessment.id).assessment.id, assessment.id);
    assert.ok(assessment.questions.length >= 3);
  }
  assert.ok(course.capstone.task && course.capstone.criteria.length >= 4);
  assert.deepEqual(new Set(indexed.lessons.flatMap(lesson => lesson.lab ?? [])), new Set(Object.keys(course.labs)));
});

test('the coverage map and ordered outline describe the standalone manifest', async () => {
  const plan = await readFile(new URL('../docs/electro-optical-infrared-engineering-course-plan.md', import.meta.url), 'utf8');
  const [, curriculum] = plan.split('## Coverage map');
  const [coverage, afterCoverage] = curriculum.split('## Outline');
  const [outline] = afterCoverage.split('## Labs');
  for (const [source, sessions] of [['MIT', 26], ['Arizona', 31]]) {
    const listed = new Set();
    for (const [, references] of coverage.matchAll(new RegExp('\\| ' + source + ' ([\\d–, ]+)', 'g'))) {
      for (const range of references.trim().split(', ')) {
        const [first, last = first] = range.split('–').map(Number);
        for (let session = first; session <= last; session++) listed.add(session);
      }
    }
    assert.deepEqual([...listed].sort((a, b) => a - b), Array.from({ length: sessions }, (_, i) => i + 1));
  }

  const outlineRows = [...outline.matchAll(/^\| [^|]+ \| ([\w-]+) · [^|]+ \| ([^|]+) \| ([^|]+) \|$/gm)];
  const lessonIds = indexed.lessons.map(lesson => lesson.id);
  assert.deepEqual(outlineRows.map(row => row[1]), lessonIds);
  for (const [, id, prerequisites, media] of outlineRows) {
    const lesson = indexed.lessonsById.get(id);
    const ids = prerequisites.trim() === 'Entry algebra' ? [] : prerequisites.trim().split(', ');
    assert.deepEqual(ids, lesson.prerequisites ?? [], id);
    assert.ok(ids.every(prerequisite => lessonIds.indexOf(prerequisite) < lessonIds.indexOf(id)), id);
    assert.equal(Boolean(lesson.lab), media.includes('lab'), id);
    assert.equal(Boolean(lesson.figureAfter), media.includes('figure'), id);
  }
  const coverageIds = [...coverage.matchAll(/`([\w-]+)`/g)].map(row => row[1]);
  assert.deepEqual(new Set(coverageIds), new Set(lessonIds));
  assert.equal(course.overview.minutes, indexed.lessons.reduce((total, lesson) => total + lesson.minutes, 45));
});

test('authored equations are valid KaTeX in lesson and reference content', () => {
  const prose = [
    ...indexed.lessons.flatMap(lesson => [
      ...lesson.concepts.flatMap(({ text, derivation }) => [text, derivation]),
      ...(lesson.examples ?? []).map(({ text }) => text),
      ...lesson.questions.map(({ answer }) => answer),
    ]),
    ...course.reference.equations.map(({ text }) => text),
  ].filter(Boolean);
  let equations = 0;
  for (const paragraph of prose) {
    const rendered = paragraph.replace(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g, (_, inline, display) => {
      katex.renderToString(inline ?? display, { throwOnError: true, displayMode: display !== undefined });
      equations++;
      return '';
    });
    assert.doesNotMatch(rendered, /\\[()[\]]/);
  }
  assert.ok(equations > 100);
});

test('Planck model uses per-metre radiance and integrates a declared passband', () => {
  near(peakWavelengthM(300) * 1e6, 9.65924, 0.00001);
  near(planckRadiance(10e-6, 300) * 1e-6, 9.9240, 0.0001);
  near(blackbodyBand(9.9e-6, 10.1e-6, 300), 1.9847, 0.001);
  assert.equal(blackbodyBand(10e-6, 10e-6, 300), 0);
  assert.ok(blackbodyBand(8e-6, 14e-6, 450) > blackbodyBand(8e-6, 14e-6, 300));
  near(blackbodyBand(8e-6, 14e-6, 300),
    blackbodyBand(8e-6, 10e-6, 300) + blackbodyBand(10e-6, 14e-6, 300), 0.00005);
});

test('grey thermal transfer recovers clear, opaque and equilibrium limits', () => {
  near(directTransmission(0.020, 10), 0.818730753);
  near(directTransmission(0.020, 20), directTransmission(0.020, 10) ** 2);
  near(thermalRadiance(12, 8, 8, 1, 0.819).received, 11.276);
  near(thermalRadiance(12, 8, 7, 0.95, 1).received, 11.8);
  assert.equal(thermalRadiance(12, 8, 7, 0.30, 0).received, 7);
  near(thermalRadiance(12, 12, 12, 0.35, 0.6).received, 12);
  const options = { surfaceK: 310, surroundingsK: 293, airK: 295, frameEmissivity: 0.35, extinctionPerM: 0.01, distanceM: 10 };
  const { frame, wall } = buildingPatches(options);
  near(frame.apparentK, 298.85, 0.01);
  assert.ok(frame.apparentK < wall.apparentK);
  const warmed = buildingPatches({ ...options, surroundingsK: 330 });
  assert.ok(warmed.frame.apparentK > warmed.wall.apparentK);
  const blackbody = buildingPatches({ ...options, frameEmissivity: 1, distanceM: 0 });
  near(blackbody.frame.apparentK, 310, 0.00001);
  near(blackbody.frame.received, blackbodyBand(...buildingBand, 310));
});

test('thin lens reproduces the card example and aperture scales defocus linearly', () => {
  const nominal = { focalLengthM: 0.040, objectDistanceM: 0.200, apertureM: 0.012, sensorDistanceM: 0.050 };
  const focus = thinLens(nominal);
  near(focus.imageDistanceM, 0.05);
  near(focus.magnification, -0.25);
  near(focus.blurDiameterM, 0);
  const nearCard = thinLens({ ...nominal, objectDistanceM: 0.10 });
  near(nearCard.imageDistanceM, 1 / 15);
  near(nearCard.blurDiameterM, 0.003);
  near(thinLens({ ...nominal, objectDistanceM: 0.10, apertureM: 0.006 }).blurDiameterM, 0.0015);
});

test('imaging model separates optical cutoff, averaging and spatial aliasing', () => {
  const thermal = { focalLengthM: 0.024, apertureM: 0.012, wavelengthM: 10e-6, pitchM: 12e-6, frequencyPerM: 20_000 };
  const f2 = imageGrating(thermal);
  near(f2.airyRadiusM, 24.4e-6);
  near(f2.cutoffPerM, 50_000);
  near(f2.nyquistPerM, 1 / 24e-6);
  near(f2.preSamplingMtf, 0.458, 0.001);
  assert.ok(imageGrating({ ...thermal, apertureM: 0.024 }).preSamplingMtf > 0.60);
  const alias = imageGrating({ ...thermal, apertureM: 0.024, frequencyPerM: 45_000 });
  near(alias.sampledFrequencyPerM, 1 / thermal.pitchM - 45_000);
  const phase = 2 * Math.PI * alias.sampledFrequencyPerM * 2 * thermal.pitchM;
  near(alias.pixelAverageAt(2 * thermal.pitchM), 0.5 + 0.4 * alias.preSamplingMtf * Math.cos(phase));
  assert.equal(circularPupilMtf(0, 50_000), 1);
  assert.equal(circularPupilMtf(50_000, 50_000), 0);
  assert.ok(imageGrating({ ...thermal, frequencyPerM: 60_000 }).pixelAverageAt(0) === 0.5);
});

test('exposure budget adds count variances and rejects clipped mean charge', () => {
  const options = { exposureS: 0.005, signalRate: 80_000, backgroundRate: 20_000, darkRate: 1_800, readNoise: 5, fullWell: 6_000 };
  const example = exposureBudget(options);
  near(example.signal, 400);
  near(example.noise, Math.sqrt(534));
  near(example.snr, 400 / Math.sqrt(534));
  near(exposureBudget({ ...options, exposureS: 0.010 }).snr, 800 / Math.sqrt(1043));
  assert.equal(exposureBudget({ ...options, exposureS: 0 }).snr, 0);
  assert.equal(exposureBudget({ ...options, fullWell: 509 }).snr, null);
  assert.equal(exposureBudget({ ...options, exposureS: 0.060 }).saturated, true);
});
