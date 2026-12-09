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

export function placePod({ cpu, memory, location }) {
  const nodes = workers.map(worker => {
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
    firstStoppedHop: !matched ? 'Service selector' : !ready ? 'Endpoint readiness' : null,
    hops: [
      ['Cluster DNS', 'cedar.cedar.svc.cluster.local resolves to the Service.'],
      ['Service port 80', 'The virtual address accepts traffic inside the cluster.'],
      ['Service selector', matched ? 'app=cedar matches two Cedar Pods.' : 'app=cedr matches no Pods.'],
      ['Endpoint readiness', !matched ? 'Skipped. No matched Pod address.' :
        ready ? 'Two ready addresses are available.' : 'Both matched addresses are unready.'],
      ['Pod port 8080', ready ? 'A ready Cedar Pod answers the synthetic request.' : 'No eligible backend for the request.'],
    ],
  };
}
