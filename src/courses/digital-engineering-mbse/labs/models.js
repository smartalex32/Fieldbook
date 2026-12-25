// One connected station handles one pending record. Events are serial, with no elapsed time.
export const initialDelivery = Object.freeze({
  state: 'Idle',
  pending: null,
  transmissions: 0,
  confirmations: 0,
  storedRecords: 0,
});

export const deliveryEvents = [
  ['send', 'Store and send M-1'],
  ['lose-link', 'Lose the link'],
  ['restore-link', 'Restore the link'],
  ['acknowledge-other', 'Acknowledge M-2'],
  ['acknowledge', 'Acknowledge M-1'],
];

export function deliveryStep(previous, event) {
  const { state, pending, transmissions, confirmations } = previous;
  if (state === 'Idle' && event === 'send' && confirmations === 0) {
    // In this fixture the first send is stored before its receipt is lost.
    return { ...previous, state: 'Awaiting receipt', pending: 'M-1', transmissions: transmissions + 1, storedRecords: 1 };
  }
  if (state === 'Awaiting receipt' && event === 'lose-link') {
    return { ...previous, state: 'Offline' };
  }
  if (state === 'Offline' && event === 'restore-link') {
    return { ...previous, state: 'Awaiting receipt', transmissions: transmissions + 1 };
  }
  if (state === 'Awaiting receipt' && event === 'acknowledge' && pending === 'M-1') {
    return { ...previous, state: 'Idle', pending: null, confirmations: confirmations + 1 };
  }
  return previous;
}

export const samplePeriods = [10, 15, 20, 30, 40];
export const stationLimits = {
  downstreamSeconds: 5,
  idleWatts: 0.8,
  budgetWatts: 1.15,
};

// Nominal periodic sampling with serial delivery, bounded downstream work,
// constant idle draw and one fixed extra energy increment per cycle.
export function screenSampling(periodSeconds, cycleJoules, deadlineSeconds, downstreamSeconds = stationLimits.downstreamSeconds) {
  if (!Number.isFinite(periodSeconds) || periodSeconds <= 0 ||
      !Number.isFinite(cycleJoules) || cycleJoules < 0 ||
      !Number.isFinite(deadlineSeconds) || deadlineSeconds < 0 ||
      !Number.isFinite(downstreamSeconds) || downstreamSeconds < 0) {
    throw new RangeError('Provide a positive period and nonnegative finite energy, deadline and downstream time.');
  }

  const { idleWatts, budgetWatts } = stationLimits;
  const latencySeconds = periodSeconds + downstreamSeconds;
  const averageWatts = idleWatts + cycleJoules / periodSeconds;
  const meetsTiming = latencySeconds <= deadlineSeconds;
  // Treat floating-point error at the inclusive budget boundary as equality.
  const meetsPower = averageWatts <= budgetWatts + Number.EPSILON;
  return { latencySeconds, averageWatts, meetsTiming, meetsPower, feasible: meetsTiming && meetsPower };
}

export function samplingBounds(cycleJoules, deadlineSeconds, downstreamSeconds) {
  const { idleWatts, budgetWatts } = stationLimits;
  return { minPeriod: cycleJoules / (budgetWatts - idleWatts), maxPeriod: deadlineSeconds - downstreamSeconds };
}

/** Whether any period satisfies both bounds. A shared end counts, whatever the rounding of the division. */
export const boundsOverlap = ({ minPeriod, maxPeriod }) => minPeriod <= maxPeriod + 1e-9;

// Synthetic course fixtures, never observations from a field station.
export const configurations = {
  A: { label: 'Baseline A', periodSeconds: 30, cycleJoules: 6, deadlineSeconds: 35, build: 'FW-17.0', revision: 'CFG-A.1' },
  'B-15': { label: 'Candidate B-15', periodSeconds: 15, cycleJoules: 3, deadlineSeconds: 20, build: 'FW-17.1', revision: 'CFG-B.15' },
  'B-10': { label: 'Candidate B-10', periodSeconds: 10, cycleJoules: 3, deadlineSeconds: 20, build: 'FW-17.1', revision: 'CFG-B.10' },
};

