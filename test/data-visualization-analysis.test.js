import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import dataVisualization from '../src/courses/data-visualization-analysis/course.js';
import dataEngineering from '../src/courses/data-engineering/course.js';
import graphics from '../src/courses/gfx/course.js';
import highPerformance from '../src/courses/hpc/course.js';
import interaction from '../src/courses/human-computer-interaction/course.js';
import statistics from '../src/courses/probability-statistics-data-analysis/course.js';
import {
  barLengths, colourPosition, compareForecasts, distribution, distributionValues,
  flaggedValue, intervalHalfWidth, linkedObservations, shadeContrast,
} from '../src/courses/data-visualization-analysis/labs/models.js';
import { amplitudeSpectrum, sampleCosine } from '../src/courses/data-visualization-analysis/labs/signal-models.js';
import { diagrams } from '../src/courses/data-visualization-analysis/content/diagrams.js';
import { forecasts, observations, shadeGroups, grid } from '../src/courses/data-visualization-analysis/study/cedar-basin.js';

const id = dataVisualization.id;

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} should be within ${tolerance} of ${expected}`);
}

test('standalone curriculum and direct preparation links resolve through the shared catalog', () => {
  const catalog = createCatalog([dataVisualization, statistics, dataEngineering, interaction, graphics, highPerformance]);
  const course = catalog.coursesById.get(id);
  const units = course.curriculum.flatMap(group => group.units);

  assert.equal(catalog.domainOf(course).id, 'ai-data');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 8);
  assert.equal(course.lessons.length, 31);
  assert.equal(course.assessments.size, 12);
  assert.equal([...course.assessments.values()].flatMap(assessment => assessment.questions).length, 26);
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 31);
  assert.equal(Object.keys(course.labs).length, 20);
  assert.deepEqual(new Set(course.lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  assert.equal(catalog.resolveRoute('#course/' + id).lesson.id, 'questions-and-observations-introduction');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(`#course/${id}/${page}`).page, page);
  }
  for (const link of course.overview.prerequisites) {
    const route = catalog.resolveRoute(`#course/${link.courseId}/overview`);
    assert.equal(route.course.title, link.label);
  }
  for (const assessment of course.assessments.values()) {
    if (assessment.scope !== 'Knowledge check') {
      assert.equal(catalog.resolveRoute(`#course/${id}/assessment/${assessment.id}`).assessment.id, assessment.id);
    }
    for (const question of assessment.questions) {
      assert.ok(course.lessonsById.has(question.lessonId), question.id);
      assert.ok(question.choices[question.correct] && question.explanation, question.id);
    }
  }
});

