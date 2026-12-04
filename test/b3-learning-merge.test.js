import assert from 'node:assert/strict';
import test from 'node:test';
import { clampOccurredAt, compareEpoch, isNewerLessonChange, scoreSubmission } from '../shared/learning/merge.ts';

test('B3 lesson registers converge regardless of arrival order and retries', () => {
  const times = [new Date('2026-12-01T00:00:00Z'), new Date('2026-12-02T00:00:00Z')];
  const ops = [
    { changedAt: times[0], opId: '00000000-0000-4000-8000-000000000001', completed: true },
    { changedAt: times[1], opId: '00000000-0000-4000-8000-00000000000a', completed: true },
    { changedAt: times[1], opId: '00000000-0000-4000-8000-00000000000B', completed: false },
  ];
  const merge = (current, incoming) => isNewerLessonChange(incoming, current) ? incoming : current;
  for (const first of ops) {
    for (const second of ops) {
      const remaining = ops.filter(item => item !== first && item !== second);
      assert.deepEqual([first, second, ...remaining, first].reduce(merge), ops[2]);
    }
  }
  assert.equal(isNewerLessonChange(ops[2], ops[2]), false);
});

test('B3 fences stale and future epochs, and clamps accepted client clocks', () => {
  assert.deepEqual([0, 1, 2].map(expected => compareEpoch(expected, 1)), ['stale_epoch', 'current', 'invalid']);
  const now = new Date('2026-12-04T12:00:00Z');
  assert.equal(clampOccurredAt('2000-01-01T01:00:00+01:00', now).toISOString(), '2026-11-04T12:00:00.000Z');
  assert.equal(clampOccurredAt('2026-12-04T13:00:00Z', now).toISOString(), now.toISOString());
  assert.equal(clampOccurredAt('2026-12-04T12:30:00+01:00', now).toISOString(), '2026-12-04T11:30:00.000Z');
});

test('B3 scores only a complete set of current, in-range answers', () => {
  const assessment = {
    revision: 2, questions: [{ id: 'q-one', choices: 3, correct: 2 }, { id: 'q-two', choices: 2, correct: 1 }],
  };
  const submission = { revision: 2, total: 2, correct: 2, answers: { 'q-one': 2, 'q-two': 0 } };
  assert.equal(scoreSubmission(assessment, submission), 1);
  const invalid = [
    { revision: 1 }, { total: 1 }, { answers: {} }, { answers: { ...submission.answers, other: 0 } },
    { answers: { 'q-one': 2, other: 0 } }, { answers: { 'q-one': 2, 'q-two': 2 } },
  ];
  for (const patch of invalid) assert.equal(scoreSubmission(assessment, { ...submission, ...patch }), null);
});
