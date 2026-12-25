import assert from 'node:assert/strict';
import test from 'node:test';
import {
  allocationSnapshot, cacheResult, compareCodec, driftComparison, eventLoop, flameFrames, gateTrial, heapSawtooth, lockSchedule,
  replayCache, simulateLoad, simulateQueue, stacks, walkMatrix,
} from '../src/courses/software-performance-engineering/labs/models.js';

test('CPU and wait stacks preserve inclusive and self weight by call path', () => {
  const cpu = flameFrames(stacks.cpu);
  assert.deepEqual(cpu.find(frame => frame.name === 'decode'), {
    id: 'request → decode', name: 'decode', weight: 60, self: 10, depth: 1, start: 0,
  });
  assert.equal(cpu.find(frame => frame.name === 'lookup').start, 60);
  assert.equal(cpu.reduce((total, frame) => total + frame.self, 0), 100);
  const wait = flameFrames(stacks.wait);
  assert.equal(wait.find(frame => frame.name === 'socket').weight, 75);
  assert.equal(wait.find(frame => frame.name === 'socket').self, 10);
  assert.equal(wait.reduce((total, frame) => total + frame.self, 0), 100);
});

test('bound on retention leaves cumulative allocation and the independent root unchanged', () => {
  assert.deepEqual(allocationSnapshot(0, true), { allocated: 0, retainedByCache: 0, live: 1 });
  assert.deepEqual(allocationSnapshot(4, true), { allocated: 32, retainedByCache: 4, live: 5 });
  assert.deepEqual(allocationSnapshot(4, false), { allocated: 32, retainedByCache: 8, live: 9 });
});

test('FIFO queue models waiting separately from the current job and records rejections', () => {
  const fixture = { arrivals: [0, 2, 4, 6], serviceTime: () => 5 };
  const buffered = simulateQueue({ ...fixture, waitingSlots: 2 });
  assert.deepEqual(buffered.jobs.map(job => job.response), [5, 8, 11, 14]);
  assert.equal(buffered.p50, 8);
  assert.equal(buffered.p95, 14);
  const direct = simulateQueue({ ...fixture, waitingSlots: 0 });
  assert.deepEqual(direct.jobs.map(job => Boolean(job.rejected)), [false, true, true, false]);
  assert.equal(direct.admitted, 2);
  assert.equal(direct.rejected, 2);
  assert.equal(direct.p95, 5);
});

test('FIFO admits arrivals at completion and shows the tail of a slow job', () => {
  const fixed = { arrivals: [0, 5, 10], waitingSlots: 0, serviceTime: () => 5 };
  assert.equal(simulateQueue(fixed).rejected, 0);
  const mixed = simulateQueue({ ...fixed, waitingSlots: 2, serviceTime: index => index === 0 ? 15 : 5 });
  assert.deepEqual(mixed.jobs.map(job => job.response), [15, 15, 15]);
  assert.equal(mixed.p95, 15);
});

test('cache invalidation trades a hit for fresh results after a write', () => {
  const baseline = replayCache({ ttl: 10, invalidate: false });
  assert.deepEqual([baseline.hits, baseline.misses, baseline.stale, baseline.mean], [3, 1, 2, 2.75]);
  const changed = replayCache({ ttl: 10, invalidate: true });
  assert.deepEqual(changed.reads.map(read => read.revision), [1, 1, 2, 2]);
  assert.deepEqual([changed.hits, changed.misses, changed.stale, changed.mean], [2, 2, 0, 4.5]);
});

test('cache TTL expires at the boundary, including an always-miss TTL of zero', () => {
  assert.equal(replayCache({ ttl: 2, invalidate: false }).hits, 0);
  assert.equal(replayCache({ ttl: 0, invalidate: false }).mean, 8);
});

test('walking down the columns fetches every value again until the cache holds the whole table', () => {
  assert.equal(walkMatrix({ order: 'row', slots: 1 }).fetched, 8);
  for (const slots of [1, 4, 7]) assert.equal(walkMatrix({ order: 'column', slots }).fetched, 64);
  assert.equal(walkMatrix({ order: 'column', slots: 8 }).fetched, 8);
});

test('compression pays below its break-even speed and never when nothing shrinks', () => {
  const at = rate => compareCodec({ size: 200, ratio: 0.3, rate, codec: 40 });
  assert.deepEqual([at(5).plain, at(5).total, at(5).breakEven], [40, 20, 17.5]);
  assert.ok(at(17).total < at(17).plain && at(18).total > at(18).plain);
  assert.ok(compareCodec({ size: 200, ratio: 1, rate: 1, codec: 5 }).breakEven === 0);
});

