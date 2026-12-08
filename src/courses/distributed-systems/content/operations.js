import { lesson } from './lesson.js';
import { cambridge, sources as s } from './sources.js';

export const transactions = [
  lesson({
    id: 'atomic-commit',
    minutes: 17,
    illustration: true,
    figureAfter: 'Prepare first, decide second',
    title: 'Two-phase commit across owners',
    summary: 'Follow a decision that must be saved by all participants or by none, including when the coordinator goes offline.',
    prerequisites: ['consensus', 'consistency-contracts'],
    intuition: 'A transfer must debit the sending branch and credit the receiving branch together. Each branch owns its own inventory shard.',
    concepts: [
      ['Specify the atomic boundary', 'A **distributed transaction** changes records owned by different participants. Atomic commit gives them one decision. They all save their changes or they all abandon them. Isolation concerns which interleavings and observations are allowed and needs separate concurrency control. A decision from a majority alone cannot commit if a required participant cannot prepare.'],
      ['Prepare first, decide second', 'In **two-phase commit** (2PC), the coordinator asks every participant to prepare. A yes voter durably records that it can commit and keeps the resources needed to honor the decision, often locks. If all vote yes, the coordinator may durably record commit before announcing it. A no vote forces abort. Participants learn and durably apply the same decision.'],
      ['Recover without guessing', 'A participant that voted yes can become **in doubt** when it loses contact before learning the outcome. It cannot safely abort just because a timeout fired: another participant may already know commit. Classic 2PC can block until the decision can be recovered. Replicating a decision service can improve coordinator availability, with participant reachability and durability still part of the design.'],
    ],
    examples: [['A crash after the decision', 'Both branches prepare. At 35 ms the coordinator logs commit, informs East, and crashes before informing West. West holds prepared resources. When the coordinator recovers, it replays commit and West finishes. West guessing abort after 100 ms could break atomicity.']],
    questions: [
      ['A participant cannot reserve needed storage and votes no. Can all the other participants still commit the transfer?', 'No. Every required participant must be able to commit. The coordinator records abort and the participants undo or release prepared work.'],
      ['What result may a yes voter safely report after losing the coordinator?', 'It can report that the outcome is pending or unknown. To decide commit or abort it needs reliable evidence of the global decision.'],
    ],
    check: ['What must the coordinator do before announcing commit in the model?', ['Collect a majority of yes votes and release locks', 'Receive all yes votes and durably record commit', 'Receive any yes vote and immediately respond'], 1, 'Every required participant must prepare and the decision must survive coordinator recovery.'],
    sources: [cambridge('§7.1, pp. 67–69'), s.commit],
  }),
  lesson({
    id: 'sagas-and-compensation',
    title: 'Sagas and compensating actions',
    summary: 'Plan independent steps and decide what each earlier step can do to offset a later failure.',
    prerequisites: ['atomic-commit', 'delivery-and-idempotency'],
    intuition: 'A library workshop workflow books a seat, reserves supplies and schedules a confirmation. Supplies may be unavailable after a seat has been held.',
    concepts: [
      ['Commit local steps', 'A **saga** splits a long job into steps that each save their own result. Other users and processes can see intermediate state. A failure can trigger compensations for prior steps, such as releasing a seat. Compensation is a business operation with its own preconditions and effects. A sent email may already have been seen; a correction can amend it.'],
      ['Keep durable workflow progress', 'In **orchestration**, a workflow owner records steps and issues commands. In **choreography**, services subscribe to events and advance their parts of the process. Both designs need a way to connect messages to the same workflow and save enough progress to resume after a failure. Give each step and undo action a stable identifier so a retry keeps the same effect. Keep an undo action marked pending or failed until it succeeds or an operator resolves it.'],
      ['Choose based on observable guarantees', 'A saga is suitable when intermediate states are meaningful and there are acceptable compensating actions. For an invariant that intermediate states would violate, use a single atomic boundary, or evaluate distributed atomic commit with a suitable isolation contract. For instance, make the seat service the only owner of available seats while a saga manages the optional supplies.'],
    ],
    examples: [['Handle a failed supplies reservation', 'Create a seat hold marked pending. Supplies then reject the request. Record a release-seat command and retry it under the same compensation identifier if its reply is lost. Close the workflow only after durable evidence of release. The reader sees pending followed by canceled.']],
    questions: [
      ['Why can a reader see “pending” before a saga is finished?', 'The seat hold is already committed at the seat service. The workflow can expose this state while later steps run. A transaction with stronger isolation could hide intermediate effects.'],
      ['A confirmation email was already sent. What can compensation honestly promise?', 'It can send a correction and record the corrected workflow state. It cannot withdraw what the reader already saw.'],
    ],
    check: ['When is a saga the strongest fit for a workflow?', ['Every participant must hold uncommitted locks to the end', 'Intermediate states and business compensation are acceptable', 'Every external side effect must be physically reversible'], 1, 'Locally committed steps can become visible. Compensation amends their effects according to business rules.'],
    sources: [s.saga, s.outbox],
  }),
  lesson({
    id: 'reliable-workflows',
    title: 'Recovery across workflow boundaries',
    summary: 'Decide what saved records a restarting service needs to finish an operation without repeating its effect.',
    prerequisites: ['sagas-and-compensation', 'coordination-and-fencing'],
    intuition: 'A same-branch reservation works online and drives notifications later. During recovery the service receives the same request and notification intent again.',
    concepts: [
      ['Make each durable boundary explicit', 'Keep the last-copy decision and operation record in one transaction at the reservation owner. Put notification intent in that same commit through an outbox. Let the caller recover the reservation outcome by operation identifier; let the delivery path expose a separate notification status.'],
      ['Separate proof of success from proof of delivery', 'A producer acknowledgement may mean the intent is accepted, while a consumer acknowledgement may mean its own durable processing finished. An external side effect like email depends on the provider’s own contract. Track an unknown outcome when that boundary lacks a reliable identifier or a status API.'],
      ['Replay and reconcile', 'Recovery processes read a durable checkpoint and retry unresolved work under the same identifier. If a lease grants one resumer ownership, atomically reject its stale fencing tokens at the resource it can update. Find intents whose age exceeds the stated delivery objective. Distinguish a still-pending step from a permanent rejection, and record manual reconciliation as a workflow decision with evidence.'],
    ],
    examples: [['Follow one operation identifier', 'Operation L42 commits hold H7 and notification intent E9. The client misses the response and retries L42, receiving H7. The relay sends E9 twice. A consumer with durable deduplication records one local send intent, and the email provider’s contract determines the final external-effect claim.']],
    questions: [
      ['The relay logs E9 as published. What can a support agent say about the reader’s email?', 'Publishing shows progress at the broker boundary. Check the consumer and provider status before claiming email delivery.'],
      ['The same idempotency key arrives with a different book identifier. How should recovery treat it?', 'Reject the conflict. Replaying the prior result or treating the changed payload as the same operation would give an ambiguous contract.'],
    ],
    check: ['The API must recover an unknown hold result after a restart. Which is sufficient evidence?', ['A previously received broker publish acknowledgement', 'The operation result stored in the same commit as the hold', 'A trace span showing the handler was invoked'], 1, 'The durable result and hold share a commit boundary. Invocation and publication tell you about different parts of the path.'],
    sources: [s.outbox, s.kafka, s.saga],
  }),
];

