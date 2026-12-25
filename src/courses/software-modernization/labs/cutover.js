export const phases = [
  { label: 'Baseline', share: 0 },
  { label: 'Shadow', share: 0, window: 'Shadow window' },
  { label: 'Canary', share: 10, window: 'Candidate cohort window' },
  { label: 'Cutover', share: 100 },
  { label: 'Retired', share: 100 },
];

const cases = {
  fee: {
    supported: ['Fee for 12.344', '12.34'],
    boundary: ['Fee for 12.345', '12.35'],
    divergent: '12.34',
  },
  notice: {
    supported: ['Notice with no field', '7 days'],
    boundary: ['Notice with explicit zero', '0 days'],
    divergent: '7 days',
  },
};

const initialEvidence = {
  caseId: 'fee',
  observation: 'divergent',
  overlap: true,
  earlierCompatible: true,
  retirementReady: false,
};

export const initialCutover = {
  phase: 0,
  evidence: initialEvidence,
  windows: {},
  decision: 'Baseline',
  message: 'The earlier path serves every live request.',
};

function comparisons({ caseId, observation, overlap, earlierCompatible }, available = true) {
  const { supported, boundary, divergent } = cases[caseId];
  const report = [
    [...supported, supported[1]],
    [...boundary, observation === 'divergent' ? divergent : observation === 'missing' ? null : boundary[1]],
    ['Stored state', 'One compatible writer', overlap ? 'One compatible writer' : 'Writer overlap unresolved'],
    ['Supplied earlier-path drill result', 'Compatible', earlierCompatible ? 'Compatible' : 'Incompatible'],
  ];
  return report.map(([check, expected, observed]) => {
    const result = available ? observed : null;
    return {
      check, expected, observed: result,
      status: result === null ? 'Indeterminate' : result === expected ? 'Match' : 'Divergence',
    };
  });
}

/** The boundary result that the controls currently supply, recorded or not. */
export const suppliedAnswer = evidence => {
  const { expected, observed, status } = comparisons(evidence)[1];
  return { expected, observed, result: status };
};

export function compareCutover({ phase, evidence, windows }) {
  const window = phases[phase].window;
  if (window) return windows[window] ?? comparisons(evidence, false);
  return comparisons(evidence, phase > 0);
}

export function changeCutoverEvidence(current, key, value) {
  if (current.evidence[key] === value) return current;
  const window = phases[current.phase].window;
  return {
    ...current,
    evidence: { ...current.evidence, [key]: value },
    windows: window ? { ...current.windows, [window]: null } : current.windows,
    ...(window && current.windows[window] && {
      decision: 'Window needs a new record',
      message: 'The inputs changed. Record the ' + window.toLowerCase() + ' again to use them.',
    }),
  };
}

export function recordCutoverWindow(current) {
  const window = phases[current.phase].window;
  if (!window) return current;
  return {
    ...current,
    windows: { ...current.windows, [window]: comparisons(current.evidence) },
    decision: window + ' recorded',
    message: 'The results below belong to this window. The live share is unchanged.',
  };
}

export function advanceCutover(current) {
  const { phase, evidence, windows } = current;
  if (phase === phases.length - 1) return current;
  if (phase === 0) {
    return { ...current, phase: 1, decision: 'Shadow started', message: 'The candidate runs privately. Record a shadow window before attempting the canary.' };
  }

  const window = phases[phase].window;
  if (window && !windows[window]) {
    return { ...current, decision: 'Promotion held', message: 'Record the ' + window.toLowerCase() + ' before attempting promotion.' };
  }
  const report = compareCutover(current);
  const divergence = report.find(row => row.status === 'Divergence');
  if (divergence) {
    return { ...current, decision: 'Promotion blocked', message: divergence.check + ' diverged. The live route stays at its current share.' };
  }
  const missing = report.find(row => row.status === 'Indeterminate');
  if (missing) {
    return { ...current, decision: 'Promotion held', message: missing.check + ' has no usable observation. The live route stays at its current share.' };
  }
  const retiring = phase === 3;
  if (retiring && !evidence.retirementReady) {
    return { ...current, decision: 'Retirement held', message: 'Wait for all consumers, the observation window and the recovery plan.' };
  }

  const next = phases[phase + 1];
  return {
    ...current,
    phase: phase + 1,
    evidence: next.window ? { ...evidence, observation: 'missing' } : evidence,
    decision: retiring ? 'Retirement approved' : next.label + ' approved',
    message: retiring
      ? 'The earlier route has been retired in the model. Recovery now uses the approved post-retirement plan.'
      : 'The recorded comparisons match. The candidate now serves ' + next.share + '% of live requests.',
  };
}

export function rollBackCutover(current) {
  if (current.phase < 2) return current;
  if (current.phase === 4 || !current.evidence.earlierCompatible) {
    return {
      ...current,
      decision: 'Rollback blocked',
      message: current.phase === 4
        ? 'The earlier route is retired. Use the post-retirement recovery plan.'
        : 'The earlier path cannot use current data. Reconcile writes and select a compatible recovery path.',
    };
  }
  return {
    ...current,
    phase: 1,
    evidence: { ...current.evidence, observation: 'missing', retirementReady: false },
    windows: {},
    decision: 'Rolled back',
    message: 'The earlier path serves every live request. Record a new shadow window before another canary.',
  };
}
