import { review } from './lesson.js';

export const modelReview = review('system-models-review', 'Review · System and failure models', [
  ['distributed-state', 'Two readers race for the last copy while their displays are stale. Which state proves the outcome?',
    ['The earliest kiosk timestamp', 'The reservation owner’s atomic result', 'The most recent catalogue refresh'], 1,
    'Catalogue copies are observations. The owner’s atomic operation decides the hold.'],
  ['partial-failure', 'Two paths share a 120 ms deadline. One commits at 40 ms but loses its reply and the other loses its request. Which result do both callers see?',
    ['Unknown', 'Committed', 'Aborted'], 0,
    'The observed timeout hides which of the two paths occurred.'],
  ['latency-and-throughput', 'A successful request takes 10 ms to reach the service, 30 ms at the service, and 10 ms to return. An independent required branch takes 70 ms end to end. What is the join time from a simultaneous launch?',
    ['50 ms', '70 ms', '120 ms'], 1,
    'The serial first branch takes 50 ms. A simultaneous join waits for the slower 70 ms branch.'],
]);

export const communicationReview = review('service-communication-review', 'Review · Calls and messages', [
  ['request-reply', 'An HTTP hold request yields 202 and a job identifier. Which user-facing status follows from that evidence?',
    ['Hold confirmed', 'Hold cancelled', 'Request accepted'], 2,
    'The acknowledgement covers acceptance. Completion needs separate evidence.'],
  ['queues-streams-pubsub', 'Two consumers need separate ordered replay of changes for a book. Which routing fits?',
    ['Key the retained stream by book with independent consumer positions', 'Spread each book’s events randomly with one shared position', 'Use one acknowledged queue and alternate workers across teams'], 0,
    'Keying preserves order inside a partition under the stated log contract. Separate positions allow independent replay.'],
  ['delivery-and-idempotency', 'A reservation commits, a worker restarts and the queue redelivers. Which transaction handles all three events?',
    ['Save the queue attempt after acknowledging it', 'Commit the hold with a caller-scoped operation result', 'Record a new request key on every worker attempt'], 1,
    'The repeated delivery must be able to find the already committed effect under the original key.'],
]);

export const timeReview = review('time-and-causality-review', 'Review · Time and causality', [
  ['physical-clocks', 'A’s timestamp is 50 ± 2 ms. B’s is 54 ± 3 ms on the same reference. What is justified?',
    ['A is strictly earlier by the bounds', 'B is strictly earlier by the bounds', 'The intervals allow either real-time order'], 2,
    'A lies in [48, 52] ms and B in [51, 57] ms, so order is unresolved.'],
  ['happens-before', 'An independent count gets an earlier wall timestamp than a publication at another branch. Which finding would establish influence in the event model?',
    ['The two events have different offset bounds', 'A chain connects the count to the publication', 'The count has a smaller scalar timestamp'], 1,
    'The causal relationship requires a path in local and message order.'],
  ['logical-clocks', 'A sends [3,0,0] and B starts its receive at [1,2,0]. What is B’s new vector?',
    ['[3,3,0]', '[4,2,0]', '[4,3,0]'], 0,
    'Merge to [3,2,0] and increment B’s component.'],
]);

export const storageReview = review('data-replication-review', 'Review · Copies and consistency', [
  ['replication-and-sharding', 'A fixed five-replica shard acknowledges once three store a version. What is the smallest read set that necessarily intersects the write set?',
    ['Two replicas', 'Three replicas', 'Four replicas'], 1,
    'Three plus two equals five, which can leave disjoint sets. Three plus three exceeds five.'],
  ['consistency-contracts', 'A successful hold update ends before a separate read begins, and the read returns the old value. What does this show if no other update intervened?',
    ['The history violates linearisability', 'The history proves eventual convergence', 'The history violates all consistency models'], 0,
    'A linearisable history must respect the completed update before the later read.'],
  ['partitions-and-pacelc', 'Catalogue reads use a local copy when links are healthy to avoid a 45 ms round trip. What trade-off is this?',
    ['Partition availability for partition consistency', 'Weaker freshness for lower healthy-path latency', 'Clock uncertainty for request throughput'], 1,
    'PACELC’s else case compares healthy latency with the consistency provided by coordination.'],
]);

