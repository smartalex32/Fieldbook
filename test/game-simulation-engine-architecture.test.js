import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import katex from 'katex';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/game-simulation-engine-architecture/course.js';
import { measureColony } from '../src/courses/game-simulation-engine-architecture/examples/benchmark.js';
import {
  advanceColony, createColony, enqueueVisit, loadColony, maxCommandLead, maxCommandsPerTick, maxSaveCharacters, maxTick, replayColony,
  replayFrom, saveColony, stepColony,
} from '../src/courses/game-simulation-engine-architecture/examples/colony.js';
import { depot, findRoute, generateTerrain, neighbours } from '../src/courses/game-simulation-engine-architecture/examples/hex-world.js';
import {
  budgetEstimate, frameCost, frameTiming, integrateMotion, queryWork, slabContact, transportTrace,
} from '../src/courses/game-simulation-engine-architecture/labs/models.js';

const plan = readFileSync(new URL('../docs/game-simulation-engine-architecture-course-plan.md', import.meta.url), 'utf8');
const command = { type: 'visit', tick: 1, sequence: 0, agent: 0, cell: 25 };
const stock = state => state.stored + state.agents.reduce((sum, agent) => sum + agent.cargo, 0)
  + state.terrain.reduce((sum, tile) => sum + tile.stock, 0);

test('the course indexes its complete planned sequence, sources, labs and assessments', () => {
  const catalog = createCatalog([course]);
  assert.equal(catalog.coursesById.get(course.id).lessons.length, 35);
  const units = course.curriculum.flatMap(group => group.units);
  assert.deepEqual(course.curriculum.map(group => group.title), ['Foundations', 'Applied', 'Advanced']);
  assert.equal(units.length, 8);
  const lessons = units.flatMap(unit => unit.lessons);
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const planned = [...outline.matchAll(/\| `([a-z-]+)` · /g)].map(([, id]) => id);
  assert.deepEqual(lessons.map(lesson => lesson.id), planned);
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const [, id] of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(planned.includes(id), id);
  assert.equal(lessons.filter(lesson => lesson.illustration).length, 35);
  assert.equal(lessons.filter(lesson => lesson.lab).length, 25);
  assert.deepEqual(new Set(lessons.flatMap(lesson => lesson.lab ? [lesson.lab] : [])), new Set(Object.keys(course.labs)));
  for (const unit of units) {
    const [opening, next] = unit.lessons;
    assert.equal(opening.intro, true);
    assert.ok(next.prerequisites.includes(opening.id));
    assert.ok(unit.assessment.questions.every(question => unit.lessons.some(lesson => lesson.id === question.lessonId)));
  }
  const preceding = new Set();
  for (const lesson of lessons) {
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')), lesson.id);
    assert.ok((lesson.prerequisites ?? []).every(id => preceding.has(id)), lesson.id);
    assert.ok(lesson.minutes > 0 && lesson.outcome && lesson.concepts.length >= 2, lesson.id);
    if (lesson.intro) {
      assert.deepEqual(lesson.questions, []);
      assert.equal(lesson.lab, undefined);
    } else {
      assert.ok(lesson.examples.length && lesson.questions.length >= 2, lesson.id);
    }
    if (lesson.lab) assert.ok(lesson.labPrompt, lesson.id);
    preceding.add(lesson.id);
  }
  const unitQuestions = units.flatMap(unit => unit.assessment.questions);
  const lessonQuestions = lessons.flatMap(lesson => lesson.knowledgeCheck?.questions ?? []);
  assert.equal(unitQuestions.length + lessonQuestions.length + course.capstone.questions.length, 32);
});


test('worked lesson equations and the reference sheet render in KaTeX', () => {
  const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
  const annotated = lessons.flatMap(lesson => [...lesson.concepts, ...lesson.examples ?? []]);
  let equations = 0;
  for (const { text } of annotated) {
    for (const [, inline] of text.matchAll(/\$([^$]+)\$/g)) {
      assert.doesNotThrow(() => katex.renderToString(inline, { throwOnError: true, strict: 'error' }));
      equations += 1;
    }
  }
  assert.ok(equations >= 20);
  for (const { title, text } of course.reference.equations) {
    const formulas = [...text.matchAll(/\\\((.+?)\\\)/g)];
    assert.ok(formulas.length, title);
    for (const [, source] of formulas) {
      assert.doesNotThrow(() => katex.renderToString(source, { throwOnError: true, strict: 'error' }), title);
    }
  }
});

