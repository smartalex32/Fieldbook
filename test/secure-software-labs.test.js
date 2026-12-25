import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countDecision, denialRange, deskChecks, digestOf, exposurePaths, judgeRequest, keepLowBits, logFields, mapBytes, mapCounts,
  orderFindings, outgoingStop, readAsNorth, requirementReport, reviewLog, sessionDay, sessionHistory, surveyValidator, workerReach,
} from '../src/courses/secure-software-engineering/labs/lab-models.js';

test('the requirement report passes with the tenant rule and names the missing denial without it', () => {
  assert.deepEqual(requirementReport(true).map(item => item.passed), [true, true]);
  assert.deepEqual(requirementReport(false).map(item => item.passed), [true, false]);
  assert.equal(readAsNorth('south', true), null);
});

test('the attack tree follows OR and AND for all eight cases', () => {
  for (let bits = 0; bits < 8; bits += 1) {
    const [answerProtected, keptOutOfLog, logRestricted] = [1, 2, 4].map(bit => Boolean(bits & bit));
    const closed = answerProtected && (keptOutOfLog || logRestricted);
    assert.equal(exposurePaths({ answerProtected, keptOutOfLog, logRestricted }).exposed, !closed);
  }
});

test('request and destination controls stop only what they are for', () => {
  assert.equal(judgeRequest({ from: 'dashboard', tokenCheck: true }).accepted, true);
  assert.equal(judgeRequest({ from: 'other', tokenCheck: true }).accepted, false);
  assert.equal(judgeRequest({ from: 'other', tokenCheck: false }).accepted, true);
  assert.equal(outgoingStop({ approved: true, listCheck: true, egressRule: true }), null);
  assert.equal(outgoingStop({ approved: false, listCheck: true, egressRule: true }), 'list');
  assert.equal(outgoingStop({ approved: false, listCheck: false, egressRule: true }), 'egress');
  assert.equal(outgoingStop({ approved: false, listCheck: false, egressRule: false }), null);
});

test('converting first is fooled by exactly the 32 counts above 2^32', () => {
  assert.equal(keepLowBits(2 ** 32 + 8, 32), 8);
  assert.equal(keepLowBits(2 ** 32 - 1, 32), 2 ** 32 - 1);
  const fooled = [];
  for (let count = 2 ** 32 - 8; count <= 2 ** 32 + 48; count += 1) {
    if (countDecision(count, false).fooled) fooled.push(count - 2 ** 32);
    assert.equal(countDecision(count, true).accepted, false);
  }
  assert.deepEqual(fooled, Array.from({ length: 32 }, (_, index) => index + 1));
  assert.equal(countDecision(32, true).accepted, true);
});

test('five fields are the smallest set that answers all log questions', () => {
  const ids = logFields.map(field => field.id);
  let smallest = [];
  for (let bits = 0; bits < 2 ** ids.length; bits += 1) {
    const set = ids.filter((_, index) => bits & (1 << index));
    if (reviewLog(set).answered === 3 && (!smallest.length || set.length < smallest.length)) smallest = set;
  }
  assert.deepEqual(smallest, ['time', 'version', 'action', 'actor', 'reason']);
  assert.deepEqual(reviewLog(ids).risks, ['report', 'token']);
});

test('a session survives pauses up to the idle limit and a copy dies with the server session', () => {
  assert.equal(sessionHistory(90, 'none').endedByIdle, false);
  assert.deepEqual([sessionHistory(75, 'none').endedByIdle, sessionHistory(75, 'none').endsAt], [true, 645 + 75]);
  assert.equal(sessionHistory(105, 'cookie').copyWorks, true);
  // The copy is used at 14:20, and that use restarts the idle limit.
  assert.deepEqual([90, 105, 120].map(idle => sessionHistory(idle, 'none').endsAt), [15 * 60 + 50, 16 * 60 + 5, 16 * 60 + 20]);
  assert.equal(sessionHistory(105, 'server').endsAt, sessionDay.signOut);
  assert.equal(sessionHistory(105, 'server').copyWorks, false);
  for (let idle = 30; idle <= 120; idle += 15) {
    assert.ok(sessionHistory(idle, 'none').endsAt <= sessionDay.login + sessionDay.totalMinutes);
  }
});

test('the token desk stops at the audience or at the object, and leaves later checks open', () => {
  assert.equal(deskChecks('access', 'north').stoppedBy, null);
  assert.equal(deskChecks('access', 'south').stoppedBy, 'object');
  assert.equal(deskChecks('id', 'south').stoppedBy, 'audience');
  assert.deepEqual(deskChecks('id', 'north').checks.map(check => check.ok), [true, true, false, null, null]);
});

test('separate credentials and network rules shrink the reach of the worker', () => {
  const open = options => workerReach(options).filter(target => !target.blocked).map(target => target.id);
  assert.equal(open({ separate: false, network: false }).length, 5);
  assert.deepEqual(open({ separate: true, network: false }), ['queue', 'archive', 'outside']);
  assert.deepEqual(open({ separate: true, network: true }), ['queue', 'archive']);
  assert.deepEqual(open({ separate: false, network: true }), ['queue', 'archive']);
});

test('the toy digest depends on every part and on the order', () => {
  const digests = [['a', 'b', 'c'], ['a', 'b', 'd'], ['b', 'a', 'c'], ['x', 'b', 'c']].map(digestOf);
  assert.equal(new Set(digests).size, 4);
  for (const digest of digests) assert.match(digest, /^[0-9a-f]{6}$/);
});

test('the survey tries every pair and counts the planted faults', () => {
  const [correct, limit, size] = ['correct', 'limit', 'size'].map(surveyValidator);
  assert.equal(correct.tried, mapCounts * mapBytes);
  assert.equal(correct.tried, 4386);
  assert.deepEqual([correct.accepted.length, correct.wrong.length], [32, 0]);
  assert.deepEqual(limit.wrong, [[32, 128]]);
  assert.deepEqual([size.accepted.length, size.wrong.length], [32 * 129, 32 * 128]);
});

test('presence, reach and exploitation come before the score', () => {
  const a = { id: 'A', score: 9.1, present: false, reachable: true, exploited: false };
  const b = { id: 'B', score: 6.4, present: true, reachable: true, exploited: false };
  const order = findings => orderFindings(findings).map(finding => finding.id).join('');
  assert.equal(order([a, b]), 'BA');
  assert.equal(order([{ ...a, present: true }, b]), 'AB');
  assert.equal(order([{ ...a, present: true }, { ...b, exploited: true }]), 'BA');
  assert.equal(order([{ ...a, exploited: true }, b]), 'BA');
});

test('lost events widen the denial rate to the possible range', () => {
  assert.deepEqual(denialRange({ denied: 12, attempts: 40, lost: 0 }), { low: 30, high: 30 });
  const range = denialRange({ denied: 12, attempts: 80, lost: 10 });
  assert.ok(Math.abs(range.low - 15) < 1e-9 && Math.abs(range.high - 27.5) < 1e-9);
  assert.deepEqual(denialRange({ denied: 40, attempts: 40, lost: 10 }), { low: 100, high: 100 });
});

test('the drawn session never pauses for as long as its idle limit', () => {
  const source = readFileSync(new URL('../src/courses/secure-software-engineering/figures/access.jsx', import.meta.url), 'utf8');
  const active = JSON.parse(source.match(/const active = (\[[^\]]+\])/)[1]);
  assert.ok(active.length > 3 && active.slice(1).every((hour, index) => hour - active[index] < 1));
});
