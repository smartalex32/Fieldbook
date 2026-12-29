/** `checkAt` is the side that makes the check: the sender or the receiver. */
export const flowViews = {
  dashboard: {
    label: 'Dashboard',
    nodes: [
      { id: 'browser', label: 'Browser', type: 'Actor', zone: 'User' },
      { id: 'api', label: 'Readings API', type: 'Process', zone: 'Application' },
      { id: 'store', label: 'Readings store', type: 'Store', zone: 'Data' },
    ],
    flows: [
      { id: 'request', label: 'Reading request', carries: 'reading 14?', from: 'browser', to: 'api', lane: -1, checkAt: 'api', check: 'Find the session, then apply the rules to the real reading.' },
      { id: 'response', label: 'Reading response', carries: '5.1 m', from: 'api', to: 'browser', lane: 1, checkAt: 'api', check: 'Send only the fields this person may see, and tell caches not to keep them.' },
      { id: 'query', label: 'Store query', carries: 'North, 14', from: 'api', to: 'store', checkAt: 'api', check: 'Pass the values separately from the query, and use a database account with few rights.' },
    ],
  },
  exports: {
    label: 'Exports',
    nodes: [
      { id: 'api', label: 'Readings API', type: 'Process', zone: 'Application' },
      { id: 'queue', label: 'Export queue', type: 'Store', zone: 'Application' },
      { id: 'worker', label: 'Export worker', type: 'Process', zone: 'Worker' },
      { id: 'archive', label: 'Archive', type: 'External service', zone: 'Destination' },
    ],
    flows: [
      { id: 'enqueue', label: 'Queue write', carries: 'job 31', from: 'api', to: 'queue', checkAt: 'api', check: 'Write the job only if this version of it is approved.' },
      { id: 'delivery', label: 'Queue delivery', carries: 'job 31', from: 'queue', to: 'worker', checkAt: 'worker', check: 'The worker proves who it is, then looks up the approval and the tenant.' },
      { id: 'send', label: 'Approved export', carries: 'export', from: 'worker', to: 'archive', checkAt: 'worker', check: 'Send only to the approved archive, and limit how much of its answer is read.' },
    ],
  },
};

export function describeFlow(viewId, flowId) {
  if (!Object.hasOwn(flowViews, viewId)) return null;
  const { nodes, flows } = flowViews[viewId];
  const flow = flows.find(item => item.id === flowId);
  if (!flow) return null;
  const origin = nodes.find(node => node.id === flow.from);
  const destination = nodes.find(node => node.id === flow.to);
  return { origin, destination, crossesBoundary: origin.zone !== destination.zone, checkAt: flow.checkAt, check: flow.check };
}
