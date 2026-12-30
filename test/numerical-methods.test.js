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
import { scoreAssessment } from '../src/learning.js';
import definition from '../src/courses/numerical-methods/course.js';
import {
  compareRoots, sensorCandidate, decayComparison, differenceErrors, diffuseRod, endpointProfile, jacobiTrace, makeInterpolants, rungeValue,
} from '../src/courses/numerical-methods/labs/models.js';
import {
  adaptiveDrain, levelTangent, valleyPath, valleyScore, waterLevel,
} from '../src/courses/numerical-methods/labs/illustrations.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);
const route = suffix => catalog.resolveRoute('#course/' + course.id + suffix);
const plan = readFileSync(new URL('../docs/numerical-methods-course-plan.md', import.meta.url), 'utf8');

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);
}

test('the standalone catalog matches the plan, media and assessment sequence', () => {
  const [coverage, outline] = plan.split('## Coverage map')[1].split('## Outline');
  const outlineIds = [...outline.matchAll(/^\|[^|]*\| `([\w-]+)`/gm)].map(match => match[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), outlineIds);
  assert.equal(outlineIds.length, 17);
  assert.equal(route('').lesson.id, outlineIds[0]);
  for (const page of ['overview', 'reference', 'sources']) assert.equal(route('/' + page).page, page);
  for (const [, lessonId] of coverage.matchAll(/`([\w-]+)`/g)) assert.ok(course.lessonsById.has(lessonId), lessonId);

  const prior = new Set();
  const labs = new Set();
  for (const lesson of course.lessons) {
    assert.equal(route('/' + lesson.id).lesson.id, lesson.id);
    assert.ok(lesson.outcome && lesson.examples.length && lesson.sources.length, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    assert.equal(lesson.knowledgeCheck.questions.length, 1, lesson.id);
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(prior.has(prerequisite), prerequisite);
    prior.add(lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      labs.add(lesson.lab);
    }
    if (lesson.illustration) assert.ok(lesson.concepts.some(({ title }) => title === lesson.figureAfter), lesson.id);
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, 17);

  for (const group of definition.curriculum) {
    for (const unit of group.units) {
      const assessment = route('/assessment/' + unit.assessment.id).assessment;
      assert.equal(assessment.scope, 'Unit assessment');
      assert.deepEqual(new Set(assessment.questions.map(item => item.lessonId)), new Set(unit.lessons.map(lesson => lesson.id)));
    }
  }
  const capstone = route('/assessment/' + definition.capstone.id).assessment;
  assert.equal(capstone.criteria.length, 4);
  const answers = Object.fromEntries(capstone.questions.map(item => [item.id, item.correct]));
  assert.equal(scoreAssessment(capstone.questions, answers), 3);
});

test('all lesson, reference and capstone equations render with strict KaTeX', () => {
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
    ...lesson.concepts.flatMap(({ text, derivation, details }) => [text, derivation, details]),
    ...lesson.examples.map(({ text }) => text),
    ...lesson.questions.map(({ answer }) => answer),
  ]);
  for (const text of [...passages, definition.capstone.task].filter(Boolean)) validate(text, markdownPattern, true);
  for (const { text } of course.reference.equations) validate(text, /\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)/g, false);
});

test('bisection retains the analytic root while open methods depend on their starts', () => {
  const { exact, trace } = compareRoots(1.5, 10);
  const distant = compareRoots(0.1, 10).trace;
  for (const { iteration, lower, upper, midpoint } of trace) {
    assert.ok(lower < exact && exact < upper);
    close(upper - lower, 2 ** -iteration);
    assert.ok(Math.abs(midpoint - exact) < (upper - lower) / 2);
  }
  close(trace[1].newton, 17 / 12);
  close(trace[1].secant, 10 / 7);
  close(distant[1].newton, 10.05);
  assert.ok(Math.abs(distant[4].newton - exact) > Math.abs(trace[4].newton - exact));
  close(trace.at(-1).newton, exact);
  close(trace.at(-1).secant, exact);
  for (let i = 2; i <= 50; i++) {
    const rows = compareRoots(i / 20, 10).trace;
    assert.ok(rows.every(({ newton, secant }) => Number.isFinite(newton) && Number.isFinite(secant)));
  }
});

