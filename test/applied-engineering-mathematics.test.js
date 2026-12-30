import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/applied-engineering-mathematics/course.js';
import { basin, screeningLimits, sensorFit, storagePulse, vibrationSum } from '../src/courses/applied-engineering-mathematics/labs/models.js';
import { scoreAssessment } from '../src/learning.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);
const route = suffix => catalog.resolveRoute('#course/' + course.id + suffix);
const plan = readFileSync(new URL('../docs/applied-engineering-mathematics-course-plan.md', import.meta.url), 'utf8');

function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} to be within ${tolerance} of ${expected}`);
}

test('the independent catalog exposes the planned lesson sequence and selected resources', () => {
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const outlineIds = [...outline.matchAll(/^\|[^|]*\| `([\w-]+)`/gm)].map(match => match[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), outlineIds);
  for (const [, lessonId] of coverage.matchAll(/`([\w-]+)`/g)) {
    assert.ok(course.lessonsById.has(lessonId), 'Coverage points to ' + lessonId);
  }

  assert.equal(route('').lesson.id, outlineIds[0]);
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(route('/' + page).page, page);
  }
  for (const lesson of course.lessons) {
    assert.equal(route('/' + lesson.id).lesson.id, lesson.id);
    assert.ok(lesson.outcome && lesson.examples?.length && lesson.questions.length && lesson.sources?.length, lesson.id);
    assert.ok(lesson.knowledgeCheck, lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
  }

  for (const group of definition.curriculum) {
    for (const unit of group.units) {
      const assessment = route('/assessment/' + unit.assessment.id).assessment;
      assert.equal(assessment.scope, 'Unit assessment');
      const revisited = new Set(assessment.questions.map(question => question.lessonId));
      for (const { id } of unit.lessons) assert.ok(revisited.has(id), assessment.id + ' skips ' + id);
    }
  }
  for (const lab of Object.keys(course.labs)) {
    assert.ok(course.lessons.some(lesson => lesson.lab === lab), 'Unreferenced lab ' + lab);
  }
  const capstone = route('/assessment/' + course.capstone.id).assessment;
  assert.ok(capstone.task && capstone.criteria.length);
  const key = Object.fromEntries(capstone.questions.map(question => [question.id, question.correct]));
  assert.equal(scoreAssessment(capstone.questions, key), capstone.questions.length);
});

test('lesson, reference and capstone formulas render in KaTeX', () => {
  const markdownMath = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const standardMath = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;

  function validate(text, pattern, label) {
    const equations = [...text.matchAll(pattern)];
    if (pattern === markdownMath) {
      const markup = renderToStaticMarkup(createElement(Markdown, { remarkPlugins: [remarkMath] }, text));
      const tokens = [...markup.matchAll(/class="language-math math-/g)];
      assert.equal(tokens.length, equations.length, 'Markdown math recognition in ' + label);
    }
    for (const [, display, inline] of equations) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, {
        displayMode: Boolean(display), throwOnError: true, strict: 'error',
      }), label + ': ' + (display ?? inline));
    }
    assert.doesNotMatch(text.replace(pattern, ''), /\$|\\[()[\]]/, 'Unmatched delimiter in ' + label);
  }

  for (const lesson of course.lessons) {
    const passages = [
      ...lesson.concepts.flatMap(({ text, derivation, details }) => [text, derivation, details]),
      ...lesson.examples.map(({ text }) => text),
      ...lesson.questions.map(({ answer }) => answer),
    ];
    for (const text of passages.filter(Boolean)) validate(text, markdownMath, lesson.id);
  }
  validate(course.capstone.task, markdownMath, course.capstone.id);
  for (const entry of course.reference.equations) validate(entry.text, standardMath, entry.title);
});

test('same-frequency phasors reinforce, shift and cancel', () => {
  const inPhase = vibrationSum(0);
  close(inPhase.magnitude, 4);
  close(inPhase.phaseDegrees, 0);

  const staggered = vibrationSum(120);
  close(staggered.magnitude, 2);
  close(staggered.phaseDegrees, 60);
  for (const time of [0, 0.083, 0.25, 0.6, 1]) {
    const { first, second, sum } = staggered.sample(time);
    close(sum, first + second);
    close(sum, 2 * Math.cos(2 * Math.PI * time + Math.PI / 3));
  }
  close(vibrationSum(-120).phaseDegrees, -60);
  for (const phase of [-180, 180]) {
    const cancelled = vibrationSum(phase);
    close(cancelled.magnitude, 0);
    assert.equal(cancelled.phaseDegrees, null);
    close(cancelled.sample(0.25).sum, 0);
  }
});

test('calibration residuals are perpendicular to both design columns across the slider range', () => {
  for (const shift of [-60, -30, 0, 30, 60]) {
    const { offset, gain, points } = sensorFit(shift);
    close(offset, -shift / 6);
    close(gain, 1000 + shift / 2);
    close(points.reduce((sum, point) => sum + point.residual, 0), 0);
    close(points.reduce((sum, point) => sum + point.residual * point.depth, 0), 0);
  }
  assert.deepEqual(sensorFit(30).points.map(point => point.residual), [5, -10, 5]);
  assert.deepEqual(sensorFit(0).points.map(point => point.residual), [0, 0, 0]);
});

test('the linear basin passes through the exact pulse endpoint and approaches zero in drawdown', () => {
  const model = storagePulse({ inflow: 0.5, coefficient: 0.5 });
  const peak = 1 - 0.8 * Math.exp(-1.5);
  close(model.sample(0).depth, 0.2);
  close(model.sample(300).depth, peak);
  close(model.peakDepth, peak);
  close(model.peakDischarge, peak * 0.5);
  close(model.sample(500).depth, peak / Math.E);
  close(model.sample(10_000).depth, 0);

  const constant = storagePulse({ inflow: 0.1, coefficient: 0.5 });
  close(constant.sample(300).depth, 0.2);
  close(constant.sample(300).outVolume, 30);

  const falling = storagePulse({ inflow: 0, coefficient: 0.5 });
  close(falling.peakDepth, 0.2);
  close(falling.sample(300).depth, 0.2 * Math.exp(-1.5));
});

test('the regulator preserves depth and flow continuity through activation and release', () => {
  const model = storagePulse({ inflow: 0.65, coefficient: 0.5, capped: true });
  const activation = 200 * Math.log(1.1 / 0.5);
  close(model.sample(activation).depth, 0.8);
  close(model.sample(activation - 0.01).discharge, 0.4, 0.0001);
  close(model.sample(activation + 0.01).discharge, 0.4);
  const peak = 0.8 + (300 - activation) * 0.0025;
  close(model.peakDepth, peak);
  close(model.peakDischarge, 0.4);

  const release = 300 + (peak - 0.8) * 250;
  close(model.sample(release).depth, 0.8);
  close(model.sample(release).discharge, 0.4);
  close(model.sample(release + 200).depth, 0.8 / Math.E);

  const options = { inflow: 0.4, coefficient: 0.5 };
  close(storagePulse({ ...options, capped: true }).sample(300).depth, storagePulse(options).sample(300).depth);
});

test('outlet integration closes the basin volume ledger across the model range', () => {
  for (const inflow of [0.2, 0.4, 0.5, 0.65, 0.8]) {
    for (const coefficient of [0.25, 0.5, 1]) {
      for (const capped of [false, true]) {
        const model = storagePulse({ inflow, coefficient, capped });
        for (const time of [0.1, 50, 299.9, 300, 430, 900]) {
          const { depth, discharge, inVolume, outVolume } = model.sample(time);
          assert.ok(depth >= 0 && discharge >= 0 && outVolume >= 0);
          assert.ok(depth <= model.peakDepth);
          if (capped) assert.ok(discharge <= basin.cap);
          close(inVolume - outVolume, basin.area * (depth - basin.initialDepth));
        }
      }
    }
  }
});

test('capstone peak limits and the elevated volume ledger agree with the calculated outcomes', () => {
  function passes(model) {
    return model.peakDepth <= screeningLimits.depth && model.peakDischarge <= screeningLimits.discharge;
  }
  const alternatives = inflow => [
    storagePulse({ inflow, coefficient: 0.25 }),
    storagePulse({ inflow, coefficient: 0.5 }),
    storagePulse({ inflow, coefficient: 0.5, capped: true }),
  ];
  assert.deepEqual(alternatives(0.5).map(passes), [true, false, true]);
  const elevated = alternatives(0.65);
  assert.deepEqual(elevated.map(passes), [false, false, true]);

  const { depth, inVolume, outVolume } = elevated[2].sample(300);
  close(depth, 1.156, 0.0005);
  close(inVolume, 195);
  close(outVolume, 99.4, 0.05);
});

test('the basin marker identifies the first capped instant and both curves fit the fixed axes', () => {
  close(storagePulse({ inflow: 0.65, coefficient: 0.5, capped: true }).capTime, 200 * Math.log(2.2));
  for (let i = 20; i <= 80; i += 5) {
    for (let k = 25; k <= 100; k += 5) {
      for (const capped of [false, true]) {
        const model = storagePulse({ inflow: i / 100, coefficient: k / 100, capped });
        assert.ok(model.peakDepth <= 2 && model.peakDischarge <= 0.8);
        if (!capped || model.peakDischarge < basin.cap) assert.equal(model.capTime, null);
        else {
          assert.ok(model.capTime > 0 && model.capTime <= basin.pulseDuration);
          close(model.sample(model.capTime).discharge, basin.cap);
          assert.ok(model.sample(model.capTime - 0.01).discharge < basin.cap);
        }
      }
    }
  }
});

import { depth, rate, windowRate, lining, drive, logger, waitFor, release, force, storm, pulse } from '../src/courses/applied-engineering-mathematics/labs/illustrations.js';

test('the plotted readings meet the physical benchmarks and inverse checks', () => {
  close(logger(waitFor(0.5)), 0.5);
  close(waitFor(0.5), 90 * Math.log(10));
  assert.deepEqual(force(3, 1), [8, 0]);
  assert.deepEqual(force(1, -1), [4, -4]);
  close(depth(100), 0.4);
  close(rate(100), 0.004);
  for (let width = 1; width <= 100; width++) close(windowRate(width).slope, 0.004 - 0.00002 * width);
  for (let i = 20; i <= 60; i++) close(lining(i/20) - 4, (i/20 - 2) ** 2 / (i/20));
  close(storm(40), 0.2);
  close(storm(240), 0.2);
  close(Array.from({ length: 300 }, (_, i) => storm(i + 0.5)).reduce((a,b) => a+b), 90);
  close(drive(0), 2.5);
  close(drive(Math.sqrt(32)), 100/24);
  close(drive(10), 100/Math.sqrt(5200));
  for (const trace of release) {
    close(trace(0), 1);
    close((trace(1e-6) - trace(-1e-6)) / 2e-6, 0, 1e-7);
  }
  assert.deepEqual(release.map(trace => trace(0.5) < 0), [true, false, false]);
  const { capTime, releaseTime, sample } = pulse(true);
  close(capTime, 200 * Math.log(4));
  close(releaseTime, 300 + (300 - capTime)/4);
  close(sample(releaseTime).depth, 0.8);
  assert.ok(sample(releaseTime + 1).discharge < 0.4);
});

test('pool gradient crosses the fixed-volume contour and the two outlets start at equal flow', async () => {
  const { poolDepth, poolGradient, emptying } = await import('../src/courses/applied-engineering-mathematics/labs/illustrations.js');
  const h = poolDepth(50, 5);
  close(h, 1);
  const [a, b] = poolGradient(5, h);
  close(a + b * (-h / 5), 0);
  close(a * 0.2 + b * 0.05, 4.5);
  for (const root of [false, true]) {
    close(emptying(0, root), 0.25);
    close(100 * (emptying(0, root) - emptying(0.001, root)) / 0.001, 0.25, 0.000002);
  }
  close(emptying(200, true), 0);
  close(emptying(300, true), 0);
  close(emptying(200, false), 0.03383382, 1e-8);
});

import { powerLevel, cubeMeasures } from '../src/courses/applied-engineering-mathematics/labs/illustrations.js';

test('similar cubes and successive power losses keep the right factors', () => {
  assert.deepEqual(cubeMeasures(2), { face: 4, volume: 8 });
  close(powerLevel(2, 4) + powerLevel(1, 2), powerLevel(1, 4));
  close(powerLevel(0.1, 1), -10);
});

import { tangentLining, fadingFlow, collected, motion } from '../src/courses/applied-engineering-mathematics/labs/illustrations.js';

test('the tangent, accumulated flow and mean square agree with the examples', () => {
  close(lining(1.1) - tangentLining(1.1), 2/55);
  close(fadingFlow(60), 0.5 / Math.E);
  close(collected(60), 30 * (1 - 1 / Math.E));
  const cycle = Array.from({ length: 100 }, (_, i) => motion(i / 100));
  close(cycle.reduce((sum, x) => sum + x, 0), 0);
  close(cycle.reduce((sum, x) => sum + x * x, 0) / cycle.length, 4.5);
});

test('equation pop-ups give complete definitions in the lesson context', () => {
  const terms = courseEquationTerms(course);
  for (const { where, key, explanation } of terms) {
    assert.ok(explanation?.trim(), where + ' ' + key);
    assert.doesNotMatch(explanation, /[\uE000-\uF8FF]|^(?:In |Of |Own )|(?:-| of| at| about| with| only needs)\.$/u, where + ' ' + key);
  }
  for (const lesson of ['rates-and-derivatives', 'second-order-response']) {
    const definitions = new Map(terms.filter(term => term.where === lesson).map(term => [term.key, term.explanation]));
    assert.match(definitions.get('\\dotu'), /velocity.*metres per second\.$/i);
    assert.match(definitions.get('\\ddotu'), /acceleration.*metres per second squared\.$/i);
  }
});