export const coordinationReview = review('coordination-review', 'Review · Agreement and ownership', [
  ['consensus', 'Five voters split into groups of two, two and one. Which conclusion follows for majority-based agreement?',
    ['A pair can commit if it had a previous leader', 'Any one group can elect after a longer timeout', 'No group has enough voters to elect or commit alone'], 2,
    'Three votes are required. Changing which node times out cannot make more voters reachable.'],
  ['raft-and-paxos', 'A new Paxos proposer reads one previously accepted value in a majority of prepare replies. What must it propose?',
    ['The value returned at the highest accepted ballot', 'Its own value with the latest wall timestamp', 'The least common value in that majority'], 0,
    'Prepare replies preserve earlier choices through the highest accepted proposal.'],
  ['coordination-and-fencing', 'A sink has accepted generation 22. A delayed writer using generation 21 arrives after network recovery. What protects the sink?',
    ['The old owner’s local view of lease expiration', 'The sink rejecting an older generation atomically', 'The balancer preferring the newer node for fresh traffic'], 1,
    'The sink itself can enforce the observed generation floor even when a paused worker resumes.'],
]);

export const transactionReview = review('workflow-recovery-review', 'Review · Transactions and recovery', [
  ['atomic-commit', 'Both participants prepared. East learns commit, West loses the decision message. What should West do?',
    ['Abort after its deadline to release storage', 'Wait for durable decision evidence and then commit', 'Commit because a local yes vote is sufficient'], 1,
    'Prepared participants need the shared decision. A local timeout or a vote alone is insufficient.'],
  ['sagas-and-compensation', 'Supplies are unavailable after a seat hold is committed. Which action accords with a saga?',
    ['Release the seat through an idempotent compensating step', 'Rely on rolling back the supply transaction to release the seat', 'Suppress the cancel state and count the seat as available anyway'], 0,
    'The already committed seat can be amended by a separate local action.'],
  ['reliable-workflows', 'The hold and outbox intent share a transaction. The relay’s publish response disappears. Which claim can the API still make after reading the committed result?',
    ['The hold and the email both completed exactly once', 'No hold exists because relay confirmation is missing', 'The hold exists and notification publication is unresolved'], 2,
    'The transaction proves the hold and intent. It does not settle the relay’s outcome or final delivery.'],
]);

export const resilienceReview = review('resilience-review', 'Review · Serving through faults', [
  ['deadlines-and-retries', 'The caller has 65 ms left. Backoff takes 20 ms and an attempt needs at least 50 ms. Which action respects the budget?',
    ['Retry immediately and discard the deadline', 'Finish with the operation’s current outcome', 'Wait 20 ms and grant 65 ms to the attempt'], 1,
    'The retry would need at least 70 ms. Stopping preserves the original deadline.'],
  ['backpressure-and-capacity', 'A pool completes 50 requests/s and offers remain at 70 requests/s for 2 s. It starts empty with 30 waiting slots and rejects overflow. What is the outcome?',
    ['30 queued and 10 rejected', '40 queued and 0 rejected', '20 queued and 20 rejected'], 0,
    'The two windows create 40 excess requests. Thirty wait and the remaining ten are rejected.'],
  ['discovery-and-degradation', 'A failed zone leaves two workers at 60 requests/s each and a 140 requests/s load. Which plan can preserve essential work in the model?',
    ['Route all 140 requests/s to the two workers and expand the queue', 'Throttle or remove at least 20 requests/s of optional work', 'Raise retry attempts while retaining the same traffic mix'], 1,
    'The remaining capacity is 120 requests/s. At least 20 requests/s must be deferred, shed or removed in this simplified calculation.'],
]);

export const evidenceReview = review('architecture-evidence-review', 'Review · Evidence and architecture', [
  ['distributed-tracing', 'Two required spans launch together and take 80 ms and 100 ms. The parent takes 140 ms. What path time remains to investigate beyond the children’s join?',
    ['0 ms', '40 ms', '60 ms'], 1,
    'The join costs 100 ms when they launch together. The parent elapsed time exceeds that by 40 ms.'],
  ['failure-injection', 'Which fault probes whether a hold mutation is safe to replay?',
    ['Drop the reply after commit and retry the same key', 'Drop every request before the service receives it', 'Restart a read-only cache before a healthy hold request'], 0,
    'Only the first creates an unknown caller result after a durable mutation.'],
  ['architecture-selection', 'Search may be stale temporarily but confirmed holds must stay unique. Which architecture fits a branch partition?',
    ['Confirm hold writes at every local catalogue replica', 'Let each isolated branch accept holds from its latest replica', 'Allow labelled stale search and require authority for confirmed holds'], 2,
    'Specify behaviour per operation. Search can keep its weaker guarantee while hold allocation requires current authority.'],
]);

