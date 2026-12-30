import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import course from '../src/courses/observability-reliability-engineering/course.js';
import { isCriticalSpan, meetsStationObjective, replay, replayRequest, sampleStationResources } from '../src/courses/observability-reliability-engineering/capstone/station-model.mjs';
import {
  seriesCount, pooled, exportQueue, offlineQueue, capacity, clocks, callGap,
  cascade, cycleAvailability, fastBurn, incidentBurn, histogram, observedShare, serviceLevel,
} from '../src/courses/observability-reliability-engineering/labs/models.js';

const oracle = JSON.parse(readFileSync(new URL('../src/courses/observability-reliability-engineering/capstone/station-oracle-v1.json', import.meta.url), 'utf8'));

test('standalone course has ordered prerequisites, supported coverage and checks through the capstone', () => {
  const indexed = createCatalog([course]).coursesById.get(course.id);
  const plan = readFileSync(new URL('../docs/observability-reliability-engineering-course-plan.md', import.meta.url), 'utf8');
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  const earlier = new Set();
  assert.equal(indexed.overview.discipline, 'cloud-devops');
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

test('the scaffolded telemetry lessons carry one histogram, unequal-traffic burn windows and four platform evidence sets', () => {
  const lessons = new Map(createCatalog([course]).coursesById.get(course.id).lessons.map(lesson => [lesson.id, lesson]));
  const concept = (id, title) => lessons.get(id).concepts.find(item => item.title === title).text;

  // The histogram from the latency lesson, split across two instances.
  const carried = histogram(6).bins;
  assert.equal(carried[0].count + carried[1].count, 94);
  const [a, b] = [{ good: 57, total: 60 }, { good: 37, total: 40 }];
  assert.equal(a.good + b.good, carried[0].count + carried[1].count);
  assert.equal(a.total + b.total, 100);
  assert.deepEqual([a.good / a.total, b.good / b.total, (a.good + b.good) / (a.total + b.total)], [0.95, 0.925, 0.94]);
  assert.equal(((a.good / a.total + b.good / b.total) / 2).toFixed(4), '0.9375');
  assert.ok(Math.abs(a.good / 300 - 0.19) < 1e-12 && Math.abs(b.total / 300 - 0.1333) < 1e-4);
  const pooled = concept('store-and-query-telemetry', 'Read one filtered series, then pool the instances');
  for (const text of ['95.0%', '92.5%', '(57 + 37) ÷ (60 + 40) = 94 ÷ 100 = 94%', '93.75%', 'Quiet window', 'Scrape failed', 'Slow service']) assert.ok(pooled.includes(text), text);
  const titles = lessons.get('store-and-query-telemetry').concepts.map(item => item.title);
  assert.ok(titles.indexOf('Read one filtered series, then pool the instances') < titles.indexOf('Follow the evidence from aggregate to event'));

  // Burn windows with unequal traffic against a 25,920,000-request period.
  const period = 25_920_000;
  const windows = [[72_000, 1_200], [7_200, 120], [600, 12]];
  const rows = windows.map(([eligible, failures]) => ({
    ...serviceLevel(eligible, failures, 999_000),
    burn: failures / eligible / 0.001,
    contribution: failures / (period * 0.001),
  }));
  assert.deepEqual(rows.map(row => row.allowed.toFixed(1)), ['72.0', '7.2', '0.6']);
  assert.deepEqual(rows.map(row => row.burn.toFixed(1)), ['16.7', '16.7', '20.0']);
  assert.deepEqual(rows.map(row => (100 * row.contribution).toFixed(2)), ['4.63', '0.46', '0.05']);
  assert.ok(Math.abs(rows[0].burn * (72_000 / period) - rows[0].contribution) < 1e-12);
  const burn = concept('burn-and-alerting', 'Compare windows with unequal traffic');
  for (const text of ['1,200 ÷ 25,920 = 4.63%', '120 ÷ 25,920 = 0.46%', '12 ÷ 25,920 = 0.05%']) assert.ok(burn.includes(text), text);
  assert.equal(fastBurn(12, 100).page, false);

  // Each platform evidence set has its own timestamps.
  const evidence = lessons.get('telemetry-for-apps-and-platforms').examples;
  assert.equal(evidence.length, 5);
  for (const { title, text } of evidence.slice(1)) assert.match(text, /\| (07|08|09|10|11):\d\d/, title);
  assert.deepEqual([10, 20, 200, 10].reduce((sum, value) => sum + value, 0), 240);
  assert.ok(evidence[0].text.includes('#course/containerization/pods-and-probes'));
  assert.ok(course.overview.prerequisites.some(item => item.label.includes('rate') && item.label.includes('shell command')));
});

test('counts give an exact on-time share when a coarse crossing bucket is empty', () => {
  assert.equal(histogram(0, true).deadlineShare, 1);
  assert.deepEqual(histogram(0, true).deadlineBounds, [100, 100]);
  assert.deepEqual(histogram(6, true).deadlineBounds, [94, 100]);
  assert.deepEqual(histogram(6, false).deadlineBounds, [94, 94]);
  assert.deepEqual(histogram(100, true).deadlineBounds, [0, 100]);
});

test('one failure either side of the objective stays visible', () => {
  const display = bad => observedShare(serviceLevel(50_000, bad, 999_000).goodShare);
  assert.deepEqual([49, 50, 51].map(display), ['99.902%', '99.900%', '99.898%']);
  assert.equal(observedShare(serviceLevel(0, 0, 999_000).goodShare), 'No measurement');
});

test('label combinations and incomplete samples keep scope explicit', () => {
  assert.equal(seriesCount(4, 3, 5, 1).total, 60);
  assert.equal(seriesCount(4, 3, 5, 200).total, 12000);
  assert.equal(seriesCount(8, 5, 10, 200).total, 80000);
  assert.equal(pooled(37, 'Complete').full, 94);
  assert.equal(pooled(37, 'Missing').observed, 95);
  assert.equal(pooled(37, 'Missing').full, null);
  assert.equal(pooled(37, 'Idle').full, 95);
  assert.equal(pooled(0, 'Complete').full, 57);
  assert.equal(pooled(40, 'Complete').full, 97);
});

test('a resumed exporter must outpace arrivals to empty a non-empty queue', () => {
  const equal = exportQueue(12, 2000);
  assert.deepEqual([equal.depth(10), equal.depth(40), equal.losses(40), equal.clear], [20000, 20000, 4000, null]);
  assert.equal(exportQueue(12, 4000).clear, 10);
  assert.equal(exportQueue(5, 4000).clear, 5);
  assert.equal(exportQueue(0, 0).losses(40), 60000);
  assert.equal(exportQueue(0, 2000).clear, 0);
  const offline = offlineQueue(20, 72, 60);
  assert.deepEqual([offline.depth(10), offline.depth(90), offline.losses(90), offline.drain], [36, 72, 0, 0]);
  assert.equal(offlineQueue(20, 72, 120).clear, 20);
  assert.equal(offlineQueue(30, 72, 120).lost, 36);
  for (const minutes of [0, 10, 20, 30]) {
    for (let size = 36; size <= 108; size += 6) {
      for (let rate = 0; rate <= 180; rate += 30) {
        const queue = offlineQueue(minutes, size, rate);
        for (const t of [0, minutes, 45, 90]) {
          assert.ok(queue.depth(t) >= 0 && queue.depth(t) <= size);
          const sent = Math.min(queue.outgoing * Math.max(0, t - minutes), t * queue.incoming - queue.losses(t));
          assert.ok(Math.abs(queue.depth(t) + sent + queue.losses(t) - t * 3.6) < 1e-9);
        }
      }
    }
  }
});

test('replicas, recovery targets and nested call boundaries are independent constraints', () => {
  assert.equal(capacity(2, 240, 150).spare, 10);
  assert.equal(capacity(2, 140, 150).spare, -10);
  assert.equal(capacity(3, 140, 150).spare, -10);
  for (const [point, verified, ageFits, timeFits] of [
    [0, 20, false, true], [3, 23, true, true], [5, 24, true, false], [0, 30, false, false],
  ]) {
    const result = clocks(point, verified);
    assert.deepEqual([result.ageFits, result.timeFits], [ageFits, timeFits]);
  }
  assert.equal(callGap(260, 40).gap, 220);
  assert.equal(callGap(260, 240).gap, 20);
  assert.equal(callGap(260, 260).gap, 0);
});

test('every planned drawing and lab is attached to its named concept or lesson', async () => {
  const { diagrams } = await import('../src/courses/observability-reliability-engineering/diagrams.js');
  const lessons = createCatalog([course]).coursesById.get(course.id).lessons;
  const plan = readFileSync(new URL('../docs/observability-reliability-engineering-visual-plan.md', import.meta.url), 'utf8');
  const planned = Array.from(plan.matchAll(/^- (?:Keep|Replace|Add) `([\w-]+)` after “([^”]+)”/gm), m => [m[1], m[2]]);
    // Review added mechanisms beside the relevant evidence and split the queue lesson.
  const at = id => planned.findIndex(([name]) => name === id);
  const insert = (id, name, title = planned[at(id)][1]) => planned.splice(at(id), 0, [name, title]);
  insert('selection-bias', 'sampling-time');
  insert('absent-rate', 'trace-exemplar');
  planned.splice(at('absent-rate'), 1);
  insert('trace-exemplar', 'absent-rate', planned[at('pooled-latency')][1]);
  insert('waiting-room', 'page-window', planned[at('nested-burn')][1]);
  insert('stable-work', 'retry-timing');
  planned[at('stable-work')][1] = 'Count work inside a steady system';
  insert('replay-point', 'replica-deletion');
  insert('same-latency', 'incident-clock');
  planned.splice(at('same-latency'), 1);
  insert('incident-clock', 'same-latency', planned[at('handler-gap')][1]);
  const positions = [];
  const ids = [];
  for (const lesson of lessons) {
    assert.ok(lesson.intuition);
    const titles = lesson.concepts.map(c => c.title);
    assert.ok(titles.includes(lesson.figureAfter), lesson.id);
    const byTitle = { ...lesson.conceptFigures, [lesson.figureAfter]: lesson.primaryFigure ?? lesson.id };
    for (const title of titles) {
      for (const id of [byTitle[title] ?? []].flat()) positions.push([id, title]);
    }
    ids.push(lesson.primaryFigure ?? lesson.id);
    for (const [title, figures] of Object.entries(lesson.conceptFigures)) {
      assert.ok(titles.includes(title) && title !== lesson.figureAfter);
      ids.push(...[figures].flat());
    }
    if (lesson.lab) assert.ok(course.labs[lesson.lab] && lesson.labPrompt);
  }
  assert.deepEqual(positions, planned);
  assert.equal(ids.length, 61);
  assert.deepEqual(ids.sort(), Object.keys(diagrams).sort());
  assert.equal(lessons.filter(l => l.lab).length, 15);
});

test('nested work follows its client and fallback preserves the handler failure', () => {
  for (const scenario of ['baseline', 'database', 'network', 'dependency']) {
    const trace = replayRequest(scenario, 0);
    assert.equal(isCriticalSpan(trace, 'api'), true);
    assert.equal(isCriticalSpan(trace, 'handler'), trace.criticalPath[1] === 'metadata');
  }
  const after = replayRequest('dependency', 0, true);
  assert.deepEqual(after.events.map(e => [e.eventName, after.spans.find(s => s.spanId === e.spanId).key, e.timestampMs]),
    [['metadata_failed', 'handler', 25], ['overlay_unavailable', 'api', 60]]);
  assert.deepEqual(sampleStationResources('dependency', true), sampleStationResources('dependency'));
});

test('the fast page clears when recent burn reaches the threshold after the fault ends', () => {
  const { threshold } = fastBurn(0, 0);
  const pageAt = minute => [5, 60].every(w => incidentBurn(minute, w) > threshold);
  assert.deepEqual([36, 37, 45, 46, 47].map(pageAt), [false, true, true, true, false]);
  assert.equal(incidentBurn(47, 60), 18);
  assert.equal(incidentBurn(47, 5), threshold);
});
