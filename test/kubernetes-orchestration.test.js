import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import course from '../src/courses/kubernetes-orchestration/course.js';
import containerization from '../src/courses/containerization/course.js';
import cloud from '../src/courses/infrastructure-cloud-architecture/course.js';
import { placePod, traceRequest } from '../src/courses/kubernetes-orchestration/labs/topology.js';
import { advanceRollout, appendStep, reconcile, replicaCounts, startReconciliation, startRollout } from '../src/courses/kubernetes-orchestration/labs/steps.js';
import { advanceRecovery, startRecovery } from '../src/courses/kubernetes-orchestration/labs/recovery.js';
import { cedarReleases, cedarRequest, cedarRestore } from '../src/courses/kubernetes-orchestration/cedar.js';
import { learningRecordKey, readLearningRecords, scoreAssessment } from '../src/learning.js';

test('the course follows the planned order, preparation, media and assessment targets', () => {
  const plan = readFileSync(new URL('../docs/kubernetes-orchestration-course-plan.md', import.meta.url), 'utf8');
  const outline = plan.split('## Outline')[1].split('## Labs')[0];
  const entries = [...outline.matchAll(/^\| `([a-z-]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)];
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const labIds = new Set();
  const ids = new Set();
  assert.equal(course.id, 'kubernetes-orchestration');
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(lessons.length, 30);
  assert.deepEqual(entries.map(row => row[1]), lessons.map(lesson => lesson.id));

  const keyCounts = [0, 0, 0];
  for (const unit of units) {
    const [introduction] = unit.lessons;
    assert.equal(introduction.intro, true);
    assert.ok(unit.lessons.find(lesson => !lesson.intro).prerequisites.includes(introduction.id));
    assert.equal(unit.assessment.questions.length, 3);
    for (const question of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === question.lessonId), question.id);
      assert.equal(question.choices.length, 3);
      keyCounts[question.correct]++;
    }
  }

  for (const [index, lesson] of lessons.entries()) {
    const [, id, description, preparation, media] = entries[index];
    assert.equal(Boolean(lesson.intro), /, (intro|bridge)\)/.test(description), id);
    assert.equal(lesson.minutes, Number(description.match(/\((\d+)/)[1]), id);
    const expectedPreparation = preparation.trim() === 'Entry skills' ? [] : preparation.trim().split(', ');
    assert.deepEqual(lesson.prerequisites ?? [], expectedPreparation, id);
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(ids.has(prerequisite), prerequisite);
    ids.add(id);
    assert.ok(lesson.sources.every(source => source.label && source.url.startsWith('https://')));
    if (lesson.intro) {
      assert.deepEqual(lesson.questions, []);
      assert.equal(lesson.examples, undefined);
      assert.equal(lesson.lab, undefined);
    } else {
      assert.ok(lesson.examples.length >= 1 && lesson.questions.length >= 2, id);
    }
    assert.equal(lesson.illustration, true, id);
    assert.ok(lesson.concepts.some(c => c.title === lesson.figureAfter));
    for (const key of Object.keys(lesson.conceptFigures)) assert.ok(lesson.concepts.some(c => c.title === key), key);
    if (lesson.lab) {
      labIds.add(lesson.lab);
      assert.ok(lesson.labPrompt && course.labs[lesson.lab], id);
    }
  }

  assert.deepEqual(labIds, new Set(Object.keys(course.labs)));
  const visualPlan = readFileSync(new URL('../docs/kubernetes-orchestration-visual-plan.md', import.meta.url), 'utf8');
  const plannedFigures = [...visualPlan.matchAll(/^- (?:Keep|Replace|Add) .([a-z-]+). after /gm)].map(match => match[1]);
  const drawings = lessons.flatMap(l => [l.mainFigure, ...Object.values(l.conceptFigures)].flat());
  const additions = ['context-scope', 'filter-score', 'reclaim-disc', 'request-deletion', 'separate-backups', 'repair-comparison'];
  assert.deepEqual(drawings.filter(id => !additions.includes(id)), plannedFigures);
  assert.deepEqual(drawings.filter(id => additions.includes(id)), additions);
  assert.equal(labIds.size, 16);
  const coverage = plan.split('## Coverage map')[1].split('## Outline')[0];
  for (const match of coverage.matchAll(/`([a-z-]+)`/g)) assert.ok(ids.has(match[1]), match[1]);
  for (const question of course.capstone.questions) {
    assert.ok(ids.has(question.lessonId));
    keyCounts[question.correct]++;
  }
  for (const question of lessons.find(lesson => lesson.knowledgeCheck).knowledgeCheck.questions) keyCounts[question.correct]++;
  assert.deepEqual(keyCounts, [9, 9, 9]);
  assert.equal(lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), 373);
  assert.equal(course.overview.minutes, 413);

  const published = new Map([containerization, cloud].map(preparationCourse => [
    preparationCourse.id,
    new Set(preparationCourse.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons.map(lesson => lesson.id)))),
  ]));
  for (const lesson of lessons) {
    for (const match of (lesson.relevance ?? '').matchAll(/\(#course\/([^/]+)\/([^)]+)\)/g)) {
      assert.ok(published.get(match[1])?.has(match[2]), match[0]);
    }
  }
  for (const [preparationCourse, lessonIds] of [
    [containerization, ['what-is-a-container', 'registry-and-platforms']],
    [cloud, ['cloud-network-topology', 'ha-and-failure-domains', 'infrastructure-as-code', 'recovery-objectives']],
  ]) {
    for (const id of lessonIds) assert.ok(published.get(preparationCourse.id).has(id), id);
  }
});

test('node ledger reconciles resource quantities and explains exact-fit and Pending cases', () => {
  const initial = placePod({ cpu: 500, memory: 512, location: 'any' });
  assert.equal(initial.selected, 'East');
  assert.equal(initial.totalSpareCpu, 1250);
  assert.deepEqual(initial.nodes.map(node => [node.spareCpu, node.spareMemory, node.exclusions]), [
    [750, 768, []], [500, 1024, []],
  ]);
  const exact = placePod({ cpu: 500, memory: 1024, location: 'any' });
  assert.equal(exact.selected, 'West');
  const blocked = placePod({ cpu: 750, memory: 512, location: 'West' });
  assert.equal(blocked.selected, null);
  assert.deepEqual(blocked.nodes.map(node => node.exclusions), [
    ['Required location differs.'], ['CPU short by 250 mCPU.'],
  ]);
  const limit = placePod({ cpu: 1500, memory: 1536, location: 'any' });
  assert.deepEqual(limit.nodes.map(node => node.exclusions), [
    ['CPU short by 750 mCPU.', 'Memory short by 768 MiB.'],
    ['CPU short by 1000 mCPU.', 'Memory short by 512 MiB.'],
  ]);
});

test('both backend configuration faults preserve DNS and cause the same forwarding failure', () => {
  const healthy = traceRequest({ selectorMatches: true, podsReady: true });
  const mismatch = traceRequest({ selectorMatches: false, podsReady: true });
  const notReady = traceRequest({ selectorMatches: true, podsReady: false });
  assert.deepEqual([healthy.matched, healthy.ready, healthy.firstFailedCheck], [2, 2, null]);
  assert.deepEqual([mismatch.matched, mismatch.ready, mismatch.firstFailedCheck], [0, 0, 'Service selector match']);
  assert.deepEqual([notReady.matched, notReady.ready, notReady.firstFailedCheck], [2, 0, 'Endpoint readiness']);
  assert.deepEqual(healthy.path.slice(0, 2), mismatch.path.slice(0, 2));
  assert.deepEqual(mismatch.path, notReady.path);
  assert.deepEqual(healthy.path.map(([stage]) => stage), [
    'Cluster DNS', 'Service address and port 80', 'Eligible backend', 'Pod listener on port 8080',
  ]);
  assert.match(mismatch.path[2][1], /Forwarding fails/);
  assert.notDeepEqual(mismatch.configuration, notReady.configuration);
});

test('replicas pass through placement and startup and stop advancing during loss of API', () => {
  let state = startReconciliation();
  const actual = [];
  for (const reachable of [true, false, true, true, true, true]) {
    state = reconcile(state, reachable);
    actual.push([state.stage, state.available]);
  }
  assert.deepEqual(actual, [
    ['created', 2], ['created', 2], ['assigned', 2], ['running', 2], ['available', 3], ['available', 3],
  ]);
  const alreadyConverged = reconcile(startReconciliation(2), true);
  assert.equal(alreadyConverged.stage, 'missing');
  assert.match(alreadyConverged.event, /No action/);
});

function rolloutTrace(options, steps) {
  const trace = [startRollout()];
  for (let index = 0; index < steps; index++) trace.push(advanceRollout(trace.at(-1), options));
  return trace;
}

test('rollout witness satisfies the availability floor and ends with three available v2 copies', () => {
  const trace = rolloutTrace({ spare: 1, unavailable: 0, passesReadiness: true }, 13);
  assert.deepEqual(trace.slice(0, 5).map(state => [state.old, state.updated, state.candidate, state.available]), [
    [3, 0, null, 3], [3, 0, 'Pending', 3], [3, 0, 'Assigned', 3], [3, 1, null, 4], [2, 1, null, 3],
  ]);
  assert.ok(trace.every(state => state.available >= 3 && state.available <= 4));
  assert.deepEqual([trace.at(-1).old, trace.at(-1).updated, trace.at(-1).available], [0, 3, 3]);
  assert.match(trace.at(-1).event, /Rollout complete/);
});

test('rollout distinguishes an unscheduled surge Pod, an unready surge Pod, and floor relaxation', () => {
  const constrained = rolloutTrace({ spare: 0, unavailable: 0, passesReadiness: true }, 4);
  const unready = rolloutTrace({ spare: 1, unavailable: 0, passesReadiness: false }, 4);
  const relaxed = rolloutTrace({ spare: 0, unavailable: 1, passesReadiness: true }, 13);
  const relaxedUnready = rolloutTrace({ spare: 1, unavailable: 1, passesReadiness: false }, 5);
  assert.equal(constrained.at(-1).candidate, 'Pending');
  assert.match(constrained.at(-1).event, /Blocked by placement/);
  assert.equal(unready.at(-1).candidate, 'Unready');
  assert.match(unready.at(-1).event, /Blocked by readiness/);
  assert.equal(unready.at(-1).available, 3);
  assert.match(relaxed[2].event, /freeing a slot/);
  assert.deepEqual(relaxed.slice(0, 5).map(state => state.available), [3, 3, 2, 2, 3]);
  assert.deepEqual([relaxed.at(-1).old, relaxed.at(-1).updated], [0, 3]);
  assert.deepEqual([relaxedUnready.at(-1).old, relaxedUnready.at(-1).candidate, relaxedUnready.at(-1).available], [2, 'Unready', 2]);
  for (const passesReadiness of [false, true]) {
    const withRoom = rolloutTrace({ spare: 1, unavailable: 1, passesReadiness }, 12);
    assert.doesNotMatch(withRoom[2].event, /freeing a slot/);
    assert.deepEqual(withRoom.slice(0, 4).map(s => s.available), [3, 3, 2, 2]);
    assert.equal(withRoom.at(-1).updated, passesReadiness ? 3 : 0);
  }
});

test('each repair changes the expected revision or placement and verifies a separate response', () => {
  for (const [fault, evidence, incorrect, correct, initialRevision, repairedRevision, endpointAddresses] of [
    ['release', /Readiness check fails/, 'capacity', 'revert', cedarReleases.release, cedarReleases.revert, [31, 32, 33]],
    ['worker', /250 mCPU and 256 MiB.*no eligible capacity/, 'revert', 'capacity', cedarReleases.baseline, cedarReleases.baseline, [11, 14, 15]],
  ]) {
    const initial = startRecovery(fault);
    const observed = advanceRecovery(initial, incorrect);
    const stalled = advanceRecovery(observed, incorrect);
    const repaired = advanceRecovery(stalled, correct);
    const verified = advanceRecovery(repaired, correct);
    assert.match(observed.event, evidence);
    assert.match(stalled.event, /Still blocked/);
    assert.equal(stalled.attempt, incorrect);
    assert.equal(repaired.attempt, correct);
    if (fault === 'release') assert.match(observed.event, /setting added in v2/);
    else assert.deepEqual(stalled.room, { cpu: 250, memory: 256, needCpu: 500, needMemory: 512 });
    assert.deepEqual([stalled.available, stalled.response, stalled.release], [2, null, initialRevision]);
    assert.deepEqual([repaired.available, repaired.response, repaired.release], [3, null, repairedRevision]);
    assert.deepEqual(repaired.endpoints.map(endpoint => endpoint.address), endpointAddresses.map(ip => `192.0.2.${ip}:8080`));
    assert.ok(repaired.endpoints.every(endpoint => endpoint.ready));
    assert.deepEqual(verified.response, {
      status: cedarRequest.status, record: cedarRequest.record, index: cedarRequest.index,
      backend: repaired.endpoints.at(-1).address, passed: true,
    });
    assert.equal(advanceRecovery(verified, incorrect), verified);
    const rejected = advanceRecovery(repaired, correct, 'stale');
    assert.equal(rejected.available, 3);
    assert.equal(rejected.response.status, 200);
    assert.equal(rejected.response.index, 'index-041');
    assert.equal(rejected.response.passed, false);
    assert.match(rejected.event, /Withhold recovery acceptance/);
  }
  assert.equal(cedarReleases.revert.image, cedarReleases.baseline.image);
  assert.notEqual(cedarReleases.release.image, cedarReleases.baseline.image);
  assert.match(startRecovery('worker').event, /West is lost with Catalogue B and C/);
});

test('the independent restore witness meets its data-age bound and records verification time', () => {
  const difference = (after, before) => (Date.parse(after) - Date.parse(before)) / 60_000;
  const age = difference(cedarRestore.failure, cedarRestore.point);
  assert.equal(age, 7);
  assert.ok(age <= cedarRestore.maxAgeMinutes);
  assert.equal(difference(cedarRestore.verified, cedarRestore.failure), 11);
  const reject = course.capstone.questions.find(question => question.id === 'check-backup-bound');
  assert.equal(reject.correct, 2);
  assert.match(reject.explanation, /12 min/);
});

test('only the credential grading revision invalidates earlier course scores', () => {
  const units = course.curriculum.flatMap(group => group.units);
  const lessons = units.flatMap(unit => unit.lessons);
  const assessments = [...units.map(unit => unit.assessment), ...lessons.flatMap(lesson => lesson.knowledgeCheck ?? []), course.capstone];
  const defensiveId = 'check-defensive-boundaries';
  assert.deepEqual(assessments.filter(assessment => (assessment.revision ?? 1) !== 1).map(assessment => [assessment.id, assessment.revision]), [[defensiveId, 2]]);
  const scores = Object.fromEntries(assessments.map(({ id, questions }) => [id, { correct: questions.length, total: questions.length, revision: 1 }]));
  const records = readLearningRecords({ getItem: key => key === learningRecordKey ? JSON.stringify({
    [course.id]: { lastLesson: 'deliver-settings-and-secrets', scores },
  }) : null }, [{ ...course, assessments: new Map(assessments.map(assessment => [assessment.id, assessment])), lessonsById: new Map(lessons.map(lesson => [lesson.id, lesson])) }]);
  assert.equal(records[course.id].lastLesson, 'deliver-settings-and-secrets');
  assert.deepEqual(Object.keys(records[course.id].scores), Object.keys(scores).filter(id => id !== defensiveId));
  assert.equal(scoreAssessment(course.capstone.questions, Object.fromEntries(course.capstone.questions.map(q => [q.id, q.correct]))), 6);
});

test('created Pods count towards existence before availability', () => {
  const start = startReconciliation();
  assert.deepEqual(replicaCounts(start), { existing: 2, missing: 1, shortfall: 1 });
  assert.deepEqual(replicaCounts(reconcile(start, true)), { existing: 3, missing: 0, shortfall: 1 });
  assert.deepEqual(replicaCounts(startReconciliation(2)), { existing: 2, missing: 0, shortfall: 0 });
});

test('held and finished traces retain their evidence until the next distinct event', () => {
  for (const [spare, passesReadiness, end] of [[0, true, 2], [1, false, 3], [2, false, 3], [1, true, 13]]) {
    const advance = state => advanceRollout(state, { spare, unavailable: 0, passesReadiness });
    let trace = [{ ...startRollout(), index: 0 }];
    for (let i = 0; i < 24; i++) trace = appendStep(trace, advance);
    assert.equal(trace[0].index, 0);
    assert.equal(trace.at(-1).index, end);
    if (passesReadiness && spare) assert.equal(trace[12].updated, 3);
  }
  const paused = state => reconcile(state, false);
  const resume = state => reconcile(state, true);
  const held = appendStep([{ ...startReconciliation(2), index: 0 }], paused);
  assert.equal(appendStep(held, paused), held);
  const matched = appendStep(held, resume);
  assert.match(matched.at(-1).event, /No action/);
  assert.equal(appendStep(matched, resume), matched);
});

import { backup, bookedRoom, connections, decision, matchSet, readerHistory, recommend, rehearsal, rotate, storage, sync, voters, writes } from '../src/courses/kubernetes-orchestration/labs/cases.js';

test('Cedar matching, handoffs and CPU bookings measure distinct states', () => {
  for (const [app, tier, count] of [['cedar', 'web', 1], ['cedar', 'any', 2], ['oak', 'worker', 0]]) {
    assert.equal(matchSet(app, tier).filter(pod => pod.matches).length, count);
  }
  assert.deepEqual(readerHistory(), [[2,2,2,2], [3,2,2,2], [3,3,2,2], [3,3,3,2], [3,3,3,3]]);
  for (const use of [0, 200, 2000]) assert.equal(bookedRoom(1400, use).remaining, -150);
  assert.equal(bookedRoom(1250, 0).remaining, 0);
  assert.deepEqual([400, 425, 429].map(use => recommend(use, 60, 5).capped), [4, 5, 5]);
  assert.equal(recommend(425, 60, 5).exact, 4.25);
  assert.equal(recommend(429, 60, 5).exact, 4.25);
  assert.equal(recommend(429, 60, 3).percent, 85);
  assert.equal(recommend(600, 40, 8).raw, 9);
  assert.equal(recommend(600, 40, 8).capped, 8);
});

test('Cedar checks placement, credentials and both ends of each connection', () => {
  assert.equal(storage('West', false, 40).fits, false);
  for (const reader of ['West','East']) {
    for (const oldSize of [10,20,40]) {
      assert.deepEqual(storage(reader, true, oldSize), { zone: reader, oldSize, size: 10, reader, fits: true, empty: true });
    }
  }
  assert.equal(storage('East', false, 9).fits, false);
  for (let count=0; count<=3; count++) {
    assert.equal(rotate(count, false).passing, count);
    assert.equal(rotate(count, true).passing, 3);
  }
  for (const [exit, entry, expected] of [[true,'Backup only',['Entry','Passed']], [true,'Both',['Passed','Passed']],
    [false,'Both',['Exit','Passed']], [false,'Neither',['Exit','Entry']]]) {
    assert.deepEqual(connections(exit, entry).map(row => row.stop), expected);
  }
});

test('repeated delivery can undo scaling, a retry reuses work and sync alone cannot prove health', () => {
  assert.deepEqual(writes(true, 3, 4), [3,4,3,4]);
  assert.deepEqual(writes(false, 3, 4), [3,4,4,4]);
  assert.deepEqual(writes(true, 3, 3), [3,3,3,3]);
  for (const stop of ['Before copy','After copy','After status']) {
    const result=backup(stop, false);
    assert.equal(result.retained+result.created,1);
    assert.equal(result.verified,false);
    assert.equal(result.recorded,stop==='After status');
  }
  assert.equal(sync('b',false,true).candidate,null);
  assert.equal(sync('c',false,true).live,'b');
  assert.equal(sync('b',false,true).live,'a');
  assert.equal(sync('b',true,false).candidate,false);
  assert.equal(sync('c',true,true).live,'c');
});

test('rack failures, rollout steps and the independent Cedar sign-off checks', () => {
  assert.equal(voters(false,1).live,2);
  assert.equal(voters(true,1).majority,false);
  assert.equal(voters(true,2).live,2);
  assert.equal(rehearsal(true).map(s=>s.available).join(''),'3334333433343');
  assert.equal(rehearsal(false).at(-1).candidate,'Unready');
  assert.equal(decision(true,'stale','10:05').fits,1);
  const pass=decision(false,'approved','10:05');
  assert.deepEqual([pass.fits,pass.age,pass.issues],[2,7,[]]);
  assert.deepEqual(decision(true,'absent','10:00').issues,['No sample','Backup too old']);
  assert.deepEqual(decision(true,'stale','10:00').issues,['Wrong reply','Backup too old']);
});
