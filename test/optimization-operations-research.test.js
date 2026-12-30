import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { courseEquationTerms } from './fixtures/equation-terms.js';
import { indexCatalog } from '../src/catalog/manifest.js';
import definition from '../src/courses/optimization-operations-research/course.js';
import { barrierPlan, bindingRows, evaluateMix, largestTotal, regionShape } from '../src/courses/optimization-operations-research/labs/linear-model.js';
import { descend, stoppingPoint, surfaces } from '../src/courses/optimization-operations-research/labs/objective-model.js';
import { dominates, designs, isSupported, paretoFront, selectDesigns } from '../src/courses/optimization-operations-research/labs/pareto-model.js';
import { jobs, searchSchedule } from '../src/courses/optimization-operations-research/labs/schedule-model.js';

const course = indexCatalog([definition]).courses[0];
const near = (value, expected, tolerance = 1e-10) => {
  assert.ok(Math.abs(value - expected) < tolerance, `Expected ${value} near ${expected}`);
};

test('curriculum and course plan agree on the preparation chain and media', () => {
  const plan = readFileSync(new URL('../docs/optimization-operations-research-course-plan.md', import.meta.url), 'utf8');
  const plannedLessons = Array.from(plan.matchAll(/^\|[^|]*\| `([\w-]+)` \|/gm), match => match[1]);
  assert.deepEqual(plannedLessons, course.lessons.map(lesson => lesson.id));
  assert.deepEqual(course.curriculum.map(group => group.units.length), [2, 3, 3]);
  assert.equal(course.assessments.size, 33);
  assert.equal(course.capstone.questions.length, 5);
  assert.match(plan, /^## Coverage map$/m);
  const hostedLabs = new Set();
  for (const lesson of course.lessons) {
    assert.ok(lesson.examples?.length && lesson.questions?.length && lesson.knowledgeCheck?.questions.length, lesson.id);
    assert.ok(lesson.sources.every(({ url }) => new URL(url).protocol === 'https:'), lesson.id);
    if (lesson.lab) {
      hostedLabs.add(lesson.lab);
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
    }
  }
  assert.deepEqual([...hostedLabs].sort(), Object.keys(course.labs).sort());
});

test('lesson and reference equations parse with KaTeX', () => {
  const lessonTexts = course.lessons.flatMap(({ concepts, examples, questions }) =>
    [...concepts.map(({ text }) => text), ...examples.map(({ text }) => text), ...questions.map(({ answer }) => answer)]);
  for (const text of lessonTexts) {
    for (const [, display, inline] of text.matchAll(/\$\$([\s\S]+?)\$\$|\$([^\n$]+)\$/g)) {
      katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
    }
  }
  for (const { text } of course.reference.equations) {
    for (const [, display, inline] of text.matchAll(/\\\[([\s\S]+?)\\\]|\\\((.*?)\\\)/g)) {
      katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
    }
  }
});

test('LP polygon agrees with the dual oracle and exposes flat edges and degenerate regions', () => {
  const solve = overrides => evaluateMix({ capacity: 8, minimum: 0, inspectionValue: 3, ...overrides });
  const normal = solve();
  assert.equal(normal.vertices.length, 4);
  assert.deepEqual(normal.maximizers, [[8 / 3, 8 / 3]]);
  near(normal.score, 8 * (4 / 3) + 8 / 3);
  assert.equal(solve({ inspectionValue: 4 }).maximizers.length, 2);
  assert.equal(solve({ inspectionValue: 4 }).score, 16);
  const { vertices, maximizers, score } = solve({ minimum: 6 });
  assert.deepEqual({ vertices, maximizers, score }, { vertices: [], maximizers: [], score: null });
  assert.deepEqual(solve({ minimum: 16 / 3 }).vertices, [[8 / 3, 8 / 3]]);
  assert.deepEqual(solve({ capacity: 0 }).vertices, [[0, 0]]);
  const line = solve({ minimum: 1, maxRepairs: 0 });
  assert.deepEqual(line.vertices, [[4, 0], [1, 0]]);
  assert.deepEqual(line.maximizers, [[4, 0]]);
  for (let capacity = 0; capacity <= 18; capacity++) {
    const expected = capacity <= 4 ? 3 * capacity : Math.min(16, (32 + capacity) / 3);
    near(solve({ capacity }).score, expected);
  }
});

test('gradient path agrees with independent quadratic and double-well oracles', () => {
  const start = [1, 0.5];
  assert.deepEqual(descend('bowl', start, 0.1, 0).path, [start]);
  const quadratic = descend('bowl', start, 0.1, 3);
  near(quadratic.path.at(-1)[0], 0.8 ** 3);
  near(quadratic.path.at(-1)[1], 0.5 * 0.6 ** 3);
  assert.equal(descend('bowl', [1, 1], 0.6, 20).status, 'Proposed point left the plot');
  near(surfaces.wells.value(1, 0), -2 / 3);
  near(surfaces.wells.value(-1, 0), 2 / 3);
  const saddle = descend('wells', [-0.25, 0], 0.1, 20);
  assert.equal(saddle.status, 'Near stationary');
  assert.ok(saddle.value > 2 / 3);
  assert.ok(descend('wells', [-1.2, 0.5], 0.1, 20).path.at(-1)[0] < 0);
  assert.ok(descend('wells', [0.7, 0.5], 0.1, 20).path.at(-1)[0] > 0);
});

test('schedule witnesses obey the rooms, deadline and precedence across slider inputs', () => {
  for (const roomCount of [1, 2]) {
    for (let releaseB = 0; releaseB <= 4; releaseB++) {
      // With one room, A and C can cover hours 0–5, then B covers 5–7.
      // With two rooms, start A and C consecutively in room 1 and release B in room 2.
      const minimumFinish = roomCount === 1 ? 7 : Math.max(5, releaseB + 2);
      for (let deadline = 3; deadline <= 9; deadline++) {
        const result = searchSchedule({ roomCount, releaseB, deadline, budget: 450 });
        assert.equal(result.ruleBound, minimumFinish);
        if (deadline < minimumFinish) {
          assert.equal(result.best, null);
          assert.match(result.status, /^Infeasible/);
          continue;
        }
        assert.equal(result.best.finish, minimumFinish);
        assert.match(result.status, /^Optimal/);
        const { intervals } = result.best;
        assert.equal(intervals.length, 3);
        const byJob = Object.fromEntries(intervals.map(job => [job.id, job]));
        assert.ok(byJob.C.start >= byJob.A.end && byJob.B.start >= releaseB);
        for (let hour = 0; hour < 9; hour++) {
          const active = intervals.filter(job => hour >= job.start && hour < job.end);
          for (const job of active) {
            assert.ok(job.room >= 1 && job.room <= roomCount);
            assert.ok(job.end <= deadline && job.end === job.start + job.duration);
          }
          assert.ok(active.length <= roomCount);
          assert.equal(new Set(active.map(job => job.room)).size, active.length);
        }
      }
    }
  }
});

test('the scheduling budget distinguishes no witness from partial progress and proof', () => {
  const solve = budget => searchSchedule({ roomCount: 2, releaseB: 0, deadline: 7, budget });
  assert.equal(solve(0).status, 'Budget reached without a witness');
  assert.equal(solve(100).status, 'Feasible, budget reached');
  assert.equal(solve(100).checked, 100);
  assert.equal(solve(100).best.finish, 7);
  assert.equal(solve(100).ruleBound, 5);
  assert.equal(solve(159).status, 'Optimal by lower bound');
  assert.ok(solve(159).checked < solve(159).candidateCount);
  const limited = solve(170);
  assert.deepEqual([limited.checked, limited.candidateCount, limited.best.finish, limited.status],
    [170, 180, 5, 'Optimal by lower bound']);
  assert.equal(solve(450).status, 'Optimal by enumeration');
});

test('the roster capstone uses the nominal lab jobs and links to its scheduling lesson', () => {
  const { task } = course.capstone;
  const jobRows = [...task.matchAll(/^\| ([ABC]) · ([^|]+) \| (\d+) h \| (\d+) \| (.+) \|$/gm)];
  assert.deepEqual(jobRows.map(([, id, name, duration]) => ({ id, name, duration: Number(duration) })), jobs);
  assert.equal(Number(jobRows.find(([, id]) => id === 'C')[4]), 0);
  assert.equal(jobRows.find(([, id]) => id === 'C')[5], 'A must finish first');
  const [, lessonId] = task.match(/\]\(#course\/optimization-operations-research\/([\w-]+)\)/);
  const lesson = course.lessons.find(({ id }) => id === lessonId);
  assert.equal(lesson?.lab, 'schedule-search');
  const disrupted = searchSchedule({ roomCount: 2, releaseB: 4, deadline: 5, budget: 450 });
  assert.equal(disrupted.best, null);
  assert.equal(disrupted.ruleBound, 6);
});

test('Pareto selection keeps ties, respects caps and exposes an unsupported efficient design', () => {
  const [a, b, c, d] = designs;
  assert.equal(dominates(b, d), true);
  assert.equal(dominates(b, b), false);
  assert.deepEqual(paretoFront(designs), [a, b, c]);
  const weight = costWeight => selectDesigns({ rule: 'weight', costWeight }).selected;
  const cap = emissionsCap => selectDesigns({ rule: 'cap', emissionsCap }).selected;
  assert.deepEqual(weight(0), [c]);
  assert.deepEqual(weight(1), [a]);
  assert.deepEqual(weight(0.5), [a, c]);
  for (let i = 0; i <= 100; i++) assert.ok(!weight(i / 100).includes(b));
  assert.deepEqual(cap(6), [b]);
  assert.deepEqual(cap(5.5), [c]);
  assert.deepEqual(cap(1.5), []);
});

test('lab readouts classify region shape, binding rows and the empty-set certificate', () => {
  const solve = overrides => evaluateMix({ capacity: 8, minimum: 0, inspectionValue: 3, ...overrides });
  const normal = solve();
  assert.equal(regionShape(normal.vertices), 'polygon');
  assert.deepEqual(bindingRows(normal.rows, normal.maximizers[0]).sort(), ['instrument', 'operator']);
  assert.equal(regionShape(solve({ minimum: 6 }).vertices), 'empty');
  near(largestTotal({ capacity: 8 }), 16 / 3);
  assert.equal(regionShape(solve({ minimum: 16 / 3 }).vertices), 'point');
  assert.equal(regionShape(solve({ minimum: 1, maxRepairs: 0 }).vertices), 'segment');
  // Either side of capacity 16 the instrument row is worth 1/3 point per hour, then nothing.
  const score = capacity => solve({ capacity }).score;
  near(score(16) - score(15), 1 / 3);
  near(score(17) - score(16), 0);
  assert.ok(!bindingRows(solve({ capacity: 17 }).rows, solve({ capacity: 17 }).maximizers[0]).includes('instrument'));
});

test('descent stops are classified so a saddle is never reported as a minimum', () => {
  for (const { point } of surfaces.wells.stationary) {
    const [gx, gy] = surfaces.wells.gradient(...point);
    near(Math.hypot(gx, gy), 0);
  }
  assert.equal(stoppingPoint('wells', descend('wells', [-0.25, 0], 0.1, 20)).kind, 'saddle');
  assert.equal(stoppingPoint('wells', descend('wells', [-1.2, 0.5], 0.1, 5)), null);
  assert.equal(stoppingPoint('wells', descend('wells', [0.7, 0.5], 0.1, 400)).kind, 'global');
  assert.equal(stoppingPoint('wells', descend('wells', [-1.2, 0.5], 0.1, 400)).kind, 'local');
  assert.equal(stoppingPoint('bowl', descend('bowl', [1, 0.5], 0.1, 400)).kind, 'global');
});

test('only B is efficient but unsupported by every weighted sum', () => {
  const [a, b, c] = designs;
  assert.deepEqual([a, b, c].map(design => isSupported(design)), [true, false, true]);
});

import {
  shiftScores, hours, reward, pivotWalk, branch, flow, fastest, roster, rounds,
  storage, kits, queue, serviceTrace, tour, acceptChance, orders,
} from '../src/courses/optimization-operations-research/labs/illustrations.js';

test('the two pivots exhaust the operator then the instrument and match the dual bill', () => {
  const walk = pivotWalk();
  assert.deepEqual(walk.map(p => hours(...p)), [[0,0],[8,4],[8,8]]);
  near(reward(...walk.at(-1)), 40/3);
  for (const [b,score] of shiftScores(0,18)) near(score, Math.min(3*b,(32+b)/3,16));
});

test('whole upgrade bounds and cuts show the exact change of limiting resource', () => {
  assert.deepEqual([0,1,2].map(step => branch(step).ceiling), [5.5,5,4]);
  const pruned = branch(1, 1);
  assert.deepEqual([pruned.root.score, pruned.right.x, pruned.right.score, pruned.best, pruned.gap], [4.5, 0.5, 3, 4, 0]);
  assert.deepEqual([0,1,2].map(step => branch(step).gap), [null,1,0]);
  for (let c=0;c<=6;c++) {
    assert.equal(flow(c).total,Math.min(c+2,6));
    assert.equal(flow(c).total,Math.min(...flow(c).cuts));
    const route=fastest(c);
    assert.equal(route.time, Math.min(9+c,11));
    assert.equal(route.steps.length,6);
    assert.deepEqual(route.routes.sort(), c===2?['ABDF','ACBDF']:c<2?['ACBDF']:['ABDF']);
  }
  assert.equal(fastest(1).steps[1].costs.B,3);
});

test('room, rest, dispatch and stock comparisons preserve ties', () => {
  assert.equal(roster(1).finish,7);
  assert.equal(roster(2).finish,5);
  assert.deepEqual(rounds(false),[1,3,5]);
  assert.deepEqual(rounds(true),[1,4,6]);
  assert.deepEqual([0,1,4,5,6].map(v=>storage(v).best),[0,1,4,4,4]);
  for(let tick=0;tick<=60;tick++){
    const p=tick/60;
    near(kits(p).small,8*(1-p)+32*p);
    assert.equal(kits(p).small===kits(p).large,tick===20);
  }
});

test('desk stability and uphill thresholds include both endpoints', () => {
  assert.equal(queue(8),null);
  for(let r=9;r<=16;r++)near(queue(r).wait,480/(r*(r-8)));
  near(serviceTrace([0,.2],.5)[1].start,.5);
  assert.equal(tour(false).total,23);
  assert.equal(tour(true).total,25);
  near(acceptChance(1),.1353352832366);
  near(acceptChance(4),.6065306597126);
  assert.ok(acceptChance(.5)<.4 && acceptChance(8)>.4);
  assert.equal(orders(4),24);
});

test('the last instrument kink has zero inspections and three binding rules', () => {
  const mix = evaluateMix({ capacity: 16, minimum: 0, inspectionValue: 3 });
  assert.deepEqual(mix.maximizers, [[0, 8]]);
  assert.deepEqual(bindingRows(mix.rows, mix.maximizers[0]), [
    'inspection-domain', 'operator', 'instrument',
  ]);
});

test('neutral sliders add no binding rule at zero or above the instrument breakpoint', () => {
  for (const capacity of [0, 17]) {
    const mix = evaluateMix({ capacity, minimum: 0, inspectionValue: 3 });
    assert.deepEqual(bindingRows(mix.rows, mix.maximizers[0]), capacity === 0
      ? ['inspection-domain', 'repair-domain', 'instrument'] : ['inspection-domain', 'operator']);
  }
});

test('the score curve follows all three hourly rates through the two changes of slope', () => {
  for (const [hours, score] of shiftScores(0, 18)) {
    assert.ok(Math.abs(score - Math.min(3 * hours, (32 + hours) / 3, 16)) < 1e-8);
  }
});

test('each barrier optimum is strictly inside and balances the four penalties', () => {
  let previous = 0;
  for (const t of [50, 10, 4, 2, 1, 0.4, 0.1, 0.02]) {
    const [x, y] = barrierPlan(t);
    const [a, b] = hours(x, y).map(h => 8 - h);
    assert.ok(Math.min(x, y, a, b) > 0);
    assert.ok(Math.abs(t * (2 / a + 1 / b - 1 / x) - 3) < 1e-7);
    assert.ok(Math.abs(t * (1 / a + 2 / b - 1 / y) - 2) < 1e-7);
    assert.ok(reward(x, y) > previous);
    previous = reward(x, y);
  }
  assert.ok(40 / 3 - previous < 0.04);
});

test('the schedule prompt separates a proof from a short search', () => {
  const run = (deadline, budget) => searchSchedule({ roomCount: 2, releaseB: 4, deadline, budget });
  assert.equal(run(5, 450).status, 'Infeasible by lower bound');
  assert.equal(run(7, 450).best.finish, 6);
  assert.equal(run(7, 10).status, 'Budget reached without a witness');
  assert.equal(run(7, 10).candidateCount, 60);
});

import { queueComparison } from '../src/courses/optimization-operations-research/labs/illustrations.js';

test('the paired saving measures hours in the system including service', () => {
  const { exact, distance, low, high } = queueComparison(0.25643, 0.00525);
  near(exact, 1 / (10 - 8) - 1 / (12 - 8));
  near(distance, 1.22476, 0.00001);
  near(low, 0.25118);
  near(high, 0.26168);
});

test('equation pop-ups give complete definitions in the lesson context', () => {
  const terms = courseEquationTerms(course);
  for (const { where, key, explanation } of terms) {
    assert.ok(explanation?.trim(), where + ' ' + key);
    assert.doesNotMatch(explanation, /[\uE000-\uF8FF]|^(?:In |Of |Own )|(?:-| of| at| about| with| only needs)\.$/u, where + ' ' + key);
  }
  const matches = terms.filter(term => term.where === 'network-flow' && term.key === 'b_i');
  assert.ok(matches.length);
  for (const term of matches) assert.match(term.explanation, /outflow minus inflow/i);
});
