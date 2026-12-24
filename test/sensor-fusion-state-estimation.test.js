import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import katex from 'katex';
import React from 'react';
import Markdown from 'react-markdown';
import { renderToStaticMarkup } from 'react-dom/server';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { courseHref, createCatalog } from '../src/catalog.js';
import course from '../src/courses/sensor-fusion-state-estimation/course.js';
import {
  contour95, covarianceEllipse, rotateCovariance,
} from '../src/courses/sensor-fusion-state-estimation/labs/covariance.js';
import {
  bayPosterior, fitCost, matchReadings, sharedFit, sharedStations, toMap, toSensor,
} from '../src/courses/sensor-fusion-state-estimation/labs/fusion.js';
import {
  exactPosterior, extendedUpdate, particleUpdate, unscentedUpdate, weightedHistogram,
} from '../src/courses/sensor-fusion-state-estimation/labs/nonlinear.js';
import {
  cartTrajectory, correctAxis, duration, outageEpochs, predictAxis, trajectoryMetrics,
} from '../src/courses/sensor-fusion-state-estimation/labs/trajectory.js';

const catalog = createCatalog([course]);
const indexed = catalog.coursesById.get(course.id);
const base = '#course/' + course.id;
const units = indexed.curriculum.flatMap(group => group.units);

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≈ ' + expected);
}

function nearArray(actual, expected) {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, i) => near(value, expected[i]));
}

test('standalone fusion curriculum resolves its chapters, media and assessments', () => {
  assert.equal(catalog.resolveRoute(base).lesson.id, 'state-and-measurements');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }
  assert.equal(indexed.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(indexed.lessons.length, 21);
  assert.equal(indexed.assessments.size, 21);
  const media = new Set();
  for (const lesson of indexed.lessons) {
    assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson, lesson);
    if (!lesson.intro) {
      assert.ok(lesson.outcome && lesson.intuition && lesson.takeaways, lesson.id);
      assert.ok(lesson.examples.length && lesson.questions.length >= 2 && lesson.knowledgeCheck, lesson.id);
    }
    assert.ok(lesson.sources.length && lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      media.add(lesson.lab);
    }
  }
  assert.deepEqual([...media].sort(), Object.keys(course.labs).sort());
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    assert.equal(catalog.resolveRoute(base + '/assessment/' + assessment.id).assessment.id, assessment.id);
  }
  assert.ok(course.capstone.task && course.capstone.criteria.length);
});

