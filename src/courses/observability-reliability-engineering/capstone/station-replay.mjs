import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { replay, scenarios } from './station-model.mjs';

const [, , scenario, mode = 'before'] = process.argv;
if (!Object.hasOwn(scenarios, scenario) || !['before', 'after'].includes(mode)) {
  console.error('Usage: node station-replay.mjs <baseline|cpu|memory|network|database|dependency> [before|after]');
  process.exitCode = 1;
} else {
  const oracle = JSON.parse(await readFile(new URL('./station-oracle-v1.json', import.meta.url), 'utf8'));
  assert.equal(oracle.version, 1);
  const { requests, ...summary } = replay(scenario, mode === 'after');
  assert.deepEqual(summary, oracle[mode][scenario]);
  for (const request of requests) {
    const expected = request.status === 200 ? oracle.readings[request.station] : null;
    assert.deepEqual(request.reading, expected, 'Station values and freshness for trace ' + request.traceId);
  }
  console.log(JSON.stringify({
    oracleVersion: oracle.version,
    scenario, mode, ...summary,
    examples: [requests[0], requests[1]],
  }, null, 2));
}
