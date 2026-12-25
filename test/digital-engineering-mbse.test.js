import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/digital-engineering-mbse/course.js';
import {
  assessImpact, boundsOverlap, crossingTimeline, deliveryStep, evidenceRuns, exportedPeriods, impactGraph, impactItems, importPeriod, initialDelivery, reviewEvidence, samplePeriods, samplingBounds, screenSampling,
} from '../src/courses/digital-engineering-mbse/labs/models.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);
const base = '#course/' + definition.id;

test('the standalone manifest resolves course, lesson and assessment routes', () => {
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.equal(course.lessons.length, 15);
  assert.equal(catalog.resolveRoute(base).lesson.id, 'digital-engineering');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }

  for (const lesson of course.lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + lesson.id).lesson, lesson);
    assert.ok(lesson.outcome && lesson.concepts.length >= 3 && lesson.examples.length && lesson.questions.length >= 2, lesson.id);
    assert.ok(lesson.sources.length && lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
  }

  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 6);
  for (const unit of units) {
    const route = catalog.resolveRoute(base + '/assessment/' + unit.assessment.id);
    assert.equal(route.assessment.scope, 'Unit assessment');
    assert.ok(route.assessment.questions.every(item => unit.lessons.some(lesson => lesson.id === item.lessonId)));
  }
  const capstone = catalog.resolveRoute(base + '/assessment/' + course.capstone.id).assessment;
  assert.equal(capstone.questions.length, 5);
  assert.equal(capstone.criteria.length, 8);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 75);
  assert.deepEqual(Object.keys(course.labs), course.lessons.flatMap(({ lab }) => lab ?? []));
});

test('the course plan maps both independent curricula and contains the lessons in order', async () => {
  const plan = await readFile(new URL('../docs/digital-engineering-mbse-course-plan.md', import.meta.url), 'utf8');
  const [coverage, rest] = plan.split('## Coverage map')[1].split('## Outline');
  const outline = rest.split('## Labs')[0];
  const mappedIds = [...coverage.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);

  assert.deepEqual([...coverage.matchAll(/\| Georgia Tech ([1-3][a-g]) \|/g)].map(([, item]) => item),
    ['1a', '1b', '2a', '2b', '2c', '2d', '2e', '2f', '2g', '3a', '3b', '3c', '3d', '3e']);
  assert.deepEqual([...coverage.matchAll(/\| MIT (\d+) \|/g)].map(([, item]) => Number(item)),
    Array.from({ length: 21 }, (_, index) => index + 1));
  assert.deepEqual(new Set(mappedIds), new Set(course.lessonsById.keys()));
  assert.deepEqual([...outline.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id),
    course.lessons.map(({ id }) => id));
});

test('the lesson and reference equations render with their respective delimiters', () => {
  const lessonMath = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const referenceMath = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;
  const inputs = [
    ...course.lessons.flatMap(lesson => lesson.concepts.map(({ text }) => [text, lessonMath])),
    ...course.reference.equations.map(({ text }) => [text, referenceMath]),
  ];

  let count = 0;
  for (const [text, pattern] of inputs) {
    for (const [, display, inline] of text.matchAll(pattern)) {
      katex.renderToString(display ?? inline, { displayMode: Boolean(display), throwOnError: true, strict: 'error' });
      count += 1;
    }
  }
  assert.ok(count >= 6);
});

test('the delivery model preserves the record on loss and permits one matching confirmation', () => {
  assert.equal(deliveryStep(initialDelivery, 'acknowledge'), initialDelivery);
  const sent = deliveryStep(initialDelivery, 'send');
  assert.deepEqual(sent, { state: 'Awaiting receipt', pending: 'M-1', transmissions: 1, confirmations: 0, storedRecords: 1 });
  const offline = deliveryStep(sent, 'lose-link');
  assert.deepEqual(offline, { ...sent, state: 'Offline' });
  assert.equal(deliveryStep(offline, 'acknowledge'), offline);
  assert.equal(deliveryStep(offline, 'send'), offline);

  const replayed = deliveryStep(offline, 'restore-link');
  assert.deepEqual(replayed, { ...sent, transmissions: 2 });
  assert.equal(deliveryStep(replayed, 'restore-link'), replayed);
  assert.equal(deliveryStep(replayed, 'acknowledge-other'), replayed);

  const confirmed = deliveryStep(replayed, 'acknowledge');
  assert.deepEqual(confirmed, { state: 'Idle', pending: null, transmissions: 2, confirmations: 1, storedRecords: 1 });
  assert.equal(deliveryStep(confirmed, 'acknowledge'), confirmed);
  assert.equal(deliveryStep(confirmed, 'send'), confirmed);
  assert.deepEqual(initialDelivery, { state: 'Idle', pending: null, transmissions: 0, confirmations: 0, storedRecords: 0 });
});

test('sampling feasibility keeps timing and power limits independent', () => {
  assert.deepEqual(screenSampling(30, 6, 35), {
    latencySeconds: 35, averageWatts: 1, meetsTiming: true, meetsPower: true, feasible: true,
  });
  const currentRadio = screenSampling(15, 6, 20);
  assert.equal(currentRadio.latencySeconds, 20);
  assert.ok(Math.abs(currentRadio.averageWatts - 1.2) < 1e-12);
  assert.equal(currentRadio.meetsTiming, true);
  assert.equal(currentRadio.meetsPower, false);

  const feasible = (energy, deadline) => samplePeriods.filter(period => screenSampling(period, energy, deadline).feasible);
  assert.deepEqual(feasible(6, 35), [20, 30]);
  assert.deepEqual(feasible(6, 20), []);
  assert.deepEqual(feasible(3, 20), [10, 15]);
  assert.equal(screenSampling(15, 3, 20).averageWatts, 1);
  assert.equal(screenSampling(15, 3, 20, 6).meetsTiming, false);
  assert.equal(screenSampling(10, 3, 20, 6).feasible, true);
  assert.equal(screenSampling(10, 0, 15).averageWatts, 0.8);
  assert.equal(screenSampling(20, 7, 25).feasible, true);
  assert.equal(screenSampling(20, 7.001, 25).meetsPower, false);
  for (const input of [[0, 6, 20], [15, -1, 20], [15, 6, -1], [Infinity, 6, 20]]) {
    assert.throws(() => screenSampling(...input), RangeError);
  }
});

