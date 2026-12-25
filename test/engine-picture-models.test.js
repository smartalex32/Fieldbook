import assert from 'node:assert/strict';
import test from 'node:test';
import { depot, findRoute, generateTerrain } from '../src/courses/game-simulation-engine-architecture/examples/hex-world.js';
import { hexDistance, scoreChoices, searchRoute } from '../src/courses/game-simulation-engine-architecture/labs/agents.js';
import {
  blendPose, contactDuration, cullReeds, detailLevels, field, gridPairs, idlePose, legAngles, reedWork, settleStack, solveLeg, springRun, switches, walkPose, wallContact, wallImpulse,
} from '../src/courses/game-simulation-engine-architecture/labs/bodies.js';
import { dice, frameLoop, orderCommands, overload, queueRuns } from '../src/courses/game-simulation-engine-architecture/labs/clocks.js';
import { budgetEstimate, frameTiming, pipeline, transportTrace } from '../src/courses/game-simulation-engine-architecture/labs/models.js';
import { arrivals, memory, overLimit, startEngine, streamWorld } from '../src/courses/game-simulation-engine-architecture/labs/streams.js';
import { cameraView } from '../src/courses/game-simulation-engine-architecture/labs/views.js';

const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${actual} within ${tolerance} of ${expected}`);

test('a run of frames never loses time that it does not report as dropped', () => {
  const lengths = [35, 13, 80, 5, 16, 42];
  for (const limit of [1, 2, 5]) {
    for (const rate of [0, 0.5, 1, 2]) {
      const last = frameLoop(lengths, { rate, limit }).at(-1);
      near(last.ticks * 10 + last.discarded + last.residual, last.clock * rate);
      assert.ok(last.residual < 10);
    }
  }
  const [first] = frameLoop([35], { limit: 2 });
  assert.deepEqual([first.ran, first.residual, first.dropped, first.drawn], [2, 5, 10, 15]);
  assert.equal(first.drawn / 1000, frameTiming({ elapsed: 35, rate: 1, limit: 2 }).rendered);
});

test('ticks that cost more than they simulate pile up unless they are limited', () => {
  const free = overload({ cost: 12 }).map(frame => frame.length);
  assert.ok(free.at(-1) > 2 * free[0]);
  const bounded = overload({ cost: 12, limit: 3 });
  assert.ok(bounded.every(frame => frame.length <= 4 + 3 * 12));
  assert.ok(bounded.some(frame => frame.dropped > 0));
});

test('sorting by sequence gives one result on both computers and arrival does not', () => {
  const places = rule => queueRuns(rule, true).map(run => run.history.map(entry => entry.workers.map(worker => worker.tile)));
  assert.deepEqual(...places('sequence'));
  const [a, b] = places('arrival');
  assert.deepEqual(a.slice(0, 2), b.slice(0, 2));
  assert.notDeepEqual(a[2], b[2]);
  assert.deepEqual(orderCommands([{ tick: 2, sequence: 3 }, { tick: 2, sequence: 1 }], 'sequence').map(command => command.sequence), [1, 3]);
  const [one, two] = [dice(7), dice(7)];
  assert.deepEqual(Array.from({ length: 20 }, one), Array.from({ length: 20 }, two));
});

test('the wall push matches the impulse equation and never pulls', () => {
  near(wallImpulse({ mass: 2, normalSpeed: -3, restitution: 0.5 }), 9);
  assert.equal(wallImpulse({ mass: 2, normalSpeed: 1, restitution: 0.5 }), 0);
  const run = wallContact({ mass: 2, speed: 3, angle: 0, restitution: 0.5, mode: 'bounce' });
  near(run.out[0], 1.5);
  const slanted = { mass: 4, speed: 4, angle: 45, restitution: 1 };
  const bounce = wallContact({ ...slanted, mode: 'bounce' });
  near(Math.hypot(...bounce.out), 4);
  const slide = wallContact({ ...slanted, mode: 'slide' });
  near(slide.out[0], 0);
  near(slide.out[1], bounce.out[1]);
  assert.ok(bounce.path.every(([away]) => away > -1e-9));
});

test('the old-speed rule makes a spring grow and the new-speed rule keeps it bounded', () => {
  const farthest = method => Math.max(...springRun(method, 0.3, 80).map(([, x]) => Math.abs(x)));
  assert.ok(farthest('explicit') > 10);
  assert.ok(farthest('semi') < 1.3);
  const left = settleStack(4, 12);
  assert.ok(left.at(-1) < left[1] && left.at(-1) < 0.2);
});

test('a grid never loses a close pair and saves nothing when everybody shares one square', () => {
  for (const crowd of [0, 0.5, 1]) {
    const points = field(96, crowd);
    const close = points.flatMap((a, i) => points.slice(i + 1).filter(b => Math.hypot(a[0] - b[0], a[1] - b[1]) <= 2)).length;
    for (const cell of [5, 10, 20, 40]) assert.equal(gridPairs(points, cell).touching, close);
  }
  const bins = Array.from({ length: 128 }, (_, index) => [index % 8 * 20 + 5, 5]);
  assert.equal(gridPairs(bins, 10).candidates, 960);
  const together = gridPairs(bins.map(() => [5, 5]), 10);
  assert.deepEqual([together.candidates, together.all], [8128, 8128]);
});

test('the leg reaches its target or reports by how much it misses', () => {
  const near10 = solveLeg([0, 0], [20, 40], 40, 40);
  near(Math.hypot(...near10.knee), 40, 1e-6);
  near(Math.hypot(near10.foot[0] - near10.knee[0], near10.foot[1] - near10.knee[1]), 40, 1e-6);
  near(near10.miss, 0, 1e-6);
  near(solveLeg([0, 0], [0, 100], 40, 40).miss, 20, 1e-4);
  const walk = walkPose(0.25);
  assert.deepEqual(blendPose(idlePose, walk, 0), idlePose);
  near(blendPose(idlePose, walk, 0.25).hipA, 0.75 * idlePose.hipA + 0.25 * walk.hipA);
});

test('groups of reeds are drawn whole and two limits stop a change of detail from flickering', () => {
  const reeds = group => cullReeds({ camera: 12, group });
  assert.deepEqual([1, 10, 40, 240].map(group => [reeds(group).seen, reeds(group).submitted, reeds(group).calls]), [[180, 180, 180], [180, 180, 18], [180, 240, 6], [180, 240, 1]]);
  assert.equal(reedWork({ camera: 12, group: 40, simple: false }).corners, 240 * 60);
  assert.ok(reedWork({ camera: 12, group: 40, simple: true }).corners < 240 * 60);
  const distances = Array.from({ length: 40 }, (_, index) => 17 + index * 0.15 + (index % 2 ? 1 : -1));
  assert.ok(switches(detailLevels(distances, { nearer: 20, farther: 20 })) > 1);
  assert.equal(switches(detailLevels(distances, { nearer: 17.5, farther: 22.5 })), 1);
});

test('the camera places workers as the lesson calculates them', () => {
  const [above] = cameraView({ view: 'above', camera: 10, scale: 20 });
  assert.deepEqual(above.pixel, [380, 140]);
  assert.deepEqual(cameraView({ view: 'above', camera: 10, scale: 10 })[0].pixel, [350, 160]);
  const depth = cameraView({ view: 'depth', camera: 10, scale: 20 });
  assert.equal(depth[0].size, 20);
  assert.ok(depth[2].size < depth[1].size && depth[1].size < depth[0].size);
});

test('the guided search finds a way of the same length and looks at fewer tiles', () => {
  for (const seed of [0, 7, 14, 23, 42]) {
    const terrain = generateTerrain(seed);
    for (let goal = 0; goal < terrain.length; goal += 1) {
      if (terrain[goal].kind === 'water') continue;
      const plain = findRoute(terrain, depot, cell => cell === goal);
      const rings = searchRoute(terrain, depot, goal, false);
      const guided = searchRoute(terrain, depot, goal, true);
      assert.deepEqual([rings.path, rings.visited], [plain.path, plain.visited]);
      assert.equal(guided.path.length, plain.path.length);
      assert.ok(guided.visited.length <= plain.visited.length);
      if (plain.path.length) assert.ok(hexDistance(depot, goal) <= plain.path.length - 1);
    }
  }
  const changes = margin => switches(scoreChoices(margin).map(item => item.action));
  assert.ok(changes(0) > changes(0.05));
  assert.equal(changes(0.05), 1);
});

test('dropping first stays within the memory limit and swapping goes over it', () => {
  const peak = options => Math.max(...streamWorld(options).map(item => item.memory));
  assert.equal(memory(8), 64);
  assert.equal(peak({ ahead: 6, load: 2, order: 'first' }), 64);
  assert.equal(peak({ ahead: 6, load: 2, order: 'swap' }), 70);
  assert.ok(streamWorld({ ahead: 6, load: 2, order: 'swap' }).every(item => !item.hole));
  assert.ok(streamWorld({ ahead: 1, load: 8, order: 'swap' }).some(item => item.hole));
});

test('an engine starts parts after what they need and stops them in reverse', () => {
  const names = (steps, change) => steps.filter(step => step.change === change).map(step => step.part);
  const full = startEngine({ missing: 'none', required: ['world', 'files', 'draw'] });
  assert.deepEqual(names(full.steps, 'started'), ['world', 'files', 'draw', 'sound']);
  assert.deepEqual(names(full.steps, 'stopped'), ['sound', 'draw', 'files', 'world']);
  assert.deepEqual(full.steps.at(-1).running, []);
  const failed = startEngine({ missing: 'draw', required: ['world', 'files', 'draw'] });
  assert.equal(failed.ok, false);
  assert.deepEqual(names(failed.steps, 'stopped'), ['files', 'world']);
  const test = startEngine({ missing: 'draw', required: ['world', 'files'] });
  assert.equal(test.ok, true);
  assert.deepEqual(names(test.steps, 'skipped'), ['draw']);
});

test('two overlapping stages give the period of the slower one', () => {
  const runs = pipeline(Array.from({ length: 6 }, () => ({ cpu: 6, gpu: 10 })));
  assert.deepEqual([runs[0].cpu[0], runs[0].gpu[1]], [0, 16]);
  for (let index = 1; index < runs.length; index += 1) {
    assert.equal(runs[index].gpu[1] - runs[index - 1].gpu[1], 10);
    assert.ok(runs[index].cpu[0] >= runs[index - 1].cpu[1]);
    assert.ok(runs[index].gpu[0] >= runs[index].cpu[1]);
  }
});

test('the drawn traces of a correction end where its numbers say', () => {
  for (const delay of [0, 2, 5, 6, 8]) {
    for (let now = 0; now <= 12; now += 1) {
      const trace = transportTrace(now, delay, 3);
      const { authoritative, shown, corrected } = trace.traces;
      assert.equal(authoritative.at(-1).position, trace.authorityPosition);
      assert.equal((corrected.at(-1) ?? shown.at(-1)).position, trace.position);
    }
  }
  assert.ok(arrivals({ count: 8, every: 100, delay: 60, jitter: 90 }).every(item => item.arrives >= item.sent + 60));
});

test('a pause holds the marker and leaves the earlier pictures as they were', () => {
  const run = frameLoop([35, 35, 35, 35], { rate: [1, 1, 0, 0] });
  assert.deepEqual(run.map(({ ran }) => ran), [3, 4, 0, 0]);
  assert.equal(run[3].current, run[1].current);
  assert.equal(run[3].drawn, run[1].drawn);
});

test('the reed bed costs the same from mirrored camera places and reads no group too many', () => {
  for (const simple of [false, true]) for (const group of [1, 10, 40, 240]) for (let camera = 0; camera <= 24; camera += 1) {
    const [here, there] = [reedWork({ camera, group, simple }), reedWork({ camera: 24 - camera, group, simple })];
    assert.deepEqual([here.seen, here.submitted, here.calls, here.corners], [there.seen, there.submitted, there.calls, there.corners]);
    if (group <= 10) assert.equal(here.submitted, here.seen);
  }
});

test('every run at the wall lasts until the cart has met it and stays on the scale', () => {
  for (let speed = 2; speed <= 5; speed += 0.5) for (let angle = 0; angle <= 60; angle += 5) for (const mode of ['bounce', 'slide']) {
    const duration = contactDuration({ speed, angle });
    const run = wallContact({ mass: 2, speed, angle, restitution: 1, mode, duration });
    assert.ok(run.impact < duration - 0.7);
    assert.ok(run.at(duration)[1] <= 9 && run.at(duration)[0] <= 7);
  }
});

test('the drawn angles of a corrected leg lead back to its foot', () => {
  const { knee, foot } = solveLeg([0, 0], [30, 50], 40, 40);
  const { hip, knee: bend } = legAngles(knee, foot);
  const at = (angle, length) => [length * Math.sin(angle * Math.PI / 180), length * Math.cos(angle * Math.PI / 180)];
  const [thigh, shin] = [at(hip, 40), at(hip + bend, 40)];
  near(thigh[0] + shin[0], 30, 1e-6);
  near(thigh[1] + shin[1], 50, 1e-6);
  assert.ok(bend < 0);
});

test('streaming names a chunk only while one is loading beside an old one', () => {
  for (const order of ['swap', 'first']) for (let ahead = 1; ahead <= 9; ahead += 1) for (let load = 1; load <= 8; load += 1) {
    for (const moment of streamWorld({ ahead, load, order })) {
      const over = overLimit(moment, 64, ahead);
      assert.equal(Boolean(over), moment.memory > 64);
      if (over?.cause === 'old') assert.ok(moment.loading !== null && order === 'swap');
      // The wanted chunks count in full, even those that a slow store has not delivered yet.
      const needed = 16 + 6 * Array.from({ length: 14 }, (_, chunk) => chunk).filter(chunk => chunk >= moment.here - 1 && chunk <= moment.here + ahead).length;
      if (over) assert.deepEqual(over, needed > 64 ? { cause: 'wanted', memory: needed } : { cause: 'old', memory: moment.memory });
    }
  }
  const later = (ahead, order) => overLimit(streamWorld({ ahead, load: 5, order }).find(({ time }) => time === 6), 64, ahead);
  for (const order of ['swap', 'first']) assert.deepEqual(later(9, order), { cause: 'wanted', memory: 82 });
  assert.deepEqual(later(7, 'swap'), { cause: 'wanted', memory: 70 });
  const holes = streamWorld({ ahead: 2, load: 5, order: 'swap' }).filter(({ hole }) => hole).length / 2;
  assert.ok(holes > 10);
});

test('the slower stage is the one with the longer average', () => {
  for (let cpu = 0; cpu <= 128; cpu += 4) for (let gpu = 0; gpu <= 128; gpu += 4) {
    const { samples, slower } = budgetEstimate(cpu, gpu);
    const sum = stage => samples.reduce((total, sample) => total + sample[stage], 0);
    assert.equal(slower, sum('cpu') >= sum('gpu') ? 'CPU' : 'GPU');
  }
  assert.deepEqual([28, 32].map(gpu => budgetEstimate(24, gpu).slower), ['CPU', 'GPU']);
});

test('a late copy only gets a server state that can have arrived', () => {
  for (let delay = 5; delay <= 8; delay += 1) for (let now = 3 + delay; now <= 12; now += 1) {
    const trace = transportTrace(now, delay, 3);
    if (trace.correction !== 'resynchronised') continue;
    assert.equal(trace.restoredTick, 3);
    assert.equal(trace.traces.corrected[0].tick, 3);
    assert.equal(trace.converged, true);
  }
});

test('a device starts only the parts it has', () => {
  for (const missing of ['none', 'draw', 'sound']) {
    const run = startEngine({ missing, required: ['world', 'files'], has: ['world', 'files'] });
    assert.equal(run.ok, true);
    assert.deepEqual([...new Set(run.steps.map(({ part }) => part))].sort(), ['files', 'world']);
  }
});