export const evidenceRuns = {
  'RUN-17A': { configuration: 'A', scope: 'bench', elapsedSeconds: 33 },
  'SIM-17B': { configuration: 'B-15', scope: 'simulation', elapsedSeconds: 18 },
  'RUN-17B': { configuration: 'B-15', scope: 'bench', elapsedSeconds: 19 },
};

// Review an exact configuration/scope match. No inference about the coverage of one run.
export function reviewEvidence(configuration, scope, run) {
  const { deadlineSeconds } = configurations[configuration];
  const meetsTiming = run.elapsedSeconds <= deadlineSeconds;
  const mismatch = [];
  if (run.configuration !== configuration) mismatch.push('Configuration differs');
  if (run.scope !== scope) mismatch.push('Method scope differs');
  let status = 'Out of scope';
  if (!mismatch.length) {
    if (scope === 'simulation') {
      status = meetsTiming ? 'Screening result within criterion' : 'Screening result exceeds criterion';
    } else {
      status = meetsTiming ? 'Meets criterion in this run' : 'Exceeds criterion in this run';
    }
  }
  return { deadlineSeconds, meetsTiming, mismatch, status };
}

export const impactItems = {
  'R-17': 'Reporting deadline',
  'D-17': 'ST-01 delivery design',
  'P-03': 'Controller sample period',
  'IF-02': 'Telemetry and receipt contract',
  'TIME-17': 'Nominal timing analysis',
  'POWER-01': 'Average power analysis',
  'VC-17': 'Verification case',
  'RUN-17A': 'Baseline A result',
};

// Ordered in the direction of change review. These are derived review dependencies,
// rather than the formal source/target directions of SysML relationships.
const reviewLinks = [
  ['R-17', 'D-17', 'Check satisfaction claim'],
  ['R-17', 'VC-17', 'Review acceptance criterion'],
  ['D-17', 'P-03', 'Review controller allocation'],
  ['D-17', 'IF-02', 'Review exchange and receipt assumptions'],
  ['P-03', 'TIME-17', 'Recompute sampling wait'],
  ['P-03', 'POWER-01', 'Recompute average draw'],
  ['P-03', 'IF-02', 'Review delivery at the new cadence'],
  ['IF-02', 'TIME-17', 'Review downstream bound'],
  ['IF-02', 'VC-17', 'Review the end event'],
  ['TIME-17', 'VC-17', 'Review timing cases'],
  ['VC-17', 'RUN-17A', 'Review prior evidence applicability'],
];

export function assessImpact(start, includePowerLink = true) {
  if (!Object.hasOwn(impactItems, start)) return [];

  const visited = new Set([start]);
  const pending = [start];
  const affected = [];
  for (const current of pending) {
    for (const [from, to, reason] of reviewLinks) {
      if (from !== current || visited.has(to)) continue;
      if (!includePowerLink && to === 'POWER-01') continue;
      visited.add(to);
      pending.push(to);
      affected.push({ id: to, via: from, reason });
    }
  }
  return affected;
}

export function impactGraph() {
  return reviewLinks.map(([from, to]) => ({ from, to }));
}

/** One crossing between two samples. `share` is how much of the gap has passed when the water crosses. */
export function crossingTimeline(periodSeconds, share, downstreamSeconds = stationLimits.downstreamSeconds) {
  const crossing = periodSeconds * share;
  const wait = periodSeconds - crossing;
  return { crossing, sample: periodSeconds, receipt: periodSeconds + downstreamSeconds, wait, elapsed: wait + downstreamSeconds };
}

const secondsPer = { s: 1, ms: 0.001 };
export const modelPeriodSeconds = 15;
export const exportedPeriods = { none: { value: 15, unit: null }, s: { value: 15, unit: 's' }, ms: { value: 15000, unit: 'ms' } };

/** Period the firmware ends up with. `reader` is 'label' (uses the unit it is given), 's' or 'ms' (always assumes one). */
export function importPeriod({ value, unit }, reader) {
  const used = reader === 'label' ? unit : reader;
  const periodSeconds = used ? value * secondsPer[used] : null;
  return { used, periodSeconds, matches: periodSeconds !== null && Math.abs(periodSeconds - modelPeriodSeconds) < 1e-9 };
}
