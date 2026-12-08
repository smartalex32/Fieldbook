import { lesson } from './lesson.js';
import { cambridge, sources as s } from './sources.js';

export const models = [
  lesson({
    id: 'distributed-state',
    minutes: 18,
    illustration: true,
    figureAfter: 'Separate nodes, separate state',
    title: 'State across a network',
    summary: 'Find who owns each fact and what another machine can know from the messages it receives.',
    outcome: 'Label state owners, messages and observable outcomes for a library reservation.',
    intuition: 'Harbor County Library lets readers reserve a book at any branch. Two kiosks can ask for the last copy while each still displays the same catalog entry. This lesson teaches how to follow two overlapping operations on shared state. For a smaller local version of the same skill, see the optional refresher [Data races, deadlock and liveness](#course/concurrency-parallel-programming/conc-races-deadlocks-liveness).',
    concepts: [
      ['Separate nodes, separate state', 'A **node** runs computations and owns local state. The kiosk stores what it last displayed. The reservation service owns the copy record. A **message** carries information between nodes. The kiosk learns about a reservation only when information travels back to it.'],
      ['Name the invariant', 'An **invariant** is a property that must hold at every relevant step. Here the copy can have at most one active reservation. Execute the check and the update as one indivisible operation at the owner. Two services each checking a private copy can both find it free.'],
      ['State the model first', 'A system model says what nodes remember, how links behave and which events can overlap. Start with independent processes, no shared memory and messages that may take different amounts of time. A durable record is assumed to survive the process restart considered in the model. That assumption needs evidence about storage and recovery.'],
    ],
    examples: [
      ['Interleaved check and write', `Two handlers at the owner serve kiosk A and kiosk B for copy 7. Each handler does two separate steps: read the copy’s reservation list, then add a reservation if the list was empty. The invariant is that the list holds at most one active reservation. Read the table row by row. Each row is one step in time.

| Step | Handler for kiosk A | Handler for kiosk B | Reservation list for copy 7 |
| --- | --- | --- | --- |
| 1 | Read the list: empty | | empty |
| 2 | | Read the list: empty | empty |
| 3 | List was empty, so add A | | A |
| 4 | | List was empty, so add B | A, B |

The list first holds two reservations at step 4, so that is when the invariant breaks. The cause is earlier. A’s write at step 3 made B’s read at step 2 obsolete, and B still acted on it. Each handler followed its own steps correctly. The flaw is that checking and changing were two separate steps.`],
      ['Make check and add one atomic operation', `Now make “if the list is empty, add me” one indivisible operation at the owner. A conditional update or a transaction can do this. The two requests may arrive almost together. The owner still applies them one after the other.

| Step | Kiosk A | Kiosk B | Owner | Reservation list |
| --- | --- | --- | --- | --- |
| 1 | Sends reserve for copy 7 | Sends reserve for copy 7 | Both requests in flight | empty |
| 2 | | | Applies A: list empty, so add A | A |
| 3 | | | Applies B: list not empty, so reject | A |
| 4 | Receives confirmed | Receives conflict | | A |

The invariant holds after every step. The rule does not choose which kiosk wins, and arrival order can decide. Both kiosk screens may show “available” until their replies arrive. That is a stale display, and the owner’s record stayed correct.`],
    ],
    questions: [
      ['A kiosk disconnects after reading “available.” Where can you prove the copy was reserved?', 'Inspect a confirmed operation result or durable reservation record at the owner. The cached read establishes only what the kiosk had previously observed.'],
      ['Why can a single service still race if it handles many requests?', 'Concurrent handlers can both read the old count before either writes. A transaction, conditional update or equivalent atomic primitive must cover the check and change together.'],
      ['A reader\'s hold limit is three. Handlers P and Q each read the current count of two. P adds a hold, then Q adds a hold. At which step is the limit first broken?', 'The fourth step, when Q adds the fourth hold.'],
      ['A reader can hold at most three books. P and Q each read a count of two before P adds a hold. Which step invalidates Q\'s earlier count?', 'P\'s add changes the count to three. The owner should make the capacity check and add one atomic operation to prevent Q from relying on its stale count.'],
    ],
    check: ['Two kiosks show the last copy. Which rule directly protects the reservation invariant?', ['Refresh both catalog screens each second', 'Check and allocate atomically at the owner', 'Include the kiosk time in each reservation'], 1, 'The owner must decide against the same current state in one atomic operation.'],
    sources: [cambridge('§§1.1–1.2, pp. 2–8'), s.linear],
  }),
  lesson({
    id: 'partial-failure',
    title: 'What a timeout tells you',
    summary: 'Explain why a service can stop responding while the rest still works, and why a timeout can leave an outcome unknown.',
    prerequisites: ['distributed-state'],
    intuition: 'A kiosk reaches the catalog while its reservation call times out. The reader wants to know whether the hold exists. Begin with one request and one reply, and follow the clock. The optional refresher [Choose a transport](#course/computer-networking/transport-choices) explains what the network layer promises about delivery.',
    concepts: [
      ['Partial failure and ambiguous outcomes', '**Partial failure** means some components stop providing the intended service while others keep working. The reserve request may be dropped, the server may pause, or the server may commit and lose the reply. A timeout says the caller did not obtain a response before its limit. Treat the reservation as unknown until the owner confirms it.'],
      ['A fault model describes permitted faults', 'A **crash-stop** process stops taking steps permanently. A **crash-recovery** process can return with only the state durably stored before the crash. A link can omit, delay, duplicate or reorder messages. A **network partition** prevents communication between some nodes while traffic within each reachable group can continue. In real systems reachability can also be asymmetric.'],
      ['A timing model describes permitted delays', 'A **synchronous model** assumes known bounds on delivery and computation under its fault assumptions. A fully **asynchronous model** supplies no such bounds. An eventually synchronous model can give bounds after an unknown stabilisation time. A production timeout is typically a policy based on measurements and user needs. Fault assumptions here allow crashes and link faults. Arbitrary or inconsistent node behavior is a **Byzantine fault** and needs different guarantees.'],
    ],
    examples: [['Identical client histories', 'A kiosk waits 150 ms. In history A, the request is lost. In history B, it commits at 40 ms and the reply is lost. In both histories the kiosk observes a timeout at 150 ms. Only B has changed durable state.']],
    questions: [
      ['A heartbeat expected every 50 ms has been missing for 150 ms. Under an asynchronous model, which conclusion is justified?', 'The receiver can suspect failure and take a policy action such as routing elsewhere. A slow sender or link can produce the same observation as a crash.'],
      ['The reservation service restarts. Which state does the crash-recovery model let it use?', 'It can use durably recorded decisions. Pending messages and ordinary in-memory variables may be gone, so it must rebuild them or safely handle replay.'],
    ],
    lab: 'exchange',
    labOptions: { mode: 'exchange' },
    labPrompt: 'Step through a delivered exchange. Choose Lost request, then Lost reply. Compare the caller result and the reservation record.',
    labModelNote: 'One deterministic request has fixed successful transit and service times. Faults omit a single message or delay the reply. No packet retransmission or retry occurs.',
    check: ['A catalog read succeeds while a reservation request times out. What can the caller infer?', ['The reservation committed before the deadline', 'The reservation could still have committed', 'The reservation holder must have crashed'], 1, 'The timeout is compatible with a lost request, lost reply or excessive delay.'],
    sources: [cambridge('§§2.1–2.4, pp. 13–23'), s.retry],
  }),
  lesson({
    id: 'latency-and-throughput',
    minutes: 17,
    title: 'Latency, throughput and the tail',
    summary: 'Estimate how long one request takes and explain why a service that handles many requests can still make some callers wait.',
    prerequisites: ['partial-failure'],
    intuition: 'The kiosk can accept hundreds of queries each second while one reader still waits long enough to abandon a search.',
    concepts: [
      ['Budget time on the critical path', '**Latency** is elapsed time for one operation. On a serial path, add network, waiting and service time. At a fan-out (one call launches several calls in parallel), the join waits for the slowest required branch. The **p99** is a latency threshold at or below which roughly 99% of the measured operations finish. State the measurement window and how timeouts are counted.'],
      ['Separate rate and delay', '**Throughput** is completed work per unit time. A worker taking 25 ms per request could finish 40 requests/s if continuously busy and unaffected by overhead. A pool can raise throughput through concurrency. At saturation waiting rises, and the achieved throughput remains bounded by the busiest resource. **Bandwidth** is a link’s data-carrying rate, measured here in bits per second. Multiply bytes per message by eight and by messages per second to compare a workload with that rate. A 1,000-byte payload at 250 messages/s consumes 2 Mbit/s before network overhead.'],
      ['Tail probability grows with fan-out', String.raw`Start with two calls. Each meets a 100 ms threshold 99% of the time, so each misses 1% of the time. If the calls are independent, one call missing has no effect on the other.

| Outcome | Probability |
| --- | ---: |
| Both meet 100 ms | $0.99 \times 0.99 = 0.9801$ |
| Only the first misses | $0.01 \times 0.99 = 0.0099$ |
| Only the second misses | $0.99 \times 0.01 = 0.0099$ |
| Both miss | $0.01 \times 0.01 = 0.0001$ |

The four outcomes cover every case and add to 1. The join is fast only in the first row, so about 98.0% of fan-outs are fast and about 2.0% are slow. Two 99% calls give a 98% join. Now generalise. Suppose each of $n$ independent calls stays within the same threshold with probability $p$. The probability all meet it is $p^n$. Here $p$ is dimensionless and $n$ is a count. For $n = 2$ and $p = 0.99$ the formula gives the 0.9801 above.

Independence is a modelling choice. Suppose both calls read the same database, and every slow response for each call happens while that database stalls, 1% of the time. The misses now happen together.

| Outcome | Probability |
| --- | ---: |
| Both meet 100 ms | 0.99 |
| Exactly one misses | 0 |
| Both miss | 0.01 |

The join is fast 99% of the time, more often than the independent product predicted, and when it fails both calls have failed together. The product rule would give the wrong answer here, so measure how often slow responses coincide in traces of the same requests. Component percentiles cannot generally be added to obtain the end-to-end percentile.`],
    ],
    examples: [['Serial path and parallel join', 'Outbound and return transit take 12 ms each. Waiting takes 16 ms and service 30 ms. Serial latency is 12 + 16 + 30 + 12 = 70 ms. Two required branches launch together and take 20 ms and 55 ms. They join after 55 ms before any extra overhead.']],
    questions: [
      ['Five independent calls each meet 100 ms 99% of the time. How often do they all meet 100 ms?', 'Under independence, multiply the five probabilities. $0.99^5 \\approx 0.951$, so about 95.1% of the fan-outs finish their calls within the threshold.'],
      ['One worker completes a request every 20 ms. What is its ideal sustained capacity?', '$1/0.020=50$ requests/s.'],
      ['A worker can handle 50 requests/s and receives 60 requests/s continuously with no admission control. What happens to waiting work?', 'Waiting work grows at a net rate of 10 requests/s while those rates persist.'],
      ['Two calls each meet 200 ms 95% of the time. A join needs both responses. What fraction of joins meets 200 ms when the calls are independent?', 'The probability that both arrive on time is $0.95\\times0.95=0.9025$, about 90.3%.'],
      ['Two calls each meet 200 ms 95% of the time. Every slow response comes from the same dependency stall affecting both calls. What fraction of joins meets 200 ms?', 'The two outcomes share the same stall. The join meets its limit whenever there is no stall, which is 95% of the time.'],
    ],
    check: ['Parallel branches require 25 ms and 75 ms, measured from the same launch. When can their join complete?', ['After 50 ms', 'After 100 ms', 'After 75 ms'], 2, 'Both results are required, so the maximum branch duration determines the join.'],
    sources: [cambridge('§1.2, pp. 5–8'), s.tail, s.overload],
  }),
];

