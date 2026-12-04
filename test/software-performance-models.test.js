import assert from 'node:assert/strict';
import test from 'node:test';
import {
  allocationSnapshot, flameFrames, replayCache, simulateQueue, stacks,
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
