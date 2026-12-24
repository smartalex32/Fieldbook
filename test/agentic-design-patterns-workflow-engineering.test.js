import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import courseDefinition from '../src/courses/agentic-design-patterns-workflow-engineering/course.js';
import { diagrams } from '../src/courses/agentic-design-patterns-workflow-engineering/content/diagrams.js';
import {
  cappedReview, chooseProvider, comparePatterns, fixtureTrace, handoffTokens, integrationDecision, recoverWrite, selectEvidence,
  admitJobs, boardRace, controlRuns, controlTasks, deliverEvents, fixtureMean, followToolRequest, lookupLoop, noteRun, openHandoff, planCases, resumeRun, retrySchedule, reviewRounds,
  routeRequest, runPlan, runReportChain, scheduleChecks, teamRun, traceRun,
} from '../src/courses/agentic-design-patterns-workflow-engineering/labs/models.js';

test('the curriculum follows the source-backed plan and prepares each unit before practice', async () => {
  const plan = await readFile(new URL('../docs/agentic-design-patterns-workflow-engineering-course-plan.md', import.meta.url), 'utf8');
  const course = createCatalog([courseDefinition], { legacyCourseId: courseDefinition.id }).courses[0];
  const plannedIds = plan.split('## Sequence and case')[1].split('## Planned visuals')[0]
    .split('\n').filter(line => line.startsWith('|') && line.includes('`'))
    .map(line => line.split('|')[2].match(/`([a-z-]+)`/)[1]);
  assert.deepEqual(course.lessons.map(lesson => lesson.id), plannedIds);
  for (const { units } of course.curriculum) {
    for (const unit of units) {
      const [reading, firstPractice] = unit.lessons;
      assert.ok(reading.intro);
      assert.equal(reading.questions.length, 0);
      assert.ok(firstPractice.prerequisites.includes(reading.id));
      assert.ok(unit.assessment.questions.length > 1);
    }
  }
  const earlier = new Set();
  for (const lesson of course.lessons) {
    assert.ok(lesson.sources.length >= 1);
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(earlier.has(prerequisite));
    if (!lesson.intro) {
      assert.ok(lesson.examples.length > 0);
      assert.ok(lesson.questions.length > 0);
      assert.ok(lesson.knowledgeCheck);
    }
    earlier.add(lesson.id);
  }
});

test('a router selects one lane, while a failed unit check stops later steps', () => {
  for (const [request, destination] of [
    ['data', 'Fixture review'], ['documentation', 'Source review'], ['uncertain', 'Maintainer triage'],
  ]) {
    const result = routeRequest(request);
    assert.equal(result.destination, destination);
    assert.deepEqual(result.branches.filter(branch => branch.selected).map(branch => branch.request), [request]);
  }
  assert.throws(() => routeRequest('constructor'), RangeError);
  assert.equal(runReportChain({ unit: 'mm' }).accepted, true);
  for (const unit of [null, 'unknown']) {
    const result = runReportChain({ unit });
    assert.equal(result.blockedAt, 'gate');
    assert.equal(result.steps.find(step => step.id === 'format').status, 'Not reached');
  }
});

test('the schedule places the join after the last required result', () => {
  for (const [workers, fixtureSeconds, joinStart, laterBranch] of [
    [2, 6, 6, 'fixture'], [2, 4, 4, 'tie'], [2, 1, 4, 'source'], [1, 6, 10, 'fixture'],
  ]) {
    const schedule = scheduleChecks({ sourceSeconds: 4, fixtureSeconds, joinSeconds: 2, workers });
    assert.equal(schedule.laterBranch, laterBranch);
    assert.equal(schedule.joinStart, joinStart);
    assert.equal(schedule.finish, joinStart + 2);
    const tasks = schedule.lanes.flatMap(lane => lane.segments);
    assert.equal(tasks.find(segment => segment.task === 'fixture').start, workers === 1 ? 4 : 0);
    assert.equal(tasks.find(segment => segment.task === 'join').start, joinStart);
  }
});

