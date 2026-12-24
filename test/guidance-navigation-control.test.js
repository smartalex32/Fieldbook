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
import {
  aislePoint, bestGain, biasDrift, cartSpeed, conveyorSteady, dragTangent, driftWithFixes, errorHistory, feederPlans, limitedCost, limitedRegulator,
  modeMotion, observerError, pidTerms, placedPoles, pursueAisle, pursuitCurvature, regulatorCost, rimSpeeds, sampledPoles, secondOrderStep, stepMeasures,
} from '../src/courses/guidance-navigation-control/labs/plants.js';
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
    if (lesson.figureAfter) assert.ok(lesson.concepts.some(({ title }) => title === lesson.figureAfter), lesson.id);
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  assert.equal(course.lessons.filter(lesson => lesson.illustration).length, course.lessons.length);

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

test('GNC plant and loop drawings share exact models with the lesson values', () => {
  const cart = { mass: 10, drag: 4, force: 8 };
  close(cartSpeed(cart, 0), 0);
  close(cartSpeed(cart, 2.5), 2 * (1 - Math.exp(-1)));
  close(cartSpeed({ ...cart, mass: 20 }, 200), 2);
  close(cartSpeed({ ...cart, force: 0, start: 1 }, 2.5), Math.exp(-1));

  const load = { gain: 4, reference: 1, disturbance: -0.2 };
  close(conveyorSteady(load).output, 0.76);
  close(conveyorSteady({ ...load, known: 1 }).output, 0.8);
  close(conveyorSteady({ ...load, gain: 9 }).output, 0.88);

  const drag = dragTangent(3, 2, 0.1);
  close(drag.slope, 12);
  close(drag.predicted, 1.2);
  close(drag.actual, 1.23);

  close(modeMotion(-0.5, 0, 2), Math.exp(-1));
  close(modeMotion(0, Math.PI, 2), 1);
  // Each branch must satisfy y'' + 2ζωy' + ω²y = ω², including the repeated pole.
  for (const zeta of [0.3, 1, 1.6]) {
    const [natural, time, d] = [2, 0.7, 1e-4];
    const at = offset => secondOrderStep(zeta, natural, time + offset);
    const slope = (at(d) - at(-d)) / (2 * d);
    const bend = (at(d) - 2 * at(0) + at(-d)) / d ** 2;
    close(bend + 2 * zeta * natural * slope + natural ** 2 * at(0), natural ** 2, 1e-5);
    close(secondOrderStep(zeta, natural, 0), 0);
  }
});

test('GNC controller models match numerical integration and the worked designs', () => {
  const steps = 20000;
  let area = 0;
  for (let index = 0; index < steps; index += 1) area += errorHistory((index + 0.5) * 3 / steps).error * 3 / steps;
  close(errorHistory(3).area, area, 1e-7);
  close(errorHistory(1).slope, (errorHistory(1.0001).error - errorHistory(0.9999).error) / 0.0002, 1e-6);
  assert.deepEqual(pidTerms({ error: 2, area: 3, slope: -1 }, { proportional: 1, integral: 2, derivative: 4 }), { terms: [2, 6, -4], command: 4 });

  const worked = placedPoles(1, 2, 1, 0);
  assert.deepEqual([worked.kp, worked.kv, worked.position, worked.command], [2, 3, 1, -2]);
  for (const poles of [[1, 2], [3, 3]]) {
    const at = time => placedPoles(...poles, 1, time);
    close((at(0.6001).position - at(0.5999).position) / 0.0002, at(0.6).speed, 1e-6);
    close((at(0.6001).speed - at(0.5999).speed) / 0.0002, at(0.6).command, 1e-6);
  }

  const gain = bestGain(4, 1);
  close(gain, 2);
  close(regulatorCost(gain, 4, 1).total, 2);
  for (const other of [1.9, 2.1]) assert.ok(regulatorCost(other, 4, 1).total > 2);
  close(limitedRegulator(2, 10, 1, 0.5).error, Math.exp(-1));
  close(limitedRegulator(2, 1, 1, 0.5).error, 0.5);
  close(limitedRegulator(2, 1, 1, 0).command, -1);

  // The drawn poles and the independent radius used by the tuning model must agree.
  for (const [proportional, integral, period] of [[2, 1.5, 0.1], [3, 0, 1], [0.5, 6, 0.5]]) {
    const largest = Math.max(...sampledPoles({ proportional, integral, period }).map(pole => Math.hypot(...pole)));
    close(largest, tuningResponse({ proportional, integral, period, limit: 1, antiWindup: true }).poleRadius, 1e-9);
  }
});