test('35 ms produces previous, current and drawn poses independently of work capping', () => {
  assert.deepEqual(frameTiming({ elapsed: 35, rate: 1, limit: 5 }), {
    ticks: 3, residual: 5, discarded: 0, blend: 0.5, previous: 0.02, current: 0.03, rendered: 0.025,
  });
  assert.deepEqual(frameTiming({ elapsed: 35, rate: 1, limit: 2 }), {
    ticks: 2, residual: 5, discarded: 10, blend: 0.5, previous: 0.01, current: 0.02, rendered: 0.015,
  });
  assert.equal(frameTiming({ elapsed: 80, rate: 0, limit: 8 }).ticks, 0);
  assert.equal(frameTiming({ elapsed: 35, rate: 1, limit: 5, remainder: 3 }).residual, 8);
  assert.equal(frameTiming({ elapsed: 13, rate: 0.5, limit: 5 }).residual, 6.5);
});

test('the query layouts select equal work but visit different rows', () => {
  assert.deepEqual(queryWork(128, 25, 'records'), { visits: 128, lookups: 0, matches: 32, displacement: 64 });
  assert.deepEqual(queryWork(128, 25, 'archetype'), { visits: 32, lookups: 0, matches: 32, displacement: 64 });
  assert.deepEqual(queryWork(128, 25, 'sparse'), { visits: 32, lookups: 32, matches: 32, displacement: 64 });
  assert.deepEqual(queryWork(0, 100, 'sparse'), { visits: 0, lookups: 0, matches: 0, displacement: 0 });
});

test('explicit and semi-implicit updates bracket the analytic case and sweep catches a missed slab', () => {
  assert.deepEqual(integrateMotion(2, 'explicit').positions, [0, 0, 0.5]);
  assert.deepEqual(integrateMotion(2, 'semi').positions, [0, 0.5, 1.5]);
  assert.equal(integrateMotion(4, 'semi').error, 0.25);
  assert.equal(integrateMotion(4, 'explicit').velocity, 2);
  assert.deepEqual(slabContact(6, 'swept'), { end: 3, discrete: false, swept: true, hit: true, impactSeconds: 1 / 3 });
  assert.equal(slabContact(6, 'discrete').hit, false);
  assert.equal(slabContact(4, 'discrete').hit, true);
  assert.equal(slabContact(0, 'swept').impactSeconds, null);
});

test('seeded generation, axial neighbourhoods, ties and disconnected routes are bounded', () => {
  assert.deepEqual(neighbours(depot), [25, 18, 17, 23, 30, 31]);
  assert.deepEqual(neighbours(0), [1, 7]);
  const terrain = generateTerrain(7);
  assert.deepEqual(terrain, generateTerrain(7));
  assert.notDeepEqual(terrain, generateTerrain(23));
  const wetCount = terrain => terrain.filter(tile => tile.kind === 'water').length;
  assert.deepEqual([1, 3].map(passes => wetCount(generateTerrain(14, passes))), [9, 7]);
  const firstPass = generateTerrain(7, 1);
  const initialWet = generateTerrain(7, 0).map(tile => tile.kind === 'water');
  for (const [cell, tile] of firstPass.entries()) {
    const nearby = neighbours(cell);
    const votes = nearby.filter(next => initialWet[next]).length * 2;
    const expected = ![23, 24, 25].includes(cell) && (votes > nearby.length || votes === nearby.length && initialWet[cell]);
    assert.equal(tile.kind === 'water', expected);
  }
  for (const seed of [0, 7, 23, 99, 0xffffffff]) {
    for (const passes of [0, 1, 3]) {
      const terrain = generateTerrain(seed, passes);
      assert.equal(terrain.length, 49);
      assert.equal(terrain[depot].kind, 'depot');
      assert.deepEqual(findRoute(terrain, depot, cell => cell === 25).path, [24, 25]);
      assert.deepEqual(findRoute(terrain, 25, cell => cell === depot).path, [25, 24]);
    }
  }
  const open = Array.from({ length: 49 }, () => ({ kind: 'land' }));
  assert.deepEqual(findRoute(open, depot, cell => cell === 26).path, [24, 25, 26]);
  const blocked = open.map((tile, cell) => cell % 7 === 4 ? { kind: 'water' } : tile);
  assert.deepEqual(findRoute(blocked, depot, cell => cell === 26).path, []);
  assert.equal(findRoute(open, depot, cell => cell === depot).path.length, 1);
  assert.throws(() => generateTerrain(-1), RangeError);
  assert.throws(() => generateTerrain(23, 4), RangeError);
});

