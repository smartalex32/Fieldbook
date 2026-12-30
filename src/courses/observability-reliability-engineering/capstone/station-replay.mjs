import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { replay, sampleStationResources, scenarios } from './station-model.mjs';

const [, , scenario, mode = 'before'] = process.argv;
if (!Object.hasOwn(scenarios, scenario) || !['before', 'after'].includes(mode)) {
  console.error('Usage: node station-replay.mjs <baseline|cpu|memory|network|database|dependency> [before|after]');
  process.exitCode = 1;
} else {
  const oracle = JSON.parse(await readFile(new URL('./station-oracle-v1.json', import.meta.url), 'utf8'));
  assert.equal(oracle.version, 1);
  const mitigated = mode === 'after';
  const { requests, ...summary } = replay(scenario, mitigated);
  const resourceSamples = sampleStationResources(scenario, mitigated);
  assert.deepEqual(summary, oracle[mode][scenario]);
  assert.equal(resourceSamples.length, requests.length);
  for (const [index, request] of requests.entries()) {
    const station = index % 2 === 0 ? 'north' : 'south';
    const profile = index % 5 === 0
      ? (mitigated ? oracle.affectedAfter : oracle.affectedBefore)[scenario]
      : undefined;
    const expected = { ...oracle.normal, ...profile };
    const evidence = { ...oracle.normal.evidence, ...profile?.evidence };
    const traceId = (index + 1).toString(16).padStart(32, '0');
    const span = request.spans.find(item => item.spanId === request.event.spanId);
    assert.equal(request.traceId, traceId);
    assert.equal(request.station, station);
    assert.equal(request.startMs, index * 400);
    assert.equal(request.status, expected.status);
    assert.equal(request.elapsedMs, expected.elapsedMs);
    assert.equal(request.degraded, expected.degraded);
    assert.deepEqual(request.reading, expected.status === 200 ? oracle.readings[station] : null);
    assert.deepEqual(request.evidence, evidence);
    assert.equal(request.event.traceId, traceId);
    assert.equal(request.event.eventName, expected.event);
    assert.equal(span?.key, expected.eventSpan);
    assert.equal(request.event.timestampMs, request.startMs + span.start + span.duration);
    if (expected.degraded) {
      const handler = request.spans.find(item => item.key === 'handler');
      assert.equal(request.events[0].eventName, 'metadata_failed');
      assert.equal(request.events[0].spanId, handler.spanId);
      assert.equal(request.events[0].timestampMs, request.startMs + handler.start + handler.duration);
    }
    assert.deepEqual(resourceSamples[index], {
      windowStartMs: index * 400,
      windowEndMs: (index + 1) * 400,
      resources: {
        'readings-api': { cpuTimeMs: evidence.cpuMs, gcPauseMs: evidence.pauseMs, residentMiB: evidence.residentMiB },
        'readings-db': { rowsExamined: evidence.rowsExamined },
        'metadata-client': { transportWaitMs: evidence.transportMs },
        'station-metadata': { failedCalls: expected.status === 503 || expected.degraded ? 1 : 0 },
      },
    });
  }
  console.log(JSON.stringify({
    oracleVersion: oracle.version,
    scenario, mode, ...summary,
    examples: [requests[0], requests[1]],
    resourceSamples,
  }, null, 2));
}
