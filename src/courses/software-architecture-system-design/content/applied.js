import { sources } from './sources.js';

export const applied = [
  {
    id: 'api-communication',
    title: 'Choose how software components communicate',
    summary: 'Compare local calls, network requests and acknowledged background work with an explicit retry policy.',
    outcome: 'Select a communication pattern and specify its acceptance, retry and compatibility rules.',
    minutes: 14,
    prerequisites: ['software-contracts', 'deployment-boundaries'],
    intuition: 'The kiosk needs an immediate answer to “is the room reserved?”. Staff could wait for a monthly export. Designing both as requests that keep a connection open makes slow reports use capacity needed for booking.',
    concepts: [
      {
        title: 'Choose the interaction by the answer the caller needs',
        text: 'An application programming interface (API) defines how software invokes behaviour. An in-process call shares the process lifetime. A synchronous network interaction makes the caller wait for a reply from another process and can fail at either endpoint or along the path. An asynchronous interaction lets the receiver accept work for later completion. Define whether acceptance means queued, durably recorded or complete. Hypertext Transfer Protocol (HTTP) status 202 means accepted for processing and the work may still fail. Return a status location or another documented way of learning the outcome.',
      },
      {
        title: 'Budget time and preserve intent',
        text: 'A deadline is the latest time the caller will wait for the whole operation. Give downstream calls a smaller remaining budget. Repeating requests consumes capacity and needs a policy for ambiguous writes. HTTP defines safe methods such as GET as essentially read-only by semantics. It also defines methods such as PUT as idempotent in intended effect. POST has no general idempotency guarantee, so a documented application contract can require a stable booking key on retriable POST requests. Even an idempotent request still uses resources on every attempt.',
      },
      {
        title: 'Keep mixed versions compatible',
        text: 'Some kiosks may get the new message format while others still use the old one. A compatibility rule states what sender and receiver versions can interoperate. An optional additional field works only if existing receivers accept it and absence has a documented meaning. If the change alters what a field means or requires a new input, retain the old interface during migration. Run representative old requests against the new receiver and test how new callers behave if still routed to the old receiver.',
      },
    ],
    examples: [{
      title: 'Allocate a booking deadline and decouple an export',
      text: 'For a 0.40 s budget, reserve 0.10 s for client and network overhead. If access checks take 0.08 s, 0.22 s remains for the booking write and response work. After a transient timeout, retry the same payload and idempotency key at most once if at least 0.10 s of the overall deadline remains. With less time, surface the unknown outcome and let the caller check the original key. A monthly export can return an accepted job identifier and use a separate status call after 5 s. Give the job a defined expiry and a visible failed state.',
    }],
    questions: [
      { prompt: 'A new client expects a branchZone field which older servers omit. What should ship first?', answer: 'First verify that old clients tolerate the extra field. Deploy the servers that send branchZone and check that all servers the new client can reach send it. Then deploy the new client. For a rollout with mixed servers, give the new client a safe behaviour when the field is absent.' },
      { prompt: 'The export endpoint responds with HTTP 202 in 0.04 s. Can the dashboard report that 99% of exports completed within 0.04 s?', answer: 'No. The observation measures acceptance latency. Completion needs its own terminal status, timestamp and denominator that includes accepted jobs which fail or never finish.' },
    ],
    sources: [sources.http, sources.parallel],
  },
  {
    id: 'events-and-delivery',
    title: 'Publish committed facts and handle repeats',
    summary: 'Save a booking and its message together, then handle messages that arrive late or repeat.',
    outcome: 'Explain how an outbox, durable duplicate handling and version checks protect a consumer projection.',
    minutes: 16,
    markdown: true,
    prerequisites: ['api-communication', 'state-and-invariants'],
    lab: 'event-sequence',
    labPrompt: 'Step through Ordered delivery. Switch to Latest first and then Repeat first. Watch how the applied booking version and stale or duplicate outcomes change.',
    labModelNote: 'Each event in this lab carries a complete snapshot. A version check that skips an older snapshot cannot fill missing data in a stream of deltas.',
    intuition: 'Reporting marks a room booked. A cancellation arrives, then a delayed copy of the original booking message arrives. A consumer that applies every message in arrival order can resurrect the booking.',
    concepts: [
      {
        title: 'Separate the request from the fact',
        text: 'A command requests an action such as CancelBooking. An event records a fact such as BookingCancelled. A producer writes a fact and a consumer reacts to it, perhaps by updating a projection. A message broker is infrastructure that receives and forwards messages. It can let a producer finish before consumers do their work. Specify which facts are durable and how consumers determine per-record ordering, delivery and lag.',
      },
      {
        title: 'Keep publication tied to the write',
        text: 'Writing a database change and sending a message independently creates a gap. A crash after commit can lose the message. Sending before commit can publish a fact that never became true. A transactional outbox saves a message record with the state change in the same transaction. A relay reads committed records and retries publication. A crash after publishing but before marking the record sent can produce duplicate delivery. At-least-once delivery allows duplicates as part of attempting reliable delivery under its stated recovery conditions.',
      },
      {
        title: 'Handle duplicates and ordering at the destination',
        text: 'An event ID identifies one fact and stays the same on every delivery attempt. A record version identifies the booking state described by that fact and increases as the booking changes. A consumer can make its result repeat-safe by storing a processed event ID with its projection change in one transaction. If each fact carries a complete snapshot and an increasing version per booking, the projection can ignore a lower version. A delta records a change rather than the full state. Some deltas depend on application order. Even when their order can change, missing deltas still need to be applied, replayed or recovered from a snapshot. Sending an external reminder involves a separate effect. Require a repeat-safe provider contract or expose an uncertain send for reconciliation when the provider’s outcome is ambiguous.',
      },
    ],
    examples: [{
      title: 'Recover a published booking after a relay crash',
      text: `Bookings commits reservation R401 at version 1 and records event E1 in the outbox in the same transaction. The relay publishes E1. In this trace reporting consumes it before the relay records broker acceptance. “Pending” means the outbox has no sent marker yet.

| Step | Booking store | Relay outbox | Reporting store |
| --- | --- | --- | --- |
| Just before crash | R401 booked, v1 | E1 pending | R401 booked, v1. E1 processed |
| Just after crash | R401 booked, v1 | E1 pending | R401 booked, v1. E1 processed |
| Relay restarts | R401 booked, v1 | Retry E1, then mark sent when broker confirms | E1 already processed. Keep projection |

The crash leaves those durable records intact. The relay retries the message with ID E1, and reporting skips a second application because it has the E1 marker. If the first delivery had never reached reporting, there would be no marker and reporting would apply the retry once. A later cancellation is a new fact with ID E2 and describes R401 at version 2.`,
    }, {
      title: 'Apply a cancellation before the booking snapshot',
      text: 'In a separate delivery order, reporting receives E2 before E1 for R401. Record Cancelled at booking version 2 and mark E2 processed. E1 arriving late describes booking version 1, so keep version 2 even though the consumer has never seen E1. When E2 is delivered again, its stored event ID marks a replay. Monitor age of the oldest unsent outbox record to catch slow publication that a healthy request path might conceal.',
    }],
    questions: [
      { prompt: 'R502 is cancelled at version 3. The broker accepted E7 but the outbox row is still pending. Reporting has R502 at version 2 with no E7 marker. What can the relay retry safely after restart?', answer: 'Republish E7 with the original event ID and payload, then mark the outbox row sent after broker confirmation. The cancellation itself is already committed.' },
      { prompt: 'R502 is cancelled at version 3. The broker accepted E7 but the outbox row is still pending. Reporting has R502 at version 2 with no E7 marker. What should the reporting consumer persist when it first applies E7?', answer: 'In one transaction, update R502 to cancelled at version 3 and record E7 as processed. Any duplicate delivery finds the marker.' },
      { prompt: 'An event stream adds one booking to a count at version 1 and adds one more at version 2. Can you apply version 2 first and discard version 1?', answer: 'Apply both increments. Their order does not affect the result because addition commutes. Discarding version 1 leaves a count of 1 instead of 2. Skipping a lower version works in the lab because each event carries a complete snapshot.' },
    ],
    sources: [sources.outbox, sources.transactions],
  },
  {
    id: 'communicating-views',
    title: 'Show the view that answers the question',
    summary: 'Communicate software context, code ownership, runtime interaction and deployment with explicit labels.',
    outcome: 'Choose a view for the reader and keep names and claims consistent across views.',
    minutes: 14,
    prerequisites: ['deployment-boundaries', 'events-and-delivery'],
    figureAfter: 'Give each diagram one question',
    intuition: 'A release engineer asks whether reporting shares the booking process. The diagram on the wall shows three modules and a database icon. It gives no answer about where anything runs.',
    concepts: [
      {
        title: 'Give each diagram one question',
        text: 'An architecture view shows the parts and relationships that answer a question. A viewpoint defines what belongs in that kind of diagram and how to read it. A context view identifies users, the system and external systems. A module view shows source ownership and dependencies. A deployment view shows which application instances and stores run on which nodes or environments. The C4 model offers levels for context, applications and data stores, components and code, plus supporting deployment and dynamic diagrams. Its container level describes runnable applications and data stores and need not imply a container runtime.',
      },
      {
        title: 'Follow behaviour in a dynamic view',
        text: 'A dynamic view shows interactions in a specific scenario. In a sequence diagram time progresses down the page and messages run between participants. Label whether a confirmation happens before or after a write. Include the lost-response or unavailable-reminder branch when explaining a quality scenario. In a module view, arrows may mean source imports. Use separate arrows or a legend when a different view represents requests, messages or deployment relationships.',
      },
      {
        title: 'Keep the views aligned to evidence',
        text: 'Use a stable name or identifier for Bookings across views. A module drawn inside the Booking App must be present in that application release. A deployment view showing Reminder Worker in a separate process can still share the physical host and its failures. State diagram scope, date or revision and unresolved edges. Confirm actual paths with runtime logs, configuration and ownership records, then link to the requirement or decision whose consequences the view explains.',
      },
    ],
    examples: [{
      title: 'Answer three Brookfield review questions',
      text: 'For “who talks to the library system?” show Reader, Librarian and the identity provider on the context view. For “what runs separately?” show Booking App and Reminder Worker on the deployment view and add their database connections. For “does a failure prevent confirmation?” show the order of reserve request, durable booking and outbox commit, response, and later reminder delivery on the dynamic view. Mark the independent delivery step as deferred.',
    }],
    questions: [
      { prompt: 'The module view shows an arrow from Bookings to a store port. Can you use it to count network calls for confirmation?', answer: 'No. It shows a source dependency on an interface. Use the dynamic view for actual calls on a stated scenario and the deployment view to identify which of those cross processes.' },
      { prompt: 'The deployment diagram shows the reminder service on a different node and the sequence shows a required synchronous call before confirming. What availability claim can a reviewer make?', answer: 'The reminder process can fail separately, but confirmation still depends on its answer on this path. Show the timeout outcome and check the promised degraded behaviour.' },
    ],
    sources: [sources.views],
  },
  {
    id: 'capacity-and-bottlenecks',
    title: 'Find the capacity bottleneck',
    summary: 'Estimate where a request path saturates and how quickly a burst creates queued work.',
    outcome: 'Compute the capacity of a simplified serial path and explain what a backlog estimate omits.',
    minutes: 14,
    markdown: true,
    prerequisites: ['deployment-boundaries', 'events-and-delivery'],
    lab: 'capacity',
    labPrompt: 'At 70 requests/s add a second app replica and then a third. Compare the bottleneck and backlog. Increase arrivals above the storage limit and explain why adding a replica cannot stop the queue growing.',
    labModelNote: 'The simplified balance uses average rates and an unlimited queue, so it cannot estimate response-time percentiles or when a bounded production queue sheds work.',
    intuition: 'During sign-up week the librarian sees requests wait while the database is busy. The team can add application replicas, but each request still needs one write.',
    concepts: [
      {
        title: 'Build a limiting-rate model',
        text: String.raw`Throughput is completed work per unit time. Capacity is the rate a resource can sustain under stated conditions. The bottleneck is the resource limiting that rate. Assume each request consumes one unit of application work and one write, identical application replicas distribute work evenly and the store has fixed capacity. The slower stage limits completions.

$$C = \min(n c_a, c_d)$$

Here $C$ is the path capacity in requests/s, $n$ counts application replicas, $c_a$ is requests/s per application replica and $c_d$ is the store limit expressed in requests/s.`,
      },
      {
        title: 'Count waiting work during a burst',
        text: String.raw`The backlog counts requests waiting to start service at the modelled rate. When requests arrive faster than the service finishes them, the difference joins the queue each second. The equation starts with an empty queue and treats both rates as steady flows.

$$B(T) = \max(0, \lambda - C)T$$

Here $B(T)$ is the backlog in requests, $\lambda$ is the offered arrival rate in requests/s and $T$ is elapsed time in seconds. This balance omits discrete bursts, work currently in service and retry traffic. Even when the model gives zero backlog, real arrivals can temporarily queue.

[Load testing and capacity](#course/software-performance-engineering/load-and-capacity) calls $\lambda$ the offered rate and calls measured completions per second $X$, system throughput. In this ideal path, $C$ limits $X$ and $\lambda$ can exceed both. Its mean in-system count $L$ covers waiting and active requests when the boundary spans the whole path. $B(T)$ counts waiting requests at one instant, including during a burst when the model has no steady mean. The performance lesson's tested capacity also requires a latency and error target to hold.`,
      },
      {
        title: 'Choose the intervention with a measurement',
        text: 'Horizontal scaling adds instances. Vertical scaling increases capacity per instance. Measure throughput, elapsed time and resource saturation, or how close a constrained resource is to its limit. A connection pool keeps reusable database connections. Pool size limits how many connections a process may hold. After increasing replica count, rerun the same workload and check database latency, waits for a pool connection and tail latency, the slow end of the response-time distribution. Adding replicas can increase connection pressure. Load shedding deliberately refuses excess work. A bounded queue and early overload response can preserve the timely success of admitted work.',
      },
    ],
    examples: [{
      title: 'A sixty-second burst',
      text: 'One replica handles 40 requests/s and the store handles 90 requests/s. With 70 requests/s arriving, path capacity is min(40, 90) = 40 requests/s. Backlog after 60 s is (70 − 40) requests/s × 60 s = 1,800 requests. Two replicas yield 80 requests/s and no net growth in the simplified model. A third raises capacity to 90 requests/s, where the store starts limiting throughput.',
    }],
    questions: [
      { prompt: 'At 100 requests/s with three 40 requests/s replicas and a shared 90 requests/s dependency, how much backlog accumulates in 60 s from empty?', answer: 'Capacity is 90 requests/s. The 10 requests/s excess grows the backlog to 600 requests.' },
      { prompt: 'At 100 requests/s with four 40 requests/s replicas and a shared 90 requests/s dependency, how much backlog accumulates in 60 s from empty?', answer: 'The shared dependency still caps throughput at 90 requests/s, so the backlog still grows to 600 requests.' },
      { prompt: 'At 70 requests/s and two replicas, can the team claim that 99% of requests complete within 0.40 s?', answer: 'The model indicates 10 requests/s of nominal headroom. It makes no estimate of the latency distribution. Run controlled burst and steady-load tests, measure from eligible request to successful response, and include timeouts in the result.' },
    ],
    sources: [sources.overload, sources.monitoring],
  },
  {
    id: 'reliability-and-resilience',
    title: 'Keep the useful operation working during faults',
    summary: 'Keep bookings working when reminders fail, and limit extra work during recovery.',
    outcome: 'Draw the critical path, bound retries and write a recovery test based on user outcomes.',
    minutes: 14,
    prerequisites: ['api-communication', 'capacity-and-bottlenecks'],
    lab: 'runtime-dependency',
    labOptions: { initialMode: 'separate' },
    labPrompt: 'With separate processes and blocking handoff, fail the reminder process. Then switch to deferred handoff and compare the Booking outcome and Reminder outcome.',
    labModelNote: 'Active edges show dependency at acknowledgement time. Recovery speed and queue limits are outside this model.',
    intuition: 'A separate reminder service is down for 30 s. Kiosks retry every slow booking, which makes the main application busier. Even healthy rooms become difficult to reserve.',
    concepts: [
      {
        title: 'Name the operation and the failure',
        text: 'Reliability concerns whether a system performs its required operation correctly over stated conditions and time. Availability measures readiness or successful service under a specified measure. Resilience concerns maintaining or recovering useful service through disruption. A process health check can be green while readers cannot complete bookings. Define the critical path as the steps needed before acknowledgement, and distinguish accepted requests from bookings actually durably confirmed.',
      },
      {
        title: 'Keep retries inside a budget',
        text: 'A retry budget bounds repeated attempts, including work produced by concurrent callers. Backoff spaces retries out, and jitter varies their timing so clients are less likely to retry together. Limit attempts and elapsed time, retry only eligible failures, and preserve the idempotency key. If three layers each permit three total attempts, a worst-case nested failure can cause 3 × 3 × 3 = 27 calls at the deepest layer for one caller request. Pick an owning layer and make overload responses explicit. A circuit breaker temporarily declines calls to a failing dependency under a stateful policy, with controlled probes before resuming normal traffic.',
      },
      {
        title: 'Degrade deliberately and test recovery',
        text: 'Graceful degradation preserves a defined core operation while reducing another capability. Brookfield can defer reminders during a delivery outage, but must reject or report uncertainty when the authoritative booking store is unavailable. A bulkhead separates resources, such as request worker slots and database connections, to limit interference. Duplicate execution, backlog growth and shared failure sources still need tests. Define a recovery time objective for restoring the operation and a recovery point objective for tolerable data loss, expressed as a time window before disruption. Rehearse recovery with checks against both targets.',
      },
    ],
    examples: [{
      title: 'Use failure isolation and a bounded queue',
      text: 'A delivery outage lasts 30 s at 20 bookings/s. With one intent per booking and no delivery, 600 intents collect. After recovery, a delivery rate of 50 intents/s against continuing arrivals of 20 intents/s drains 600 intents at 30 intents/s, taking 20 s under constant-rate assumptions. With first-in, first-out service, the oldest pending intent is 30 s old when delivery restarts. Its age decreases as the worker serves old arrivals faster than new ones arrive. A 1,000-intent queue would fill after 50 s without delivery at the same arrival rate. Decide how to preserve durable pending work when that limit is reached, then test age and recovery.',
    }],
    questions: [
      { prompt: 'Failover restores reads and writes after 70 s using a state measured 4 s before failure. Does this meet a 60 s recovery time objective?', answer: 'No. Service took 70 s to return, exceeding the objective by 10 s.' },
      { prompt: 'Failover restores reads and writes after 70 s using a state measured 4 s before failure. Does this meet a 5 s recovery point objective?', answer: 'Yes. The restored state is 4 s older than the failure, within the allowed 5 s of data loss.' },
      { prompt: 'The team separated worker processes but a retry flood exhausts their shared connection pool. Which change addresses that shared dependency?', answer: 'Set separate pool quotas for booking and reminder work, reserve sufficient booking capacity, and bound retries and concurrent delivery. Test that the same failing delivery workload leaves the booking operation within its target.' },
    ],
    sources: [sources.overload, sources.objectives, sources.services, sources.recovery],
  },
  {
    id: 'observability',
    title: 'Instrument decisions and service outcomes',
    summary: 'Use counts, event records and request timelines to tell a slow booking from a slow reminder.',
    outcome: 'Define an eligible-operation indicator and correlate it to diagnostic signals across components.',
    minutes: 14,
    prerequisites: ['communicating-views', 'reliability-and-resilience'],
    intuition: 'During a reminder outage the dashboard shows that the server is up. Readers report slow bookings and missed messages. The team needs evidence about two different promises.',
    concepts: [
      {
        title: 'Measure the promise at the user boundary',
        text: 'A service level indicator (SLI) is a quantitative measure of an aspect of service. A service level objective (SLO) is a target for that indicator over a defined window. For timely confirmation, count valid non-conflicting booking submissions that receive a durable acknowledgement within 0.40 s and divide by all eligible submissions, including timeouts. State eligibility and how repeats of one user operation are counted. Distinguish user availability from transport success. An error budget is the allowed proportion of misses under the target, made concrete using the window’s denominator.',
      },
      {
        title: 'Correlate metrics, logs and traces',
        text: 'A metric aggregates numeric observations such as error count, latency, traffic or saturation. A structured log records a discrete event with fields such as outcome and request identifier. A trace links spans, or timed operation segments, across one execution path. Record meaningful IDs and timestamps so an operator can follow a confirmed booking to its delivery work. Use a small bounded set of metric labels, such as operation and outcome, and keep per-request identifiers in controlled traces or logs. Limit access and retention and omit reader information that diagnosis does not require.',
      },
      {
        title: 'Watch both symptoms and causes',
        text: 'An external probe makes a request as a client would. That is black-box monitoring. Inside the service, check how many connections are busy and how long the oldest unsent reminder has waited. Those details help explain a failure the probe sees. Page an operator when a user promise is at risk and give them a concrete response. A healthy average can coexist with very slow requests and even a missing class of traffic, so publish the window, eligible counts and diagnostics for the slow tail. Sampling traces saves volume but a missing sampled trace is weak evidence of absence.',
      },
    ],
    examples: [{
      title: 'Diagnose a synthetic ten-minute window',
      text: 'During 10 min there are 1,000 eligible operations and 985 timely durable replies. The indicator is 985/1,000 = 98.5%. A 99% objective allows 10 misses this window, and the observed 15 exceed that by 5. Compare traces for slow bookings, queue metrics and the oldest reminder age. If booking writes are timely but the reply path misses its deadline, the remedy differs from a delivery-only backlog.',
    }],
    questions: [
      { prompt: 'Of 500 eligible operations, 490 confirm on time, five confirm late and five time out. What is the timely confirmation rate?', answer: 'All 500 eligible operations count, including timeouts. The rate is 490/500 = 98%.' },
      { prompt: 'Of 500 eligible operations, 490 confirm on time. Does the service meet a 99% timely confirmation target?', answer: 'No. The target allows five operations to miss the deadline and ten missed it.' },
      { prompt: 'Which observations distinguish a reminder backlog from an insufficient number of booking database connections?', answer: 'Compare end-to-end confirmation success and latency against pool wait and utilisation for booking. Check oldest pending delivery age and delivery completions for reminders. Follow traces or correlated logs through the two paths and keep the user-level objective separate for each.' },
    ],
    sources: [sources.objectives, sources.monitoring, sources.signals],
  },
];
