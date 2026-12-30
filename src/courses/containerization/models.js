export const layersMiB = [40, 20, 30];

export function estimatePull(cachedLayers, rateMiBPerSecond) {
  const remainingMiB = layersMiB.slice(cachedLayers).reduce((total, size) => total + size, 0);
  return { remainingMiB, seconds: remainingMiB / rateMiBPerSecond };
}

const nodes = [
  { name: 'Node A', zone: 'East', cpu: 600, memory: 768 },
  { name: 'Node B', zone: 'East', cpu: 400, memory: 1024 },
  { name: 'Node C', zone: 'West', cpu: 1000, memory: 384 },
];

export function checkPlacement(cpu, memory, requiredZone) {
  return nodes.map((node) => {
    const reasons = [];
    if (requiredZone && node.zone !== requiredZone) reasons.push('zone');
    if (cpu > node.cpu) reasons.push('CPU');
    if (memory > node.memory) reasons.push('memory');
    return { ...node, reasons };
  });
}

export function budgetRollout(replicas, unavailable, spareSlots) {
  const surge = 1;
  return {
    minimumAvailable: replicas - unavailable,
    maximumActive: replicas + surge,
    canAddFirst: spareSlots > 0,
    canRemoveFirst: unavailable > 0,
  };
}

export const layerNames = ['Base OS', 'Runtime libraries', 'Pages app'];

/** Serial transfer schedule in seconds. Cached layers take no time. */
export function pullTimeline(cachedLayers, rateMiBPerSecond) {
  let clock = 0;
  return layersMiB.map((sizeMiB, index) => {
    const cached = index < cachedLayers;
    const start = clock;
    clock += cached ? 0 : sizeMiB / rateMiBPerSecond;
    return { name: layerNames[index], sizeMiB, cached, start, end: clock };
  });
}

/**
 * One action per step under the same assumptions as budgetRollout: a surge of one, one slot per replica,
 * new replicas ready as soon as they start. The step list starts with the initial state.
 */
export function simulateRollout(replicas, unavailable, spareSlots) {
  const slots = replicas + spareSlots;
  const floor = replicas - unavailable;
  const steps = [{ old: replicas, fresh: 0, action: 'Start' }];
  for (let guard = 0; guard < 4 * replicas + 4; guard++) {
    const { old, fresh } = steps.at(-1);
    if (old === 0 && fresh === replicas) return { steps, complete: true, slots, floor };
    const active = old + fresh;
    if (active > replicas && old > 0) steps.push({ old: old - 1, fresh, action: 'Remove old' });
    else if (fresh < replicas && active < replicas + 1 && active < slots)
      steps.push({ old, fresh: fresh + 1, action: 'Start new' });
    else if (old > 0 && active - 1 >= floor) steps.push({ old: old - 1, fresh, action: 'Remove old' });
    else return { steps, complete: false, slots, floor };
  }
  return { steps, complete: false, slots, floor };
}

// Seconds after the stop signal. A completion exactly on the deadline wins.
export function drain(work, grace) {
  return {
    work,
    grace,
    done: Math.min(work, grace),
    cut: Math.max(0, work - grace),
    spare: Math.max(0, grace - work),
  };
}
export function folder(included, hidden) {
  const stored = included ? 60 : 0;
  return { stored, a: hidden ? 0 : stored, b: stored, hidden: included && hidden };
}
export function cache(edit) {
  const reused = { None: 4, Source: 2, Lockfile: 0 }[edit];
  return { reused, rerun: 4 - reused };
}
export const headers = [
  ['IPv4', 20],
  ['UDP', 8],
  ['VXLAN', 8],
  ['Ethernet', 14],
];
export function tunnel(outer, inner) {
  const overhead = headers.reduce((sum, [, bytes]) => sum + bytes, 0);
  return { outer, inner, overhead, spare: outer - overhead - inner };
}
export function markers(event, reattach) {
  const privateFile = event === 'Stop';
  const detached = event === 'Replace' && !reattach;
  const mounted = privateFile || (event === 'Replace' && reattach);
  return { event, reattach, privateFile, detached, mounted, local: Number(privateFile) + Number(mounted) };
}

// Start with a ready container. Only a restart ends the current run.
export function checks(fault, count) {
  const failed = fault !== 'Healthy';
  const action = failed && count >= 3;
  return {
    fault,
    count,
    tested: fault === 'Liveness' ? Math.min(count, 3) : count,
    eligible: action ? 0 : 1,
    restarts: Number(action && fault === 'Liveness'),
  };
}
export function packing(cpu, memory) {
  const byCpu = Math.floor(2000 / cpu),
    byMemory = Math.floor(2048 / memory);
  return { cpu, memory, byCpu, byMemory, count: Math.min(byCpu, byMemory) };
}
export function waves(jobs, workers) {
  const rounds = Math.ceil(jobs / workers);
  return {
    jobs,
    workers,
    rounds,
    referenceRounds: Math.ceil(jobs / 3),
    seconds: 30 * rounds,
    empty: rounds * workers - jobs,
  };
}
// Minutes 1, 2 and 3 stand for projection, reload and Pod replacement.
export function setting(source, minute) {
  const file = source === 'File';
  return {
    source,
    minute,
    input: minute >= (file ? 1 : 3) ? 'v2' : 'v1',
    app: minute >= (file ? 2 : 3) ? 'v2' : 'v1',
  };
}
export function endpoints(selector, ready) {
  const listed = selector === 'pages' ? 2 : 0;
  return { selector, listed, ready, eligible: Math.min(ready, listed) };
}
export function scale(current, use, target, slots) {
  const suggested = Math.ceil((current * use) / target);
  return { current, use, target, slots, suggested, waiting: Math.max(0, suggested - slots) };
}

export function evidence(inventory, signature, build, signer = 'Pages CI') {
  const records = [inventory, signature, build];
  const trusted = signature === 'Missing' || signer === 'Pages CI';
  const matches = records.filter((v) => v === 'D').length;
  return {
    records,
    matches,
    trusted,
    signer,
    allowed: trusted && matches === 3,
    missing: records.filter((v) => v === 'Missing').length,
    mismatch: records.filter((v) => v === 'E').length,
  };
}
export function drift(desired, manual, repair) {
  const after = repair ? desired : manual;
  return { desired, manual, repair, after, beforeGap: desired - manual, afterGap: desired - after };
}
export function attempts(client, mesh) {
  return { clients: client + 1, sends: mesh + 1, total: (client + 1) * (mesh + 1) };
}
// Minutes. The second target excludes detection and validation here.
export function restore(age, provision, load) {
  const time = provision + load;
  return { age, provision, load, time, ageFits: age <= 15, timeFits: time <= 30 };
}
export function firstRequest(warm, start, work) {
  const delay = warm ? 0 : start;
  return { warm, start, work, delay, total: delay + work };
}
// A continuous approximation in documents per minute.
export function queue(workers, arrivals) {
  const net = workers * 10 - arrivals;
  const finish = net > 0 ? 300 / net : null;
  const remaining = (t) => Math.max(0, 300 - net * t);
  return { workers, arrivals, net, finish, remaining, maximum: remaining(30) <= 600 ? 600 : 1800 };
}