test('source destinations, planned illustrations and time match the fusion curriculum', async () => {
  const plan = await readFile(new URL('../docs/sensor-fusion-state-estimation-course-plan.md', import.meta.url), 'utf8');
  const baseline = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [, id] of baseline.matchAll(/`([\w-]+)`/g)) {
    assert.ok(indexed.lessonsById.has(id), id);
  }
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` \| ([^|]+) \| ([^|]+) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), indexed.lessons.map(lesson => lesson.id));
  for (const [, id, dependencies, media] of rows) {
    const lesson = indexed.lessonsById.get(id);
    assert.deepEqual([...dependencies.matchAll(/`([\w-]+)`/g)].map(match => match[1]), lesson.prerequisites ?? [], id);
    assert.equal(lesson.lab ? media.trim().endsWith(course.labs[lesson.lab].title + ' lab') : !/ lab$/.test(media.trim()), true, id);
    const drawings = [...(lesson.figureAfter ? [id] : []), ...Object.values(lesson.conceptFigures ?? {}).flat()];
    assert.ok(drawings.length, id);
    assert.deepEqual([...media.matchAll(/`([\w-]+)`/g)].map(match => match[1]), drawings, id);
  }
  const minutes = indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  assert.equal(minutes, 236);
  assert.equal(indexed.overview.minutes, minutes + 30 + 60);
});

test('fusion equations parse as Fieldbook Markdown and KaTeX', () => {
  for (const lesson of indexed.lessons) {
    const passages = [
      ...lesson.concepts.flatMap(concept => [concept.text, concept.details, concept.derivation]),
      ...(lesson.examples ?? []).map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ].filter(Boolean);
    for (const passage of passages) {
      const equations = [...passage.matchAll(/(\$\$?)([^$]+)\1/g)];
      const markup = renderToStaticMarkup(React.createElement(Markdown, {
        remarkPlugins: [remarkGfm, remarkMath],
        children: passage,
      }));
      assert.equal([...markup.matchAll(/class="language-math/g)].length, equations.length, lesson.id);
      for (const [, delimiter, equation] of equations) {
        katex.renderToString(equation, { throwOnError: true, displayMode: delimiter === '$$' });
      }
    }
  }
  for (const { text } of indexed.reference.equations) {
    const equations = [...text.matchAll(/\\\(([\s\S]+?)\\\)/g)];
    assert.ok(equations.length);
    for (const [, equation] of equations) katex.renderToString(equation, { throwOnError: true });
  }
});

test('covariance rotation preserves eigenvalues and maps points onto the 95% contour', () => {
  const covariance = rotateCovariance([4, 0, 1], Math.PI / 4);
  nearArray(covariance, [2.5, 1.5, 2.5]);
  nearArray(rotateCovariance(covariance, -Math.PI / 4), [4, 0, 1]);
  nearArray(rotateCovariance([3, 0, 3], 1.2), [3, 0, 3]);
  const { major, minor, angle, points } = covarianceEllipse([2, 3], covariance);
  near(1 - Math.exp(-contour95 / 2), 0.95);
  near(major, Math.sqrt(contour95 * 4));
  near(minor, Math.sqrt(contour95));
  near(angle, Math.PI / 4);
  for (const [east, north] of points) {
    const x = east - 2;
    const y = north - 3;
    near((2.5 * x * x - 3 * x * y + 2.5 * y * y) / 4, contour95);
  }
  const singular = covarianceEllipse([0, 1], [4, 0, 0]);
  near(singular.minor, 0);
  assert.ok(singular.points.every(([, north]) => north === 1));
});

test('one-axis predictor and Joseph updates match worked covariance and gain calculations', () => {
  const initial = { mean: [5, 2], covariance: [1, 0, 0.25] };
  assert.deepEqual(predictAxis(initial, 0, 0.5), initial);
  const predicted = predictAxis(initial, 2, 0);
  assert.deepEqual(predicted, { mean: [9, 2], covariance: [2, 0.5, 0.25] });
  nearArray(predictAxis(initial, 2, 0.5).covariance, [3, 1.5, 1.25]);

  const position = correctAxis(predicted, 0, 12, 4);
  nearArray(position.mean, [10, 2.25]);
  nearArray(position.covariance, [4 / 3, 1 / 3, 5 / 24]);
  near(position.nis, 1.5);

  const speed = correctAxis(predicted, 1, 3, 0.25);
  nearArray(speed.mean, [10, 2.5]);
  nearArray(speed.covariance, [1.5, 0.25, 0.125]);
  near(speed.nis, 2);
  const noisy = correctAxis(predicted, 0, 12, 1e12);
  nearArray(noisy.mean, predicted.mean);
  nearArray(noisy.covariance, predicted.covariance);
});

test('trajectory preserves the repeatable evidence stream and handles an outage without fabricated fixes', () => {
  const normal = cartTrajectory({ seed: 11 });
  const gap = cartTrajectory({ seed: 11, outage: true });
  assert.deepEqual(gap, cartTrajectory({ seed: 11, outage: true }));
  assert.notDeepEqual(normal[1].observation, cartTrajectory({ seed: 12 })[1].observation);
  assert.equal(gap.length, duration + 1);
  assert.equal(gap[0].observation, null);
  const [first, last] = outageEpochs;
  for (const record of gap.slice(1)) {
    const { epoch, observation, velocityObservation, positionNis } = record;
    const missing = epoch >= first && epoch <= last;
    assert.deepEqual(record.truth, normal[epoch].truth);
    assert.deepEqual(observation, missing ? null : normal[epoch].observation);
    assert.equal(positionNis === null, missing);
    assert.deepEqual(velocityObservation, normal[epoch].velocityObservation);
    assert.equal(Boolean(velocityObservation), epoch % 2 === 0);
    for (const method of ['positionOnly', 'velocityAided']) {
      assert.ok(record[method].covariance[0] > 0);
      assert.ok(Number.isFinite(record[method].nees));
    }
  }
  assert.ok(gap[last].positionOnly.covariance[0] > gap[first - 1].positionOnly.covariance[0]);
  assert.ok(gap[last].velocityAided.covariance[0] < gap[last].positionOnly.covariance[0]);
  assert.ok(gap[last + 1].positionOnly.covariance[0] < gap[last].positionOnly.covariance[0]);
  assert.ok(gap[last].velocityAided.error < gap[last].positionOnly.error);
  assert.deepEqual(trajectoryMetrics(gap.slice(0, 1), 'positionOnly'), { count: 0, inside: 0, rmse: null });
  const stats = trajectoryMetrics(gap, 'positionOnly');
  assert.equal(stats.count, duration);
  near(stats.rmse, Math.hypot(...gap.slice(1).map(record => record.positionOnly.error)) / Math.sqrt(duration));
  assert.equal(stats.inside, gap.slice(1).filter(record => record.positionOnly.nees <= contour95).length);
});

test('nonlinear Gaussian updates match analytical moments and expose zero-slope ambiguity', () => {
  const extended = extendedUpdate(1, 1, 4, 1);
  nearArray([extended.predictedReading, extended.innovationVariance, extended.gain, extended.mean, extended.variance],
    [1, 5, 0.4, 2.2, 0.2]);
  const unscented = unscentedUpdate(1, 1, 4, 1);
  nearArray([unscented.predictedReading, unscented.innovationVariance, unscented.gain, unscented.mean, unscented.variance],
    [2, 7, 2 / 7, 11 / 7, 3 / 7]);

  // For X ~ N(0, 4), E[X²] = 4 and Var(X²) = 32. Neither
  // Gaussian correction moves the signed mean for this symmetric model.
  const local = extendedUpdate(0, 4, 4, 1);
  const moment = unscentedUpdate(0, 4, 4, 1);
  nearArray([local.predictedReading, local.gain, local.mean, local.variance], [0, 0, 0, 4]);
  nearArray([moment.predictedReading, moment.innovationVariance, moment.gain, moment.mean, moment.variance],
    [4, 33, 0, 0, 4]);
});

test('weighted particles preserve both branches and the density bins conserve mass', () => {
  const tight = particleUpdate(0, 2, 4, 0.25, 600);
  const loose = particleUpdate(0, 2, 4, 3, 600);
  assert.deepEqual(tight, particleUpdate(0, 2, 4, 0.25, 600));
  near(tight.particles.reduce((total, particle) => total + particle.weight, 0), 1);
  assert.ok(tight.effectiveCount >= 1 && tight.effectiveCount < loose.effectiveCount);
  assert.ok(loose.effectiveCount <= 600);
  assert.ok(tight.positiveMass > 0.2 && tight.positiveMass < 0.8);
  const branchMass = tight.particles.reduce((total, { position, weight }) =>
    total + (Math.abs(Math.abs(position) - 2) < 0.25 ? weight : 0), 0);
  assert.ok(branchMass > 0.95);
  const bins = weightedHistogram(tight.particles, -32, 32, 128);
  near(bins.reduce((mass, bin) => mass + bin.density * bin.width, 0), 1);
  assert.deepEqual(weightedHistogram([{ position: 2, weight: 1 }], 0, 2, 2), [
    { start: 0, width: 1, density: 0 },
    { start: 1, width: 1, density: 1 },
  ]);
});

test('map transform follows the worked pose and undoes itself', () => {
  nearArray(toMap([2, 1], [4, 2], Math.PI / 2), [3, 4]);
  nearArray(toMap([1, 2], [2, 3], Math.PI), [1, 1]);
  nearArray(toSensor(toMap([2, 1], [4, 2], 0.7), [4, 2], 0.7), [2, 1]);
});

test('bay posterior weighs the label against the prior and stays undefined for an impossible label', () => {
  const inputs = { priorB: 0.1, rightAtB: 0.8, wrongAtA: 0.1 };
  nearArray(bayPosterior(inputs).posterior, [9 / 17, 8 / 17]);
  near(bayPosterior({ ...inputs, priorB: 0.5 }).posterior[1], 8 / 9);
  nearArray(bayPosterior({ ...inputs, says: 'A' }).products, [0.81, 0.02]);
  assert.equal(bayPosterior({ priorB: 0, rightAtB: 0.8, wrongAtA: 0 }).posterior, null);
});

test('an error shared by both readers is not averaged away', () => {
  const own = sharedFit([10, 14], [1, 2], 0);
  nearArray([own.estimate, own.variance, own.assumed.variance], [10.8, 0.8, 0.8]);
  const shared = sharedFit([10, 14], [1, 2], 1);
  nearArray([shared.estimate, shared.variance, shared.assumed.variance], [10.8, 1.8, 10 / 7]);
});

test('drawn fit cost matches the full covariance, including the shared error', () => {
  const readings = [10, 14];
  for (const [spreads, common] of [[[1, 2], 0], [[1, 1], 2], [[0.5, 0.5], 0], [[3, 0.5], 1.5]]) {
    const { at, lowest } = fitCost(readings, spreads, sharedFit(readings, spreads, common));
    const [a, b, off] = [spreads[0] ** 2 + common ** 2, spreads[1] ** 2 + common ** 2, common ** 2];
    for (const p of [6, 10.8, 13, 17]) {
      const [u, v] = readings.map(reading => reading - p);
      near(at(p), (b * u * u - 2 * off * u * v + a * v * v) / (a * b - off * off), 1e-9);
      assert.ok(at(p) >= lowest);
    }
  }
  near(fitCost(readings, [0.5, 0.5], sharedFit(readings, [0.5, 0.5], 0)).lowest, 32);
});

test('treating linked station estimates as independent claims too little uncertainty', () => {
  const sensors = { first: [4, 0, 1], second: [1, 0, 4] };
  const near2 = sharedStations({ sharedSpread: 2, ...sensors });
  assert.ok(near2.claimed[0] < near2.central[0] && near2.central[0] < near2.actual[0] && near2.actual[0] < near2.cautious[0]);
  const far = sharedStations({ sharedSpread: 1e4, ...sensors });
  near(far.claimed[0], far.actual[0], 1e-6);
  const oneSided = sharedStations({ sharedSpread: 2, ...sensors, omega: 1 });
  nearArray(oneSided.cautious, oneSided.stations[0]);
});

test('joint matching resolves the reading that both carts choose', () => {
  const inputs = { predictions: [0, 3], variances: [1, 1] };
  const result = matchReadings({ ...inputs, readings: [2, 5] });
  assert.deepEqual(result.costs, [[4, 25], [1, 4]]);
  assert.deepEqual(result.nearest, [0, 0]);
  assert.ok(result.clash);
  assert.deepEqual(result.joint, { matches: [0, 1], cost: 8 });
  assert.deepEqual(matchReadings({ ...inputs, readings: [-20, 40] }).joint, { matches: [null, null], cost: 18 });
});

test('grid posterior has unit area and keeps both mirror positions', () => {
  const rows = exactPosterior(0, 4, 4, 1, [-6, 6]);
  const step = rows[1][0] - rows[0][0];
  near(rows.reduce((sum, row) => sum + row[1], 0) * step, 1);
  rows.forEach(([, height], i) => near(height, rows[rows.length - 1 - i][1], 1e-9));
  assert.ok(Math.abs(Math.abs(rows.reduce((best, row) => row[1] > best[1] ? row : best)[0]) - 2) < 0.1);
});
