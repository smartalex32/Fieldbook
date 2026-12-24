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
import course from '../src/courses/digital-signal-processing/course.js';
import {
  averagingTaps, convolutionExample, convolutionTable, cosine, crossCorrelation, decimationExample, decimationTrace,
  digitise, lagTemplate, lagTrace, linearConvolution, lowPassTaps, onePoleDelay, poleSequence, realAlias, recordSpectrum,
  recursiveStep, response, responses, runningTransform, testRule, vibrationCase, windowSpectrum,
} from '../src/courses/digital-signal-processing/labs/models.js';

const catalog = createCatalog([course]);
const indexed = catalog.coursesById.get(course.id);
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' ≈ ' + expected);

test('the standalone course catalog resolves lessons, references, sources and cumulative assessments', () => {
  const base = '#course/' + course.id;
  assert.equal(catalog.resolveRoute(base).lesson.id, 'sampled-signals');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }
  for (const lesson of indexed.lessons) {
    assert.equal(catalog.resolveRoute(courseHref(course, lesson)).lesson, lesson);
    if (!lesson.intro) assert.ok(lesson.outcome && lesson.examples.length && lesson.questions.length && lesson.knowledgeCheck, lesson.id);
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
  }
  const units = course.curriculum.flatMap(group => group.units);
  for (const assessment of [course.capstone, ...units.map(unit => unit.assessment)]) {
    assert.equal(catalog.resolveRoute(base + '/assessment/' + assessment.id).assessment.id, assessment.id);
  }
  assert.ok(course.capstone.task && course.capstone.criteria.length);
  assert.deepEqual(Object.keys(course.labs).sort(), indexed.lessons.flatMap(lesson => lesson.lab ?? []).sort());
});

