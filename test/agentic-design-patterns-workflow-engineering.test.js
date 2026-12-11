import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createCatalog } from '../src/catalog.js';
import courseDefinition from '../src/courses/agentic-design-patterns-workflow-engineering/course.js';
import {
  cappedReview, chooseProvider, comparePatterns, fixtureTrace, handoffTokens, integrationDecision, recoverWrite, selectEvidence,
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

test('a bounded review loop models independent attempts and handles certain and impossible success', () => {
  const result = cappedReview({ passProbability: 0.6, rounds: 3 });
  assert.ok(Math.abs(result.success - 0.936) < 1e-12);
  assert.ok(Math.abs(result.expectedRounds - 1.56) < 1e-12);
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
