import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const capstoneDir = new URL('../src/courses/software-performance-engineering/capstone/', import.meta.url);
const runner = fileURLToPath(new URL('station.py', capstoneDir));
const oraclePath = new URL('station-v1.json', capstoneDir);

function python(args) {
  return spawnSync('python3', args, { encoding: 'utf8', timeout: 10_000 });
}

test('both station paths match the independent v1 oracle and replay every event on a fixed schedule', t => {
  const smoke = python([runner, 'scan', 'one-shot', '--repeats', '1', '--details']);
  if (smoke.error?.code === 'ENOENT') {
    t.skip('Python 3 is optional for Fieldbook.');
    return;
  }
  assert.equal(smoke.status, 0, smoke.stderr);
  const oracle = JSON.parse(readFileSync(oraclePath, 'utf8'));
  const expected = [...oracle.before, ...oracle.after].map(probe => probe[2]);
  for (const variant of ['scan', 'index']) {
    for (const mode of ['one-shot', 'replay']) {
      const execution = variant === 'scan' && mode === 'one-shot'
        ? smoke
        : python([runner, variant, mode, '--repeats', '1', '--rate', '1000', '--details']);
      assert.equal(execution.status, 0, execution.stderr);
      const report = JSON.parse(execution.stdout);
      assert.equal(report.fixture, 'station-v1');
      assert.equal(report.initial_records, 20_006);
      assert.equal(report.offered_lookups, 10);
      assert.equal(report.completed_lookups, 10);
      assert.equal(report.verified_lookups, 10);
      assert.equal(report.expected_unknown_tenant, 2);
      assert.equal(report.committed_updates, 4);
      const reads = report.events.filter(event => event.kind === 'lookup');
      assert.deepEqual(reads.map(event => event.result), expected);
      assert.deepEqual(
        report.events.map(event => event.kind),
        [...Array(5).fill('lookup'), ...Array(4).fill('update'), ...Array(5).fill('lookup')],
      );
      assert.equal(report.deadline_misses, reads.filter(event => event.missed_deadline).length);
      assert.equal(report.good_lookups, reads.filter(
        event => event.result[0] === 'ok' && !event.missed_deadline,
      ).length);
      if (mode === 'one-shot') {
        assert.equal(report.good_lookups, 8);
        assert.ok(report.one_shot_total_ms >= report.trace_ms);
      } else {
        assert.deepEqual(report.events.map(event => event.scheduled_ms),
          Array.from({ length: 14 }, (_, index) => index));
        for (const event of report.events) {
          assert.ok(event.response_ms >= event.service_ms);
        }
      }
    }
  }
});

test('the capstone fails a run when its output contradicts the oracle', t => {
  const directory = mkdtempSync(join(tmpdir(), 'fieldbook-station-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const localRunner = join(directory, 'station.py');
  copyFileSync(runner, localRunner);
  const oracle = JSON.parse(readFileSync(oraclePath, 'utf8'));
  oracle.after[0][2][1][0][2] = -1;
  writeFileSync(join(directory, 'station-v1.json'), JSON.stringify(oracle));
  const result = python([localRunner, 'index', 'one-shot', '--repeats', '1']);
  if (result.error?.code === 'ENOENT') {
    t.skip('Python 3 is optional for Fieldbook.');
    return;
  }
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Lookup 9: expected/);
  assert.equal(result.stdout, '');
});