test('pieces let presses in between and the long job keeps its total work', () => {
  const run = pieces => eventLoop({ work: 120, pieces });
  assert.deepEqual([run(1).worst, run(2).worst, run(12).worst], [87, 47, 7]);
  assert.deepEqual([run(1).finished, run(12).finished], [140, 150]);
  for (const pieces of [1, 5, 12]) {
    const { tasks } = run(pieces);
    assert.ok(tasks.every((task, index) => index === 0 || task.from >= tasks[index - 1].to), 'one thing at a time');
    assert.equal(tasks.filter(({ kind }) => kind === 'work').reduce((sum, { from, to }) => sum + to - from, 0), 120);
  }
});

test('one lock never has two holders and caps the long-run rate', () => {
  for (const workers of [1, 3, 4, 8]) {
    const { spans, perSecond, bound } = lockSchedule({ workers, hold: 5, outside: 15 });
    const held = [...spans].sort((a, b) => a.from - b.from);
    assert.ok(held.every((span, index) => index === 0 || span.from >= held[index - 1].to));
    assert.equal(perSecond, Math.min(workers * 50, 200));
    assert.equal(bound, 200);
  }
});

test('response times of one worker rise steeply before the worker is full', () => {
  const p95 = rate => simulateLoad({ rate, seed: 11 }).p95;
  assert.ok(p95(90) > 4 * p95(50));
  assert.ok(simulateLoad({ rate: 120, seed: 11 }).left > 300);
  assert.deepEqual(simulateLoad({ rate: 60 }), simulateLoad({ rate: 60 }));
  const { jobs } = simulateLoad({ rate: 90, varied: false });
  assert.ok(jobs.every((job, index) => index === 0 || job.start >= jobs[index - 1].finish));
});

test('more pairs reduce both wrong decisions of the release rule', () => {
  const blocked = options => gateTrial({ noise: 8, ...options }).blocked;
  assert.ok(blocked({ slowdown: 0, pairs: 1 }) > blocked({ slowdown: 0, pairs: 9 }));
  assert.ok(blocked({ slowdown: 15, pairs: 1 }) < blocked({ slowdown: 15, pairs: 15 }));
  assert.equal(gateTrial({ slowdown: 10, noise: 0, pairs: 3 }).blocks, false, 'only a change above 10 ms blocks');
  assert.equal(gateTrial({ slowdown: 11, noise: 0, pairs: 3 }).blocks, true);
});

test('taking turns shares the drift that hides a saving in blocks', () => {
  assert.ok(driftComparison('AAAABBBB').saving < 0);
  assert.equal(driftComparison('ABBAABBA').saving, 2);
});

test('steady allocation returns to the same live heap after every collection', () => {
  const points = heapSawtooth({});
  assert.deepEqual([Math.min(...points.map(point => point[1])), Math.max(...points.map(point => point[1]))], [40, 140]);
});

test('the cache sentence is true at every time to live', () => {
  for (let ttl = 0; ttl <= 10; ttl += 1) {
    const [off, on] = [false, true].map(invalidate => ({ ...replayCache({ ttl, invalidate }), text: cacheResult({ ttl, invalidate }) }));
    assert.equal(on.stale, 0);
    assert.equal(/old value/.test(off.text), off.stale > 0, `stale reads at ${ttl} ms`);
    if (/costs one more miss/.test(on.text)) assert.equal(on.misses, off.misses + 1, `one more miss at ${ttl} ms`);
    if (/no extra miss/.test(on.text)) assert.equal(on.misses, off.misses, `no extra miss at ${ttl} ms`);
    // The write at 3 ms can only clear an entry that is still usable then.
    assert.equal(/clears the entry/.test(on.text), ttl > 0 && (ttl > 2 ? ttl > 3 : 2 + ttl > 3), `entry alive at ${ttl} ms`);
  }
});

test('the queue task has an answer: five places are enough at a spacing of 5 ms with slow jobs', () => {
  const rejected = (spacing, waitingSlots) => simulateQueue({
    arrivals: Array.from({ length: 20 }, (_, index) => index * spacing), waitingSlots, serviceTime: index => (index + 1) % 5 === 0 ? 15 : 5,
  }).rejected;
  assert.deepEqual([rejected(5, 0) > 0, rejected(5, 4), rejected(5, 5)], [true, 1, 0]);
  assert.ok(rejected(2, 8) > 0, 'no setting is enough at 2 ms');
});

test('the link slider can reach the speed at which compression makes no difference', () => {
  const { plain, total } = compareCodec({ size: 200, ratio: 0.3, rate: 17.5, codec: 40 });
  assert.ok(Math.abs(plain - total) < 1e-9);
});