export const resilience = [
  lesson({
    id: 'deadlines-and-retries',
    title: 'Deadlines, retry budgets and breakers',
    summary: 'Divide the time a caller will wait and limit retries so they cannot swamp a struggling service.',
    prerequisites: ['latency-and-throughput', 'delivery-and-idempotency'],
    intuition: 'A 250 ms reservation deadline expires while the gateway and service each retry the same dependency.',
    concepts: [
      ['Budget across the whole path', 'A **deadline** bounds when the caller must finish. A **timeout** caps time spent on a particular operation or phase. Propagate remaining time, account for connect, queue and request work, and cancel when feasible. Cancellation may race with durable commit. Treat late or lost responses as unknown outcomes when an effect might already exist.'],
      ['Retry selectively and with spacing', 'Only retry errors for which a later attempt could help and the operation can be safely repeated. Allow retries at one tier when possible. Exponential **backoff** increases delay between attempts up to a cap; **jitter** adds randomness to avoid synchronized bursts. Limit attempts by the original deadline and a shared retry budget, such as a capped fraction of traffic.'],
      ['Fail quickly when continuing would hurt', 'A **circuit breaker** is closed during ordinary calls. After failures cross a policy threshold it opens, rejects or triggers a fallback, and later becomes half-open to allow limited probes. A successful probe can close the breaker under its recovery policy. A breaker reduces wasted calls and adds its own state and recovery modes.'],
    ],
    examples: [['Budget 250 ms and count attempts', 'Reserve 30 ms for gateway work, 20 ms for backoff, and at most 100 ms for each of two attempts. The planned time is 250 ms. If three independent layers each make up to three attempts per incoming call, the deepest dependency can instead see up to 3 × 3 × 3 = 27 calls.']],
    questions: [
      ['An operation has 40 ms remaining and the policy requires 15 ms backoff plus at least 35 ms for a useful attempt. Should it retry?', 'No. The retry needs at least 50 ms. Return the appropriate result under the operation contract and preserve the key for later reconciliation.'],
      ['A circuit opens after errors. How does a half-open state help recovery?', 'It permits a limited number of test calls so recovery can be detected without immediately sending all waiting traffic.'],
    ],
    check: ['Which retry plan best controls a transient outage at a shared dependency?', ['Retry at every tier until a successful response', 'Resume retries for every caller at the same time', 'Bound retries to one tier and stagger their timing'], 2, 'One retry owner limits amplification, while jitter spreads the allowed attempts.'],
    sources: [s.grpc, s.retry, s.breaker, s.cascade],
  }),
  lesson({
    id: 'backpressure-and-capacity',
    title: 'Backpressure at a bottleneck',
    summary: 'Count how fast waiting work grows and how long it takes to clear when capacity returns.',
    prerequisites: ['deadlines-and-retries', 'queues-streams-pubsub'],
    intuition: 'The end of a reading challenge doubles search traffic while a lookup worker is unavailable.',
    concepts: [
      ['Keep a rate balance', String.raw`Let $\lambda$ be offered arrivals per second and $\mu$ be potential completions per second. In a fixed-rate model whose workers serve whenever work is queued with a nonempty queue and no rejections, the backlog changes by $(\lambda-\mu)\Delta t$ requests over $\Delta t$ seconds, floored at zero when draining. If admitted demand exceeds capacity for long enough, a finite queue fills. Bigger queues can hide overload while increasing wait.`],
      ['Choose who slows down', '**Backpressure** communicates limited downstream capacity so upstream sends less or waits, for example using pull-based credits. **Load shedding** rejects work to protect useful throughput. Bound in-flight calls, limit queues, give clients actionable retry signals, and prioritize essential work. Measure the rate of rejected or expired work alongside throughput.'],
      ['Plan for skew and failures', 'Estimate capacity after removing the largest failure domain included in the operating model. A failure domain is a set of components likely to fail together. Measure the actual bottleneck and replay bursty traffic. For a stable system measured at one boundary, Little’s law relates average number in system to admitted throughput times average sojourn time. An unstable queue cannot be sized by assuming a steady average.'],
    ],
    examples: [['Detect a capacity deficit', 'At 120 arrivals/s and 100 completions/s, a queue grows by 20 requests/s when full service is used. A buffer of 60 waiting requests fills in 3 s from empty. If arrivals drop to 80 requests/s after capacity recovers to 100 requests/s, 60 queued requests take 3 s to drain under the constant-rate model.']],
    questions: [
      ['Three zones each provide 60 requests/s. With one zone down and 100 admitted requests/s, how much steady headroom remains?', 'Two zones provide 120 requests/s, leaving 20 requests/s with balanced work and rates averaged as a continuous flow. Hot keys or shared bottlenecks can reduce the usable headroom.'],
      ['A stable lookup service admits 150 requests/s with a mean stay of 0.08 s. What is its mean number in flight, including waiting?', 'Use Little’s law at the lookup boundary: 150 requests/s × 0.08 s = 12 requests on average. The rate and duration describe the same admitted population.'],
    ],
    lab: 'failure',
    labOptions: { mode: 'failure' },
    labPrompt: 'Run the healthy queue, then remove one worker and observe backlog and rejections. Turn on backpressure and compare rejected work with work deferred upstream. After repair, a zero local queue can still leave upstream work owed.',
    labModelNote: 'A deterministic one-second model serves before capping queued excess. Upstream deferrals are counted and left outside the model. It gives counts rather than response-time percentiles.',
    check: ['A worker pool sustains 90 completions/s while 110 requests/s are admitted. How does a nonempty unbounded queue change?', ['It grows at 20 requests/s', 'It drains at 20 requests/s', 'It stabilizes at 20 requests'], 0, 'The rate difference is 110 − 90 = 20 requests/s until a limit or policy changes one of the rates.'],
    sources: [s.overload, s.cascade, s.tail, s.little],
  }),
  lesson({
    id: 'discovery-and-degradation',
    title: 'Routing and graceful degradation',
    summary: 'Decide which critical requests can still work when some servers or services go offline.',
    prerequisites: ['backpressure-and-capacity', 'partitions-and-pacelc'],
    intuition: 'Catalog recommendations fail during a node rollout. Searching and reserving should remain possible.',
    concepts: [
      ['Discover endpoints and select a destination', '**Service discovery** resolves a stable service name to current endpoints. **Load balancing** chooses a destination from those available. A Kubernetes Service provides stable discovery and routing to a changing set of backends represented by EndpointSlices. Readiness, endpoint propagation and long-lived connections can affect which pods actually receive traffic. Round robin fits similar work. Least-outstanding routing can help when work durations differ, if the balancer sees enough current load.'],
      ['Isolate faults and pick what may degrade', '**Fault tolerance** retains a specified function through stated faults. Use replicas in independent failure domains, bounded worker pools and failover capacity. **Graceful degradation** reduces optional work, such as disabling recommendations or serving an explicitly stale catalog, preserving reservation authority. A separate dependency, quota or cache can reduce correlated failure if its own boundaries are real.'],
      ['Manage cached freshness', 'A **cache** stores a reusable response. A freshness lifetime bounds how long a stored HTTP response may be reused without validation under its policy. Validators can let the origin confirm an unchanged representation. Expiring many keys together can spike origin traffic; spread expiry or coalesce concurrent fills. Use the authoritative reservation store for allocating inventory. State what stale fallback is permitted to show.'],
    ],
    examples: [['Separate catalog and hold status', 'Permit catalog details to show an age of up to 60 s during an outage if the contract explicitly allows stale reads. Route a hold creation only to an authoritative service. With recommendations disabled, users still search and the kiosk never presents cached availability as confirmation.']],
    questions: [
      ['A name resolves correctly but a request still reaches a terminating backend. What distinctions should you check?', 'Check readiness, how quickly endpoint changes reach the balancer, and connection reuse or draining. Working name resolution only establishes the discovery step.'],
      ['A healthy zone has 70 requests/s spare capacity before a peer fails and inherits 95 requests/s. What design action follows?', 'There is a 25 requests/s deficit. Add tested headroom, slow or reject some traffic, or remove optional work. Failover alone moves the load.'],
    ],
    check: ['Catalog recommendations are slow and holds remain healthy. Which fallback preserves the reservation contract?', ['Route hold writes to any reachable cached catalog', 'Disable recommendations while serving authoritative holds', 'Retry every recommendation before serving any hold'], 1, 'Isolate optional work so it consumes less shared capacity. Preserve the authority that checks the reservation invariant.'],
    sources: [s.discovery, s.cache, s.overload, s.cascade],
  }),
];