test('the source coverage, ordered outline, media and study-time estimates describe the manifest', async () => {
  const plan = await readFile(new URL('../docs/digital-signal-processing-course-plan.md', import.meta.url), 'utf8');
  const [coverage, outline] = plan.split('## Outline');
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` \| [^|]+ \| ([^|]+) \| (Figure, Lab|Figure) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), indexed.lessons.map(lesson => lesson.id));
  for (const [, id, prerequisites, media] of rows) {
    const lesson = indexed.lessonsById.get(id);
    assert.deepEqual([...prerequisites.matchAll(/`([\w-]+)`/g)].map(match => match[1]), lesson.prerequisites ?? [], id);
    assert.equal(Boolean(lesson.lab), media === 'Figure, Lab', id);
    assert.ok(lesson.figureAfter && lesson.illustration !== false, id);
  }
  for (const [, id] of coverage.split('## Coverage map')[1].matchAll(/`([\w-]+)`/g)) {
    assert.ok(indexed.lessonsById.has(id), id);
  }
  const lessonMinutes = indexed.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  assert.equal(lessonMinutes, 193);
  assert.equal(course.overview.minutes, lessonMinutes + 22 + 50);
});

test('lesson equations survive Markdown parsing and use supported KaTeX syntax', () => {
  for (const lesson of indexed.lessons) {
    const prose = [
      ...lesson.concepts.flatMap(concept => [concept.text, concept.derivation, concept.details]),
      ...lesson.examples.map(example => example.text),
      ...lesson.questions.map(question => question.answer),
    ].filter(Boolean);
    for (const passage of prose) {
      const equations = [...passage.matchAll(/(\$\$?)([^$]+)\1/g)];
      const markup = renderToStaticMarkup(React.createElement(Markdown, {
        remarkPlugins: [remarkGfm, remarkMath],
        children: passage,
      }));
      assert.equal([...markup.matchAll(/class="language-math/g)].length, equations.length, lesson.id);
      for (const [, , math] of equations) {
        assert.doesNotThrow(() => katex.renderToString(math, { throwOnError: true }), lesson.id + ': ' + math);
      }
    }
  }
  for (const entry of course.reference.equations) {
    const [, math] = entry.text.match(/\\\[([\s\S]+?)\\\]/);
    assert.doesNotThrow(() => katex.renderToString(math, { throwOnError: true }), entry.title);
  }
});

test('sampling folds equivalent cosines across multiple periods and at Nyquist', () => {
  for (const [tone, expected] of [[0, 0], [40, 40], [55, 25], [80, 0], [185, 25], [-55, 25]]) {
    assert.equal(realAlias(tone, 80), expected);
    for (let n = 0; n < 32; n++) near(cosine(tone, n / 80), cosine(expected, n / 80));
  }
});

test('shifted impulse contributions sum to the full convolution without losing the tail', () => {
  const contributions = [0, 1, 2].map(index => convolutionExample(index));
  assert.deepEqual(contributions[1].contribution, [0, -0.5, -0.5, 0]);
  assert.deepEqual(contributions[2].contribution, [0, 0, 0.5, 0.5]);
  const { output } = contributions[0];
  assert.deepEqual(output, [1, 0.5, 0, 0.5]);
  assert.deepEqual(output.map((_, n) => contributions.reduce((sum, result) => sum + result.contribution[n], 0)), output);
  assert.deepEqual(linearConvolution([3, 1], [1, -1]), [3, -2, -1]);
  assert.deepEqual(linearConvolution([3, 1], [1]), [3, 1]);
  assert.deepEqual(linearConvolution([], [1]), []);
});

test('window amplitude uses coherent gain and real endpoint rules regardless of padding', () => {
  for (const size of [80, 320]) {
    for (const kind of ['rectangular', 'hann']) {
      for (const tone of [0, 10, 40]) {
        const [frequency, amplitude] = windowSpectrum(tone, size, kind)[tone * size / 80];
        near(frequency, tone);
        near(amplitude, 1);
      }
    }
  }
  const unpadded = windowSpectrum(10.5, 80, 'rectangular');
  const padded = windowSpectrum(10.5, 320, 'rectangular');
  for (const [k, [, amplitude]] of unpadded.entries()) near(padded[k * 4][1], amplitude);
  assert.ok(Math.max(...unpadded.map(([, amplitude]) => amplitude)) < 0.7);
  near(windowSpectrum(10.5, 320, 'hann')[42][1], 1);
  assert.ok(windowSpectrum(10.5, 320, 'hann')[24][1] < padded[24][1]);
});

test('recursive step reaches its limiting cases and matches the analytic values', () => {
  assert.deepEqual(recursiveStep(0, 3), [0.25, 0.25, 0.25]);
  assert.deepEqual(recursiveStep(1, 4), [0.25, 0.5, 0.75, 1]);
  near(recursiveStep(0.75, 24).at(-1), 1 - 0.75 ** 24);
  near(recursiveStep(1.1, 24).at(-1), 0.25 * (1.1 ** 24 - 1) / 0.1);
  const pole = Math.exp(-0.10 / 2);
  near(recursiveStep(pole, 20, 1 - pole).at(-1), 1 - Math.exp(-1));
});

test('the vibration capstone measurements and design choices match analytical gains and delays', () => {
  const { inputRate, wantedFrequency, unwantedFrequency, unwantedAmplitude } = vibrationCase;
  const mask = result => result.wantedAmplitude >= vibrationCase.minimumWantedGain
    && result.aliasAmplitude <= unwantedAmplitude * vibrationCase.maximumAliasGain
    && result.delayMs <= vibrationCase.maximumDelayMs;

  assert.deepEqual(averagingTaps(0), [1]);
  assert.deepEqual(averagingTaps(4), [1, 4, 6, 4, 1].map(value => value / 16));
  for (const passes of [0, 2, 4, 6]) {
    const result = decimationExample(passes);
    const gain = frequency => Math.cos(Math.PI * frequency / inputRate) ** passes;
    assert.equal(result.aliasFrequency, 15);
    near(result.wantedAmplitude, gain(wantedFrequency));
    near(result.aliasAmplitude, unwantedAmplitude * gain(unwantedFrequency));
    near(result.delayMs, 1000 * passes / (2 * inputRate));
    assert.equal(mask(result), passes === 4);
  }
});

test('the converter rounds within half a step and holds readings at the ends of its range', () => {
  for (let value = 16; value <= 21; value += 0.07) {
    const { code, clipped } = digitise(value, 0.5, 16, 19);
    if (clipped) assert.equal(code, 19);
    else assert.ok(Math.abs(code - value) <= 0.25 + 1e-9);
  }
  assert.deepEqual(digitise(15, 0.5, 16, 19), { code: 16, clipped: true });
});

test('only linear and time-invariant rules give the same output in both orders', () => {
  const input = [2, -1, 3, 1, 0, 0];
  for (const change of [{ scale: -1 }, { delay: 1 }, { scale: 2, delay: 2 }]) {
    near(testRule('average', input, change).difference, 0);
    near(testRule('sum', input, change).difference, 0);
  }
  assert.equal(testRule('magnitude', input, { scale: -1 }).difference, 6);
  assert.equal(testRule('magnitude', input, { delay: 1 }).difference, 0);
  assert.equal(testRule('index', input, { scale: -1 }).difference, 0);
  assert.equal(testRule('index', input, { delay: 1 }).difference, 3);
});

test('the rows of the convolution table add up to the full output', () => {
  for (const kind of Object.keys(responses)) {
    const { rows, output, input, taps } = convolutionTable(kind);
    assert.equal(output.length, input.length + taps.length - 1);
    output.forEach((value, n) => near(rows.reduce((sum, row) => sum + row[n], 0), value));
  }
});

test('correlation finds the delay, repeats with the trace and is misled by an offset', () => {
  assert.deepEqual(crossCorrelation([0, 0, 1, -1, 0], [1, -1]).slice(2, 5), [[1, -1], [2, 2], [3, -1]]);
  const winners = (kind, delay) => {
    const scores = crossCorrelation(lagTrace(kind, delay), lagTemplate);
    const best = Math.max(...scores.map(([, value]) => value));
    return scores.filter(([, value]) => value > best - 1e-9).map(([lag]) => lag);
  };
  for (let delay = 0; delay < 10; delay++) {
    assert.deepEqual(winners('single', delay), [delay]);
    assert.ok(winners('repeats', delay).length >= 2);
    assert.deepEqual(winners('offset', delay), [12]);
  }
});

test('running sums end at the transform and give the lesson gains', () => {
  const [real, imaginary] = runningTransform([2, 1], Math.PI / 2).at(-1);
  near(real, 2);
  near(imaginary, -1);
  near(response([0.5, 0.5], 20).gain, Math.SQRT1_2);
  near(response([0.5, 0.5], 20).phase, -Math.PI / 4);
  assert.equal(response([0.5, 0.5], 40).phase, null);
});

test('a one-pole sequence is stable only when its sizes add up', () => {
  for (const backwards of [false, true]) {
    for (const pole of [0.4, 0.9, 1, 1.1, 1.8]) {
      const { stable, total } = poleSequence(pole, 8, backwards);
      assert.equal(stable, backwards ? pole > 1 : pole < 1);
      const long = poleSequence(pole, 400, backwards).points.reduce((sum, [, value]) => sum + Math.abs(value), 0);
      if (stable) near(long, total);
      else assert.equal(total, Infinity);
    }
  }
});

test('low-pass taps are symmetric, add up to one and meet the worked limits at a 14 Hz cutoff', () => {
  for (const kind of ['hann', 'rectangular']) {
    for (const count of [3, 5, 25]) {
      const taps = lowPassTaps(count, 20, 80, kind);
      near(taps.reduce((sum, value) => sum + value, 0), 1);
      taps.forEach((value, n) => near(value, taps[count - 1 - n]));
    }
  }
  assert.ok(response(lowPassTaps(5, 20), 30).gain > 0.25);
  assert.ok(response(lowPassTaps(5, 14), 10).gain >= 0.85);
  assert.ok(response(lowPassTaps(5, 14), 30).gain <= 0.25);
});

test('a longer record separates close tones and zero padding does not', () => {
  const peaks = options => {
    const { points } = recordSpectrum({ tones: [[10, 1], [10.5, 1]], from: 8, to: 13, kind: 'hann', ...options });
    return points.filter(([, value], k) => value > 0.8 && value > (points[k - 1]?.[1] ?? 0) && value >= (points[k + 1]?.[1] ?? 0)).length;
  };
  assert.equal(peaks({ seconds: 1, padding: 8 }), 1);
  assert.equal(peaks({ seconds: 8, padding: 1 }), 2);
});

test('delay and decimation traces agree with the design values', () => {
  near(onePoleDelay(0.8, 0), 4);
  const { delayMs } = decimationExample(4);
  assert.equal(delayMs, 25);
  const trace = decimationTrace(4);
  assert.equal(trace.filter(({ kept }) => kept).length, 13);
  const gain = passes => frequency => Math.cos(Math.PI * frequency / 80) ** passes;
  for (const { ms, filtered } of trace) {
    const t = (ms - delayMs) / 1000;
    near(filtered, gain(4)(5) * cosine(5, t) + 0.6 * gain(4)(25) * cosine(25, t));
  }
});
