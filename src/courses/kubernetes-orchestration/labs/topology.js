// Cedar worker capacities are allocatable mCPU and MiB, after system reservations.
export const workers = [
  {
    name: 'East', cpu: 2000, memory: 2048,
    residents: [
      { name: 'Catalogue A', cpu: 500, memory: 512 },
      { name: 'Index worker', cpu: 750, memory: 768 },
    ],
  },
  {
    name: 'West', cpu: 1500, memory: 2048,
    residents: [
      { name: 'Catalogue B', cpu: 500, memory: 512 },
      { name: 'Catalogue C', cpu: 500, memory: 512 },
    ],
  },
];

export function placePod({ cpu, memory, location }, ledger = workers) {
  const nodes = ledger.map(worker => {
    const spareCpu = worker.cpu - worker.residents.reduce((sum, pod) => sum + pod.cpu, 0);
    const spareMemory = worker.memory - worker.residents.reduce((sum, pod) => sum + pod.memory, 0);
    const exclusions = [];
    if (location !== 'any' && location !== worker.name) exclusions.push('Required location differs.');
    if (cpu > spareCpu) exclusions.push(`CPU short by ${cpu - spareCpu} mCPU.`);
    if (memory > spareMemory) exclusions.push(`Memory short by ${memory - spareMemory} MiB.`);
    return { ...worker, spareCpu, spareMemory, exclusions };
  });

  return {
    nodes,
    selected: nodes.find(node => node.exclusions.length === 0)?.name ?? null,
    totalSpareCpu: nodes.reduce((sum, node) => sum + node.spareCpu, 0),
  };
}

export function traceRequest({ selectorMatches, podsReady }) {
  const matched = selectorMatches ? 2 : 0;
  const ready = podsReady ? matched : 0;
  return {
    matched,
    ready,
    firstFailedCheck: !matched ? 'Service selector match' : !ready ? 'Endpoint readiness' : null,
    configuration: [
      ['Service selector match', matched ? 'app=cedar matches two Cedar Pods.' : 'app=cedr matches no Pods.'],
      ['EndpointSlice readiness', !matched ? 'No matching Pod addresses to mark ready.' :
        ready ? 'Two matching addresses are ready.' : 'Both matching addresses are unready.'],
    ],
    path: [
      ['Cluster DNS', 'cedar.cedar.svc.cluster.local resolves to the Service.'],
      ['Service address and port 80', 'The configured ClusterIP and port are the request destination.'],
      ['Eligible backend', ready ? 'Forwarding selects a ready backend.' : 'Forwarding fails. There are zero ready backends.'],
      ['Pod listener on port 8080', ready ? 'The ready Cedar Pod answers the synthetic request.' : 'The request never reaches a Pod listener.'],
    ],
  };
}
