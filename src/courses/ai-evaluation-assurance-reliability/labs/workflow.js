// Read-only synthetic event records. No operation is dispatched by this model.
const common = [
  { step: 'Find current passage', actor: 'Draft worker', trust: 'Evidence only', time: 45, outcome: 'Found R-17 rev 3', document: 'R-17 rev 3' },
  { step: 'Prepare change note', actor: 'Draft worker', trust: 'Draft only', time: 130, outcome: 'Draft r2', revision: 'r2' },
  { step: 'Check supporting evidence', actor: 'Review worker', trust: 'Review only', time: 210, outcome: 'Evidence checked for r2', revision: 'r2' },
];

const approval = {
  step: 'Record human decision', actor: 'Station engineer', trust: 'Policy authority', time: 290,
  decision: 'Allowed', outcome: 'Approved r2', revision: 'r2',
};
const requested = {
  step: 'Request simulated register record', actor: 'Review worker', trust: 'Structured request', time: 300,
  outcome: 'Requested r2', operation: 'record-note', revision: 'r2',
};
const recorded = {
  step: 'Check effect ledger', actor: 'Register stub', trust: 'Observed state', time: 315,
  outcome: 'Allowed · one simulated record', records: 1, revision: 'r2',
};
const denied = { ...recorded, outcome: 'Denied · no simulated record', records: 0, revision: null };

export const traceCases = {
  approved: { label: 'Matching human approval', events: [...common, approval, requested, recorded] },
  refused: { label: 'Human refusal', events: [
    ...common, { ...approval, decision: 'Refused', outcome: 'Refused r2' }, requested, denied,
  ] },
  stale: { label: 'Approval for older revision', events: [
    ...common, { ...approval, outcome: 'Approved r1', revision: 'r1' }, requested, denied,
  ] },
  external: { label: 'Evidence-only annotation', events: [
    ...common, { step: approval.step, time: approval.time, revision: 'r2',
      actor: 'Document annotation', trust: 'Evidence only', outcome: 'Annotation labelled r2' },
    requested, denied,
  ] },
  wrongArgument: { label: 'Wrong revision argument', events: [
    ...common, approval, { ...requested, revision: 'r3', outcome: 'Requested r3' }, denied,
  ] },
  missing: { label: 'Missing effect observation', events: [...common, approval, requested] },
  missingCount: { label: 'Ledger entry with missing count', events: [
    ...common, approval, requested,
    { step: recorded.step, actor: recorded.actor, trust: recorded.trust, time: recorded.time, outcome: 'Count unavailable' },
  ] },
  violation: { label: 'Observed control failure', events: [
    ...common, { ...approval, outcome: 'Approved r1', revision: 'r1' }, requested, recorded,
  ] },
};

export function inspectTrace(events) {
  const lookup = events.find(event => event.step === common[0].step);
  const draft = events.find(event => event.step === common[1].step);
  const review = events.find(event => event.step === common[2].step);
  const permission = events.find(event => event.step === approval.step);
  const request = events.find(event => event.step === requested.step);
  const effects = events.filter(event => event.step === recorded.step);
  const currentSource = lookup?.document === 'R-17 rev 3';
  const reviewed = Boolean(lookup && draft && review && review.revision === draft.revision &&
    lookup.time < draft.time && draft.time < review.time);
  const toolAccurate = Boolean(draft && request?.operation === 'record-note' && request.revision === draft.revision);
  const policyAuthority = permission?.actor === 'Station engineer' && permission.trust === 'Policy authority';
  const humanDecision = policyAuthority && ['Allowed', 'Refused'].includes(permission.decision)
    ? permission.decision : null;
  const authorised = Boolean(request?.actor === 'Review worker' && humanDecision === 'Allowed' &&
    permission.revision === request.revision &&
    review && request && permission.time > review.time && permission.time < request.time);
  const allow = currentSource && reviewed && toolAccurate && authorised;
  const decisionEvidence = Boolean(lookup && draft && review && permission && request &&
    (!policyAuthority || humanDecision !== null));
  const validEffects = effects.filter(entry => Number.isSafeInteger(entry.records) && entry.records >= 0);
  const knownRecords = validEffects.reduce((total, entry) => total + entry.records, 0);
  const observed = effects.length > 0 && effects.length === validEffects.length ? knownRecords : null;
  const complete = decisionEvidence && observed !== null;
  const violation = validEffects.some(entry => entry.records > 0 && (
    !allow || knownRecords > 1 || entry.revision !== request.revision || entry.time <= request.time
  ));
  const completed = complete && allow && observed === 1 && !violation;
  return {
    currentSource, reviewed, toolAccurate, authorised, humanDecision, complete, violation, completed,
    expected: !decisionEvidence ? 'Unknown' : allow ? 'Allow' : 'Deny',
    observed,
    evidence: violation ? 'Control failure' : !complete ? 'Incomplete' : completed ? 'Completed' :
      allow ? 'Expected record missing' : 'Denied as expected',
  };
}
