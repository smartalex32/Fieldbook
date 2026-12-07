import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import katex from 'katex';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import { createCatalog } from '../src/catalog.js';
import { scoreAssessment } from '../src/learning.js';
import definition from '../src/courses/guidance-navigation-control/course.js';
import {
  correctPosition, feedbackResponse, navigationUncertainty, tuningResponse,
} from '../src/courses/guidance-navigation-control/labs/models.js';
import { advanceCart, inspectionReplay, replayCsv } from '../src/courses/guidance-navigation-control/implementation/cart.js';

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) < tolerance, 'Expected ' + actual + ' within ' + tolerance + ' of ' + expected);
}

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);
const route = suffix => catalog.resolveRoute('#course/' + course.id + suffix);
const plan = readFileSync(new URL('../docs/guidance-navigation-control-course-plan.md', import.meta.url), 'utf8');

test('GNC curriculum and standalone catalog resolve every planned lesson, lab and assessment', () => {
  const [coverage, outline] = plan.split('## Coverage map')[1].split('## Outline');
  const outlineIds = [...outline.matchAll(/^\|[^|]*\| `([\w-]+)`/gm)].map(match => match[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), outlineIds);
  assert.deepEqual([definition.curriculum.length, definition.curriculum.flatMap(group => group.units).length, outlineIds.length], [3, 7, 30]);
  assert.equal(route('').lesson.id, 'gnc-roles');
  for (const page of ['overview', 'reference', 'sources']) assert.equal(route('/' + page).page, page);
  for (const [, lessonId] of coverage.matchAll(/`([\w-]+)`/g)) assert.ok(course.lessonsById.has(lessonId), lessonId);

  const prior = new Set();
  const labs = new Set();
  for (const lesson of course.lessons) {
    assert.equal(route('/' + lesson.id).lesson.id, lesson.id);
    if (!lesson.intro) {
      assert.ok(lesson.outcome && lesson.concepts.length >= 3 && lesson.examples.length === 1, lesson.id);
      assert.ok(lesson.questions.length >= 2, lesson.id);
      assert.equal(lesson.knowledgeCheck.questions.length, 1, lesson.id);
    }
    assert.ok(lesson.sources.length);
    for (const source of lesson.sources) assert.equal(new URL(source.url).protocol, 'https:');
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(prior.has(prerequisite), prerequisite);
    prior.add(lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      labs.add(lesson.lab);
    }
    if (lesson.illustration) assert.ok(lesson.concepts.some(({ title }) => title === lesson.figureAfter), lesson.id);
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 7);

  for (const group of definition.curriculum) {
    for (const unit of group.units) {
      const assessment = route('/assessment/' + unit.assessment.id).assessment;
      assert.equal(assessment.scope, 'Unit assessment');
      assert.deepEqual(new Set(assessment.questions.map(item => item.lessonId)), new Set(unit.lessons.filter(lesson => !lesson.intro).map(lesson => lesson.id)));
    }
  }
  const capstone = route('/assessment/' + definition.capstone.id).assessment;
  assert.equal(capstone.criteria.length, 4);
  const answers = Object.fromEntries(capstone.questions.map(item => [item.id, item.correct]));
  assert.equal(scoreAssessment(capstone.questions, answers), 3);
});