test('a join waits for both branches, with no savings when one worker is available', () => {
  assert.deepEqual(comparePatterns({ sourceSeconds: 4, fixtureSeconds: 6, joinSeconds: 2, workers: 2 }), {
    serial: 12, parallel: 8, saved: 4,
  });
  assert.equal(comparePatterns({ sourceSeconds: 4, fixtureSeconds: 6, joinSeconds: 2, workers: 1 }).parallel, 12);
  assert.equal(comparePatterns({ sourceSeconds: 4, fixtureSeconds: 0, joinSeconds: 2, workers: 2 }).saved, 0);
  for (const changes of [{ sourceSeconds: NaN }, { fixtureSeconds: -1 }, { workers: 0 }]) {
    assert.throws(() => comparePatterns({ sourceSeconds: 4, fixtureSeconds: 6, joinSeconds: 2, workers: 2, ...changes }), RangeError);
  }
});

test('only failed reviews reach the next round and the last failure stays unverified', () => {
  const review = reviewRounds({ passProbability: 0.6, rounds: 3 });
  const thousandths = value => Math.round(value * 1000);
  assert.deepEqual(review.rows.map(row => thousandths(row.reach)), [1000, 400, 160]);
  assert.deepEqual(review.rows.map(row => thousandths(row.pass)), [600, 240, 96]);
  assert.equal(thousandths(review.stoppedAtCap), 64);
  assert.equal(reviewRounds({ passProbability: 0, rounds: 5 }).stoppedAtCap, 1);
  assert.equal(reviewRounds({ passProbability: 1, rounds: 5 }).rows[1].reach, 0);
});

test('a bounded review loop models independent attempts and handles certain and impossible success', () => {
  const result = cappedReview({ passProbability: 0.6, rounds: 3 });
  assert.ok(Math.abs(result.success - 0.936) < 1e-12);
  assert.ok(Math.abs(result.expectedRounds - 1.56) < 1e-12);
  assert.deepEqual(cappedReview({ passProbability: 0.6, rounds: 1 }), { expectedRounds: 1, success: 0.6 });
  assert.deepEqual(cappedReview({ passProbability: 0, rounds: 3 }), { expectedRounds: 3, success: 0 });
  assert.deepEqual(cappedReview({ passProbability: 1, rounds: 3 }), { expectedRounds: 1, success: 1 });
  assert.throws(() => cappedReview({ passProbability: 2, rounds: 3 }), RangeError);
});

test('context selection enforces exact fits, preserves order and reports overage before evidence', () => {
  const passages = [{ tokens: 310 }, { tokens: 190 }, { tokens: 80 }];
  let result = selectEvidence({ windowTokens: 1000, reservedTokens: 500, passages });
  assert.equal(result.available, 500);
  assert.deepEqual(result.selected, passages.slice(0, 2));
  assert.equal(result.remaining, 0);
  result = selectEvidence({ windowTokens: 1000, reservedTokens: 580, passages });
  assert.deepEqual(result.selected, [passages[0], passages[2]]);
  assert.deepEqual(result.withheld, [passages[1]]);
  assert.equal(result.remaining, 30);
  result = selectEvidence({ windowTokens: 400, reservedTokens: 500, passages });
  assert.equal(result.overage, 100);
  assert.deepEqual(result.selected, []);
  assert.deepEqual(selectEvidence({ windowTokens: 1, reservedTokens: 2, passages: [{ tokens: 0 }] }).selected, []);
  assert.throws(() => selectEvidence({ windowTokens: 1, reservedTokens: 0, passages: [{ tokens: -1 }] }), RangeError);
  assert.equal(handoffTokens({ turns: 3, fullTranscript: true }), 420);
  assert.equal(handoffTokens({ turns: 3, fullTranscript: false }), 60);
  assert.equal(handoffTokens({ turns: 0, fullTranscript: false }), 0);
});