test('Jacobi residual and forward error decouple near the singular system', () => {
  for (const coupling of [0.6, 0.95, 1.05, 1.1]) {
    const { condition, trace } = jacobiTrace(coupling, 32);
    close(condition, (1 + coupling) / Math.abs(1 - coupling));
    for (const { sweep, first, residual, relativeResidual, error } of trace) {
      close(first, 1 - 0.5 * coupling ** sweep);
      close(error, 0.5 * coupling ** sweep);
      close(residual, Math.abs(1 - coupling) * error);
      close(relativeResidual, residual / (1 + coupling));
    }
  }
  const singular = jacobiTrace(1, 8);
  assert.equal(singular.condition, Infinity);
  assert.ok(singular.trace.every(({ error, residual }) => error === 0.5 && residual === 0));
});

test('interpolants hit the nodes and match independent polynomial and natural spline benchmarks', () => {
  const { sample } = makeInterpolants(2);
  close(sample(0.5).linear, 27 / 52);
  close(sample(0.5).polynomial, 79 / 104);
  close(sample(0.5).spline, 291 / 416);
  const maxError = (intervals, method) => {
    const { sample: evaluate } = makeInterpolants(intervals);
    return Math.max(...Array.from({ length: 401 }, (_, i) => {
      const x = i / 200 - 1;
      return Math.abs(evaluate(x)[method] - rungeValue(x));
    }));
  };
  for (let intervals = 2; intervals <= 14; intervals += 2) {
    const benchmark = makeInterpolants(intervals);
    for (const { x, value } of benchmark.nodes) {
      assert.deepEqual(Object.values(benchmark.sample(x)), Array(3).fill(value));
    }
  }
  assert.ok(maxError(12, 'polynomial') > maxError(6, 'polynomial'));
  assert.ok(maxError(12, 'spline') < maxError(6, 'spline'));
  assert.ok(maxError(12, 'linear') < maxError(4, 'linear'));
});

test('difference truncation has the expected orders and finite sample precision can erase the slope', () => {
  const coarse = differenceErrors(0.01, false);
  const fine = differenceErrors(0.005, false);
  close(coarse.forwardError / fine.forwardError, 2, 0.01);
  close(coarse.centralError / fine.centralError, 4, 0.001);
  assert.equal(differenceErrors(1e-9, true).central, 0);
  assert.ok(differenceErrors(1e-9, false).centralError < 1e-6);
  const partial = differenceErrors(1e-16, false);
  assert.equal(partial.right, 1);
  assert.ok(partial.left < 1 && partial.central > 0);
  assert.equal(partial.forward, 0);
  assert.equal(differenceErrors(1e-18, false).forwardError, 1);
  assert.equal(Math.fround(2 ** 24 + 1), 2 ** 24);
});

test('time integrators match independent scalar steps and show their convergence and stability limits', () => {
  const stable = decayComparison(1, 8);
  close(stable.trace[1].forward, 0.5);
  close(stable.trace[1].rk4, 0.6067708333333334);
  close(stable.trace[1].backward, 2 / 3);
  const fineErrors = [128, 256].map(steps => {
    const last = decayComparison(1, steps).trace.at(-1);
    return { euler: Math.abs(last.forward - last.exact), rk4: Math.abs(last.rk4 - last.exact) };
  });
  close(Math.log2(fineErrors[0].euler / fineErrors[1].euler), 1, 0.01);
  close(Math.log2(fineErrors[0].rk4 / fineErrors[1].rk4), 4, 0.05);
  const unstable = decayComparison(6, 8);
  close(unstable.forward, -2);
  close(unstable.rk4, 1.375);
  close(unstable.backward, 0.25);
  close(decayComparison(1, 32).trace.at(-1).forward, 0.0139398370376831);
  assert.ok(Math.abs(decayComparison(1, 16).trace.at(-1).rk4 - Math.exp(-4)) < 0.001);
  close(-Math.log(0.020), 3.912023005428146);
});

