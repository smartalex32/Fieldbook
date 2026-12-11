import assert from 'node:assert/strict';

type Evidence = { revision: string; fixture: string; passed: boolean };
type Approval = { revision: string; target: string; action: string };

export function review(
  revision: string,
  target: string,
  evidence: Evidence,
  approval: Approval,
): string {
  if (evidence.revision !== revision || !evidence.passed) return 'test';
  if (approval.action !== 'integrate' || approval.revision !== revision || approval.target !== target) return 'approve';
  return 'ready';
}

const result = { revision: 'B', fixture: 'rain-v4', passed: true };
const permission = { revision: 'B', target: 'practice', action: 'integrate' };
assert.equal(review('B', 'practice', result, permission), 'ready');
assert.equal(review('B', 'shared', result, permission), 'approve');
assert.equal(review('C', 'practice', result, permission), 'test');
assert.equal(review('B', 'practice', result, { ...permission, action: 'preview' }), 'approve');
console.log('All four revision, target and action checks passed.');
