// Keep the main drawing and every following drawing next to the concept that explains it.
const placements = {
  'host-and-site-introduction': {
    'The job needs several resources at once': 'tile-journey',
    'The site keeps the host running': 'shared-plug',
  },
  'servers-and-bottlenecks': {
    'A server is a path through finite resources': 'servers-and-bottlenecks',
    'Measure work and waiting at the same time': 'tile-ceiling',
    'Size the working set as well as the processor': 'memory-fit',
  },
  'data-centre-dependencies': {
    'Facilities supply the conditions for operation': 'battery-gap',
    'Draw independent paths and shared dependencies': 'data-centre-dependencies',
    'Distinguish spare capacity and safe maintenance': 'feed-margin',
  },
  'virtualisation-and-placement': {
    'Compare bare metal with full virtualisation': 'host-stacks',
    'Trace the guest and its virtual network': 'virtualisation-and-placement',
    'Share eight physical cores': 'core-turns',
    'Reserve by resource and placement': 'guest-reserve',
  },
  'data-infrastructure-introduction': {
    'The application sees an interface': 'reading-address',
    'Copying data and recovering it answer different questions': 'delete-ripple',
  },
  'storage-interfaces': {
    'Start with what the application addresses': 'storage-interfaces',
    'Attachment describes the path to the device': 'block-distance',
  },
  'storage-performance': {
    'Count operations and bytes separately': 'byte-parcels',
    'Concurrency can expose a different limit': 'flight-knee',
  },
  'durable-data-lifecycle': {
    'Redundancy addresses specific failure scenarios': 'mirror-stripe',
    'Separate snapshots, backups and restoration': 'durable-data-lifecycle',
    'Policies follow records from ingestion to deletion': 'archive-age',
  },
  'service-and-traffic-introduction': {
    'A service includes a division of responsibility': 'patch-seam',
    'Reachability needs several choices to agree': 'failed-journey',
  },
  'cloud-service-models': {
    'Recognise a cloud operating model': 'pooled-hours',
    'Move the management boundary': 'service-seam',
    'Choose a deployment model independently': 'hybrid-crossing',
  },
  'regions-zones': {
    'Scope each dependency': 'queue-map',
    'Apply the provider vocabulary per service': 'zone-scope',
    'Use geographic separation with an explicit reason': 'orphan-workers',
  },
  'cloud-network-topology': {
    'Draw entry and service paths': 'edge-return',
    'Match an address to a route': 'route-prefix',
    'Check filters in both directions': 'return-gate',
    'Map intent across providers': 'subnet-scope',
  },
  'delivery-and-identity': {
    'Authorise an actor to perform an action': 'identity-check',
    'Separate user, workload and control-plane access': 'two-identities',
    'Verify access from the actual execution environment': 'worker-evidence',
  },
  'deploy-and-scale-introduction': {
    'Desired capacity takes time to become useful capacity': 'late-workers',
    'Record the intended deployment': 'requested-version',
  },
  'elastic-compute': {
    'Distinguish capacity, demand and ready workers': 'target-load',
    'Use a workload-shaped model': 'storm-drain',
  },
  'infrastructure-as-code': {
    'Separate provisioning from configuration': 'provision-config',
    'Describe the target or describe the steps': 'drift-count',
    'Plan changes against state and drift': 'plan-surprise',
  },
  'containers-and-orchestration': {
    'Package a workload and choose its isolation boundary': 'kernel-pair',
    'Separate placement from execution': 'containers-and-orchestration',
    'Give clients a stable service identity': 'surviving-endpoint',
  },
  'delivery-environments': {
    'Replace a runtime from a versioned artefact': 'single-build',
    'Keep rollout and rollback executable': 'mixed-readers',
  },
  'reliable-operation-introduction': {
    'Find what fails together': 'common-feed',
    'A recovery question has two clocks': 'two-clocks',
  },
  'ha-and-failure-domains': {
    'Count the resources available after failure': 'pool-loss',
    'Look for common-mode failure': 'common-queue',
  },
  'recovery-objectives': {
    'Anchor two objectives to the disruption': 'recovery-ruler',
    'Estimate the critical recovery path': 'restore-slope',
  },
  'observe-and-size': {
    'Tie signals to customer work and resources': 'queue-slope',
    'Look at the slowest responses': 'slow-tail',
    'Choose a boundary and denominator': 'missing-minute',
  },
  'location-and-economics-introduction': {
    'The job and its data travel differently': 'local-race',
    'Pay for the service you actually propose': 'peak-area',
  },
  'cost-and-utilisation': {
    'Track the cost of unused capacity and movement': 'slot-area',
    'Change one assumption at a time': 'cost-crossing',
  },
  'specialised-compute': {
    'Place tightly coupled work as a connected allocation': 'synchronised-work',
    'Check what fits in device memory': 'gpu-space',
    'Compare procurement and scheduling risk': 'staging-deadline',
  },
  'restricted-and-hybrid': {
    'Trace every data class and derivative': 'restricted-and-hybrid',
    'Plan for edge, hybrid and air-gapped operation': 'offline-space',
  },
  'architecture-study-introduction': {
    'Screen each design against the same constraints': 'eligible-price',
    'Give a recommendation a condition': 'revisit-cost',
  },
  'architecture-decision': {
    'Screen the requirements before ranking costs': 'storm-slots',
    'Compare candidates on the same job and boundary': 'severed-link',
    'Keep the recovery and cost ledgers auditable': 'decision-evidence',
  },
};

export function illustrated(lesson) {
  const [[figureAfter, mainFigure], ...more] = Object.entries(placements[lesson.id]);
  return { ...lesson, illustration: true, figureAfter, mainFigure, conceptFigures: Object.fromEntries(more) };
}
