import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/observability-reliability-engineering/course.js';
import { meetsStationObjective, replay, replayRequest, sampleStationResources } from '../src/courses/observability-reliability-engineering/capstone/station-model.mjs';
import {
  cascade, cycleAvailability, fastBurn, histogram, serviceLevel,
} from '../src/courses/observability-reliability-engineering/labs/models.js';

const oracle = JSON.parse(readFileSync(new URL('../src/courses/observability-reliability-engineering/capstone/station-oracle-v1.json', import.meta.url), 'utf8'));

test('standalone course has ordered prerequisites, supported coverage and checks through the capstone', () => {
  const indexed = createCatalog([course]).coursesById.get(course.id);
  const plan = readFileSync(new URL('../docs/observability-reliability-engineering-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const earlier = new Set();
  assert.equal(indexed.overview.discipline, 'infrastructure');
  assert.equal(indexed.lessons.length, 18);
  assert.equal(course.curriculum.flatMap(group => group.units).length, 7);
  assert.equal(indexed.assessments.size, 26);
  for (const lesson of indexed.lessons) {
    assert.ok(coverage.includes('`' + lesson.id + '`'), lesson.id);
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
    assert.ok(lesson.knowledgeCheck.questions.length > 0);
    for (const prerequisite of lesson.prerequisites ?? []) {
      assert.ok(earlier.has(prerequisite), lesson.id + ' requires ' + prerequisite);
    }
    earlier.add(lesson.id);
  }
  for (const assessment of indexed.assessments.values()) {
    for (const question of assessment.questions) {
      assert.ok(earlier.has(question.lessonId), question.id);
      assert.ok(question.choices[question.correct], question.id);
    }
  }
  const mapped = [...coverage.matchAll(/`([a-z-]+)`/g)].map(match => match[1]);
  assert.ok(mapped.every(id => earlier.has(id)));
});

test('histogram preserves counts and shows loss of threshold precision when the bound is removed', () => {
  const fine = histogram(6, false);
  assert.deepEqual(fine.bins.map(bin => bin.count), [94, 0, 6]);
  assert.equal(fine.p95, 350);
  assert.equal(fine.mean, 105.6);
  assert.equal(fine.deadlineShare, 0.94);
  assert.deepEqual(fine.p95Bin, { lower: 250, upper: 500, count: 6 });
  assert.equal(histogram(5, false).p95, 90);
  assert.equal(histogram(0, false).deadlineShare, 1);
  assert.equal(histogram(100, false).deadlineShare, 0);
  assert.deepEqual(histogram(6, true).p95Bin, { lower: 100, upper: 500, count: 6 });
  assert.equal(histogram(6, true).deadlineShare, null);
});

test('availability and service objective handle limiting cases and budget arithmetic', () => {
  assert.equal(cycleAvailability(99, 1), 0.99);
  assert.equal(cycleAvailability(99, 0), 1);
  assert.equal(cycleAvailability(0, 1), 0);
  assert.equal(cycleAvailability(0, 0), null);
  assert.deepEqual(serviceLevel(50_000, 35, 999_000), { goodShare: 0.9993, allowed: 50, remaining: 15 });
  assert.deepEqual(serviceLevel(20_000, 12, 999_500), { goodShare: 0.9994, allowed: 10, remaining: -2 });
  assert.deepEqual(serviceLevel(0, 0, 999_000), { goodShare: null, allowed: 0, remaining: 0 });
});

test('paired burn windows use the same eligible population and require both rates to exceed threshold', () => {
  assert.deepEqual(fastBurn(20, 160), { short: 20, long: 15, threshold: 14.4, page: true });
  assert.equal(fastBurn(14, 160).long, 14.5);
  assert.equal(fastBurn(14, 160).page, false);
  assert.equal(fastBurn(20, 0).page, false);
  assert.equal(fastBurn(0, 0).page, false);
});

test('finite admission conserves work, and one-time retries increase attempts without widening capacity', () => {
  const fixture = { demand: 12, capacity: 8, waitingSlots: 4, intervals: 3 };
  const baseline = cascade({ ...fixture, retry: false });
  assert.deepEqual(baseline.map(row => row.dropped), [0, 4, 4]);
  const retried = cascade({ ...fixture, retry: true });
  assert.deepEqual(retried.map(row => row.attempts), [12, 12, 16]);
  assert.deepEqual(retried.map(row => row.served), [8, 8, 8]);
  assert.deepEqual(retried.map(row => row.dropped), [0, 4, 8]);
  let previousBacklog = 0;
  for (const row of retried) {
    assert.equal(previousBacklog + row.attempts, row.served + row.queued + row.dropped);
    assert.ok(row.queued <= fixture.waitingSlots);
    previousBacklog = row.queued;
  }
  assert.deepEqual(cascade({ demand: 12, capacity: 0, waitingSlots: 0, retry: true, intervals: 3 })
    .map(row => row.attempts), [12, 24, 24]);
  assert.ok(cascade({ demand: 8, capacity: 8, waitingSlots: 0, retry: true }).every(row => row.dropped === 0));
});

test('station oracle covers each fault, recovery, and the exact readings for both stations', () => {
  for (const mode of ['before', 'after']) {
    for (const [scenario, expected] of Object.entries(oracle[mode])) {
      const { requests, ...summary } = replay(scenario, mode === 'after');
      assert.deepEqual(summary, expected, mode + ' ' + scenario);
      assert.equal(new Set(requests.map(request => request.traceId)).size, requests.length);
      for (const [index, request] of requests.entries()) {
        const station = index % 2 === 0 ? 'north' : 'south';
        assert.equal(request.station, station);
        assert.deepEqual(request.reading, request.status === 200 ? oracle.readings[station] : null);
      }
    }
  }
});

test('parallel trace spans and structured logs expose distinct fault discriminators', () => {
  const baseline = replayRequest('baseline', 0);
  assert.equal(baseline.elapsedMs, 80);
  assert.deepEqual(baseline.criticalPath, ['prepare', 'metadata', 'finish']);
  assert.equal(replayRequest('cpu', 0).evidence.cpuMs, 210);
  assert.equal(replayRequest('memory', 0).evidence.pauseMs, 220);
  assert.equal(replayRequest('memory', 0).evidence.residentMiB, 480);
  const network = replayRequest('network', 0);
  assert.equal(network.evidence.transportMs, 220);
  assert.equal(network.evidence.handlerMs, 40);
  assert.equal(network.traceId, network.event.traceId);
  assert.equal(network.spans.find(span => span.spanId === network.event.spanId).key, 'metadata');
  const database = replayRequest('database', 0);
  assert.equal(database.evidence.rowsExamined, 5000);
  assert.deepEqual(database.criticalPath, ['prepare', 'database', 'finish']);
  for (const span of network.spans.filter(item => item.parent)) {
    const parent = network.spans.find(item => item.key === span.parent);
    assert.ok(parent.start <= span.start);
    assert.ok(parent.start + parent.duration >= span.start + span.duration);
  }
  assert.equal(replayRequest('dependency', 0).status, 503);
  assert.equal(replayRequest('dependency', 0, true).event.eventName, 'overlay_unavailable');
});


test('station quality requires the expected fresh reading and an inclusive deadline', () => {
  const nominal = replayRequest('baseline', 0);
  const onTime = { ...nominal, elapsedMs: 250, reading: { ...nominal.reading, ageSeconds: 60 } };
  assert.equal(meetsStationObjective(onTime, 'north'), true);
  assert.equal(meetsStationObjective({ ...onTime, elapsedMs: 251 }, 'north'), false);
  assert.equal(meetsStationObjective({ ...onTime, reading: { ...onTime.reading, ageSeconds: 61 } }, 'north'), false);
  assert.equal(meetsStationObjective({ ...onTime, reading: { ...onTime.reading, temperatureC: 999 } }, 'north'), false);
  assert.equal(meetsStationObjective(onTime, 'south'), false);
});

test('separate memory samples retain the affected and unaffected resource evidence', () => {
  const [affected, control] = sampleStationResources('memory');
  assert.equal(affected.resources['readings-api'].residentMiB, 480);
  assert.equal(control.resources['readings-api'].residentMiB, 96);
  assert.equal(sampleStationResources('memory', true)[0].resources['readings-api'].residentMiB, 96);
  const request = replayRequest('memory', 0);
  assert.ok(request.event.timestampMs >= affected.windowStartMs && request.event.timestampMs < affected.windowEndMs);
  assert.equal(Object.hasOwn(affected, 'traceId'), false);
});