test('the interrupted workflow preserves one effect only with a stable repeated key', () => {
  const stable = { lostAcknowledgement: true, stableKey: true, retryAllowed: true };
  assert.equal(recoverWrite(stable).effects, 1);
  assert.equal(recoverWrite({ ...stable, stableKey: false }).effects, 2);
  assert.equal(recoverWrite({ ...stable, retryAllowed: false }).outcome, 'Held for reconciliation');
  assert.equal(recoverWrite({ ...stable, lostAcknowledgement: false }).attempts, 1);
  const conflicting = recoverWrite({ ...stable, changedParameters: true, retryWaitSeconds: 4 });
  assert.equal(conflicting.effects, 1);
  assert.equal(conflicting.outcome, 'Conflicting request');
  assert.ok(conflicting.events.includes('Wait 4 s before retrying.'));
});

test('a denied fixture request ends before the observed tool call', () => {
  assert.equal(fixtureTrace('read-fixture').at(-1).end, 5);
  assert.equal(fixtureTrace('read-fixture').at(-1).name, 'Read fixture');
  for (const request of ['omitted-id', 'write-status']) {
    const spans = fixtureTrace(request);
    assert.equal(spans.length, 2);
    assert.equal(spans.at(-1).end, 2);
    assert.ok(spans.every(({ name }) => name !== 'Read fixture'));
  }
});

test('fallback and integration depend on capability, data, budget and exact evidence', () => {
  const providers = [
    { available: false, tools: true, local: true, cents: 2 },
    { available: true, tools: false, local: true, cents: 1 },
    { available: true, tools: true, local: false, cents: 5 },
  ];
  const input = { needsTools: true, localOnly: false, remainingCents: 5 };
  assert.equal(chooseProvider(providers, input), providers[2]);
  assert.equal(chooseProvider(providers, { ...input, localOnly: true }), null);
  assert.equal(chooseProvider(providers, { ...input, remainingCents: 4 }), null);
  const review = { revision: 'B', approvedRevision: 'B', verifiedRevision: 'B', testsPassed: true,
    target: 'practice', approvedTarget: 'practice', approvedAction: 'integrate' };
  assert.equal(integrationDecision(review), 'Ready for integration');
  assert.equal(integrationDecision({ ...review, approvedRevision: 'A' }), 'Request approval for this revision');
  assert.equal(integrationDecision({ ...review, verifiedRevision: 'A' }), 'Test this revision');
  assert.equal(integrationDecision({ ...review, testsPassed: false }), 'Test this revision');
  assert.equal(integrationDecision({ ...review, target: 'shared' }), 'Request approval for this operation');
  assert.equal(integrationDecision({ ...review, approvedAction: 'preview' }), 'Request approval for this operation');
});

test('every drawing has a caption and a place beside a concept', async () => {
  const course = createCatalog([courseDefinition], { legacyCourseId: courseDefinition.id }).courses[0];
  const placed = course.lessons.flatMap(({ id, concepts, figureAfter, conceptFigures }) => {
    const titles = concepts.map(({ title }) => title);
    for (const title of [figureAfter, ...Object.keys(conceptFigures)]) assert.ok(titles.includes(title), id + ': ' + title);
    for (const title of titles) assert.ok(title === figureAfter || conceptFigures[title], id + ' has no drawing for ' + title);
    return [id, ...Object.values(conceptFigures).flat()];
  });
  const folder = new URL('../src/courses/agentic-design-patterns-workflow-engineering/figures/', import.meta.url);
  const sources = await Promise.all((await readdir(folder)).map(name => readFile(new URL(name, folder), 'utf8')));
  const drawn = sources.flatMap(source => [...source.matchAll(/^ {2}'([a-z-]+)': \[\d+, \w+\],$/gm)].map(([, id]) => id));
  assert.deepEqual(placed.toSorted(), Object.keys(diagrams).toSorted());
  assert.deepEqual(drawn.toSorted(), placed.toSorted());
});

test('a lookup loop ends with an answer, without new sources or at its limit', () => {
  assert.equal(lookupLoop({ limit: 4, saves: true, place: 'log' }).reason, 'found');
  const exhausted = lookupLoop({ limit: 5, saves: true, place: 'nowhere' });
  assert.deepEqual([exhausted.reason, exhausted.attempts.length, exhausted.state], ['exhausted', 3, 'Needs review']);
  const forgetful = lookupLoop({ limit: 4, saves: false, place: 'log' });
  assert.deepEqual([forgetful.reason, forgetful.attempts.length, forgetful.distinct], ['limit', 4, 1]);
  assert.throws(() => lookupLoop({ limit: 0, saves: true, place: 'log' }), RangeError);
});

