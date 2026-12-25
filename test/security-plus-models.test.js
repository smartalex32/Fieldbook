import assert from 'node:assert/strict';
import test from 'node:test';
import { cases } from '../src/courses/security-plus/content/cases.js';
import { caseModelNote, casePrompts } from '../src/courses/security-plus/content/case-prompts.js';
import { examDomains } from '../src/courses/security-plus/content/exam.js';
import {
  accessDecision, accountsMade, affectedAt, alertCounts, assistantOutcome, availability, chainChecks, containment, deviceChecks, drawSample, firewallTime, firstMatch, invoiceState, isYours, joinExport, keptInvoices, latestDecision, layerOutcome, lossScale, patchOrder, recoveryResult, reportMinutes, reportRate, requestTrace, retire, retirementGaps, rightsAfter, safeguardValue, samePairs, signInRules, studyPlan, twoPayments, updateRound, weighActors,
} from '../src/courses/security-plus/labs/case-models.js';

test('every case has one prompt for its model', () => {
  assert.deepEqual(new Set(Object.keys(casePrompts)), new Set(Object.keys(cases)));
  for (const [id, prompt] of Object.entries(casePrompts)) assert.ok(prompt.length > 60 && prompt.length < 260, id);
  assert.ok(caseModelNote.includes('invented'));
});

test('study hours follow the weights and always add up', () => {
  const weights = examDomains.map(domain => domain.weight);
  assert.ok(Math.abs(studyPlan(30, weights)[3] - 8.1) < 1e-9);
  for (const weak of [null, 0, 4]) assert.ok(Math.abs(studyPlan(30, weights, weak).reduce((sum, value) => sum + value, 0) - 30) < 1e-9);
  assert.ok(studyPlan(30, weights, 4)[4] > studyPlan(30, weights)[4]);
});

test('a request stops at its first fault and a missing layer lets the event through', () => {
  assert.deepEqual(requestTrace('certificate').map(step => step.state), ['done', 'done', 'failed', 'unreached', 'unreached']);
  assert.ok(requestTrace('none').every(step => step.state === 'done'));
  assert.equal(layerOutcome('stolen', { factor: true, alert: true, backup: true }), 'factor');
  assert.equal(layerOutcome('stolen', { factor: false, alert: true, backup: true }), 'alert');
  assert.equal(layerOutcome('damaged', { factor: true, alert: true, backup: false }), null);
  assert.equal(latestDecision(120, 40), 80);
});

test('one wrong answer is enough to refuse a certificate', () => {
  const good = { trustedRoot: true, nameMatches: true, inDate: true, revoked: false };
  assert.ok(chainChecks(good).every(check => check.ok));
  for (const change of [{ trustedRoot: false }, { nameMatches: false }, { inDate: false }, { revoked: true }]) {
    assert.equal(chainChecks({ ...good, ...change }).filter(check => !check.ok).length, 1);
  }
});

test('reach and known use change the order of repair', () => {
  assert.deepEqual(patchOrder({}), ['training', 'payroll', 'portal']);
  assert.deepEqual(patchOrder({ useExploited: true }), ['payroll', 'portal', 'training']);
  assert.equal(patchOrder({ useReach: true, useExploited: true })[0], 'portal');
  assert.deepEqual(weighActors(['task', 'own']).filter(item => !item.against).map(item => item.actor), ['mistake']);
  const left = found => weighActors(found).filter(item => !item.against).length;
  assert.deepEqual([left(['device']), left(['device', 'weeks'])], [3, 2]);
});

test('two payments overdraw the balance only while the second check is early', () => {
  assert.equal(twoPayments(1, false).end, -60);
  assert.equal(twoPayments(2, false).end, -60);
  assert.equal(twoPayments(3, false).end, 20);
  assert.equal(twoPayments(1, true).end, 20);
});

test('spraying stays below the limit of one account and is seen by counting accounts', () => {
  const quiet = signInRules('spraying', 5, false);
  assert.ok(!quiet.locked.some(Boolean) && !quiet.manyAccounts);
  assert.ok(signInRules('spraying', 5, true).manyAccounts);
  assert.ok(signInRules('forgotten', 2, true).locked.some(Boolean));
  assert.ok(!signInRules('forgotten', 5, true).manyAccounts);
});

test('taking one right away from the assistant is enough to stop the leak', () => {
  assert.equal(assistantOutcome({ readsCustomers: true, sends: true, approval: false }), 'leak');
  assert.equal(assistantOutcome({ readsCustomers: false, sends: true, approval: false }), 'empty');
  assert.equal(assistantOutcome({ readsCustomers: true, sends: false, approval: false }), 'draft');
  assert.equal(assistantOutcome({ readsCustomers: true, sends: true, approval: true }), 'waits');
});

test('data stays yours in every service, and the device decides about access', () => {
  for (const service of ['site', 'rented', 'serverless', 'ready']) assert.ok(isYours(service, 'data'));
  assert.ok(isYours('rented', 'system') && !isYours('serverless', 'system') && !isYours('ready', 'application'));
  assert.equal(accessDecision('payroll', 'managed'), 'open');
  assert.equal(accessDecision('payroll', 'outdated'), 'update');
  assert.equal(accessDecision('help', 'managed'), 'refused');
});

test('masked numbers join different cards, tokens and hashes do not', () => {
  assert.equal(samePairs('masked').filter(pair => !pair.true).length, 2);
  for (const form of ['token', 'hash', 'original']) assert.deepEqual(samePairs(form).map(pair => pair.true), [true]);
});