export const communication = [
  lesson({
    id: 'request-reply',
    title: 'Request and reply contracts',
    summary: 'Compare ways to represent a request and its reply when the reply may never reach the caller.',
    prerequisites: ['partial-failure'],
    intuition: 'A branch kiosk needs a hold identifier before showing the reader where to collect the book.',
    concepts: [
      ['Two meanings of synchronous', 'A **synchronous request–reply** interaction makes the caller wait for an outcome before it can finish that work. The runtime can release the thread while it waits. This interaction still works on networks with unpredictable delays. **Asynchronous messaging** lets work continue without waiting for the downstream result; the sender may still wait for the broker to accept it.'],
      ['Remote procedure call and REST', 'A **remote procedure call** (RPC) presents a remote service operation as a callable interface. The request must be serialized into bytes and interpreted across a versioned boundary. **Representational State Transfer** (REST) is an architectural style with a uniform interface, stateless interactions, cache constraints and layered components. With HTTP, a client can retrieve a resource representation with GET or replace known resource state with PUT. A successful transport connection alone says little about a business effect.'],
      ['Typed calls and separate outcomes', 'gRPC typically generates typed client and server bindings from Protocol Buffers, a schema-defined binary encoding definitions. It supports unary calls with one request and one response and client, server and bidirectional streaming. Set a deadline and handle cancellation on both sides. The official lifecycle permits the caller and service to reach different conclusions, such as server success and client deadline exceeded.'],
    ],
    examples: [['Represent a hold or invoke its creation', 'An HTTP interface can use PUT /holds/H73 if the client chooses the resource identity and repeated identical writes have the same intended effect. An RPC interface can expose ReserveCopy with copy and operation identifiers. Either contract needs defined conflict, retry and unknown-outcome behavior.']],
    questions: [
      ['A search response arrives in three ordered chunks as results become available. Which gRPC interaction shape fits?', 'Server streaming. One request starts the search and the server sends multiple response messages over the same call. A broken stream may need an application cursor to resume.'],
      ['An HTTP response is 202 Accepted. Can the kiosk display “Ready for pickup”?', 'Only if it separately has evidence of completion. HTTP 202 indicates the request has been accepted for processing, which may still fail or be pending.'],
    ],
    check: ['A JavaScript caller awaits a unary gRPC response without blocking its thread. Which description fits the service contract?', ['Asynchronous publish–subscribe with two receivers', 'Request–reply with asynchronous thread scheduling', 'Request–reply with bounded network delay'], 1, 'The business interaction awaits an outcome. Thread scheduling and network timing are separate properties.'],
    sources: [cambridge('§1.3, pp. 9–11'), s.http, s.rest, s.grpc],
  }),
  lesson({
    id: 'queues-streams-pubsub',
    illustration: true,
    figureAfter: 'Publish–subscribe distributes information',
    title: 'Queues, streams and subscriptions',
    summary: 'Choose who receives each message, whether they can read it again and which order they see.',
    prerequisites: ['request-reply'],
    intuition: 'One hold triggers both an email reminder and a demand statistic. Today’s statistics also need to be rebuilt if the counting logic changes.',
    concepts: [
      ['Queues distribute tasks', 'A **work queue** gives jobs to competing workers. A delivery may be made available again if the worker fails to acknowledge it before a visibility timeout. An acknowledgement is a message about a specific boundary like accepted, stored or processed. Declare which one before relying on it.'],
      ['Retained streams enable replay', 'A **retained stream** is an ordered sequence of records kept for a retention policy. A reader tracks its **offset**, a position in a sequence. In Apache Kafka, a stream partition is an ordered subset of a topic. A network partition is a restriction on which nodes can communicate. Assign related records to the same stream partition when ordering matters and measure skew when a key dominates traffic.'],
      ['Publish–subscribe distributes information', '**Publish–subscribe** sends publications from a topic to separate subscriptions. A single subscription can have competing workers. A topic can fan out to queues, as Amazon Simple Notification Service can do for Simple Queue Service queues. A retained Kafka topic can serve independent consumer groups. Confirm retention and acknowledgements at each hop for the chosen configuration.'],
    ],
    examples: [['One event with two audiences', 'Send HoldPlaced to a topic. Notification and statistics each have their own subscription. The notification subscription uses two competing mail workers. Statistics stores a checkpoint and can rebuild from a retained history if the records still exist.']],
    questions: [
      ['How many work items does one successful publication create for two independent queue subscriptions, each with three competing workers?', 'In the idealized fan-out each subscription receives one job, for two logical jobs in total. Three workers per subscription compete for its job. Delivery retries can still cause duplicates.'],
      ['Can you order offset 110 in partition 1 against offset 90 in partition 2?', 'No. Each offset is meaningful only in its own partition. Cross-partition ordering requires a separate contract and evidence.'],
    ],
    check: ['Two teams must independently replay the same day of events. Which design directly supports this?', ['One acknowledged queue with a shared consumer cursor', 'One retained stream with two independent cursors', 'One synchronous call to whichever team is ready'], 1, 'Retention preserves the history and separate positions let either team replay it independently.'],
    sources: [s.kafka, s.sqs, s.fanout],
  }),
  lesson({
    id: 'delivery-and-idempotency',
    title: 'Delivery and idempotent effects',
    summary: 'See how losing an acknowledgement can cause a retry and keep that retry from repeating the business effect.',
    prerequisites: ['queues-streams-pubsub'],
    intuition: 'A worker reserves a copy, commits, and restarts before acknowledging the job. Another worker receives the same request.',
    concepts: [
      ['Scope the delivery promise', '**At-most-once** permits omission but disallows duplicate delivery within the stated boundary. **At-least-once** permits redelivery and requires assumptions about recovery, retry and retention for eventual delivery. **Exactly-once** must name the observable effect and the systems covered. Kafka can atomically commit consumed offsets with output records in a Kafka transaction, with downstream consumers set to read_committed for transactional visibility. An email server or separate database needs its own coordination or duplicate protection. Standard Amazon Simple Queue Service explicitly allows duplicates.'],
      ['Use a stable key and atomic commit', '**Idempotency** means repeating the same logical operation leaves the intended effect the same as doing it once. Scope a request identifier to its caller and operation. Store a digest of the canonical input and the durable result. Persist that record and the mutation atomically, and use a unique constraint or a serializing transaction for concurrent attempts. Reject an existing key paired with a different input. Choose retention to cover the expected replay window, and define the behavior of older replays.'],
      ['Close each crash window', 'Acknowledge work after committing the local effect. A crash after commit then becomes safe replay. For outbound events, a **transactional outbox** records the domain update and the publication intent in one local transaction. A relay reads and publishes the intent; its own crash can still cause duplicate publication. The downstream handler uses the event identifier to deduplicate its effect.'],
    ],
    examples: [['Transaction-shaped pseudocode', [
      '```text',
      'transaction (serialize this operation key):',
      '  prior = find(caller, operationId)',
      '  if prior exists: verify payload; return prior.result',
      '  result = conditionally_reserve_copy_if_available(copyId)',
      '  store(caller, operationId, payload, result)',
      'commit; acknowledge',
      '```',
      'If the acknowledgement disappears after commit, the next transaction finds the recorded outcome and returns it. The conditional update checks and changes the availability of one copy atomically inside the same transaction that stores the outcome. Alternatively, lock its row before checking. Serializing one operation key prevents replay effects. Guarding the copy record arbitrates requests with different keys.',
    ].join('\n')]],
    questions: [
      ['An operation is delivered one initial time and retried twice. How many deliveries does the consumer observe?', 'The consumer observes three deliveries.'],
      ['One operation is delivered three times. The first attempt commits, and the consumer uses atomic deduplication. How many successful reservation effects should be recorded?', 'Exactly one successful effect. Later deliveries can replay its recorded result.'],
      ['Why does acknowledging before applying a mutation risk losing the work?', 'The broker may discard the job on acknowledgement. If the worker crashes before commit, there is neither a replayable job nor a recorded effect.'],
    ],
    check: ['A transactional outbox relay publishes, then crashes before marking the row sent. What protects the downstream mutation?', ['Durable deduplication on the event identifier', 'The original transaction at the publisher', 'A different identifier for every retry'], 0, 'The publisher transaction protects intent. The relay can republish, so the consumer needs a stable identity and atomic effect tracking.'],
    sources: [s.kafka, s.sqs, s.outbox, s.http, s.conditionalUpdate],
  }),
];
