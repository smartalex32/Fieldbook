// Models assume the bounded inputs exposed by the controls. Rates use decimal SI units.

const topologyStages = [
  { label: 'Resolve the portal name (DNS)', control: 'dns' },
  { label: 'Reach the healthy load balancer' },
  { label: 'Route to the private app subnet', control: 'route' },
  { label: 'Allow service ingress', control: 'ingress' },
  { label: 'Run the tile application' },
  { label: 'Authorise the archive read', control: 'archiveRead' },
];

export function traceRequest(permissions) {
  const blockedAt = topologyStages.findIndex(({ control }) => control && !permissions[control]);
  return topologyStages.map(({ label }, index) => ({
    label,
    status: blockedAt === index ? 'Blocked' : blockedAt >= 0 && index > blockedAt ? 'Not reached' : 'Passed',
  }));
}

export const storageFixtures = {
  block: { label: 'Local block', serviceMs: 1, maxOpsPerSecond: 8000, maxMBPerSecond: 400 },
  file: { label: 'Shared file', serviceMs: 4, maxOpsPerSecond: 3000, maxMBPerSecond: 250 },
  object: { label: 'Remote object', serviceMs: 20, maxOpsPerSecond: 1500, maxMBPerSecond: 500 },
};

// Full log decades cover 500,000 ops/s at 1 kB and 8,192 MB/s at 32 in flight.
export const storageTicks = {
  ops: [10, 100, 1000, 10000, 100000, 1000000],
  bytes: [0.01, 0.1, 1, 10, 100, 1000, 10000],
};

export function estimateStorage(fixture, requestKB, inFlight) {
  const { serviceMs, maxOpsPerSecond, maxMBPerSecond } = storageFixtures[fixture];
  const caps = {
    'Fixture operation rate': maxOpsPerSecond,
    'In-flight operations / service time': inFlight * 1000 / serviceMs,
    'Byte path': maxMBPerSecond * 1000 / requestKB,
  };
  const opsPerSecond = Math.min(...Object.values(caps));
  return {
    opsPerSecond,
    mbPerSecond: opsPerSecond * requestKB / 1000,
    limits: Object.keys(caps).filter(label => caps[label] === opsPerSecond),
  };
}

export function estimateCapacity(demandPerSecond, startupSeconds, replicaLimit) {
  const initialReplicas = 2;
  const workerRate = 50; // Jobs/s at full service capacity.
  const plannedWorkerRate = 35; // 70% of full service capacity.
  const requestedReplicas = Math.max(initialReplicas, Math.ceil(demandPerSecond / plannedWorkerRate));
  const readyReplicas = Math.min(requestedReplicas, replicaLimit);
  const capacity = readyReplicas * workerRate;
  // When the limit leaves the initial pool unchanged, the input interval is still a useful observation window.
  const backlog = Math.max(0, demandPerSecond - initialReplicas * workerRate) * startupSeconds;
  const surplus = capacity - demandPerSecond;
  const drainSeconds = surplus < 0 || (surplus === 0 && backlog > 0)
    ? null
    : backlog === 0 ? 0 : backlog / surplus;
  return { requestedReplicas, readyReplicas, capacity, backlog, drainSeconds };
}

export function queueOutcome(demand, { capacity, backlog, drainSeconds }) {
  if (demand > capacity) return `The queue keeps growing by ${demand - capacity} jobs/s.`;
  if (!backlog) return 'The queue stays empty.';
  if (demand === capacity) return `The queue stays at ${backlog} jobs because workers only keep up with new arrivals.`;
  return `Spare capacity clears the queue in ${+drainSeconds.toFixed(2)} s after the interval.`;
}

export const recoveryObjectives = { timeMinutes: 90, pointMinutes: 30 };

export function estimateRecovery(scenario, pools, backupIntervalMinutes, restoreGbitPerSecond) {
  if (scenario !== 'site-loss') {
    const survivingPools = scenario === 'pool-loss' ? pools - 1 : pools;
    const survivingCapacity = survivingPools * 60;
    return { survivingCapacity, shortfall: Math.max(0, 90 - survivingCapacity) };
  }

  const restoreVolumeGB = 120;
  const fixedMinutes = 45;
  const copyLagMinutes = 5;
  const restoreMinutes = restoreGbitPerSecond === 0
    ? null
    : fixedMinutes + (restoreVolumeGB * 8) / restoreGbitPerSecond / 60;
  const dataAgeMinutes = backupIntervalMinutes + copyLagMinutes;
  return {
    restoreMinutes,
    dataAgeMinutes,
    meetsTime: restoreMinutes !== null && restoreMinutes <= recoveryObjectives.timeMinutes,
    meetsPoint: dataAgeMinutes <= recoveryObjectives.pointMinutes,
  };
}

export function estimateMonthlyCost(burstHours, billableGB) {
  const cloudBurstSlotHours = 8 * burstHours;
  const hybridBurstSlotHours = 4 * burstHours;
  const baselineSlotHours = 4 * 720;
  const transfer = billableGB * 0.08;
  const owned = 2500;
  const cloud = 240 + 0.40 * (baselineSlotHours + cloudBurstSlotHours) + transfer;
  const hybrid = 1800 + 100 + 0.40 * hybridBurstSlotHours + transfer;
  return { owned, cloud, hybrid, transfer, cloudBurstSlotHours, hybridBurstSlotHours, baselineSlotHours };
}

export function lowestCostOptions(result) {
  const options = ['owned', 'cloud', 'hybrid'];
  const minimum = Math.min(...options.map(key => result[key]));
  return options.filter(key => result[key] === minimum);
}
