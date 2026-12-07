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
  averagingTaps, convolutionExample, cosine, decimationExample, linearConvolution,
  realAlias, recursiveStep, vibrationCase, windowSpectrum,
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
  const rows = [...outline.matchAll(/^\| [^|]+ \| `([\w-]+)` \| [^|]+ \| ([^|]+) \| (Figure|Lab|—) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), indexed.lessons.map(lesson => lesson.id));
  for (const [, id, prerequisites, media] of rows) {
    const lesson = indexed.lessonsById.get(id);
    assert.deepEqual([...prerequisites.matchAll(/`([\w-]+)`/g)].map(match => match[1]), lesson.prerequisites ?? [], id);
    assert.equal(Boolean(lesson.lab), media === 'Lab', id);
    assert.equal(Boolean(lesson.figureAfter), media === 'Figure', id);
    assert.equal(lesson.illustration !== false, media === 'Figure', id);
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
