// Times are local clock times on the same release day in each fictional record.
// A missing link remains unresolved. A signed skip directly contradicts the claim.
const operatorReleaseTime = '16:00';
const independentReview = revision => ({ revision, time: '14:30', qualified: true, independent: true, decision: 'Accepted' });
const passedCheck = revision => ({ revision, time: '15:10', outcome: 'Passed', retained: true });

const releases = [
  { id: 41, variant: 'Routine', revision: 'r41', review: independentReview('r41'), check: passedCheck('r41') },
  { id: 42, variant: 'Routine', revision: 'r42', review: independentReview('r42'), check: passedCheck('r41') },
  {
    id: 43, variant: 'Elevated', revision: 'r43', review: independentReview('r43'),
    exception: { id: 'E-43', revision: 'r43', state: 'Approved', time: '13:50' },
    check: passedCheck('r43'),
  },
  {
    id: 44, variant: 'Elevated', revision: 'r44', review: independentReview('r44'),
    check: { ...passedCheck('r44'), retained: false },
  },
  {
    id: 45, variant: 'Routine', revision: 'r45', review: null, check: passedCheck('r45'),
    skip: { confirmedAt: '16:05' },
  },
  { id: 46, variant: 'Routine', revision: 'r46', review: independentReview('r46'), check: passedCheck('r46') },
  {
    id: 47, variant: 'Elevated', revision: 'r47', review: independentReview('r47'),
    exception: { id: 'E-47', revision: 'r47', state: 'Pending in export' },
    check: passedCheck('r47'),
  },
  { id: 48, variant: 'Elevated', revision: 'r48', review: independentReview('r48'), check: passedCheck('r48') },
].map(release => ({ ...release, time: operatorReleaseTime }));

const convenienceIds = [41, 43, 46, 48];

export const scopes = {
  convenience: { label: 'Convenience sample', option: 'Sample', includes: release => convenienceIds.includes(release.id) },
  all: { label: 'All eight releases', option: 'All 8', includes: () => true },
  elevated: { label: 'Elevated releases', option: 'Elevated', includes: release => release.variant === 'Elevated' },
};

function appliesBeforeRelease(record, release) {
  return record?.revision === release.revision && Boolean(record.time && record.time < release.time);
}

export function evaluateRelease(release, includeRecords) {
  if (!includeRecords) return { status: 'Unresolved', reason: 'Release index only' };
  if (release.skip?.confirmedAt >= release.time) {
    return { status: 'Contradicted', reason: 'Documented review skip' };
  }

  const { review, check, exception } = release;
  const hasMatchingCheck = check?.retained && appliesBeforeRelease(check, release);
  const hasMatchingReview = review?.qualified && review.independent && appliesBeforeRelease(review, release);
  if (hasMatchingCheck && check.outcome === 'Failed') {
    return { status: 'Contradicted', reason: 'Matching automated check failed' };
  }
  if (hasMatchingReview && review.decision === 'Rejected') {
    return { status: 'Contradicted', reason: 'Matching reviewer rejected the candidate' };
  }
  if (exception && !(exception.state === 'Approved' && appliesBeforeRelease(exception, release))) {
    return { status: 'Unresolved', reason: 'Prior exception approval unconfirmed' };
  }
  if (!hasMatchingReview) {
    return { status: 'Unresolved', reason: 'No matching prior independent review' };
  }
  if (review.decision !== 'Accepted') {
    return { status: 'Unresolved', reason: 'Candidate acceptance unconfirmed' };
  }
  if (!check?.retained) return { status: 'Unresolved', reason: 'Required artifact unavailable' };
  if (!hasMatchingCheck) return { status: 'Unresolved', reason: 'No matching prior automated check' };
  if (check.outcome !== 'Passed') return { status: 'Unresolved', reason: 'Passing check unconfirmed' };
  return { status: 'Supported', reason: exception ? 'Approved substitute' : 'Standard review' };
}

export function buildLedger(scope, includeRecords) {
  const rows = releases.filter(scopes[scope].includes).map(release => ({
    ...release,
    finding: evaluateRelease(release, includeRecords),
  }));
  const counts = { Supported: 0, Unresolved: 0, Contradicted: 0 };
  for (const row of rows) counts[row.finding.status] += 1;
  return { rows, counts };
}

/** Whether the review and the check of a release each do what the rule asks: yes, no or open. */
export function recordMarks(release) {
  const { review, check, exception, skip } = release;
  const accepted = review?.qualified && review.independent && review.decision === 'Accepted' && appliesBeforeRelease(review, release);
  const channel = !exception || (exception.state === 'Approved' && appliesBeforeRelease(exception, release));
  const passed = check?.retained && check.outcome === 'Passed' && appliesBeforeRelease(check, release);
  return { review: skip ? 'no' : accepted && channel ? 'yes' : 'open', check: passed ? 'yes' : 'open' };
}
