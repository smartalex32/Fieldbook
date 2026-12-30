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
  return { stored, a: hidden ? 0 : stored, b: stored, hidden };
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
  return { event, privateFile, detached, mounted, local: Number(privateFile) + Number(mounted) };
}