export const capstone = {
  ...review('library-service-capstone', 'Capstone · Harbor County Library', [
    ['partitions-and-pacelc', 'East is isolated from the other two copies. How should it handle a request for the last copy?',
      ['Confirm using the last replicated catalogue state', 'Assign a hold when a second kiosk retries the same copy', 'Wait or reject until the owner can confirm the hold'], 2,
      'The last-copy invariant requires evidence from the authoritative path.'],
    ['delivery-and-idempotency', 'The client retries a timed-out operation. Which key should it send?',
      ['The original caller-scoped operation key', 'A new unique key for each retry', 'The trace ID of a different successful call'], 0,
      'Stable operation identity lets the owner recover the outcome or safely process the first effective attempt.'],
    ['backpressure-and-capacity', 'Peak demand is 120 requests/s, and one outage leaves two workers at 55 requests/s each. What deficit must the design address?',
      ['0 requests/s', '5 requests/s', '10 requests/s'], 2,
      'Two surviving workers provide 110 requests/s in the model, 10 below the offered rate.'],
    ['failure-injection', 'A fault run finishes with one durable hold, but no records show queue drain. Which question remains open?',
      ['Whether the hold persisted in the final store', 'Whether the fault was within the declared model', 'Whether the queue recovered within its objective'], 2,
      'The durable reservation count checks one safety claim. Recovery requires time and backlog evidence.'],
  ]),
  description: 'Use a design record and synthetic histories to defend a library reservation and catalogue architecture. The scored questions cover model interpretation; apply the criteria to the design evidence.',
  task: [
    'Harbor County expects 120 lookups/s at peak. Three zones each sustain 55 lookups/s in isolation. A lookup objective is 99% successful within 200 ms over 10 minutes. In the outage scenario, one zone remains unavailable for that entire window and demand stays at 120/s. Count timeouts, rejections and deferred lookups that miss 200 ms against the original attempt population. Catalogue data may be up to 60 s old in degraded mode. No physical copy may have more than one active confirmed hold. Notifications may lag by up to 120 s after recovery.',
    '1. Draw a service diagram and list the owner, acknowledgement boundary and consistency promise for lookup, reservation and notification. Compare a single-owner design with replicated or sharded ownership and write down when you would switch.',
    '2. Use the exchange, replica and capacity labs or the Node fixtures on the Sources page to capture a baseline, a lost reply, an isolated replica and a worker outage. The lab uses 50 requests/s per worker to show queue mechanics. Calculate the capstone’s capacity separately from the figures above. Record control values and the model’s limits. Sketch a durable state history for a retry and relay replay with stable keys.',
    '3. Compute the post-fault deficit and the upper bound on the steady-state success fraction. Change one operating control or capacity assumption and predict its effect on the objective. Specify a controlled load test that could disprove the 200 ms objective, including timeouts, rejected requests, queue age and what counts as successful recovery.',
    '4. Turn the findings into a one-page decision record. Include one recommendation for future measurement and the exact evidence that would reverse the architecture choice.',
  ].join('\n\n'),
  criteria: [
    'The diagram locates authoritative state and defines consistency, acknowledgement and a distinct user-visible outcome for each operation.',
    'The fault model declares reachability, durable recovery and correlated failures. The last-copy invariant holds through the illustrated partition and retry histories.',
    'The record gives repeatable lab settings, traces, observations and a clear limit on how the synthetic results generalise.',
    'The calculation identifies the 10 lookups/s deficit and the 110/120 ≈ 91.7% capacity ceiling. Show how the proposed change affects the objective, count misses against attempted work and check recovery.',
    'The alternatives are compared against the actual requirements, and the decision includes a concrete trigger for reconsideration.',
  ],
};