test('GNC feeder plans respect the cap and choose the worked first action', () => {
  const problem = { position: 0, goal: 1.2, speeds: [0, 0.2, 0.4, 0.6, 0.8, 1], cap: 0.6, steps: 2 };
  const plans = feederPlans(problem);
  assert.equal(plans.length, 36);
  const best = plans.find(plan => plan.allowed);
  assert.deepEqual(best.plan, [0.6, 0.6]);
  assert.equal(best.cost, 0);
  assert.ok(plans.some(plan => !plan.allowed && plan.cost === 0));
  close(feederPlans({ ...problem, goal: 2.4 }).find(plan => plan.allowed).cost, 1.44);
});

test('GNC navigation and tracking models reproduce drift, turning geometry and wheel limits', () => {
  close(biasDrift(0.02, 10).position, 1);
  close(biasDrift(0.02, 20).position, 4);
  close(driftWithFixes(0.02, 15, 14).position, biasDrift(0.02, 14).position);
  close(driftWithFixes(0.02, 15, 15).position, 0);
  close(driftWithFixes(0.02, 0, 60).position, 36);

  close(pursuitCurvature([1, 0]), 0);
  // A point at the end of a left quarter-circle of radius 2 m.
  close(pursuitCurvature([2, 2]), 0.5);
  close(pursuitCurvature([2, -2]), -0.5);
  assert.deepEqual([aislePoint(4), aislePoint(5), aislePoint(99)], [[4, 0], [4, 1], [4, 3]]);
  const widest = settings => Math.max(...pursueAisle(settings).slice(20).map(row => row.offset));
  const steady = { lookahead: 0.8, speed: 0.4, yawLimit: 1.5 };
  assert.ok(widest({ ...steady, lookahead: 2 }) > widest(steady));
  for (const row of pursueAisle({ ...steady, yawLimit: 0.5 })) assert.ok(Math.abs(row.yaw) <= 0.5);

  const command = { speed: 0.6, yaw: 1, track: 0.4, limit: 0.6 };
  const scaled = rimSpeeds(command);
  close(scaled.share, 0.75);
  close(scaled.speed / scaled.yaw, 0.6);
  const clipped = rimSpeeds({ ...command, method: 'clip' });
  close(clipped.speed, 0.5);
  close(clipped.yaw, 0.5);
  close(clipped.speed / clipped.yaw, 1);
  close(rimSpeeds({ ...command, speed: 0, yaw: 0 }).share, 1);
});

test('GNC limited cost matches the simulated run and the unlimited formula', () => {
  for (const [gain, price, limit] of [[2, 1, 1], [4, 1, 2], [4, 4, 2], [0.5, 9, 5]]) {
    const step = 0.0005;
    let [error, spent] = [1, 0];
    for (let index = 0; index < 40 / step; index += 1) {
      const command = Math.min(gain * error, limit);
      const next = error - step * command;
      const after = Math.min(gain * next, limit);
      spent += step * (4 * (error ** 2 + next ** 2) + price * (command ** 2 + after ** 2)) / 2;
      error = next;
    }
    close(limitedCost(gain, 4, price, limit).total, spent, 0.01);
  }
  close(limitedCost(2, 4, 1, 5).total, regulatorCost(2, 4, 1).total);
  // The caption says that the cheapest gain stays cheapest when the command is limited.
  for (const price of [0.25, 1, 4, 9]) for (const limit of [0.5, 1, 2, 5]) {
    const lowest = limitedCost(bestGain(4, price), 4, price, limit).total;
    for (let gain = 0.5; gain <= 4.5; gain += 0.1) assert.ok(limitedCost(gain, 4, price, limit).total >= lowest - 1e-9, `${gain} ${price} ${limit}`);
  }
});

test('GNC observer, step and PID drawings use the motion their captions describe', () => {
  const [rate, step] = [2, 1e-5];
  for (const time of [0.3, 1, 2.5]) {
    const [now, later] = [observerError(rate, time), observerError(rate, time + step)];
    close((later.position - now.position) / step, now.speed - 2 * rate * now.position, 1e-3);
    close((later.speed - now.speed) / step, -(rate ** 2) * now.position, 1e-3);
  }
  const light = stepMeasures(0.5, 2);
  close(light.peak.value, secondOrderStep(0.5, 2, light.peak.time), 1e-9);
  close(light.peak.value - 1, 0.163, 1e-3);
  assert.ok(Math.abs(secondOrderStep(0.5, 2, light.settled) - 1) > 0.02);
  for (let time = light.settled + 0.01; time < 20; time += 0.01) assert.ok(Math.abs(secondOrderStep(0.5, 2, time) - 1) <= 0.02);
  assert.equal(stepMeasures(2, 1).peak, null);
  close(errorHistory(1.5).error, 0);
});
