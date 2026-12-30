// Keep the main drawing and every following drawing next to the concept that explains it.
const placements = {
  'from-container-to-cluster': {
    'A running copy has somewhere to live': 'nested-copy',
    'Describe the result you want to keep': 'missing-reader',
  },
  'read-api-objects': {
    'Confirm the destination': 'context-scope',
    'Read the identity before the intent': 'manifest-indent',
    'Keep matching and ownership separate': 'label-sieve',
    'Inspect before submitting': 'dry-difference',
  },
  'trace-control-plane': {
    'Observe and act through the API': 'trace-control-plane',
    'Distinguish execution from its dependencies': 'pull-interruption',
  },
  'reconcile-replicas': {
    'Compare the desired count with what exists': 'object-gap',
    'Track existence, placement and availability': 'reader-stages',
  },
  'choose-workload': {
    'Choose by lifetime and placement': 'workload-clock',
    'Test startup, readiness and liveness separately': 'probe-decisions',
    'Decide what repeated work would mean': 'repeated-index',
  },
  'why-work-waits': {
    'A reservation must fit on one machine': 'indivisible-work',
    'Replacement can need a temporary extra slot': 'temporary-place',
  },
  'budget-resources': {
    'Use one unit within each column': 'unit-ladders',
    'Compare separate balances': 'exact-fit',
  },
  'requests-and-limits': {
    'Start with what is allocatable': 'quiet-node',
    'Distinguish CPU time and memory': 'throttle-wait',
    'Use the relevant accounting model': 'sum-request',
  },
  'schedule-a-pod': {
    'Filter before ranking': 'east-west-ledger',
    'Read filters and preferences': 'filter-score',
    'Explain a result from the rejected nodes': 'west-only',
  },
  'roll-a-deployment': {
    'Change the template to start a revision': 'revision-buds',
    'Calculate the overlap and availability floor': 'quarter-rounding',
    'Keep readiness and capacity as separate gates': 'stall-pair',
  },
  'scale-work-and-nodes': {
    'Work from a measured signal': 'weighted-area',
    'Round a recommendation to whole copies': 'replica-stair',
    'Choose the loop that addresses the bottleneck': 'node-gap',
  },
  'stable-addresses-and-data': {
    'Give callers a stable destination': 'retained-name',
    'Decide which data must outlive the copy': 'retained-index',
  },
  'follow-a-service': {
    'Connect the name and port to a Service': 'named-target',
    'Use labels to find candidates and readiness to qualify them': 'two-candidates',
    'Select reachability on purpose': 'headless-lookup',
  },
  'route-external-requests': {
    'Separate the edge address from the route': 'route-external-requests',
    'Read which team owns each Gateway resource': 'gateway-split',
    'Confirm the full route': 'missing-turn',
  },
  'bind-persistent-data': {
    'Ask for storage through a claim': 'bind-persistent-data',
    'Consider the attachable location': 'east-volume',
    'Plan for shared reads': 'readers-share',
    'Record reclaim and restore separately': 'reclaim-disc',
  },
  'protect-stateful-data': {
    'Keep each member recognisable': 'numbered-return',
    'Prove the application can read the recovered data': 'earlier-restore',
  },
  'who-can-change-what': {
    'Give settings and credentials different treatment': 'separate-inputs',
    'Ask which boundary should decide': 'different-gates',
  },
  'deliver-settings-and-secrets': {
    'Choose a reload boundary deliberately': 'reload-tracks',
    'Test the new credential before removing the old one': 'rotation-overlap',
  },
  'authorise-identities': {
    'Make three decisions at distinct gates': 'authorise-identities',
    'Bind only the required verbs and resources': ['monitor-scope', 'outside-namespace'],
  },
  'isolate-pod-traffic': {
    'Determine the direction for each Pod': 'incoming-gate',
    'Collect positive and negative evidence': 'controlled-pair',
  },
  'run-with-less-privilege': {
    'Set the process constraints explicitly': 'owner-read',
    'Enforce a workload baseline at admission': 'warn-enforce',
    'Decide which kind of rootless you need': 'identity-planes',
  },
  'who-owns-desired-state': {
    'Separate inputs and running objects': 'render-only',
    'Decide who keeps the live state in line': 'competing-writers',
  },
  'package-a-release': {
    'Distinguish a chart, its inputs and a release': 'chart-fan',
    'Read the generated output': 'wrong-socket',
    'Use an overlay when composition is enough': 'overlay-diff',
  },
  'extend-with-operators': {
    'Extend the vocabulary of the API': 'stored-request',
    'Put repeated operational knowledge in a controller': 'restart-lookup',
    'Review ownership and deleting with data present': 'request-deletion',
  },
  'reconcile-from-git': {
    'Pull a version that can be identified later': 'reconcile-from-git',
    'Distinguish sync, drift repair and health': 'sync-versus-health',
    'Recover where the desired version is owned': 'source-revert',
  },
  'when-the-dashboard-turns-red': {
    'Start at the observed symptom': 'adjacent-events',
    'Contain and verify': 'same-search',
  },
  'read-cluster-evidence': {
    'Scope the observation and read the state': 'node-or-pull',
    'Use outputs that answer different questions': 'evidence-span',
    'Test a boundary and keep the time window': 'endpoint-check',
  },
  'recover-a-release': {
    'Match the intervention to evidence': 'twin-shortfall',
    'Confirm the same path after recovery': 'verify-index',
  },
  'operate-a-restricted-site': {
    'List which artefacts and services must be local': 'cold-supply',
    'Assign an owner to each infrastructure dependency': 'operate-a-restricted-site',
    'Plan for control-plane and data recovery': ['rack-votes','separate-backups'],
  },
  'rehearse-cedar': {
    'Make the release claim falsifiable': 'maintenance-slot',
    'Rehearse a success and a failure': ['rehearsal-plot','repair-comparison'],
    'Separate proof of placement, health and recoverability': 'restore-witness',
  },
};

export function illustrated(lesson) {
  const [[figureAfter, mainFigure], ...more] = Object.entries(placements[lesson.id]);
  return { ...lesson, illustration: true, figureAfter, mainFigure, conceptFigures: Object.fromEntries(more) };
}