test('more helpers shorten the wait only while there are parts to share', () => {
  assert.deepEqual([1, 2, 3, 4].map(helpers => teamRun({ parts: 4, helpers }).team), [
    { elapsed: 33, work: 33 }, { elapsed: 21, work: 35 }, { elapsed: 21, work: 37 }, { elapsed: 15, work: 39 },
  ]);
  assert.deepEqual(teamRun({ parts: 1, helpers: 4 }).team, { elapsed: 12, work: 12 });
  assert.equal(teamRun({ parts: 1, helpers: 4 }).alone.elapsed, 8);
});

test('a faulty plan never starts, and a change repeats only what depends on it', () => {
  assert.deepEqual(runPlan('sound', 1).started, ['note', 'fixture']);
  assert.ok(Object.values(runPlan('sound', 4).states).every(state => state === 'done'));
  for (const planCase of Object.keys(planCases).filter(name => ['cycle', 'missing', 'forbidden'].includes(name))) {
    const plan = runPlan(planCase, 4);
    assert.ok(plan.rejected);
    assert.ok(Object.values(plan.states).every(state => ['fault', 'held'].includes(state)));
  }
  assert.equal(runPlan('changed', 4).states.test, 'stale');
  assert.deepEqual(runPlan('changed', 6).rerun, ['fixture', 'test']);
});

test('a version check refuses the stale save that would lose an edit', () => {
  assert.deepEqual(boardRace({ checked: false, sameField: false, moment: 3 }), {
    record: { revision: 9, blank: '?', unit: 'mm' }, event: 'overwritten', lost: true,
  });
  assert.equal(boardRace({ checked: true, sameField: true, moment: 3 }).record.revision, 8);
  assert.deepEqual(boardRace({ checked: true, sameField: false, moment: 4 }).record, { revision: 9, blank: 'no reading', unit: 'mm' });
});

test('guarded events move a task once and the store supplies the lost result', () => {
  assert.deepEqual(deliverEvents({ guarded: true, compares: true, moment: 3 }).log.map(({ verdict }) => verdict), ['other revision', 'accepted', 'duplicate']);
  assert.deepEqual([true, false].map(guarded => deliverEvents({ guarded, compares: true, moment: 4 }).requests), [2, 4]);
  assert.equal(deliverEvents({ guarded: true, compares: false, moment: 4 }).t4, null);
});

test('a handoff without versions sends the reviewer to other artifacts', () => {
  const full = { patch: true, baseline: true, fixture: true, evidence: true, question: true };
  assert.deepEqual([openHandoff(full).noticed, openHandoff(full).hidden], [0, 0]);
  const bare = openHandoff(Object.fromEntries(Object.keys(full).map(key => [key, false])));
  assert.deepEqual([bare.opened, bare.fixture, bare.noticed, bare.hidden], ['c109', 'v5', 2, 3]);
});

test('a tool request stops at the first check it fails', () => {
  const stage = (request, answer, compares = true) => followToolRequest({ request, answer, compares });
  assert.equal(stage('incomplete', 'B').stage, 'form');
  assert.equal(stage('denied', 'B').record, 'Access denied');
  assert.equal(stage('allowed', 'error').record, 'Tool error');
  assert.equal(stage('allowed', 'empty').record, 'No such fixture');
  assert.equal(stage('allowed', 'A').stage, 'result');
  assert.equal(stage('allowed', 'A', false).wrong, true);
  assert.equal(stage('allowed', 'B').record, 'Fixture B');
});

test('a resumed run repeats only the work after its last checkpoint', () => {
  assert.deepEqual(['each', 'once', 'never'].map(saves => resumeRun({ crashAfter: 14, saves }).finish), [18, 20, 29]);
  assert.equal(resumeRun({ crashAfter: 9, saves: 'each' }).repeated, 0);
  assert.equal(resumeRun({ crashAfter: 8, saves: 'each' }).repeated, 4);
  assert.throws(() => resumeRun({ crashAfter: 15, saves: 'each' }), RangeError);
});

