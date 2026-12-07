export const flowViews = {
  dashboard: {
    label: 'Dashboard',
    nodes: [
      { id: 'browser', label: 'Browser', type: 'Actor', zone: 'User' },
      { id: 'api', label: 'Readings API', type: 'Process', zone: 'Application' },
      { id: 'store', label: 'Readings store', type: 'Store', zone: 'Data' },
    ],
    flows: [
      { id: 'request', label: 'Reading request', from: 'browser', to: 'api', lane: -1, check: 'Verify the session and apply policy to the resolved reading.' },
      { id: 'response', label: 'Reading response', from: 'api', to: 'browser', lane: 1, check: 'Project authorised fields and apply the sensitive-response cache policy.' },
      { id: 'query', label: 'Tenant-scoped query', from: 'api', to: 'store', check: 'Bind query values and use the scope-limited service principal.' },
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
      { id: 'enqueue', label: 'Queue write', from: 'api', to: 'queue', check: 'Require the current approved job version and write it under the producer identity.' },
      { id: 'delivery', label: 'Queue delivery', from: 'queue', to: 'worker', check: 'Authenticate the worker to the queue and verify current approval and tenant scope.' },
      { id: 'send', label: 'Approved export', from: 'worker', to: 'archive', check: 'Use the approved destination, bounded response handling and egress controls.' },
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
  return { origin, destination, crossesBoundary: origin.zone !== destination.zone, check: flow.check };
}
