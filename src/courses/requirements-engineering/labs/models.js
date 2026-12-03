export const rewriteCases = {
  timing: {
    title: 'Name a timing boundary',
    draft: 'The system should quickly process observations and show a clear result.',
    measure: 'Give a bound in milliseconds or seconds and name the events that start and stop the timer.',
    reference: 'When the workspace accepts a valid update for the selected station during the reference replay, the workspace shall display the update within 2 seconds of acceptance.',
    review: 'The reviewer still needs the replay version, the browser observation method and the policy for superseded updates.',
  },
  state: {
    title: 'Describe a persistent state',
    draft: 'When a reading is old, it should be displayed nicely.',
    measure: 'Use a While clause and say what remains visible for the duration of the state.',
    reference: 'While the selected observation is classified Stale, the workspace shall display Stale beside it.',
    review: 'The separate classification rule defines the age boundary and what counts as usable time.',
  },
};

export function reviewDraft(text, caseId) {
  if (!text.trim()) return ['Write a candidate obligation to review.'];

  const prompts = [];
  if (!/\bshall\b/i.test(text)) {
    prompts.push('Use “shall” for an obligation in the OpenSky convention.');
  }
  if (!/\bthe workspace\s+shall\b/i.test(text)) {
    prompts.push('Name the workspace as the responsible subject immediately before “shall”.');
  }
  if (/\b(quick(?:ly)?|fast|nicely|clear|old|adequate(?:ly)?|appropriate(?:ly)?)\b/i.test(text)) {
    prompts.push('Check vague words. Replace them with an observable result or defined condition.');
  }
  if (/\bshall\b[^.]*\band\b/i.test(text)) {
    prompts.push('Check whether the conjunction joins obligations that need separate checks.');
  }
  if (caseId === 'timing' && !/\b\d+(?:\.\d+)?\s*(?:milliseconds?|seconds?|ms|s)\b/i.test(text)) {
    prompts.push(rewriteCases.timing.measure);
  }
  if (caseId === 'state' && !/^\s*while\b/i.test(text)) {
    prompts.push(rewriteCases.state.measure);
  }
  return prompts;
}

export const traceNodes = {
  'OS-NEED-01': { kind: 'Need', title: 'Determine whether the observation is current' },
  'N-02': { kind: 'Need', title: 'Retain historical observations for analysis' },
  'SYS-01': { kind: 'Requirement', title: 'Show station identity, acquisition time and freshness' },
  'SYS-02': { kind: 'Requirement', title: 'Keep old observations accessible as history' },
  'SW-01': { kind: 'Requirement', title: 'Classify freshness at the age boundary' },
  'SW-02': { kind: 'Requirement', title: 'Re-evaluate displayed status as time advances' },
  'SW-03': { kind: 'Requirement', title: 'Keep the latest usable acquisition selected' },
  'IF-01': { kind: 'Requirement', title: 'Agree on station identity and acquisition time' },
  'D-01': { kind: 'Design', title: 'Freshness classifier' },
  'D-02': { kind: 'Design', title: 'Station row and evaluation timer' },
  'T-01': { kind: 'Verification case', title: 'Classifier boundaries and invalid input' },
  'T-02': { kind: 'Verification case', title: 'Displayed status updates without a new message' },
  'T-03': { kind: 'Verification case', title: 'Integrated station identity and expiry replay' },
  'T-04': { kind: 'Verification case', title: 'Timestamp contract inspection and fixtures' },
  'T-05': { kind: 'Verification case', title: 'Historical observation retrieval' },
  'T-06': { kind: 'Verification case', title: 'Observation selection across late and invalid arrivals' },
  'V-01': { kind: 'Validation case', title: 'Unassisted North 07 handoff task' },
};

export const traceEdges = [
  { from: 'OS-NEED-01', to: 'SYS-01', kind: 'motivates' },
  { from: 'N-02', to: 'SYS-02', kind: 'motivates' },
  { from: 'SYS-01', to: 'SW-01', kind: 'derives' },
  { from: 'SYS-01', to: 'SW-02', kind: 'derives' },
  { from: 'SYS-01', to: 'SW-03', kind: 'derives' },
  { from: 'SW-01', to: 'IF-01', kind: 'derives' },
  { from: 'SW-01', to: 'D-01', kind: 'allocated to' },
  { from: 'SW-02', to: 'D-02', kind: 'allocated to' },
  { from: 'SW-01', to: 'T-01', kind: 'checked by' },
  { from: 'SW-02', to: 'T-02', kind: 'checked by' },
  { from: 'SYS-01', to: 'T-03', kind: 'checked by' },
  { from: 'SW-03', to: 'T-06', kind: 'checked by' },
  { from: 'IF-01', to: 'T-04', kind: 'checked by' },
  { from: 'SYS-02', to: 'T-05', kind: 'checked by' },
  { from: 'OS-NEED-01', to: 'V-01', kind: 'evaluated by' },
];