test('lost data depends on the backups and lost time on the restore', () => {
  assert.equal(recoveryResult(4, 3).lost.toFixed(3), '1.667');
  assert.equal(recoveryResult(1, 3).lost.toFixed(3), '0.667');
  assert.equal(recoveryResult(1, 5).down, 5);
  for (const every of [0.25, 1, 4, 24]) {
    const { lost } = recoveryResult(every, 3);
    assert.ok(lost > 0 && lost <= every, `every ${every} h`);
  }
});

test('the first firewall rule that fits decides', () => {
  const admin = { from: 'admin', port: 22 };
  assert.deepEqual(firstMatch(['office', 'block', 'admin', 'rest'], admin), { index: 1, allow: false });
  assert.deepEqual(firstMatch(['office', 'admin', 'block', 'rest'], admin), { index: 1, allow: true });
  for (const order of [['office', 'block', 'admin', 'rest'], ['office', 'admin', 'block', 'rest']]) {
    assert.equal(firstMatch(order, { from: 'stranger', port: 22 }).allow, false);
    assert.equal(firstMatch(order, { from: 'office', port: 443 }).allow, true);
    assert.equal(firstMatch(order, { from: 'customer', port: 443 }).index, 3);
  }
});

test('asset, update and access work leaves the gaps that the drawings show', () => {
  assert.deepEqual(retirementGaps({ copied: true, closed: true, wiped: true, listed: true }), []);
  assert.deepEqual(retirementGaps({ closed: true, wiped: true, listed: true, lost: true }), ['records']);
  let work = retire({}, 'wiped', true);
  for (const [step, value] of [['copied', true], ['wiped', false], ['closed', true], ['listed', true], ['wiped', true]]) work = retire(work, step, value);
  assert.deepEqual(retirementGaps(work), ['records'], 'a late copy brings nothing back');
  assert.equal(retire(retire({}, 'copied', true), 'wiped', true).lost, false);
  const first = updateRound(1);
  assert.equal(first.filter(server => server.installed).length, 7);
  assert.equal(first.filter(server => server.fixed).length, 6);
  assert.ok(updateRound(3).every(server => server.installed && server.fixed));
  assert.ok(rightsAfter(2, false).conflict && !rightsAfter(2, true).conflict && !rightsAfter(1, false).conflict);
  assert.equal(accountsMade(3, false), 4);
  assert.equal(accountsMade(3, true), 1);
});

test('a lower limit finds more incidents and more harmless events', () => {
  assert.deepEqual(alertCounts(6), { tp: 3, fp: 2, fn: 1, precision: 0.6, recall: 0.75 });
  assert.deepEqual([alertCounts(5).fn, alertCounts(5).fp], [0, 3]);
  assert.ok(alertCounts(5).precision < alertCounts(6).precision);
  assert.equal(alertCounts(8).precision, 1);
  assert.equal(alertCounts(10).precision, null);
});

test('the spread doubles every ten minutes and a wrong clock changes the order', () => {
  assert.deepEqual([0, 9, 10, 20, 40, 50].map(affectedAt), [1, 1, 2, 4, 16, 16]);
  assert.equal(containment(20, 'affected').working, 12);
  assert.equal(containment(20, 'all').working, 0);
  assert.deepEqual([0, 20, 23, 26, 27, 30].map(offset => firewallTime(offset).place), ['before', 'withSignIn', 'between', 'between', 'withRequest', 'after']);
});

test('governance examples give the numbers in their prompts', () => {
  assert.deepEqual(deviceChecks({ encrypted: true, lock: 5, update: 20 }).filter(check => !check.ok).map(check => check.id), ['update']);
  const saving = safeguardValue({ factor: 0.25, rate: 0.5, cost: 12000 });
  assert.deepEqual([saving.single, saving.before, saving.after, saving.benefit], [50000, 25000, 10000, 3000]);
  assert.ok(safeguardValue({ factor: 0.25, rate: 0.3, cost: 12000 }).benefit < 0);
  assert.equal(safeguardValue({ factor: 0.25, rate: 0.4, cost: 12000 }).benefit, 0);
  assert.deepEqual([0.5, 0.4, 0.3].map(rate => lossScale(200000 * 0.25 * rate)), [30000, 30000, 30000]);
  assert.equal(lossScale(200000 * 3), 600000);
  assert.equal(availability(18, 6).counted, 2);
  assert.equal(availability(1, 6).supplier, 1);
  assert.ok(availability(10, 6).supplier < availability(10, 6).user);
  assert.deepEqual([[2025, true], [2025, false], [2027, true]].map(([year, hold]) => invoiceState(keptInvoices[1], year, hold)), ['held', 'destroyed', 'destroyed']);
});

test('samples, reports and joins say only what their records allow', () => {
  assert.deepEqual(drawSample(8, false).units, ['north']);
  assert.equal(drawSample(8, true).units.length, 4);
  const allFound = spread => Array.from({ length: 41 }, (_, count) => count).find(count => drawSample(count, spread).found.length === 4);
  assert.deepEqual([allFound(true), allFound(false)], [26, 39]);
  assert.deepEqual([drawSample(8, false).found.length, drawSample(8, true).found.length], [0, 2]);
  assert.equal(reportRate(480, false).rate, 0.25);
  assert.equal(reportMinutes.at(-1), 299);
  assert.equal(reportRate(480, true).reports, 57);
  assert.equal(reportRate(60, true).repeats, 3);
  assert.deepEqual(['time', 'address', 'session'].map(field => joinExport(field).length), [3, 2, 1]);
});