test('the behaviour selector records failed conditions and stops at its first successful sequence', () => {
  const first = stepColony(createColony(7));
  assert.deepEqual(first.decisions[0].trace.map(({ name, passed }) => [name, passed]), [
    ['Complete visit', false], ['Deposit bundle', false], ['Harvest bundle', false], ['Move one cell', true],
  ]);
  const second = stepColony(first.state);
  const harvest = second.decisions[0].trace;
  assert.deepEqual(harvest.at(-1), {
    name: 'Harvest bundle', passed: true, outcomes: [
      { label: 'No visit order', passed: true }, { label: 'Cargo slot empty', passed: true },
      { label: 'Patch has stock', passed: true },
    ],
  });
  assert.deepEqual(harvest[1].outcomes, [
    { label: 'No visit order', passed: true }, { label: 'Carrying a bundle', passed: false },
  ]);
  const ordered = stepColony(enqueueVisit(first.state, { ...command, tick: 2 }));
  assert.equal(ordered.decisions[0].trace.length, 1);
  assert.equal(ordered.decisions[0].trace[0].name, 'Complete visit');
  assert.equal(ordered.state.agents[0].cargo, 0);
  const unrelated = event => event.agent !== 0;
  assert.deepEqual(ordered.events.filter(unrelated), second.events.filter(unrelated));
});

test('pure fixed ticks preserve resources and apply competing orders in sequence', () => {
  const initial = createColony(7);
  const other = { ...command, sequence: 1, cell: 23 };
  const queued = enqueueVisit(enqueueVisit(initial, other), command);
  const before = structuredClone(queued);
  const first = stepColony(queued);
  assert.deepEqual(queued, before);
  assert.deepEqual(stepColony(queued), first);
  assert.deepEqual(first.events.map(event => [event.id, event.cell]), [['1:visit:0:25:0', 25], ['1:visit:0:23:1', 23]]);
  assert.equal(first.state.agents[0].cell, 23);
  assert.equal(first.state.commands.length, 0);
  assert.equal(initial.tick, 0);
  let next = first.state;
  for (let tick = 1; tick < 70; tick += 1) {
    assert.equal(stock(next), 57);
    next = stepColony(next).state;
  }
  assert.ok(next.stored > 0);
});

