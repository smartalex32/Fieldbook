import assert from 'node:assert/strict';
import test from 'node:test';
import {
  admissionChecks, checkSnapshot, copiesOn, credentialUse, deployQueue, firstGitopsState, gitopsStep, leadTime, matchAdvisory, noticesFault, pullImage,
  releaseCount, releaseGaps, sampleReleases, scanGate, smallestTestFor, stationOn, weekOfChanges,
} from '../src/courses/devsecops-ci-cd/labs/delivery-models.js';
import { schedulePipeline } from '../src/courses/devsecops-ci-cd/labs/models.js';

test('a new behaviour is visible only when it is installed and switched on', () => {
  assert.deepEqual(stationOn(1, { installed: 0, switchedOn: 2 }), { present: true, visible: false });
  assert.deepEqual(stationOn(2, { installed: 0, switchedOn: 2 }), { present: true, visible: true });
  assert.deepEqual(stationOn(2, { installed: 3, switchedOn: 1 }), { present: false, visible: false });
});

test('only a check that includes commit C sees the unit fault', () => {
  assert.equal(checkSnapshot({ snapshot: 'source', repaired: false }).passes, true);
  for (const snapshot of ['merged', 'train']) {
    assert.equal(checkSnapshot({ snapshot, repaired: false }).result, 0.0125);
    assert.equal(checkSnapshot({ snapshot, repaired: true }).passes, true);
  }
  assert.equal(checkSnapshot({ snapshot: 'source', repaired: true }).result, 125);
});

test('changes wait for the next operator day and Friday’s change waits over the weekend', () => {
  assert.deepEqual(weekOfChanges([1, 3]).map(change => change.waitHours), [28, 4, 28, 4, 100]);
  assert.ok(weekOfChanges(null).every(change => change.waitHours === 0));
  assert.equal(weekOfChanges([3]).at(-1).installedOn, 10);
});

test('starting integration first reaches the critical-path bound on two runners', () => {
  assert.equal(schedulePipeline('dag', 2, 'Integration').elapsed, 14);
  assert.equal(schedulePipeline('dag', 2, 'Unit').elapsed, 15);
  assert.equal(schedulePipeline('dag', 1, 'Integration').elapsed, 23);
});

test('each fault has a smallest test that covers it', () => {
  assert.equal(smallestTestFor('conversion'), 'unit');
  assert.equal(smallestTestFor('time'), 'contract');
  assert.equal(smallestTestFor('screen'), 'whole');
  assert.equal(noticesFault('contract', 'conversion'), false);
});

test('a released file is available only within its retention period', () => {
  const rules = { jobDays: 7, published: true, registryDays: 60 };
  assert.deepEqual(copiesOn(7, rules), { job: true, registry: true });
  assert.deepEqual(copiesOn(60, rules), { job: false, registry: true });
  assert.deepEqual(copiesOn(61, rules), { job: false, registry: false });
  assert.equal(copiesOn(10, { ...rules, published: false }).registry, false);
});

test('a moved tag brings an untested image and a digest does not', () => {
  const request = { by: 'tag', moved: false, platform: 'arm64', armTested: true };
  assert.deepEqual(pullImage(request), { index: 'c3', image: 'b2', tested: true });
  assert.deepEqual(pullImage({ ...request, moved: true }), { index: 'e7', image: 'f5', tested: false });
  assert.equal(pullImage({ ...request, moved: true, by: 'digest' }).tested, true);
  assert.equal(pullImage({ ...request, armTested: false }).tested, false);
  assert.equal(pullImage({ ...request, platform: 'amd64', armTested: false }).tested, true);
});

test('a lock prevents overlap and a second rule keeps the newer version', () => {
  const queue = { olderStart: 12, oneAtATime: false, refuseOlder: false };
  assert.equal(deployQueue(queue).overlap, 4);
  const locked = deployQueue({ ...queue, oneAtATime: true });
  assert.deepEqual([locked.older, locked.overlap, locked.final], [16, 0, 41]);
  assert.equal(deployQueue({ ...queue, oneAtATime: true, refuseOlder: true }).final, 42);
  const early = deployQueue({ olderStart: 7, oneAtATime: true, refuseOlder: true });
  assert.deepEqual([early.newer, early.refused, early.final], [13, false, 42]);
  for (let start = 0; start <= 28; start += 1) assert.equal(deployQueue({ ...queue, olderStart: start, oneAtATime: true }).overlap, 0);
});