function reachable(start, edges, direction) {
  const origins = direction === 'forward' ? 'from' : 'to';
  const targets = direction === 'forward' ? 'to' : 'from';
  const visited = new Set([start]);
  const result = [];
  const queue = [start];

  for (const current of queue) {
    for (const edge of edges) {
      const next = edge[targets];
      if (edge[origins] !== current || visited.has(next)) continue;
      visited.add(next);
      queue.push(next);
      result.push({ id: next, via: current, kind: edge.kind });
    }
  }
  return result;
}

export function analyzeTrace(selected, { sourceLinked = true, checkLinked = true } = {}) {
  const edges = traceEdges.filter(({ from, to }) => (
    (sourceLinked || from !== 'OS-NEED-01' || to !== 'SYS-01')
    && (checkLinked || from !== 'SW-01' || to !== 'T-01')
  ));
  const requirements = Object.keys(traceNodes).filter(id => traceNodes[id].kind === 'Requirement');
  const rationaleEdges = edges.filter(({ kind }) => kind === 'motivates' || kind === 'derives');

  return {
    edges,
    upstream: reachable(selected, edges, 'backward'),
    downstream: reachable(selected, edges, 'forward'),
    orphans: requirements.filter(id => !reachable(id, rationaleEdges, 'backward')
      .some(({ id: source }) => traceNodes[source].kind === 'Need')),
    missingChecks: requirements.filter(id => !edges
      .some(({ from, kind }) => from === id && kind === 'checked by')),
  };
}

export const priorityItems = [
  { id: 'timestamp', title: 'Timestamp contract', days: 2, required: true, prerequisites: [] },
  { id: 'freshness', title: 'Freshness status', days: 3, required: true, prerequisites: ['timestamp'] },
  { id: 'diagnostics', title: 'Feed diagnostics', days: 3, points: 9, prerequisites: [] },
  { id: 'history', title: 'History filter', days: 2, points: 5, prerequisites: [] },
  { id: 'export', title: 'Filtered export', days: 4, prerequisites: ['history'] },
];

// Greedy ranking of feasible bundles in a single timebox. Each bundle includes its
// missing prerequisite, if any. This fixed example has no indirect prerequisites.
export function prioritizeRelease(capacityDays, exportPoints) {
  const items = priorityItems.map(item => item.id === 'export' ? { ...item, points: exportPoints } : item);
  const required = items.filter(item => item.required);
  const optional = items.filter(item => !item.required);
  const mandatoryDays = required.reduce((sum, item) => sum + item.days, 0);

  if (mandatoryDays > capacityDays) {
    return { mandatoryDays, feasible: false, selected: [], deferred: optional.map(item => item.id), remainingDays: capacityDays };
  }

  const selected = new Set(required.map(item => item.id));
  let remainingDays = capacityDays - mandatoryDays;
  while (remainingDays > 0) {
    const bundles = optional.filter(item => !selected.has(item.id)).map(item => {
      const prerequisites = optional.filter(candidate => (
        item.prerequisites.includes(candidate.id) && !selected.has(candidate.id)
      ));
      const members = [...prerequisites, item];
      const days = members.reduce((sum, candidate) => sum + candidate.days, 0);
      const points = members.reduce((sum, candidate) => sum + candidate.points, 0);
      return { members, days, score: points / days };
    });
    const best = bundles.filter(bundle => bundle.days <= remainingDays)
      .sort((first, second) => second.score - first.score || first.days - second.days)[0];
    if (!best) break;
    for (const item of best.members) selected.add(item.id);
    remainingDays -= best.days;
  }

  return {
    mandatoryDays, feasible: true, selected: [...selected],
    deferred: optional.filter(item => !selected.has(item.id)).map(item => item.id), remainingDays,
  };
}
