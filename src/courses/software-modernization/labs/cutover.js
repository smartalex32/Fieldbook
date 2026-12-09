export const phases = [
  { label: 'Baseline', share: 0 },
  { label: 'Shadow', share: 0 },
  { label: 'Canary', share: 10 },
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

export const initialCutover = {
  phase: 0,
  decision: 'Baseline',
  message: 'The earlier path serves every live request.',
};

export const initialEvidence = {
  caseId: 'fee',
  observation: 'divergent',
  overlap: true,
  earlierReadable: true,
  retirementReady: false,
};

export function compareCutover(phase, { caseId, observation, overlap, earlierReadable }) {
  const { supported, boundary, divergent } = cases[caseId];
  const report = [
    [...supported, supported[1]],
    [...boundary, observation === 'divergent' ? divergent : observation === 'missing' ? null : boundary[1]],
    ['Stored state', 'One compatible writer', overlap ? 'One compatible writer' : 'Writer overlap unresolved'],
    ['Earlier read/write drill', 'Compatible', earlierReadable ? 'Compatible' : 'Incompatible'],
  ];
  return report.map(([check, expected, observed]) => {
    const result = phase === 0 ? null : observed;
    return {
      check, expected, observed: result,
      status: result === null ? 'Indeterminate' : result === expected ? 'Match' : 'Divergence',
    };
  });
}

export function advanceCutover(current, evidence) {
  const { phase } = current;
  if (phase === phases.length - 1) return current;
  if (phase === 0) {
    return { phase: 1, decision: 'Shadow started', message: 'The candidate runs privately. The earlier path still serves all traffic.' };
  }

  const comparisons = compareCutover(phase, evidence);
  const divergence = comparisons.find(row => row.status === 'Divergence');
  if (divergence) {
    return { ...current, decision: 'Promotion blocked', message: divergence.check + ' diverged. The live route stays at its current share.' };
  }
  const missing = comparisons.find(row => row.status === 'Indeterminate');
  if (missing) {
    return { ...current, decision: 'Promotion held', message: missing.check + ' has no usable observation. The live route stays at its current share.' };
  }
  if (phase === 3 && !evidence.retirementReady) {
    return { ...current, decision: 'Retirement held', message: 'Wait for all consumers, the observation window and the recovery plan.' };
  }

  const next = phases[phase + 1];
  return {
    phase: phase + 1,
    decision: phase === 3 ? 'Retirement approved' : next.label + ' approved',
    message: phase === 3
      ? 'The earlier route has been retired in the model. Recovery now uses the approved post-retirement plan.'
      : 'All model comparisons match. The candidate now serves ' + next.share + '% of live requests.',
  };
}

export function rollBackCutover(current, { earlierReadable }) {
  if (current.phase < 2) return current;
  if (current.phase === 4 || !earlierReadable) {
    return {
      ...current,
      decision: 'Rollback blocked',
      message: current.phase === 4
        ? 'The earlier route is retired. Use the post-retirement recovery plan.'
        : 'The earlier path cannot use current data. Reconcile writes and select a compatible recovery path.',
    };
  }
  return {
    phase: 1,
    decision: 'Rolled back',
    message: 'The earlier path serves every live request. The candidate returns to shadow.',
  };
}