test('plan destinations and prerequisite sequence match authored lessons', () => {
  const plan = readFileSync(new URL('../docs/data-visualization-analysis-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.split('## Coverage map')[1].split('## Prerequisite-first outline')[0];
  const outline = plan.split('## Prerequisite-first outline')[1].split('## Labs')[0];
  const lessons = dataVisualization.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const planned = [...outline.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);
  assert.deepEqual(lessons.filter(lesson => !lesson.intro).map(lesson => lesson.id), planned);
  for (const [, covered] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(planned.includes(covered), covered);
  const prior = new Set();
  for (const lesson of lessons) {
    if (!lesson.intro) {
      assert.ok(lesson.outcome && lesson.intuition && lesson.concepts.length >= 3, lesson.id);
      assert.ok(lesson.questions.length >= 2 && lesson.examples.length && lesson.sources.length >= 2, lesson.id);
    }
    for (const id of lesson.prerequisites ?? []) assert.ok(prior.has(id), lesson.id + ' requires ' + id);
    if (lesson.figureAfter) assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
    for (const source of lesson.sources) assert.equal(new URL(source.url).protocol, 'https:');
    prior.add(lesson.id);
  }
});

test('every drawing belongs to one concept and every lesson opens with an everyday picture', () => {
  const lessons = dataVisualization.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const placed = [];
  for (const lesson of lessons) {
    assert.ok(lesson.intuition, lesson.id);
    if (lesson.figureAfter) placed.push(lesson.id);
    for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
      assert.ok(lesson.concepts.some(concept => concept.title === title), lesson.id + ': ' + title);
      placed.push(...[figures].flat());
    }
  }
  assert.deepEqual(placed.toSorted(), Object.keys(diagrams).toSorted());
});

test('lesson and reference mathematics parse with KaTeX', () => {
  const lessons = dataVisualization.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const text = lessons.flatMap(lesson => [...lesson.concepts, ...(lesson.examples ?? []), ...lesson.questions]
    .map(section => section.text ?? section.answer)).join('\n');
  const spans = [...text.matchAll(/\$([^$\n]+)\$/g)];
  assert.ok(spans.length >= 10);
  for (const [, expression] of spans) assert.ok(katex.renderToString(expression, { throwOnError: true }));
  for (const entry of dataVisualization.reference.equations) {
    const expression = entry.text.match(/\\\[([\s\S]+?)\\\]/)?.[1];
    assert.ok(expression, entry.title);
    assert.ok(katex.renderToString(expression, { throwOnError: true, displayMode: true }));
    assert.ok(lessons.some(lesson => lesson.id === entry.lessonId), entry.title);
  }
});

test('truncating a bar axis changes the geometry without changing the underlying difference', () => {
  assert.deepEqual(barLengths(0), { lengths: [20, 22], ratio: 1.1 });
  assert.deepEqual(barLengths(18), { lengths: [2, 4], ratio: 2 });
  assert.deepEqual(barLengths(20), { lengths: [0, 2], ratio: null });
});

test('histograms count right edges once and report area under unequal-width density bins', () => {
  const grouped = distribution([0, 1, 1, 2, 3, 6, null], [0, 2, 3, 6]);
  assert.deepEqual(grouped.bins.map(bin => bin.count), [3, 1, 2]);
  assert.deepEqual(grouped.bins.map(bin => bin.density), [0.25, 1 / 6, 1 / 9]);
  near(grouped.bins.reduce((total, bin) => total + (bin.right - bin.left) * bin.density, 0), 1);
  assert.equal(grouped.median, 1.5);
});

test('default bins and unresolved exclusion change the mean more than the median', () => {
  const edges = [17, 20, 23, 26, 29, 32, 35];
  const pre = distribution([...distributionValues, flaggedValue], edges);
  const post = distribution(distributionValues, edges);
  assert.deepEqual(pre.bins.map(bin => bin.count), [3, 5, 2, 1, 0, 1]);
  assert.deepEqual(post.bins.map(bin => bin.count), [3, 5, 2, 1, 0, 0]);
  near(pre.mean, 271 / 12);
  near(post.mean, 236 / 11);
  assert.equal(pre.median, 21.5);
  assert.equal(post.median, 21);

  assert.equal(distribution([1], [0, 2]).median, 1);
  const empty = distribution([null, NaN, Infinity], [0, 2]);
  assert.equal(empty.mean, null);
  assert.equal(empty.median, null);
  assert.equal(empty.bins[0].density, 0);
});

test('fixed stratum effects reverse in the aggregate and return under equal composition', () => {
  const contrast = shadeContrast(0.2);
  near(contrast.pooled.open, 20);
  near(contrast.pooled.shade, 24);
  near(contrast.pooled.delta, 4);
  assert.equal(contrast.valley.delta, -2);
  assert.equal(contrast.ridge.delta, -2);
  near(shadeContrast(0.8).pooled.delta, -2);
  near(shadeContrast(0).pooled.delta, 6);
  near(shadeContrast(1).pooled.delta, -4);
  assert.deepEqual(shadeContrast(1).ridge, contrast.ridge);
});

test('calibration intervals match the known-variance witness and zero noise limit', () => {
  near(intervalHalfWidth(1.5, 'mean'), 1.47);
  near(intervalHalfWidth(1.5, 'prediction') ** 2, 10.8045);
  assert.equal(intervalHalfWidth(0, 'mean'), 0);
  assert.equal(intervalHalfWidth(0, 'prediction'), 0);
  near(intervalHalfWidth(2, 'mean', 100), 0.392);
  assert.ok(intervalHalfWidth(2, 'prediction', 100) > 3.92);
});

test('paired model scores expose the Calm reversal, inclusive coverage and sensitivity', () => {
  const baseline = compareForecasts('baseline', 'All', 2);
  const candidate = compareForecasts('candidate', 'All', 2);
  assert.deepEqual(baseline.rows.map(row => row.id), candidate.rows.map(row => row.id));
  assert.deepEqual(baseline.rows.map(row => row.residualK), [1, -1, 1, -1, 4, -4, 4, -4]);
  assert.deepEqual(candidate.rows.map(row => row.residualK), [2, -2, 2, -2, 1, -1, 1, -1]);
  assert.equal(baseline.maeK, 2.5);
  assert.equal(candidate.maeK, 1.5);
  assert.equal(candidate.biasK, 0);
  assert.equal(baseline.inside, 4);
  assert.equal(candidate.inside, 8);
  assert.equal(compareForecasts('candidate', 'All', 0).inside, 0);

  const gain = regime => compareForecasts('baseline', regime, 2).maeK - compareForecasts('candidate', regime, 2).maeK;
  assert.equal(gain('Calm'), -1);
  assert.equal(gain('Windy'), 3);
  near(0.75 * gain('Calm') + 0.25 * gain('Windy'), 0);
});

test('residual palettes distinguish signed, absolute, clipped and missing values', () => {
  const diverging = value => colourPosition(value, 4, 'diverging');
  assert.deepEqual([-6, -4, -2, 0, 2, 4, 6].map(diverging), [
    { position: 0, clipped: true }, { position: 0, clipped: false }, { position: 0.25, clipped: false },
    { position: 0.5, clipped: false }, { position: 0.75, clipped: false }, { position: 1, clipped: false }, { position: 1, clipped: true },
  ]);
  assert.deepEqual(colourPosition(-2, 4, 'sequential'), colourPosition(2, 4, 'sequential'));
  assert.equal(diverging(null), null);
  assert.equal(diverging(NaN), null);
});

test('linked views select inclusive endpoints after quality and terrain filters', () => {
  const ridge = { terrain: 'Ridge', exposure: 'All' };
  const result = linkedObservations({ ...ridge, interval: [2, 3] });
  assert.deepEqual(result.selected.map(row => row.id), ['R1/2', 'R1/3', 'R2/2', 'R2/3']);
  assert.equal(result.eligible.length, 10);
  assert.deepEqual(linkedObservations({ ...ridge, interval: [4, 4] }).selected.map(row => row.id), ['R2/4']);
  assert.deepEqual(linkedObservations({ ...ridge, exposure: 'Open', interval: [4, 5] }).selected, []);
  assert.deepEqual(linkedObservations({ ...ridge, interval: null }).selected, []);
  const invalidPair = { ...result.eligible[0], windMs: null };
  assert.deepEqual(linkedObservations({ ...ridge, interval: [1, 6] }, [invalidPair]), { eligible: [], selected: [] });
});

test('the 7 Hz bench input aliases to identical 3 Hz samples at 10 Hz and is resolved at 20 Hz', () => {
  const aliased = sampleCosine(7, 10);
  const witness = sampleCosine(3, 10);
  aliased.forEach(({ valueK }, index) => near(valueK, witness[index].valueK));
  for (const [rate, peakHz] of [[10, 3], [20, 7]]) {
    const bins = amplitudeSpectrum(sampleCosine(7, rate), rate);
    assert.equal(bins[1].hz, 0.5);
    bins.forEach(bin => near(bin.magnitudeK, bin.hz === peakHz ? 1 : 0));
  }
});

test('one-sided DFT endpoint weights match hand-solvable real sequences', () => {
  assert.deepEqual(amplitudeSpectrum([], 4), []);
  for (const [signal, expected] of [
    [[1, 1, 1, 1], [1, 0, 0]],
    [[1, -1, 1, -1], [0, 0, 1]],
    [[0, 1, 0, -1], [0, 1, 0]],
    [[1, -0.5, -0.5], [0, 1]],
  ]) {
    const bins = amplitudeSpectrum(signal.map(valueK => ({ valueK })), 4);
    assert.equal(bins.length, expected.length);
    bins.forEach((bin, index) => near(bin.magnitudeK, expected[index]));
  }
});

test('the capstone source tables reconcile schedule, eligibility and separate spatial support', () => {
  assert.equal(new Set(observations.map(row => row.id)).size, 24);
  assert.deepEqual(Object.fromEntries(['valid', 'suspect', 'blank', 'absent'].map(quality =>
    [quality, observations.filter(row => row.quality === quality).length])), { valid: 21, suspect: 1, blank: 1, absent: 1 });
  assert.equal(forecasts.length, 8);
  const forecastKeys = forecasts.map(row => row.station + '/' + row.forecastValidHour);
  assert.equal(new Set(forecastKeys).size, 8);
  assert.ok(forecastKeys.every(key => !observations.some(row => row.id === key)));
  assert.equal(shadeGroups.reduce((count, row) => count + row.count, 0), 200);
  assert.equal(grid.length, 9);
  assert.deepEqual(grid.filter(row => row.temperatureC === null).map(row => [row.eastM, row.northM]), [[200, 200]]);
});