test('diffusion matches the analytic discrete sine mode and exposes an unstable short wave', () => {
  const results = [8, 16, 32].map(intervals => {
    const result = diffuseRod(intervals);
    const factor = 1 - 4 * result.mu * Math.sin(Math.PI / (2 * intervals)) ** 2;
    close(result.mu, 0.275);
    assert.equal(result.updates, result.steps * (intervals - 1));
    close(result.profile[intervals / 2].value, factor ** result.steps);
    for (const { x, value, exact } of result.profile) {
      close(value, Math.sin(Math.PI * x) * factor ** result.steps);
      close(exact, Math.sin(Math.PI * x) * Math.exp(-0.01 * Math.PI ** 2 * 3.4375));
    }
    return result;
  });
  close(results[0].error / results[1].error, 4, 0.05);
  close(results[1].error / results[2].error, 4, 0.02);
  const unstable = diffuseRod(32, true);
  close(unstable.mu, 0.55);
  assert.ok(unstable.error > 8);
  assert.ok(unstable.profile.some(({ value }) => value < 0));
});

test('the continuous rod references include the short wave and obey both fixed ends', () => {
  const rod = diffuseRod(8, true);
  for (const x of [0, 1]) {
    assert.equal(rod.initialAt(x), 0);
    assert.equal(rod.exactAt(x), 0);
  }
  const x = 1 / 14;
  close(rod.initialAt(x), Math.sin(Math.PI * x) + 0.0001);
  const exponent = -0.01 * Math.PI ** 2 * 3.4375;
  close(rod.exactAt(x), Math.sin(Math.PI * x) * Math.exp(exponent) + 0.0001 * Math.exp(49 * exponent));
  for (const node of rod.profile) close(rod.exactAt(node.x), node.exact);
});

import { allowance, clock, descent, diffuse, stages, temperatures, trapezia } from '../src/courses/numerical-methods/labs/illustrations.js';

test('clock ties, panel excess and tolerance equality hold at the slider settings', () => {
  assert.deepEqual([22,23,24,25,26].map(e => clock(e).offset), [1,1,0,0,0]);
  for (const n of [1,2,4,8]) close(trapezia(n).volume, 8/3+4/(3*n*n));
  assert.deepEqual([10,20,30].map(v=>.003/allowance(v)),[1.5,1,.75]);
});

test('staged updates retain the old row and compare the same disturbance', () => {
  assert.deepEqual(stages(.5).slopes, [-1,-.75,-.8125,-.59375]);
  close(stages(.5).next,decayComparison(1,8).rk4);
  assert.deepEqual(diffuse(temperatures),[0,3,5,3,0]);
  for (const n of [8,16,32]) {
    const stable=diffuseRod(n,false,true);
    const large=diffuseRod(n,true);
    for (const {x} of stable.profile) close(stable.initialAt(x),large.initialAt(x));
    assert.ok(stable.error<.0025);
  }
  for(const step of [0,.2,.25,.5,.6]) descent(step).forEach((x,i)=>close(x,3-3*(1-4*step)**i));
});

test('the interpolation plot includes every knot and the specified probe near the edge', async () => {
  const { interpolationProfile } = await import('../src/courses/numerical-methods/labs/models.js');
  const errors = [];
  for (const count of [2, 4, 6, 8, 10, 12, 14]) {
    const { nodes, profile } = interpolationProfile(count);
    for (const node of nodes) {
      const row = profile.find(point => point.x === node.x);
      for (const method of ['linear', 'polynomial', 'spline']) assert.equal(row[method], node.value);
    }
    const edge = profile.find(row => Math.abs(row.x - 0.9) < 1e-12);
    if (count === 6 || count === 12) errors.push(Math.abs(edge.polynomial - edge.exact));
  }
  assert.ok(errors[1] > errors[0]);
});

