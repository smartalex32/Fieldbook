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

export const initialWorkers = 2;
export const workerRate = 50; // Jobs per second at full service capacity.

export function estimateCapacity(demandPerSecond, startupSeconds, replicaLimit) {
  const plannedWorkerRate = 35; // 70% of full service capacity.
  const requestedReplicas = Math.max(initialWorkers, Math.ceil(demandPerSecond / plannedWorkerRate));
  const readyReplicas = Math.min(requestedReplicas, replicaLimit);
  const capacity = readyReplicas * workerRate;
  // When the limit leaves the initial pool unchanged, the input interval is still a useful observation window.
  const backlog = Math.max(0, demandPerSecond - initialWorkers * workerRate) * startupSeconds;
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
    const { capacity: survivingCapacity } = poolMargin(pools, scenario === 'pool-loss', 90);
    return { survivingCapacity, shortfall: Math.max(0, 90 - survivingCapacity) };
  }

  const restoreVolumeGB = 120;
  const fixedMinutes = 45;
  const copyLagMinutes = 5;
  const restoreMinutes = restoreGbitPerSecond === 0
    ? null
    : fixedMinutes + transferMinutes(restoreVolumeGB, restoreGbitPerSecond);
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

// Synthetic Alder Basin limits. Data rates and capacities use decimal units.
export function tileRate(inputMB, processor) {
  const fromInput = inputMB / 20;
  return { inputMB, processor, fromInput, rate: Math.min(fromInput, processor), knee: processor * 20 };
}

export function guestFit(guests, platform) {
  return { guests, platform, spare: 64 - platform - guests * 12 };
}

export function zoneWork(lost, resilient) {
  const live = lost === 'None' ? 6 : 3;
  const reachable = lost !== 'A' || resilient;
  return { lost, resilient, live, reachable, working: reachable ? live : 0 };
}

export function reviewPlan(route, replace, copied) {
  return { route, replace, copied, tiles: !replace || copied ? 12 : 0 };
}

export function poolMargin(pools, loss, demand) {
  const survivors = pools - Number(loss);
  const capacity = survivors * 60;
  return { pools, survivors, demand, capacity, margin: capacity - demand };
}

// Eight bits per byte. No path at zero sustained rate.
export function transferMinutes(gigabytes, gigabitsPerSecond) {
  return gigabitsPerSecond > 0 ? gigabytes * 8 / gigabitsPerSecond / 60 : null;
}

export function race(rate, queue) {
  const transfer = transferMinutes(90, rate);
  const finish = transfer === null ? null : transfer + queue + 10;
  return { rate, queue, transfer, finish, margin: finish === null ? null : 35 - finish };
}

export function buffer(minutes, free) {
  const needed = 4 * minutes;
  return { minutes, free, needed, fills: free / 4, unmet: Math.max(0, needed - free) };
}

export function storm(design, connected, canWait) {
  const local = { Owned: 12, Hybrid: 8, Cloud: 0 }[design];
  const remote = 12 - local;
  const reachable = local + (connected ? remote : 0);
  const localRaw = local >= 4;
  const delayed = 12 - reachable;
  return { local, remote, connected, reachable, localRaw, delayed, passes: localRaw && (canWait || !delayed) };
}

/** Queue length under the lab's constant-rate assumptions. */
export function backlogAt(t, demand, startup, result) {
  const growth = Math.max(0, demand - initialWorkers * workerRate);
  if (t <= startup) return growth * t;
  const net = demand - result.capacity;
  return Math.max(0, result.backlog + net * (t - startup));
}