test('save validation is bounded and replay preserves pending commands and branches', () => {
  const initial = createColony(7);
  const queued = enqueueVisit(initial, command);
  const through = advanceColony(queued, 6).state;
  const log = [{ queuedAt: 0, command }];
  assert.equal(saveColony(loadColony(saveColony(queued))), saveColony(queued));
  assert.deepEqual(advanceColony(loadColony(saveColony(queued)), 6).state, through);
  assert.deepEqual(replayColony(7, log, 0), queued);
  assert.deepEqual(replayColony(7, log, 6), through);
  const laterCommand = { ...command, tick: 7, cell: 23 };
  const later = enqueueVisit(through, laterCommand);
  assert.deepEqual(replayFrom(through, [{ queuedAt: 6, command: laterCommand }], 10), advanceColony(later, 4).state);
  assert.notDeepEqual(replayColony(7, [{ queuedAt: 0, command: { ...command, cell: 23 } }], 1), stepColony(queued).state);
  assert.throws(() => loadColony(JSON.stringify({ ...queued, version: 2 })), /version/);
  assert.throws(() => loadColony(JSON.stringify({ version: 1, ...queued, stored: 1 })), /balance/);
  assert.throws(() => loadColony('x'.repeat(maxSaveCharacters + 1)), /size/);
  assert.throws(() => enqueueVisit(queued, command), /unique sequence/);
  assert.throws(() => enqueueVisit(queued, { ...command, tick: 0 }), /future tick/);
  assert.throws(() => enqueueVisit(queued, { ...command, cell: -1 }), /walkable/);
  assert.throws(() => replayColony(7, [{ queuedAt: 7, command }], 6), /submission order/);
  assert.throws(() => stepColony({ ...through, tick: maxTick }), /limit/);
  let full = initial;
  for (let sequence = 0; sequence < maxCommandsPerTick; sequence += 1) {
    full = enqueueVisit(full, { ...command, sequence });
  }
  assert.throws(() => enqueueVisit(full, { ...command, sequence: maxCommandsPerTick }), /queue/);
  let bounded = { ...initial, tick: maxTick - maxCommandLead };
  for (let tick = bounded.tick + 1; tick <= maxTick; tick += 1) {
    for (let index = 0; index < maxCommandsPerTick; index += 1) {
      bounded = enqueueVisit(bounded, { ...command, tick, sequence: Number.MAX_SAFE_INTEGER - index });
    }
  }
  const maximumSave = saveColony(bounded);
  assert.equal(bounded.commands.length, maxCommandLead * maxCommandsPerTick);
  assert.ok(maximumSave.length <= maxSaveCharacters);
  assert.deepEqual(loadColony(maximumSave), bounded);
});

test('rollback converges within history and full resync handles the missed checkpoint', () => {
  const bracketed = transportTrace(8, 2, 3);
  assert.deepEqual([bracketed.target, bracketed.before, bracketed.after], [5, 4, 6]);
  assert.equal(transportTrace(8, 2, 1).after, null);
  assert.equal(transportTrace(0, 8, 6).before, null);
  const pending = transportTrace(7, 5, 3);
  assert.deepEqual([pending.correction, pending.position, pending.authorityPosition, pending.effectCount], ['pending', 7, 2, 0]);
  const inHistory = transportTrace(12, 5, 3);
  assert.deepEqual([inHistory.correction, inHistory.replayTicks, inHistory.correctionDistance], ['replayed', 6, 6]);
  const miss = transportTrace(12, 6, 3);
  assert.deepEqual([miss.correction, miss.replayTicks, miss.correctionDistance], ['resynchronised', null, 7]);
  for (const result of [inHistory, miss]) {
    assert.equal(result.converged, true);
    assert.equal(result.position, 2);
    assert.equal(result.effectCount, 1);
    assert.equal(result.duplicateEffects, 1);
  }
  assert.deepEqual([inHistory.cancelledMoves, miss.cancelledMoves, pending.cancelledMoves], [6, 7, 0]);
  const repeated = transportTrace(12, 6, 3, false);
  assert.deepEqual([repeated.effectCount, repeated.duplicateEffects, repeated.position], [2, 0, 2]);
});

test('synthetic bottlenecks and the stopwatch measurement have distinct metrics', () => {
  assert.deepEqual(frameCost(6, 10), { serial: 16, idealPeriod: 10 });
  const cpu = budgetEstimate(128, 0);
  assert.ok(cpu.peak.cpu > cpu.peak.gpu);
  assert.equal(cpu.misses, 8);
  const gpu = budgetEstimate(0, 128);
  assert.ok(gpu.peak.gpu > gpu.peak.cpu);
  assert.equal(gpu.misses, 8);
  // An average below the limit can hide late pictures.
  const uneven = budgetEstimate(100, 100);
  assert.ok(uneven.mean < 1000 / 60 && uneven.misses > 0);
  const times = [0, 240, 240, 960, 960, 1440];
  assert.deepEqual(measureColony(7, () => times.shift()), { ticksPerRun: 240, means: [1, 3, 2], medianPerTick: 2 });
});