test('equation pop-ups give complete definitions in the lesson context', () => {
  const terms = courseEquationTerms(course);
  for (const { where, key, explanation } of terms) {
    assert.ok(explanation?.trim(), where + ' ' + key);
    assert.doesNotMatch(explanation, /[\uE000-\uF8FF]|^(?:In |Of |Own )|(?:-| of| at| about| with| only needs)\.$/u, where + ' ' + key);
  }
  const matches = terms.filter(term => term.where === 'adaptive-time-stepping' && term.key === 'i');
  assert.ok(matches.length);
  for (const term of matches) assert.match(term.explanation, /state component/i);
});

test('the fixed sensor guess loses its residual as the second pivot vanishes', () => {
  for (const c of [0.6, 0.9, 0.95, 0.99, 1, 1.1]) {
    const check = sensorCandidate(c);
    close(check.error, 0.5);
    close(check.relativeResidual, Math.abs(1 + c - (0.5 + 1.5 * c)) / (1 + c));
    close(check.pivot, 1 - c*c);
    if (c === 1) assert.equal(check.condition, Infinity);
    else close(check.condition * check.relativeResidual, 0.5);
  }
  assert.ok(jacobiTrace(0.6, 32).trace.at(-1).relativeResidual > 1e-9);
});

test('the Newton and water-level diagrams match the steps in the text', () => {
  const { trace } = compareRoots(2, 2);
  close(trace[1].newton, 1.5);
  close(trace[2].newton, 17 / 12);
  close(compareRoots(2.5, 1).trace[1].newton, 1.65);
  close(compareRoots(0.1, 1).trace[1].newton, 10.05);
  close(waterLevel(4), 1.03);
  close(waterLevel(6), 1.07);
  close(waterLevel(5), levelTangent(5));
  close((waterLevel(6) - waterLevel(4)) / 2, levelTangent(6) - levelTangent(5));
});

test('the adaptive tank retries from the same state and accepts only steps within budget', () => {
  const { accepted, rejected } = adaptiveDrain();
  assert.deepEqual(rejected, [[0.5, 0.5625]]);
  assert.deepEqual(accepted[0], [0, 1]);
  close(accepted[1][0], 0.16);
  close(accepted[1][1], 0.8464);
  for (let i = 1; i < accepted.length; i++) {
    const [start, level] = accepted[i - 1];
    const [end, next] = accepted[i];
    const step = end - start;
    assert.ok(step > 0 && level > 0.04);
    close(next, level * (1 - step / 2) ** 2);
    assert.ok(Math.abs(next - level * (1 - step)) <= 0.01);
  }
  assert.ok(accepted.at(-1)[1] <= 0.04);
  assert.ok(accepted.at(-1)[0] - accepted.at(-2)[0] > accepted[1][0]);
});

test('the endpoint plot covers every control setting and shows fourth-order convergence', () => {
  for (let rate = 0.25; rate <= 6; rate += 0.25) {
    const { rows, low, high } = endpointProfile(rate);
    assert.equal(rows.length, 57);
    rows.forEach(({ steps, forward, rk4 }, i) => {
      assert.equal(steps, i + 8);
      for (const value of [forward, rk4]) assert.ok(value > low && value < high);
    });
  }
  const { rows } = endpointProfile(1);
  close(10 ** (rows[24].rk4 - rows[56].rk4), 16, 1);
});

test('the added wave is the difference between two numerical runs, separate from total error', () => {
  for (const n of [8, 16, 32]) {
    const seeded = diffuseRod(n, true);
    const plain = diffuseRod(n, true, false);
    const wave = seeded.profile.map(({ value }, i) => Math.abs(value - plain.profile[i].value));
    close(seeded.waveSize, Math.max(...wave), 1e-9);
    assert.notEqual(seeded.waveSize, seeded.error);
    close(plain.waveSize, 0);
  }
});

test('the two downhill paths settle in different valleys of the same score', () => {
  for (const [start, minimum, score] of [[-1.75, -1, 27], [2.65, 2, 0]]) {
    const path = valleyPath(start);
    assert.equal(path.length, 13);
    close(path.at(-1), minimum, 0.001);
    close(valleyScore(minimum), score);
    for (let i = 1; i < path.length; i++) assert.ok(valleyScore(path[i]) <= valleyScore(path[i - 1]));
  }
});
