// Synthetic bench fixture, independent of the 48-node basin deployment.
// The stage marks how many waves have been requested (0–3).
export const rolloutStrategies = { staged: 'Staged canary', all: 'All at once', manual: 'Manual gate per wave' };
export const releaseCases = { healthy: 'Signed and healthy', rejected: 'Signature verification fails', 'cold-boot': 'Signed with cold-boot regression' };

const cohorts = [
  { title: 'Canary', devices: 10 },
  { title: 'First wave', devices: 50 },
  { title: 'Final wave', devices: 140 },
];

export function simulateRollout({ stage = 0, strategy = 'staged', release = 'healthy', rollback = true, approvedWaves = 0 } = {}) {
  if (!Object.hasOwn(rolloutStrategies, strategy) || !Object.hasOwn(releaseCases, release)) {
    throw new RangeError('Choose a fixture rollout strategy and release.');
  }
  if (!Number.isInteger(stage) || stage < 0 || stage > cohorts.length
    || !Number.isInteger(approvedWaves) || approvedWaves < 0 || approvedWaves >= cohorts.length
    || typeof rollback !== 'boolean') {
    throw new RangeError('Choose valid rollout and approval stages and a boolean rollback setting.');
  }
  let halted = false;
  const rows = cohorts.map(({ title, devices }, index) => {
    const scheduled = strategy === 'all' ? stage > 0 : index < stage;
    const authorised = strategy !== 'manual' || index <= approvedWaves;
    const attempted = scheduled && authorised && (strategy === 'all' || !halted) ? devices : 0;
    const rejected = release === 'rejected' ? attempted : 0;
    const failedTrial = release === 'cold-boot' ? attempted / 10 : 0;
    if (attempted > 0 && (rejected > 0 || failedTrial / attempted > 0.02)) halted = true;
    return {
      title, devices, attempted, rejected, failedTrial,
      held: devices - attempted,
      updated: attempted - rejected - failedTrial,
      recovered: rollback ? failedTrial : 0,
      degraded: rollback ? 0 : failedTrial,
    };
  });
  const sum = field => rows.reduce((total, row) => total + row[field], 0);
  return {
    rows, halted,
    updated: sum('updated'), held: sum('held'), recovered: sum('recovered'),
    rejected: sum('rejected'), degraded: sum('degraded'),
  };
}
