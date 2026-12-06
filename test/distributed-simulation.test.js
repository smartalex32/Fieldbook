import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import definition from '../src/courses/distributed-simulation/course.js';
import {
  assessTwoTanks, exactGapMetres, runTwoTanks, tankHorizonSeconds, tankStepsSeconds,
} from '../src/courses/distributed-simulation/examples/two-tanks.mjs';
import {
  federationTrace, renderCart, staleAfterMs, synchronizationWindow,
} from '../src/courses/distributed-simulation/labs/models.js';

const catalog = createCatalog([definition]);
const course = catalog.coursesById.get(definition.id);
const base = '#course/' + definition.id;

function near(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' is not within tolerance of ' + expected);
}

test('the standalone distributed simulation manifest resolves lessons, labs and assessment routes', () => {
  assert.equal(catalog.resolveRoute(base).lesson.id, 'federation-basics');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(catalog.resolveRoute(base + '/' + page).page, page);
  }

  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 8);
  assert.equal(course.lessons.length, 16);
  assert.equal(course.overview.minutes, course.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0) + 85);
  for (const lesson of course.lessons) {
    assert.equal(catalog.resolveRoute(base + '/' + lesson.id).lesson, lesson);
    assert.ok(lesson.outcome && lesson.examples.length && lesson.concepts.length >= 3, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    assert.ok(lesson.sources.length && lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
    assert.equal(lesson.knowledgeCheck.questions[0].lessonId, lesson.id);
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
  }

  assert.deepEqual([...new Set(course.lessons.flatMap(({ lab }) => lab ?? []))], Object.keys(course.labs));
  assert.deepEqual(course.lessons.filter(lesson => lesson.illustration).map(lesson => lesson.id),
    ['hla-object-models', 'synthetic-co-simulation']);
  for (const unit of units) {
    const { assessment } = catalog.resolveRoute(base + '/assessment/' + unit.assessment.id);
    assert.equal(assessment.scope, 'Unit assessment');
    assert.equal(assessment.questions.length, 2);
    assert.ok(assessment.questions.every(item => unit.lessons.some(lesson => lesson.id === item.lessonId)));
  }
  const { assessment } = catalog.resolveRoute(base + '/assessment/' + course.capstone.id);
  assert.equal(assessment.questions.length, 4);
  assert.equal(assessment.criteria.length, 6);
});

test('the course plan covers and orders every published lesson', async () => {
  const plan = await readFile(new URL('../docs/distributed-simulation-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const ids = text => [...text.matchAll(/`([a-z-]+)`/g)].map(([, id]) => id);
  const lessons = course.lessons.map(lesson => lesson.id);
  assert.deepEqual([...new Set(ids(coverage))], lessons);
  assert.deepEqual(ids(outline), lessons);
  for (const edition of ['1278.1-2012', '1278.2-2015', '1516-2025', '1516.1-2025', '1516.2-2025', 'v3.7.1', '3.0.2', 'MQTT Version 5.0']) {
    assert.ok(plan.includes(edition), edition);
  }
});

test('all lesson and reference equations render with their respective delimiters', () => {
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
      count++;
    }
  }
  assert.ok(count >= 25);
});

test('federation playback preserves the scenario stamp while changing only downstream wall times', () => {
  const baseline = federationTrace(0);
  const delayed = federationTrace(600);
  assert.deepEqual(delayed.map(step => step.participant), [0, 0, 1, 2, 2]);
  assert.deepEqual(delayed.map(step => step.simulationSeconds), [null, 5, 5, 5, 5]);
  assert.deepEqual(delayed.map((step, index) => step.wallMs - baseline[index].wallMs), [0, 0, 0, 600, 600]);
  assert.ok(delayed.every((step, index) => index === 0 || step.wallMs > delayed[index - 1].wallMs));
});

test('conservative advance stays strictly below the bound at every available lookahead', () => {
  const allowed = [[], [], [10], [10], [10, 12], [10, 12, 13]];
  for (const [lookahead, safe] of allowed.entries()) {
    const window = synchronizationWindow(lookahead, 11);
    assert.equal(window.boundSeconds, 9 + lookahead);
    assert.deepEqual(window.safe, safe);
    assert.deepEqual([...window.safe, ...window.waits], [10, 12, 13]);
    assert.ok(window.inputSeconds >= window.boundSeconds);
  }
});

test('optimistic recovery invalidates later work and work at a tie under input-first order', () => {
  const cases = [
    [10, null, [10, 12, 13]],
    [11, 10, [12, 13]],
    [12, 10, [12, 13]],
    [13, 12, [13]],
    [14, 13, []],
  ];
  for (const [incoming, checkpoint, replay] of cases) {
    const window = synchronizationWindow(1, incoming);
    assert.equal(window.checkpoint, checkpoint);
    assert.deepEqual(window.replay, replay);
  }
});

