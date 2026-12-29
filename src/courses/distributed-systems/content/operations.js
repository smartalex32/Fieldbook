import { lesson } from './lesson.js';
import { cambridge, sources as s } from './sources.js';

export const transactions = [
  lesson({
    id: 'atomic-commit',
    minutes: 17,
    title: 'Two-phase commit across owners',
    summary: 'Follow a decision that must be saved by all participants or by none, including when the coordinator goes offline.',
    prerequisites: ['consensus', 'consistency-contracts'],
    intuition: 'Before a couple is married, the registrar asks each of them. Only after two answers of yes is the marriage recorded, and from then on it holds for both. One no, and nothing is recorded for either.\n\nA transfer must debit the sending branch and credit the receiving branch together. Each branch owns its own inventory shard.',
    concepts: [
      ['Specify the atomic boundary', 'A **distributed transaction** changes records owned by different participants, here the two branches. **Atomic commit** gives them one decision. They all save their changes or they all abandon them.\n\nIsolation is a separate matter. It concerns which interleavings and observations are allowed, and it needs its own concurrency control, such as locks.\n\nA majority is not enough here. If one required participant cannot do its part, the decision cannot be commit.', 'atomic-boundary'],
      ['Prepare first, decide second', 'In **two-phase commit** (2PC), one process, the coordinator, asks every participant to prepare. A participant that votes yes durably records that it can commit. It also keeps whatever it needs to honour the decision, often a lock on the record.\n\nIf all vote yes, the coordinator durably records commit and only then announces it. A single no forces **abort**, which means that every participant abandons its change. Participants learn and durably apply the same decision.', 'atomic-commit'],
      ['Recover without guessing', 'A participant that voted yes can become **in doubt** when it loses contact before learning the outcome. It cannot safely abort just because a timeout fired, because another participant may already know commit.\n\nClassic 2PC can block, which means that it waits with its locks held until the decision can be recovered. Replicating the decision, for example with consensus, makes the coordinator more available. The participants still have to be reachable and durable.', 'in-doubt'],
    ],
    examples: [['A crash after the decision', 'Both branches prepare. At 35 ms the coordinator logs commit, informs East, and crashes before informing West. West holds prepared resources. When the coordinator recovers, it replays commit and West finishes. West guessing abort after 100 ms could break atomicity.']],
    questions: [
      ['A participant cannot reserve needed storage and votes no. Can all the other participants still commit the transfer?', 'No. Every required participant must be able to commit. The coordinator records abort and the participants undo or release prepared work.'],
      ['What result may a yes voter safely report after losing the coordinator?', 'It can report that the outcome is pending or unknown. To decide commit or abort it needs reliable evidence of the global decision.'],
    ],
    check: ['What must the coordinator do before announcing commit in the model?', ['Collect a majority of yes votes and release locks', 'Receive all yes votes and durably record commit', 'Receive any yes vote and immediately respond'], 1, 'Every required participant must prepare and the decision must survive coordinator recovery.'],
    lab: 'commit',
    labPrompt: 'The coordinator has crashed after telling East only. Step on and watch how long West stays locked. Next, let West undo its part after 30 ms and find out what goes wrong. Last, move the crash to before the decision and run it again.',
    labModelNote: 'One transfer with fixed delays. The coordinator restarts at 105 ms with its log intact. With no saved decision it aborts.',
    sources: [cambridge('§7.1, pp. 67–69'), s.commit],
  }),
  lesson({
    id: 'sagas-and-compensation',
    title: 'Sagas and compensating actions',
    summary: 'Plan independent steps and decide what each earlier step can do to offset a later failure.',
    prerequisites: ['atomic-commit', 'delivery-and-idempotency'],
    intuition: 'You book a train and then find that the hotel is full. The train ticket is already bought. You cannot make the purchase never have happened, but you can return the ticket.\n\nA library workshop workflow books a seat, reserves supplies and schedules a confirmation. Supplies may be unavailable after a seat has been held.',
    concepts: [
      ['Commit local steps', 'A **saga** splits a long job into steps that each save their own result. Other users and processes can see the state in between.\n\nWhen a later step fails, a **compensation** offsets each earlier one, such as releasing a seat. A compensation is a business operation of its own, with its own conditions and effects. It does not turn back time. A sent email may already have been seen, and only a correction can amend it.', 'sagas-and-compensation'],
      ['Keep durable workflow progress', 'In **orchestration**, a workflow owner records steps and issues commands. In **choreography**, services subscribe to events and advance their parts of the process.\n\nBoth designs need a way to connect messages to the same workflow and save enough progress to resume after a failure. Give each step and undo action a stable identifier so a retry keeps the same effect. Keep an undo action marked pending or failed until it succeeds or an operator resolves it.', 'who-moves-next'],
      ['Choose based on observable guarantees', 'A saga is suitable when the states in between are meaningful and there are acceptable compensating actions.\n\nSome rules must never be broken, not even for a moment, such as “no more bookings than seats”. Keep such an invariant inside a single transaction at one owner, or evaluate distributed atomic commit with a suitable isolation contract. For instance, make the seat service the only owner of available seats while a saga manages the optional supplies.', 'last-seat'],
    ],
    examples: [['Handle a failed supplies reservation', 'Create a seat hold marked pending. Supplies then reject the request. Record a release-seat command and retry it under the same compensation identifier if its reply is lost. Close the workflow only after durable evidence of release. The reader sees pending followed by cancelled.']],
    questions: [
      ['Why can a reader see “pending” before a saga is finished?', 'The seat hold is already committed at the seat service. The workflow can expose this state while later steps run. A transaction with stronger isolation could hide intermediate effects.'],
      ['A confirmation email was already sent. What can compensation honestly promise?', 'It can send a correction and record the corrected workflow state. It cannot withdraw what the reader already saw.'],
    ],
    check: ['When is a saga the strongest fit for a workflow?', ['Every participant must hold uncommitted locks to the end', 'Intermediate states and business compensation are acceptable', 'Every external side effect must be physically reversible'], 1, 'Locally committed steps can become visible. Compensation amends their effects according to business rules.'],
    lab: 'saga',
    labPrompt: 'The seat is held and the supplies are about to fail. Step to the end and watch what happens to the seat. Then let the mail step fail and check the order of the undo steps. Last, lose the first reply from the seat service and count the calls and the seats.',
    labModelNote: 'One booking and one workflow owner with saved progress. Undo steps succeed here. In practice they can fail too and need their own retries.',
    sources: [s.saga, s.outbox],
  }),
  lesson({
    id: 'reliable-workflows',
    title: 'Recovery across workflow boundaries',
    summary: 'Decide what saved records a restarting service needs to finish an operation without repeating its effect.',
    prerequisites: ['sagas-and-compensation', 'coordination-and-fencing'],
    intuition: 'A courier who is interrupted halfway through a round needs a list with ticks. Without it, the next courier either skips a house or delivers twice.\n\nA same-branch reservation works online and drives notifications later. During recovery the service receives the same request and notification intent again.',
    concepts: [
      ['Make each durable boundary explicit', 'Keep the last-copy decision and operation record in one transaction at the reservation owner. Put the notification intent, a saved note that a message has to be sent, in that same commit through an outbox.\n\nLet the caller recover the reservation outcome by operation identifier. Let the delivery path expose a separate notification status.', 'reliable-workflows'],
      ['Separate proof of success from proof of delivery', 'An acknowledgement from the broker to the sender may mean only that the broker has accepted the message. An acknowledgement from the consumer may mean that its own durable processing finished.\n\nAn effect outside your system, like an email, depends on the provider’s own contract. Record the outcome as unknown when that provider offers no reliable identifier and no way to ask for the status.', 'proof-reach'],
      ['Replay and reconcile', 'Recovery processes read a durable checkpoint, the saved note of how far the work got, and retry unresolved work under the same identifier. If a lease decides which process may resume the work, the resource it updates must reject stale fencing tokens atomically.\n\nTo **reconcile** means to compare the records and settle what does not match. Find intents that are older than the stated delivery objective. Tell a step that is still pending from one that was rejected for good. If a person settles a case by hand, record that as a workflow decision with its evidence.', 'old-intents'],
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
    intuition: 'If nobody answers the phone, you try again. If the whole office tries again every second, the line stays busy and nobody gets through.\n\nA 250 ms reservation deadline expires while the gateway and service each retry the same dependency.',
    concepts: [
      ['Budget across the whole path', 'A **deadline** bounds when the caller must finish. A **timeout** caps time spent on a particular operation or phase.\n\nPass the remaining time on with each call. Count connecting, waiting in queues and the work itself, and cancel work that can no longer help. A cancellation can arrive just after the change was saved. Treat late or lost responses as unknown outcomes when an effect might already exist.', 'deadlines-and-retries'],
      ['Retry selectively and with spacing', 'Only retry errors for which a later attempt could help and the operation can be safely repeated. Allow retries at one tier, one layer of services, when possible. Otherwise the attempts multiply.\n\nExponential **backoff** lengthens the delay between attempts, for example by doubling it each time, up to a cap. **Jitter** adds a random amount so that callers do not return in step. Limit attempts by the original deadline and a shared **retry budget**, such as a capped fraction of traffic.', ['retry-tree', 'backoff-jitter']],
      ['Fail quickly when continuing would hurt', 'A **circuit breaker** sits in front of a dependency and is named after the electrical one. It is closed during ordinary calls, and calls pass.\n\nAfter failures cross a policy threshold it opens. Calls are then rejected at once or answered by a fallback, a simpler substitute. Later it becomes half-open and lets a few test calls through. If they succeed, it can close again.\n\nA breaker reduces wasted calls. It also adds state of its own that you have to watch and test.', 'breaker-history'],
    ],
    examples: [['Budget 250 ms and count attempts', 'Reserve 30 ms for gateway work, 20 ms for backoff, and at most 100 ms for each of two attempts. The planned time is 250 ms. If three independent layers each make up to three attempts per incoming call, the deepest dependency can instead see up to 3 × 3 × 3 = 27 calls.']],
    questions: [
      ['An operation has 40 ms remaining and the policy requires 15 ms backoff plus at least 35 ms for a useful attempt. Should it retry?', 'No. The retry needs at least 50 ms. Return the appropriate result under the operation contract and preserve the key for later reconciliation.'],
      ['A circuit opens after errors. How does a half-open state help recovery?', 'It permits a limited number of test calls so recovery can be detected without immediately sending all waiting traffic.'],
    ],
    check: ['Which retry plan best controls a transient outage at a shared dependency?', ['Retry at every tier until a successful response', 'Resume retries for every caller at the same time', 'Bound retries to one tier and stagger their timing'], 2, 'One retry owner limits amplification, while jitter spreads the allowed attempts.'],
    lab: 'retries',
    labPrompt: 'One request with three attempts in each of three layers. Read the number of calls at the database. Allow a fourth attempt and predict the new number first. Then let only the last caller retry.',
    labModelNote: 'The worst case: every attempt fails and no deadline or retry budget stops it. Real systems reach it when a shared dependency is down.',
    sources: [s.grpc, s.retry, s.breaker, s.cascade],
  }),
  lesson({
    id: 'backpressure-and-capacity',
    title: 'Backpressure at a bottleneck',
    summary: 'Count how fast waiting work grows and how long it takes to clear when capacity returns.',
    prerequisites: ['deadlines-and-retries', 'queues-streams-pubsub'],
    intuition: 'A bath fills when the tap runs faster than the drain. A larger bath only delays the flood. You have to turn the tap down or let some water go.\n\nThe end of a reading challenge doubles search traffic while a lookup worker is unavailable.',
    concepts: [
      ['Keep a rate balance', String.raw`Let $\lambda$ be the arrivals per second and $\mu$ the completions per second that the workers can manage. Take fixed rates, a queue that is not empty and no rejections. Over $\Delta t$ seconds the number of waiting requests then changes by $(\lambda-\mu)\Delta t$. It never falls below zero.

If more work is let in than the workers can do, a finite queue fills sooner or later. A bigger queue hides the overload for longer and makes everybody in it wait longer.`, 'backpressure-and-capacity'],
      ['Choose who slows down', '**Backpressure** tells the sender, which is upstream, that the receiver downstream has little room left. The sender then sends less or waits. One way is a credit: the receiver says how many more requests it can take.\n\n**Load shedding** rejects work so that the rest can still be finished in time. Limit the calls that run at once and the length of queues. Tell rejected clients when to try again, and serve essential work first. Measure how much work is rejected or expires, not only how much is completed.', 'slow-or-shed'],
      ['Plan for skew and failures', 'A **failure domain** is a set of components likely to fail together, such as one data-centre zone. Estimate capacity with the largest one you plan for taken away. Then measure the actual bottleneck and replay traffic that comes in bursts.\n\n**Little’s law** links three averages of a stable system: the number of requests inside equals the requests admitted per second times the seconds each one stays. Measure all three at the same boundary. The law does not help with a queue that keeps growing, because such a queue has no steady average.', ['zone-headroom', 'in-flight']],
    ],
    examples: [['Detect a capacity deficit', 'At 120 arrivals/s and 100 completions/s, a queue grows by 20 requests/s when full service is used. A buffer of 60 waiting requests fills in 3 s from empty. If arrivals drop to 80 requests/s after capacity recovers to 100 requests/s, 60 queued requests take 3 s to drain under the constant-rate model.']],
    questions: [
      ['Three zones each provide 60 requests/s. With one zone down and 100 admitted requests/s, how much steady headroom remains?', 'Two zones provide 120 requests/s, leaving 20 requests/s with balanced work and rates averaged as a continuous flow. Hot keys or shared bottlenecks can reduce the usable headroom.'],
      ['A stable lookup service admits 150 requests/s with a mean stay of 0.08 s. What is its mean number in flight, including waiting?', 'Use Little’s law at the lookup boundary: 150 requests/s × 0.08 s = 12 requests on average. The rate and duration describe the same admitted population.'],
    ],
    lab: 'failure',
    labPrompt: 'One of two workers is down for the first three seconds. Step to the last second and note how much work was rejected in all. Turn on backpressure and run it again. Compare the rejected work with the work that the sender had to hold back.',
    labModelNote: 'A deterministic one-second model serves before capping queued excess. Upstream deferrals are counted and left outside the model. It gives counts rather than response-time percentiles.',
    check: ['A worker pool sustains 90 completions/s while 110 requests/s are admitted. How does a nonempty unbounded queue change?', ['It grows at 20 requests/s', 'It drains at 20 requests/s', 'It stabilises at 20 requests'], 0, 'The rate difference is 110 − 90 = 20 requests/s until a limit or policy changes one of the rates.'],
    sources: [s.overload, s.cascade, s.tail, s.little],
  }),
  lesson({
    id: 'discovery-and-degradation',
    title: 'Routing and graceful degradation',
    summary: 'Decide which critical requests can still work when some servers or services go offline.',
    prerequisites: ['backpressure-and-capacity', 'partitions-and-pacelc'],
    intuition: 'When a restaurant’s oven breaks, it can close, or it can offer the cold dishes. The second is better, as long as nobody is promised a roast.\n\nCatalogue recommendations fail during a node rollout. Searching and reserving should remain possible.',
    concepts: [
      ['Discover endpoints and select a destination', '**Service discovery** turns a stable service name into the current endpoints, the addresses of the running copies. **Load balancing** chooses one of them for each request.\n\nIn Kubernetes a running copy is a pod, and a Service gives a changing set of pods one stable name. The current addresses are kept in lists called EndpointSlices. It takes time until a change in that list has reached everybody, and a connection that is already open does not look at the list again. Both affect which pods really receive traffic.\n\nRound robin takes the servers in turn and fits requests that are all alike. Least-outstanding routing picks the server with the fewest unfinished requests. It can help when some requests take much longer than others, if the balancer sees enough of the current load.', ['find-a-pod', 'least-busy']],
      ['Isolate faults and pick what may degrade', '**Fault tolerance** keeps a specified function working through stated faults. Use replicas in independent failure domains, bounded worker pools and enough spare capacity to take over.\n\n**Graceful degradation** gives up optional work so that the essential work continues. Recommendations can be switched off, and the catalogue can be shown with its age. The service that owns reservations still makes every reservation.\n\nA separate dependency, quota or cache keeps faults from spreading only if it is really separate.', 'discovery-and-degradation'],
      ['Manage cached freshness', 'A **cache** stores a response so that it can be used again. The service that made the response is the **origin**. A freshness lifetime says how long the stored copy may be used without asking the origin. After that, a short check can confirm that the content has not changed.\n\nIf many entries expire at the same moment, the origin suddenly receives all their requests. Spread the lifetimes, or let one request fetch the answer for everybody who is waiting for it.\n\nUse the authoritative reservation store for allocating inventory. State what a stale fallback is permitted to show.', 'expiry-together'],
    ],
    examples: [['Separate catalogue and hold status', 'Permit catalogue details to show an age of up to 60 s during an outage if the contract explicitly allows stale reads. Route a hold creation only to an authoritative service. With recommendations disabled, users still search and the kiosk never presents cached availability as confirmation.']],
    questions: [
      ['A name resolves correctly but a request still reaches a terminating backend. What distinctions should you check?', 'Check readiness, how quickly endpoint changes reach the balancer, and connection reuse or draining. Working name resolution only establishes the discovery step.'],
      ['A healthy zone has 70 requests/s spare capacity before a peer fails and inherits 95 requests/s. What design action follows?', 'There is a 25 requests/s deficit. Add tested headroom, slow or reject some traffic, or remove optional work. Failover alone moves the load.'],
    ],
    check: ['Catalogue recommendations are slow and holds remain healthy. Which fallback preserves the reservation contract?', ['Route hold writes to any reachable cached catalogue', 'Disable recommendations while serving authoritative holds', 'Retry every recommendation before serving any hold'], 1, 'Isolate optional work so it consumes less shared capacity. Preserve the authority that checks the reservation invariant.'],
    sources: [s.discovery, s.cache, s.overload, s.cascade],
  }),
];

export const evidence = [
  lesson({
    id: 'distributed-tracing',
    title: 'Tracing work across services',
    summary: 'Follow timed pieces of a request across services, including retries and work that happens later.',
    prerequisites: ['physical-clocks', 'deadlines-and-retries', 'queues-streams-pubsub'],
    intuition: 'A parcel has one tracking number. Each depot adds its own arrival and departure time under that number, so you can see where the days went.\n\nThe kiosk sees a 220 ms reservation. Each server reports a shorter duration, and the notification is processed several seconds later.',
    concepts: [
      ['Propagate context', 'A **distributed trace** groups the work that belongs to one request. A **trace span** records one timed operation with its attributes and links.\n\nThe spans can only be joined if every call carries the same trace ID. The World Wide Web Consortium (W3C) standard Trace Context defines a header for it, called traceparent, and an optional second one, tracestate.\n\nA trace ID connects activity. An operation ID prevents a business effect from happening twice. Keep both, each under its own storage and privacy policy.', 'trace-context'],
      ['Use boundaries to read the timeline', 'The relationships between spans and their local durations show which work a caller waited for. Separate the time on the network, in queues, in the service and in retries.\n\nParallel branches overlap, so their durations can add up to more than the whole. The clocks of two machines can differ, so a span may seem to start before the one that caused it. Trust the links between spans and the durations measured on one machine.', 'distributed-tracing'],
      ['Keep evidence about asynchronous work', 'Carry the context in the message as well. A worker may process several messages in one batch, much later. **Span links** then connect its span to the spans that published them.\n\nTracing usually keeps only a sample of the requests, so some traces are missing. Also count all requests and errors and record how full each resource is. Keep sensitive reader data out of the context that travels with a call.', 'span-links'],
    ],
    examples: [['Read a 220 ms trace', 'The gateway sees 25 ms of local work and two required calls starting together and lasting 140 ms and 60 ms. The join waits 140 ms, leaving 55 ms of gateway elapsed time to account for elsewhere rather than a negative remainder from adding both children. The queued email is a separate downstream operation.']],
    questions: [
      ['The same operation ID appears in two traces after a retry. How many reservation effects occurred?', 'The traces establish two observed calls. Inspect the durable operation record to count committed effects.'],
      ['One worker span appears to start before publication on a different host. What should you check?', 'Inspect propagation and message links, confirm that the spans refer to the same event, and compare local durations and synchronisation uncertainty before concluding the service processed a future record.'],
    ],
    check: ['Which span arithmetic applies to parallel required calls lasting 90 ms and 40 ms with the same launch?', ['Add them for 130 ms of elapsed join time', 'Use the maximum of 90 ms before join overhead', 'Use the minimum of 40 ms before join overhead'], 1, 'The join waits for both branches, so elapsed time is bounded by the slower branch.'],
    sources: [s.trace, s.otel, s.tail],
  }),
  lesson({
    id: 'failure-injection',
    title: 'Test histories under controlled faults',
    summary: 'Introduce one controlled failure and check both the rule that must still hold and what recovery looks like.',
    prerequisites: ['distributed-tracing', 'reliable-workflows', 'backpressure-and-capacity'],
    intuition: 'A fire drill shows what a written plan cannot: whether people really find the exit, and how long it takes until everybody is back at work.\n\nThe engineering team can reproduce a lost acknowledgement locally but wants evidence that the system recovers with one durable hold and no queue leak.',
    concepts: [
      ['Write a falsifiable hypothesis', '**Failure injection** deliberately creates a controlled fault to test a specific claim. A falsifiable hypothesis is a claim that the test could prove wrong. Record the operation, initial state, workload schedule, fault duration and expected result.\n\nHere, use an isolated test system or a small simulation in memory, with made-up accounts, a clear scope and a condition for stopping. First record a baseline, the behaviour without the fault. Keep the observations needed to reproduce the result.', 'failure-injection'],
      ['Use histories as evidence', 'For every operation record its start, its end, its key, the values it saw, its local duration and any unknown outcome. A **history checker** looks for violations of a stated rule, for example that no copy ever has two confirmed holds.\n\nTest a few cases with a known result. Then try many orders of the steps, either all orders of a small case or random ones from a recorded seed, so that a failure can be repeated. For a time objective collect all durations, and count misses and errors too.', 'checked-history'],
      ['Exercise recovery and rollback', 'A run is complete only after the repair. Wait until throughput is back, pending work is settled and the stored records still obey the rules after a restart.\n\nVary one fault at a time before you combine them, and compare with the exit criteria, the results you agreed on for ending the test. Passing tests support the claim under the conditions you tried. Claims about every possible history need reasoning about the protocol or formal verification.', 'recovery-run'],
    ],
    examples: [['Lose the response after durable commit', 'Start with one copy and two kiosks. Launch distinct operations for the same copy and arrange for their attempts to overlap. Record both allocations and verify exactly one success. In a separate replay run, lose the winning operation’s reply after commit and retry it with the same key. Require the original result, exactly one durable reservation and no additional allocation. Record unknown outcomes separately.']],
    questions: [
      ['A test crashes a process before commit but claims to verify replay after lost acknowledgement. Which fault point should change?', 'Move the fault to after durable commit and before acknowledgement. The service must then recognise a replay even though its original mutation survived.'],
      ['An outage experiment shows no duplicate holds, but the queue grows for ten minutes after repair. Which part of the claim still needs evidence?', 'Recovery and backlog control. Inspect admitted rate, completion rate and queue drain against the declared objective. Safety evidence alone does not show that work resumes in time.'],
    ],
    check: ['Which record best checks “no double allocation after a lost reply”?', ['A CPU graph with the time of fault marked', 'The request history, stable keys and durable hold state', 'A restart log and a count of health-check successes'], 1, 'The invariant concerns observed and durable reservation outcomes. Health and CPU metrics do not identify them.'],
    sources: [s.testing, s.cascade, s.linear, s.raft],
  }),
  lesson({
    id: 'architecture-selection',
    title: 'Choose a service architecture',
    summary: 'Use what must stay true, how stale data may be and what outages must be tolerated to choose an architecture.',
    prerequisites: ['failure-injection', 'discovery-and-degradation', 'raft-and-paxos'],
    intuition: 'A family that moves house needs a van, not a fleet. The right vehicle follows from what has to be carried, how far, and what happens if it breaks down.\n\nHarbor County must support branch outages and busy enrolment periods without double-booking limited materials.',
    concepts: [
      ['Start with the conflicting requirements', 'Write acceptance criteria for each operation. For example, holds on the last copy stay unique. The catalogue may be up to 60 s old while part of the system is down. During a stated 10-minute peak, 99% of attempted lookups finish successfully within 200 ms.\n\nThe last one is a **service-level objective** (SLO), a target for a measured outcome over a stated set of requests. Failures and timeouts count as misses, so the objective measures useful responses.', 'count-every-attempt'],
      ['Compare meaningful alternatives', 'A single owner with one database, a standby copy and notifications sent later keeps the strict rules in one place. For a modest load that can be enough.\n\nSeveral replicated shards can serve more independent books, and each shard can fail over on its own if the placement and the protocol allow it. A transaction that touches two shards costs extra coordination and recovery work.\n\nUse a retained stream if old events must be read again. A work queue can be enough for background notifications. Record the load and the fault that justify the added complexity.', 'architecture-selection'],
      ['Declare the operating envelope', 'The operating envelope is the range of conditions the design is meant for. State where the replicas are, which failures they survive, the consistency of each operation and the capacity that is left under a fault. Also state what evidence would reverse the choice.\n\nFor the library, limit retries and keep the display of an old catalogue apart from authoritative writes. Test throughput and tail latency together with queue lag, replay and recovery. Decide again if one shard becomes much busier than the others, or if an outage takes down parts you had assumed to be independent.'],
    ],
    examples: [['Select by operation and calculate margin', 'At a peak of 120 requests/s, two surviving lookup workers at 70 requests/s each provide 140 requests/s, leaving 20 requests/s of ideal headroom. Keep holds on a single owner per copy with majority-backed durable decisions when zone failure tolerance requires it. Search may serve an age-labelled cached result. Load tests must evaluate the 200 ms objective under the documented fault.']],
    questions: [
      ['An offline branch must make reservations for the same last copy as the connected majority. What requirement can change to make this feasible?', 'Give the branch its own disjoint stock allocation, or let it record tentative requests for later adjudication. Guaranteed conflicting success during a partition is incompatible with global unique allocation.'],
      ['A system passes a low-load one-node failure test. What evidence is missing for the peak objective?', 'A sustained representative workload with the specified fault and outcome denominator, including misses, tail latency, queue behaviour and recovery.'],
    ],
    check: ['Which evidence best justifies adding a shard boundary?', ['An observed bottleneck that independent key ownership can spread', 'A successful health check for the current service owner', 'A synchronous notification that returns a delivery identifier'], 0, 'Sharding can increase independent capacity when the load spreads. It adds costs for skew, routing and cross-shard coordination.'],
    sources: [s.pacelc, s.overload, s.testing, s.dynamo, s.raft],
  }),
];