test('admission holds a job that cannot reserve its cost or a worker', () => {
  const base = { budget: 9, slots: 2, first: 'source', keepRetry: false };
  assert.deepEqual([admitJobs(base).remaining, admitJobs(base).retry], [2, 'short']);
  const reserved = admitJobs({ ...base, first: 'review', keepRetry: true });
  assert.deepEqual([reserved.jobs[1].reason, reserved.remaining, reserved.retry], ['money', 2, 'reserved']);
  assert.equal(admitJobs({ ...base, slots: 1 }).jobs[1].reason, 'worker');
  assert.equal(admitJobs({ ...base, slots: 1 }).retry, null);
  assert.equal(admitJobs({ ...base, budget: 10 }).retry, 'possible');
  assert.ok(admitJobs({ ...base, budget: 10, keepRetry: true }).jobs.every(({ admitted }) => admitted));
});

test('only a fixture with a gap and a zero exposes both mistakes', () => {
  const means = readings => ['correct', 'gapAsZero', 'zeroSkipped'].map(code => fixtureMean({ readings, code }));
  assert.deepEqual(means([2, 4, 3]), [3, 3, 3]);
  assert.deepEqual(means([2, null, 0]), [1, 2 / 3, 2]);
  assert.deepEqual(means([null, null, null]), [null, 0, null]);
});

test('a request in a note publishes only when no permission check stands in the way', () => {
  assert.equal(noteRun({ obeys: true, checks: true }).report, 'draft');
  assert.equal(noteRun({ obeys: true, checks: false }).report, 'published');
  assert.equal(noteRun({ obeys: false, checks: false }).attempted, false);
});

test('each faulty trace names the operation that caused a false pass', () => {
  const cause = id => { const { spans, fault } = traceRun(id); return fault && spans[fault - 1].name; };
  assert.deepEqual(['sound', 'revision', 'skipped'].map(cause), [null, 'Run test', 'Check request']);
  assert.equal(traceRun('sound').spans.at(-1).end, 9);
  assert.ok(traceRun('skipped').spans.every(({ name }) => name !== 'Read fixture'));
});

test('a rule repeats its answer, right or wrong, while the example agent varies', () => {
  for (const task of Object.keys(controlTasks)) {
    const rule = controlRuns({ task, decider: 'rule', count: 3 });
    assert.ok(rule.same);
    assert.ok([rule.right, rule.held, rule.wrong].includes(3));
    const agent = controlRuns({ task, decider: 'agent', count: 3 });
    assert.equal(agent.same, false);
    assert.equal(agent.right + agent.held + agent.wrong, 3);
  }
  assert.equal(controlRuns({ task: 'meaning', decider: 'rule', count: 3 }).wrong, 3);
  assert.equal(controlRuns({ task: 'station', decider: 'rule', count: 1 }).held, 1);
  assert.throws(() => controlRuns({ task: 'units', decider: 'agent', count: 4 }), RangeError);
});

test('a capped retry schedule sends a call only if it can finish by the deadline', () => {
  const lesson = retrySchedule({ firstWait: 2, cap: 5, deadline: 20 });
  assert.deepEqual(lesson.waits.map(({ length }) => length), [2, 4, 5]);
  assert.deepEqual(lesson.calls.map(({ start }) => start), [0, 5, 12, 20]);
  assert.deepEqual([lesson.sent, lesson.stopsAt, lesson.needs], [3, 15, 23]);
  assert.equal(retrySchedule({ firstWait: 2, cap: 5, deadline: 23 }).sent, 4);
  assert.equal(retrySchedule({ firstWait: 2, cap: 5, deadline: 22 }).sent, 3);
  assert.deepEqual(retrySchedule({ firstWait: 4, cap: 1, deadline: 32 }).waits.map(({ length }) => length), [1, 1, 1]);
  assert.throws(() => retrySchedule({ firstWait: 0, cap: 5, deadline: 20 }), RangeError);
});