test('evidence status requires both a configuration and method match', () => {
  const original = evidenceRuns['RUN-17A'];
  const simulation = evidenceRuns['SIM-17B'];
  const candidate = evidenceRuns['RUN-17B'];

  assert.equal(reviewEvidence('A', 'bench', original).status, 'Meets criterion in this run');
  assert.deepEqual(reviewEvidence('B-15', 'bench', original).mismatch, ['Configuration differs']);
  assert.deepEqual(reviewEvidence('A', 'bench', simulation).mismatch, ['Configuration differs', 'Method scope differs']);
  assert.equal(reviewEvidence('B-15', 'bench', simulation).status, 'Out of scope');
  assert.equal(reviewEvidence('B-15', 'simulation', simulation).status, 'Screening result within criterion');
  assert.equal(reviewEvidence('B-15', 'bench', candidate).status, 'Meets criterion in this run');
  assert.deepEqual(reviewEvidence('B-10', 'bench', candidate).mismatch, ['Configuration differs']);
  assert.equal(reviewEvidence('B-15', 'bench', { ...candidate, elapsedSeconds: 20 }).meetsTiming, true);
  assert.equal(reviewEvidence('B-15', 'bench', { ...candidate, elapsedSeconds: 20.01 }).status, 'Exceeds criterion in this run');
});

test('change review traverses linked dependencies and suppresses duplicate destinations', () => {
  const full = assessImpact('R-17');
  const ids = items => items.map(({ id }) => id);
  assert.deepEqual(ids(full), ['D-17', 'VC-17', 'P-03', 'IF-02', 'RUN-17A', 'TIME-17', 'POWER-01']);
  assert.deepEqual(ids(assessImpact('R-17', false)), ids(full).filter(id => id !== 'POWER-01'));
  assert.deepEqual(ids(assessImpact('P-03')), ['TIME-17', 'POWER-01', 'IF-02', 'VC-17', 'RUN-17A']);
  assert.deepEqual(ids(assessImpact('IF-02')), ['TIME-17', 'VC-17', 'RUN-17A']);
  assert.deepEqual(assessImpact('VC-17'), [{ id: 'RUN-17A', via: 'VC-17', reason: 'Review prior evidence applicability' }]);
  assert.deepEqual(assessImpact('RUN-17A'), []);
  assert.deepEqual(assessImpact('unknown'), []);
});

test('the wait after a crossing shrinks from one period towards zero', () => {
  assert.deepEqual(crossingTimeline(30, 0), { crossing: 0, sample: 30, receipt: 35, wait: 30, elapsed: 35 });
  assert.equal(crossingTimeline(30, 0.5).elapsed, 20);
  assert.equal(crossingTimeline(15, 0, 6).elapsed, 21);
  for (const share of [0, 0.3, 0.9]) {
    const { crossing, receipt, elapsed } = crossingTimeline(20, share);
    assert.ok(Math.abs(receipt - crossing - elapsed) < 1e-12);
    assert.ok(elapsed <= screenSampling(20, 6, 35).latencySeconds);
  }
});

test('an exported period keeps its meaning only when the unit is used or guessed correctly', () => {
  const { none, s, ms } = exportedPeriods;
  assert.deepEqual(importPeriod(none, 'label'), { used: null, periodSeconds: null, matches: false });
  assert.equal(importPeriod(s, 'label').matches, true);
  assert.equal(importPeriod(ms, 'label').matches, true);
  assert.equal(importPeriod(none, 's').matches, true);
  assert.equal(importPeriod(none, 'ms').periodSeconds, 0.015);
  assert.equal(importPeriod(ms, 's').periodSeconds, 15000);
});

test('the drawn change graph joins known records', () => {
  for (const { from, to } of impactGraph()) assert.ok(impactItems[from] && impactItems[to], from + ' to ' + to);
});

test('a listed period that meets both limits always lies where the two limits overlap', () => {
  let shared = 0;
  for (let deadline = 15; deadline <= 45; deadline++) for (let energy = 0; energy <= 9; energy += 0.5) for (let downstream = 2; downstream <= 10; downstream++) {
    const bounds = samplingBounds(energy, deadline, downstream);
    const passing = samplePeriods.filter(period => screenSampling(period, energy, deadline, downstream).feasible);
    for (const period of passing) assert.ok(period >= bounds.minPeriod - 1e-9 && period <= bounds.maxPeriod + 1e-9);
    if (passing.length) assert.ok(boundsOverlap(bounds), `${deadline} s, ${energy} J, ${downstream} s`);
    if (Math.abs(bounds.minPeriod - bounds.maxPeriod) < 1e-9) shared++;
  }
  assert.equal(shared, 15);
  assert.equal(boundsOverlap(samplingBounds(6, 20, 5)), false);
});

test('every outage adds one transmission and never a second record', () => {
  let state = deliveryStep(initialDelivery, 'send');
  for (let outages = 1; outages <= 4; outages++) {
    state = deliveryStep(deliveryStep(state, 'lose-link'), 'restore-link');
    assert.deepEqual([state.transmissions, state.storedRecords, state.pending], [outages + 1, 1, 'M-1']);
  }
});