export const evidence = [
  lesson({
    id: 'distributed-tracing',
    title: 'Tracing work across services',
    summary: 'Follow timed pieces of a request across services, including retries and work that happens later.',
    prerequisites: ['physical-clocks', 'deadlines-and-retries', 'queues-streams-pubsub'],
    intuition: 'The kiosk sees a 220 ms reservation. Each server reports a shorter duration, and the notification is processed several seconds later.',
    concepts: [
      ['Propagate context', 'A **distributed trace** groups related work; a **trace span** records one timed operation, its attributes and links. World Wide Web Consortium Trace Context defines the traceparent propagation header and optional tracestate. A trace ID correlates activity; an operation ID deduplicates business effects. Retain both under their respective storage and privacy policies.'],
      ['Use boundaries to read the timeline', 'Trace span relationships and local durations can identify which work a caller waited for. Separate network transit, queue wait, service and retries. Parallel branches overlap; summing their durations can exceed the parent. Cross-host wall-clock skew can make spans appear out of order. Keep causal context and local elapsed durations when investigating.'],
      ['Keep evidence about asynchronous work', 'Carry message context forward. For processing batched or separately scheduled deliveries, span links can associate the work with producer spans. Sampling leaves some traces absent. Record aggregate request, error and saturation metrics as well as trace examples, and avoid including sensitive reader data in propagated context.'],
    ],
    examples: [['Read a 220 ms trace', 'The gateway sees 25 ms of local work and two required calls starting together and lasting 140 ms and 60 ms. The join waits 140 ms, leaving 55 ms of gateway elapsed time to account for elsewhere rather than a negative remainder from adding both children. The queued email is a separate downstream operation.']],
    questions: [
      ['The same operation ID appears in two traces after a retry. How many reservation effects occurred?', 'The traces establish two observed calls. Inspect the durable operation record to count committed effects.'],
      ['One worker span appears to start before publication on a different host. What should you check?', 'Inspect propagation and message links, confirm that the spans refer to the same event, and compare local durations and synchronization uncertainty before concluding the service processed a future record.'],
    ],
    check: ['Which span arithmetic applies to parallel required calls lasting 90 ms and 40 ms with the same launch?', ['Add them for 130 ms of elapsed join time', 'Use the maximum of 90 ms before join overhead', 'Use the minimum of 40 ms before join overhead'], 1, 'The join waits for both branches, so elapsed time is bounded by the slower branch.'],
    sources: [s.trace, s.otel, s.tail],
  }),
  lesson({
    id: 'failure-injection',
    title: 'Test histories under controlled faults',
    summary: 'Introduce one controlled failure and check both the rule that must still hold and what recovery looks like.',
    prerequisites: ['distributed-tracing', 'reliable-workflows', 'backpressure-and-capacity'],
    intuition: 'The engineering team can reproduce a lost acknowledgement locally but wants evidence that the system recovers with one durable hold and no queue leak.',
    concepts: [
      ['Write a falsifiable hypothesis', 'Record the operation, initial state, workload schedule, fault duration and expected result. **Failure injection** deliberately creates a controlled fault to test a specific claim. Use isolated staging or deterministic in-memory fixtures here, with synthetic accounts, explicit scope and a stop condition. First record a baseline and keep a copy of the observations needed to reproduce the result.'],
      ['Use histories as evidence', 'Record invocation, completion, operation key, observed values, local durations and unknown outcomes. A **history checker** looks for violations of a specified model, for example no copy ever has two confirmed holds. Use both expected-output tests of the model and bounded permutations or seeded fault schedules to cover interleavings. For timed objectives collect a distribution and include misses and errors.'],
      ['Exercise recovery and rollback', 'A successful run includes the period after repair: restoration of throughput, reconciliation of pending work and verification of durable invariants after restart. Vary one fault at a time before combinations and compare against exit criteria. Passing finite test histories supports the tested claim under those conditions; protocol reasoning or formal verification addresses broader spaces.'],
    ],
    examples: [['Lose the response after durable commit', 'Start with one copy and two kiosks. Launch distinct operations for the same copy and arrange for their attempts to overlap. Record both allocations and verify exactly one success. In a separate replay run, lose the winning operation’s reply after commit and retry it with the same key. Require the original result, exactly one durable reservation and no additional allocation. Record unknown outcomes separately.']],
    questions: [
      ['A test crashes a process before commit but claims to verify replay after lost acknowledgement. Which fault point should change?', 'Move the fault to after durable commit and before acknowledgement. The service must then recognize a replay even though its original mutation survived.'],
      ['An outage experiment shows no duplicate holds, but the queue grows for ten minutes after repair. Which part of the claim still needs evidence?', 'Recovery and backlog control. Inspect admitted rate, completion rate and queue drain against the declared objective. Safety evidence alone does not show that work resumes in time.'],
    ],
    check: ['Which record best checks “no double allocation after a lost reply”?', ['A CPU graph with the time of fault marked', 'The request history, stable keys and durable hold state', 'A restart log and a count of health-check successes'], 1, 'The invariant concerns observed and durable reservation outcomes. Health and CPU metrics do not identify them.'],
    sources: [s.testing, s.cascade, s.linear, s.raft],
  }),
  lesson({
    id: 'architecture-selection',
    illustration: true,
    figureAfter: 'Compare meaningful alternatives',
    title: 'Choose a service architecture',
    summary: 'Use what must stay true, how stale data may be and what outages must be tolerated to choose an architecture.',
    prerequisites: ['failure-injection', 'discovery-and-degradation', 'raft-and-paxos'],
    intuition: 'Harbor County must support branch outages and busy enrollment periods without double-booking limited materials.',
    concepts: [
      ['Start with the conflicting requirements', 'Write acceptance criteria for each operation. For example, require last-copy holds to remain unique, permit catalog age up to 60 s in degraded mode, and require 99% of attempted lookups to finish successfully within 200 ms during a stated 10-minute peak. A **service-level objective** is a target for a specified measured outcome and population. With failures or timeouts counted as misses, the objective measures useful responses.'],
      ['Compare meaningful alternatives', 'A single transactional owner with standby and asynchronous notifications keeps invariants local and can fit modest capacity. Sharded replicated owners scale independent books and can fail over per shard if placement and the protocol allow. Cross-shard transactions add coordination and recovery costs. Use a retained stream if replay is required; a work queue can be enough for background notifications. Record the load and fault that warrant the added complexity.'],
      ['Declare the operating envelope', 'State replica placement and tolerated failures, consistency per operation, capacity under fault, and evidence that could reverse the choice. For the library use bounded retries and separate stale catalog display from authoritative writes. Pair throughput and tail latency with queue lag, replay and recovery checks. Revisit the decision if a hot shard or correlated outage invalidates an assumption.'],
    ],
    examples: [['Select by operation and calculate margin', 'At a peak of 120 requests/s, two surviving lookup workers at 70 requests/s each provide 140 requests/s, leaving 20 requests/s of ideal headroom. Keep holds on a single owner per copy with majority-backed durable decisions when zone failure tolerance requires it. Search may serve an age-labelled cached result. Load tests must evaluate the 200 ms objective under the documented fault.']],
    questions: [
      ['An offline branch must make reservations for the same last copy as the connected majority. What requirement can change to make this feasible?', 'Give the branch its own disjoint stock allocation, or let it record tentative requests for later adjudication. Guaranteed conflicting success during a partition is incompatible with global unique allocation.'],
      ['A system passes a low-load one-node failure test. What evidence is missing for the peak objective?', 'A sustained representative workload with the specified fault and outcome denominator, including misses, tail latency, queue behavior and recovery.'],
    ],
    check: ['Which evidence best justifies adding a shard boundary?', ['An observed bottleneck that independent key ownership can spread', 'A successful health check for the current service owner', 'A synchronous notification that returns a delivery identifier'], 0, 'Sharding can increase independent capacity when the load spreads. It adds costs for skew, routing and cross-shard coordination.'],
    sources: [s.pacelc, s.overload, s.testing, s.dynamo, s.raft],
  }),
];