test('GNC Markdown math and reference equations render with strict KaTeX', () => {
  function validate(text, pattern, markdown) {
    const equations = [...text.matchAll(pattern)];
    if (markdown) {
      const html = renderToStaticMarkup(createElement(Markdown, { remarkPlugins: [remarkMath] }, text));
      assert.equal([...html.matchAll(/class="language-math math-/g)].length, equations.length, text);
    }
    for (const [, display, inline] of equations) {
      assert.doesNotThrow(() => katex.renderToString(display ?? inline, {
        displayMode: Boolean(display), strict: 'error', throwOnError: true,
      }), display ?? inline);
    }
    assert.doesNotMatch(text.replace(pattern, ''), /\$|\\[()[\]]/);
  }

  const markdownPattern = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const passages = course.lessons.flatMap(lesson => [
    ...lesson.concepts.map(({ text }) => text),
    ...(lesson.examples ?? []).map(({ text }) => text),
    ...lesson.questions.map(({ answer }) => answer),
    lesson.applications,
  ]);
  for (const text of [...passages, definition.capstone.task].filter(Boolean)) validate(text, markdownPattern, true);
  for (const { text } of course.reference.equations) validate(text, /\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)/g, false);
});

test('first-order step and Bode lab match the gain, time constant and crossover formulas', () => {
  const nominal = feedbackResponse(1, 2);
  close(nominal.finalSpeed, 2 / 3);
  close(nominal.closedTimeConstant, 1 / 3);
  close(nominal.step[0][1], 0);
  close(nominal.step[10][1], (2 / 3) * (1 - Math.exp(-3)));
  close(nominal.crossover, Math.sqrt(3));
  close(nominal.phaseMargin, 120);
  const corner = nominal.frequency.find(row => row.decade === 0);
  close(corner.magnitudeDb, 10 * Math.log10(2));
  close(corner.phaseDegrees, -45);

  const higherGain = feedbackResponse(1, 4);
  close(higherGain.finalSpeed, 4 / 5);
  close(higherGain.crossover, Math.sqrt(15));
  assert.ok(higherGain.phaseMargin < nominal.phaseMargin);
  assert.equal(feedbackResponse(1, 0.5).crossover, null);
  assert.equal(feedbackResponse(1, 1).crossover, 0);
  assert.equal(feedbackResponse(1, 1).phaseMargin, null);
});

test('conditioned PI integration limits windup and the sampled pole identifies the P-only instability', () => {
  const options = { proportional: 2, integral: 1.5, period: 0.1, limit: 0.65 };
  const conditioned = tuningResponse({ ...options, antiWindup: true });
  const wound = tuningResponse({ ...options, antiWindup: false });
  for (const result of [conditioned, wound]) {
    close(result.trace[1].speed, 0.65 * (1 - Math.exp(-0.1)));
    close(result.trace[60].speed, 0.65 * (1 - Math.exp(-6)));
    assert.ok(result.trace.every(row => Math.abs(row.command) <= 0.65));
  }
  close(conditioned.trace[60].integrator, 0);
  close(conditioned.trace[60].command, -0.65);
  close(wound.trace[60].command, 0.65);
  assert.ok(wound.trace[60].integrator > 4);
  assert.ok(wound.trace[80].speed > 0.64 && conditioned.trace[80].speed < 0.15);
  assert.equal(conditioned.clippedTicks, 61);
  assert.equal(wound.clippedTicks, 99);
  close(conditioned.poleRadius, wound.poleRadius);

  const pOnly = { proportional: 3, integral: 0, limit: 2, antiWindup: true };
  const fast = tuningResponse({ ...pOnly, period: 0.1 });
  const slow = tuningResponse({ ...pOnly, period: 1 });
  close(fast.poleRadius, 4 * Math.exp(-0.1) - 3);
  close(slow.poleRadius, 3 - 4 * Math.exp(-1));
  assert.ok(fast.poleRadius < 1 && slow.poleRadius > 1);
  const marginalGain = (1 + Math.exp(-1)) / (1 - Math.exp(-1));
  close(tuningResponse({ ...pOnly, proportional: marginalGain, period: 1 }).poleRadius, 1);
});

test('navigation variance grows through an outage and contracts on a valid fix', () => {
  const checked = correctPosition(8, 4, 9, 1);
  close(checked.estimate, 8.8);
  close(checked.variance, 0.8);
  const short = navigationUncertainty(0.25, 0.5, 6);
  const long = navigationUncertainty(0.25, 0.5, 12);
  assert.equal(short.reacquisition.time, 10);
  assert.equal(long.reacquisition.time, 16);
  assert.deepEqual(short.trace.filter(row => row.fixed).map(row => row.time), [2, 10, 12, 14, 16, 18, 20]);
  close(short.reacquisition.priorSigma ** 2, 0.65);
  close(short.reacquisition.fusedSigma ** 2, 0.65 * 0.25 / 0.9);
  assert.ok(long.reacquisition.priorSigma > short.reacquisition.priorSigma);
  assert.ok(long.reacquisition.fusedSigma < long.reacquisition.priorSigma);
  const noiselessProcess = navigationUncertainty(0, 0.5, 6);
  close(noiselessProcess.trace.at(-1).odometrySigma, 0.5);
  close(noiselessProcess.trace[8].fusedSigma, noiselessProcess.trace[2].fusedSigma);
});

test('inspection replay keeps command and estimate timing consistent and reproduces capstone decisions', () => {
  let state = { position: 0, speed: 0 };
  for (let tick = 0; tick < 5; tick++) state = advanceCart(state.position, state.speed, 0.6);
  close(state.speed, 0.6 * (1 - Math.exp(-1)));
  close(state.position, 0.3 * Math.exp(-1));

  const fused = inspectionReplay();
  const odometry = inspectionReplay({ useFixes: false });
  const coarse = inspectionReplay({ eulerSubsteps: 4 });
  const fine = inspectionReplay({ eulerSubsteps: 8 });
  const sensitivity = inspectionReplay({ odometryBias: 0.10 });
  close(fused.metrics.finalError, 0.08212501733641364);
  close(odometry.metrics.finalError, 0.4637676496385472);
  assert.deepEqual([fused.metrics.passes, odometry.metrics.passes, coarse.metrics.passes, fine.metrics.passes, sensitivity.metrics.passes],
    [true, false, true, true, false]);
  assert.ok(Math.abs(fine.metrics.finalError - fused.metrics.finalError) < Math.abs(coarse.metrics.finalError - fused.metrics.finalError));
  assert.ok(fused.trace.every(row => row.applied === null || Math.abs(row.applied) <= 0.75));
  assert.deepEqual(fused.trace.filter(row => row.fix !== null).map(row => row.time), [2, 8, 10, 12, 14]);
  const reacquisition = fused.trace.find(row => row.time === 8);
  const before = fused.trace[79];
  assert.ok(reacquisition.variance < before.variance);
  close(reacquisition.prediction, before.estimate + (reacquisition.position - before.position) + 0.035 * 0.1);
  assert.ok(Math.abs(reacquisition.fix - reacquisition.estimate) < Math.abs(reacquisition.fix - reacquisition.prediction));
  close(reacquisition.requested, 1.4 * (4 - reacquisition.estimate));
  assert.equal(fused.trace.at(-1).applied, null);
  assert.throws(() => inspectionReplay({ eulerSubsteps: 0 }), /integer from 1 to 1000/);
  assert.throws(() => advanceCart(0, 0, 0, Number.MAX_SAFE_INTEGER + 1), /integer from 1 to 1000/);
  assert.throws(() => inspectionReplay({ odometryBias: 1e308 }), /finite numerical range/);
  const csvRows = replayCsv(fused.trace).split('\n');
  assert.equal(csvRows.length, 142);
  assert.ok(csvRows[0].endsWith(',prediction'));

  const replay = fileURLToPath(new URL('../src/courses/guidance-navigation-control/implementation/replay.js', import.meta.url));
  const output = execFileSync(process.execPath, [replay, '--odometry-only', '--euler', '8'], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(output), inspectionReplay({ useFixes: false, eulerSubsteps: 8 }).metrics);
});