test('cart estimates use age since sampling rather than elapsed time since arrival', () => {
  const configuration = { delayMs: 120, variationMs: 20, burstLoss: false, renderMs: 450 };
  const view = renderCart(configuration);
  assert.deepEqual(view.latest, { sampleMs: 300, arrivalMs: 400 });
  assert.equal(view.ageMs, 150);
  near(view.held, 0.99);
  near(view.projected, 1.53);
  near(view.truth, 1.5525);

  const initial = renderCart({ ...configuration, renderMs: 0 });
  assert.equal(initial.latest, null);
  assert.equal(initial.truth, 0);
  const immediate = renderCart({ ...configuration, delayMs: 0, variationMs: 0, renderMs: 0 });
  assert.equal(immediate.ageMs, 0);
  assert.equal(immediate.projected, immediate.truth);
});

test('reordering and burst loss retain the newest accepted cart sample and expose staleness', () => {
  const configuration = { delayMs: 120, variationMs: 120, burstLoss: false, renderMs: 450 };
  const reordered = renderCart(configuration);
  assert.equal(reordered.obsoleteArrivals, 2);
  assert.deepEqual(reordered.latest, { sampleMs: 300, arrivalMs: 300 });
  const lossy = renderCart({ ...configuration, burstLoss: true });
  assert.deepEqual(lossy.packets.filter(packet => packet.arrivalMs === null).map(packet => packet.sampleMs),
    [200, 300, 400]);
  assert.equal(lossy.latest.sampleMs, 100);
  assert.equal(lossy.ageMs, 350);
  assert.equal(lossy.stale, true);
  assert.equal(renderCart({ ...configuration, burstLoss: true, renderMs: 100 + staleAfterMs }).stale, false);
});

test('every tank step reproduces the independent difference recurrence, volume and stop semantics', () => {
  for (const step of tankStepsSeconds) {
    const trace = runTwoTanks(step);
    assert.deepEqual(trace, runTwoTanks(step));
    assert.equal(trace.length, tankHorizonSeconds / step + 1);
    assert.equal(trace.at(-1).heldFlow, null);
    assert.equal(trace.at(-1).timeSeconds, tankHorizonSeconds);
    for (const [index, row] of trace.entries()) {
      assert.equal(row.timeSeconds, index * step);
      near(row.gap, 2 * (1 - step / 2) ** index);
      near(row.depthA + row.depthB, 4);
      near(row.exactGap, 2 * Math.exp(-row.timeSeconds / 2));
      if (row.heldFlow !== null) near(row.heldFlow, row.gap / 4);
    }
  }
  assert.throws(() => runTwoTanks(0), RangeError);
  near(exactGapMetres(1), 1.2130613194252668);
});

test('tank refinement meets the capstone threshold while a coarse run can conserve and fail', () => {
  const [refined, baseline, marginal, unstable] = [0.5, 1, 4, 8].map(step => assessTwoTanks(runTwoTanks(step)));
  near(refined.maximumGapError, 0.10294638234288467);
  near(baseline.maximumGapError, 0.23575888234288467);
  assert.ok(refined.maximumGapError < 0.15 && baseline.maximumGapError > 0.15);
  assert.equal(refined.firstNegativeDepthTime, null);
  assert.equal(marginal.firstNegativeDepthTime, null);
  assert.equal(unstable.firstNegativeDepthTime, 8);
  assert.equal(unstable.maximumVolumeDrift, 0);
  assert.deepEqual(runTwoTanks(4).slice(0, 3).map(row => row.gap), [2, -2, 2]);
});

test('the documented tank CLI emits reproducible CSV and reports separate oracles', () => {
  const runner = fileURLToPath(new URL('../src/courses/distributed-simulation/examples/run-two-tanks.mjs', import.meta.url));
  const run = step => execFileSync(process.execPath, [runner, String(step)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const first = run(1);
  assert.equal(run(1), first);
  const rows = first.trimEnd().split('\n');
  assert.equal(rows.length, 26);
  assert.match(rows[0], /^simulation_s,depth_a_m,depth_b_m,.*held_flow_m3_s$/);
  assert.equal(rows[1], '0,3,1,2,2,0,0,0.5');
  assert.match(rows.at(-1), /^24,.*,0,$/);

  const unstable = spawnSync(process.execPath, [runner, '8'], { encoding: 'utf8' });
  assert.equal(unstable.status, 0);
  assert.equal(JSON.parse(unstable.stderr).firstNegativeDepthTime, 8);
  assert.match(unstable.stdout, /^8,-1,5,/m);
  const unsupported = spawnSync(process.execPath, [runner, '3'], { encoding: 'utf8' });
  assert.equal(unsupported.status, 1);
  assert.match(unsupported.stderr, /Usage/);
  assert.equal(unsupported.stdout, '');
});
