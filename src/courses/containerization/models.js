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
  return nodes.map(node => {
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