test('a copied credential works until the credential ends', () => {
  assert.deepEqual(credentialUse(10), { jobFinishes: true, misuseMinutes: 5 });
  assert.deepEqual(credentialUse(4), { jobFinishes: false, misuseMinutes: 0 });
  assert.equal(credentialUse(Infinity).misuseMinutes, Infinity);
});

test('the controller undoes a change by hand and follows a change in the record', () => {
  const run = events => events.reduce(gitopsStep, firstGitopsState);
  assert.equal(run(['hand']).running, 'A');
  assert.equal(run(['hand', 'check']).running, 'B');
  assert.equal(run(['approve']).running, 'B');
  assert.equal(run(['approve', 'check']).running, 'A');
  assert.equal(run(['hand', 'pause', 'check']).running, 'A');
  assert.equal(run(Array(9).fill('check')).history.length, 6);
});

test('a gate holds for a finding, a missing report and a report about another image', () => {
  assert.deepEqual(scanGate({ source: 'clean', packages: 'finding', running: 'missing' }).map(reason => reason.report), ['packages', 'running']);
  assert.equal(scanGate({ source: 'other' }).length, 1);
  assert.equal(scanGate({ source: 'clean', packages: 'clean', running: 'clean' }).length, 0);
});

test('a list finds only parts within its scope', () => {
  assert.deepEqual(matchAdvisory({ part: 'encoder-lib', version: '2.3', scope: 'image' }).found, ['A']);
  const base = { part: 'base-lib', version: '5.1' };
  assert.deepEqual(matchAdvisory({ ...base, scope: 'build' }), { covered: false, affected: ['A', 'B'], found: [], stations: [] });
  assert.deepEqual(matchAdvisory({ ...base, scope: 'image' }).found, ['A', 'B']);
  assert.equal(matchAdvisory({ part: 'compiler', version: '12', scope: 'image' }).covered, false);
  // The compiler never became part of an image, so no station has to be visited.
  const compiler = matchAdvisory({ part: 'compiler', version: '12', scope: 'build' });
  assert.deepEqual([compiler.found, compiler.stations], [['A', 'B'], []]);
  assert.ok(matchAdvisory({ ...base, scope: 'image' }).stations.length > 0);
});

test('admission needs a genuine record about B from an accepted pair', () => {
  const failed = record => admissionChecks(record).find(check => !check.ok)?.id;
  const good = { altered: false, digest: 'b7e1', builder: 'municipal-release', signer: 'release-bot' };
  assert.equal(failed(good), undefined);
  assert.equal(failed({ ...good, builder: 'preview' }), 'builder');
  assert.equal(failed({ ...good, signer: 'test-bot' }), 'pair');
  assert.equal(failed({ ...good, digest: 'a19c' }), 'digest');
  assert.equal(failed({ ...good, altered: true }), 'signature');
});

test('lead time adds waiting and work and names the largest part', () => {
  assert.deepEqual(leadTime({ review: 50, pipeline: 15, approval: 25 }), { total: 90, longest: ['review'] });
  assert.deepEqual(leadTime({ review: 0, pipeline: 5, approval: 0 }).longest, ['pipeline']);
  assert.deepEqual(leadTime({ review: 25, pipeline: 15, approval: 25 }).longest, ['review', 'approval']);
  // The prompt compares the fastest pipeline with a shorter wait.
  assert.ok(leadTime({ review: 20, pipeline: 15, approval: 25 }).total < leadTime({ review: 50, pipeline: 5, approval: 25 }).total);
});

test('a full sample finds every gap and the latest releases hide the early ones', () => {
  for (const way of ['latest', 'spread']) {
    const all = sampleReleases(releaseCount, way);
    assert.equal(new Set(all.seen).size, releaseCount);
    assert.equal(all.gaps, releaseGaps.length);
    assert.equal(sampleReleases(1, way).gaps, 0);
  }
  assert.equal(sampleReleases(12, 'latest').gaps, 0);
  assert.ok(sampleReleases(12, 'spread').gaps > 0);
});
