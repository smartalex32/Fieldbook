# Distributed Systems course plan

## Audience and scope

Distributed Systems is an applied course for software developers and STEM professionals. It assumes basic programming, networking and concurrent work, plus arithmetic and elementary probability. The first unit introduces the local-state and message-passing model. The core sequence covers communication, order, replication, agreement and transactions, followed by production service design and reliability evidence. Harbor County Library uses synthetic records, traffic and failure schedules throughout.

Use SI time units, request counts or requests per second, and international English. The area, ID, applied coverage and civilian scope come from the Batch 4 brief. The default public-source research and no intermediate plan checkpoint apply. The study budget is 479 minutes, comprising 359 minutes of lesson work, eight five-minute reviews and an 80-minute capstone. The lesson budget includes the interleaving, tail-latency and Raft traces.

Optional preparation lives in Computer Networking (paths, transports and clock measurements), Software Architecture & System Design (quality attributes and trade studies), Containerization (service boundaries), and DevSecOps & CI/CD (repeatable verification). This course introduces logical time, causal order, partial failure and delivery semantics. It can prepare learners for Distributed Simulation, which owns represented simulation time, time advance and federation.

The service model assumes independent processes, non-Byzantine participants and application messages that may be delayed, lost, reordered or duplicated where the stated contract allows. Crash-recovery examples assume the named durable records survive a process restart. Agreement protocols need enough connected eligible voters and suitable timing conditions to make progress. Healthy paths and fault contrasts use deterministic, bounded values. All experiments run on synthetic in-memory models or are proposed isolated tests. Product examples describe documented contracts that learners should verify for their deployment configuration.

## Sources

The Cambridge lecture notes and MIT 6.5840 schedule are independent coverage baselines. Primary papers, specifications and first-party documentation support the lesson claims. All sources were accessed 3 December 2026.

- Tim Harris and Martin Kleppmann. *Distributed Systems*. University of Cambridge Computer Science Tripos Part IB, Michaelmas 2023/24. Lectures 1–8 cover nodes, faults, clocks, broadcast, replication, consensus and transactions. [Lecture notes](https://www.cl.cam.ac.uk/teaching/2324/ConcDisSys/tlh-materials/dist-sys-notes.pdf)
- MIT PDOS. *6.5840 Schedule*, Spring 2026. Lectures 1–22 and project schedule cover RPC, fault tolerance, replication, coordination, transactions and verification. [Schedule](https://pdos.csail.mit.edu/6.824/schedule.html)
- IETF RFC 9110, HTTP Semantics (2022), §§9.2 and 15.3.3. Method semantics and accepted-for-processing status. [Source](https://www.rfc-editor.org/rfc/rfc9110.html)
- Fielding, Architectural Styles and the Design of Network-based Software Architectures (2000), §5.1. Uniform interface and other architectural constraints. [Source](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)
- gRPC, Core concepts, architecture and lifecycle, RPC life cycle. Typed calls, streaming, deadlines and cancellation. [Source](https://grpc.io/docs/what-is-grpc/core-concepts/)
- Apache Kafka 4.4 Design, The Consumer and Message Delivery Semantics. Partitions, offsets, replay and transactional processing. [Source](https://kafka.apache.org/44/design/design/)
- Amazon SQS Developer Guide, Amazon SQS at-least-once delivery. Standard queue redelivery and duplicates. [Source](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html)
- Amazon SNS Developer Guide, Fanout Amazon SNS notifications to Amazon SQS queues. Queue-backed fan-out and independent subscribers. [Source](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html)
- IETF RFC 5905, Network Time Protocol Version 4 (2010), §8. Estimating offset and delay. [Source](https://www.rfc-editor.org/rfc/rfc5905)
- Lamport, Time, Clocks, and the Ordering of Events in a Distributed System (1978), pp. 559–562. Happens-before, scalar clocks and total orders. [Source](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- Mattern, Virtual Time and Global States of Distributed Systems (1989), §§7–8. Vector clocks and concurrency. [Source](https://vs.inf.ethz.ch/publ/papers/VirtTimeGlobStates.pdf)
- DeCandia et al., Dynamo (2007), §§4.2–4.7. Partitioning, reconciliation and sloppy quorums. [Source](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
- Herlihy and Wing, Linearizability (1990), §§2–3. Sequential specifications and real-time order. [Source](https://cs.brown.edu/people/mph/HerlihyW90/p463-herlihy.pdf)
- Gilbert and Lynch, Brewer’s Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services (2002), §§2–3. Consistency and availability under arbitrary message loss. [Source](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf)
- Abadi, Consistency Tradeoffs in Modern Distributed Database System Design (2012), pp. 39–41. Normal-path latency and partition trade-offs. [Source](https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf)
- Corbett et al., Spanner: Google’s Globally-Distributed Database (2013), §§3–4. External consistency and bounded physical clock uncertainty. [Source](https://storage.googleapis.com/gweb-research2023-media/pubtools/1974.pdf)
- Gray and Lamport, Consensus on Transaction Commit (2006), §3. Prepared state and the blocking limit of two-phase commit. [Source](https://arxiv.org/pdf/cs/0408036)
- Garcia-Molina and Salem, Sagas (1987), §§2–4. Local transactions and compensation. [Source](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf)
- AWS Prescriptive Guidance, Transactional outbox pattern. Atomic publication intent and downstream deduplication. [Source](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
- PostgreSQL documentation, Transaction Isolation, Read Committed. An example of rechecking the predicate of a conditional update after a concurrent row update. [Source](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED)
- Fischer, Lynch and Paterson, Impossibility of Distributed Consensus with One Faulty Process (1985), §§1–3. Conditional nontermination with asynchrony and one possible crash. [Source](https://groups.csail.mit.edu/tds/papers/Lynch/jacm85.pdf)
- Ongaro and Ousterhout, In Search of an Understandable Consensus Algorithm, extended version (2014), §§2, 5–6. Election terms, log freshness and current-term commitment. [Source](https://raft.github.io/raft.pdf)
- Lamport, Paxos Made Simple (2001), §§2–3. Ballots, prepare, accept and value preservation. [Source](https://lamport.azurewebsites.net/pubs/paxos-simple.pdf)
- Burrows, The Chubby Lock Service (2006), §§2.4 and 2.8. Coarse-grained locks and sequencers. [Source](https://storage.googleapis.com/gweb-research2023-media/pubtools/4444.pdf)
- Dean and Barroso, The Tail at Scale (2013), pp. 74–80. Critical paths and fan-out tails. [Source](https://research.google/pubs/the-tail-at-scale/)
- Brooker, Timeouts, retries, and backoff with jitter (2019), AWS Builders’ Library. Timeout selection, backoff and retry amplification. [Source](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
- AWS Prescriptive Guidance, Circuit breaker pattern, Implementation. Open state and recovery probes. [Source](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/circuit-breaker.html)
- Little, A Proof for the Queuing Formula L = λW (1961), pp. 383–387. Mean population, throughput and time at one steady-state boundary. [Source](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/05/ContentServer.pdf)
- Google SRE, Handling Overload, chapter 21. Capacity and client feedback. [Source](https://sre.google/sre-book/handling-overload/)
- Google SRE, Addressing Cascading Failures, chapter 22. Queue limits, shedding and degradation. [Source](https://sre.google/sre-book/addressing-cascading-failures/)
- Kubernetes, Service, Services in Kubernetes and EndpointSlices. Service identity and endpoints. [Source](https://kubernetes.io/docs/concepts/services-networking/service/)
- IETF RFC 9111, HTTP Caching (2022), §§4.2–4.3. Freshness and validation. [Source](https://www.rfc-editor.org/rfc/rfc9111)
- W3C Trace Context Level 1 (2021), §§2–4. Portable trace context. [Source](https://www.w3.org/TR/trace-context/)
- OpenTelemetry, Traces, Spans and Span Links. Span relationships and asynchronous links. [Source](https://opentelemetry.io/docs/concepts/signals/traces/)
- Google SRE, Testing for Reliability, chapter 17. Controlled experiments, stress and evidence. [Source](https://sre.google/sre-book/testing-reliability/)

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Introduction and node boundaries | Cambridge §1.1 | `distributed-state` |
| Network abstraction, latency and rate | Cambridge §1.2 | `partial-failure`, `latency-and-throughput` |
| Remote procedure calls | Cambridge §1.3 | `request-reply` |
| Agreement over unreliable links | Cambridge §2.1 | `partial-failure`, `consensus`. The full Two Generals proof is deferred. |
| Arbitrary node faults | Cambridge §2.2 | `partial-failure` defines the boundary. Byzantine agreement algorithms are deferred. |
| Node and network timing and failure | Cambridge §2.3 | `partial-failure`, `consensus` |
| Fault tolerance and high availability | Cambridge §2.4 | `discovery-and-degradation`, `architecture-selection` |
| Physical time | Cambridge §3.1 | `physical-clocks` |
| Synchronisation and monotonic clocks | Cambridge §3.2 | `physical-clocks` |
| Causality and happens-before | Cambridge §3.3 | `happens-before` |
| Logical time | Cambridge §4.1 | `logical-clocks` |
| Broadcast order | Cambridge §4.2 | `happens-before`, `queues-streams-pubsub` |
| Broadcast algorithms | Cambridge §4.3 | `happens-before` covers guarantees. Full broadcast algorithms are deferred. |
| Manipulating remote state | Cambridge §5.1 | `distributed-state`, `delivery-and-idempotency` |
| Quorums | Cambridge §5.2 | `replication-and-sharding`, `partitions-and-pacelc` |
| Replication using broadcast | Cambridge §5.3 | `replication-and-sharding`, `raft-and-paxos` |
| Consensus | Cambridge §6.1 | `consensus` |
| Raft | Cambridge §6.2 | `raft-and-paxos` |
| Two-phase commit | Cambridge §7.1 | `atomic-commit` |
| Linearizability | Cambridge §7.2 | `consistency-contracts` |
| Eventual consistency | Cambridge §7.3 | `consistency-contracts`, `partitions-and-pacelc` |
| Collaboration and conflict resolution | Cambridge §8.1 | `logical-clocks`, `replication-and-sharding` introduce conflict detection. Collaborative editing algorithms are deferred. |
| Google Spanner | Cambridge §8.2, MIT lecture 12 | `consistency-contracts` covers the Spanner example. `physical-clocks` and `atomic-commit` supply clock and commit foundations. |
| Introduction and MapReduce | MIT lecture 1, lab 1 | `distributed-state`, `architecture-selection`. Batch computation internals are deferred. |
| RPC and threads | MIT lecture 2 | `request-reply`. Language-level threads are preparation. |
| Google File System and key-value servers | MIT lecture 3, lab 2 | `replication-and-sharding`, `delivery-and-idempotency`. Filesystem internals are deferred. |
| Paxos | MIT lecture 4 | `raft-and-paxos` |
| Go patterns | MIT lecture 5 | Deferred. Language-specific compilation and concurrency fall outside the service contracts taught here. |
| Raft, fault tolerance and lab Q&A | MIT lectures 6–7 and 10, lab 3 | `consensus`, `raft-and-paxos`. Log compaction, reconfiguration and complete implementation are deferred. |
| Consistency and linearizability | MIT lecture 8 | `consistency-contracts`, `failure-injection` |
| ZooKeeper and replicated key-value service | MIT lecture 9, lab 4 | `coordination-and-fencing`, `reliable-workflows`. Shared coordination principles use Chubby as the published example. |
| Distributed transactions | MIT lecture 11 | `atomic-commit`, `sagas-and-compensation`, `reliable-workflows` |
| Chain replication | MIT lecture 13 | `replication-and-sharding` introduces primary and follower roles. Chain-specific read and recovery protocols are deferred. |
| Optimistic concurrency and sharded key-value service | MIT lecture 14, lab 5 | `distributed-state`, `replication-and-sharding`, `consistency-contracts`. FaRM and validation-based concurrency control internals are deferred. |
| Verification of distributed systems | MIT lecture 15 | `failure-injection`. Mechanised protocol proofs are deferred. |
| Cache consistency | MIT lecture 16 | `discovery-and-degradation`. Memcached internals are deferred. |
| AWS Lambda | MIT lecture 17 | Deferred. Sandbox and cold-start implementation belongs in runtime engineering. |
| Ray | MIT lecture 18 | Deferred. Distributed analytical scheduling falls outside service design. |
| Fork consistency and SUNDR | MIT lecture 19 | Deferred. This course assumes non-Byzantine writers and services. |
| Peer-to-peer systems and Bitcoin | MIT lecture 20 | Deferred. Public membership and incentives require a different trust model. |
| Byzantine fault tolerance | MIT lecture 21 | `partial-failure` defines the fault. Cryptographic quorum protocols are deferred. |
| Project and demos | MIT lecture 22, final project | `architecture-selection` and the Harbor County Library capstone. |
| HTTP, REST, gRPC and messaging | RFC 9110, Fielding §5.1, gRPC lifecycle, Kafka Design, AWS SQS/SNS | `request-reply`, `queues-streams-pubsub`, `delivery-and-idempotency` |
| CAP and PACELC | Gilbert and Lynch §§2–3, Abadi pp. 39–41 | `partitions-and-pacelc` |
| Compensation and dual writes | Sagas §§2–4, AWS outbox guidance | `sagas-and-compensation`, `reliable-workflows` |
| Deadline, circuit breaker and retry amplification | AWS Builders’ Library and Prescriptive Guidance, Google SRE ch. 22 | `partial-failure`, `deadlines-and-retries` |
| Backpressure, throughput and capacity | Little pp. 383–387, Tail at Scale, Google SRE chs. 21–22 | `latency-and-throughput`, `backpressure-and-capacity`, `architecture-selection` |
| Discovery, balancing, cache and degradation | Kubernetes Service, RFC 9111, Google SRE chs. 21–22 | `discovery-and-degradation` |
| Traces and controlled reliability testing | W3C Trace Context, OpenTelemetry Traces, Google SRE ch. 17 | `distributed-tracing`, `failure-injection`, `architecture-selection` |

## Outline

### Foundations

Follow state, messages and ordering evidence across independently running processes.

#### System and failure models

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `distributed-state` — State across a network | Label state owners, messages and observable outcomes for a library reservation. | Course preparation | 3 drawings. Lab, `interleave` |
| `partial-failure` — What a timeout tells you | Distinguish link faults, process faults and the uncertainty of partial failure. | `distributed-state` | 4 drawings. Lab, `exchange` |
| `latency-and-throughput` — Latency, throughput and the tail | Calculate a response budget and explain why high throughput can coexist with slow requests. | `partial-failure` | 4 drawings. Lab, `fanout` |

Cumulative review: `system-models-review`.

#### Service communication

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `request-reply` — Request and reply contracts | Compare remote procedure calls, REST and gRPC using a request that can time out. | `partial-failure` | 4 drawings |
| `queues-streams-pubsub` — Queues, streams and subscriptions | Choose storage, fan-out and ordering semantics for background work. | `request-reply` | 3 drawings |
| `delivery-and-idempotency` — Delivery and idempotent effects | Trace lost acknowledgements and make replay safe at the business state boundary. | `queues-streams-pubsub` | 3 drawings. Lab, `redelivery` |

Cumulative review: `service-communication-review`.

#### Time and causality

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `physical-clocks` — Wall time and elapsed time | Use elapsed time for deadlines and quantify when physical timestamp order is uncertain. | `latency-and-throughput` | 4 drawings. Lab, `intervals` |
| `happens-before` — Happens-before and causal paths | Trace a chain of local events and messages to decide whether two events are causally ordered. | `physical-clocks`, `request-reply` | 4 drawings |
| `logical-clocks` — Lamport and vector clocks | Compute scalar and vector timestamps and identify which comparisons reveal causality. | `happens-before` | 4 drawings. Lab, `clocks` |

Cumulative review: `time-and-causality-review`.

### State and coordination

Decide what can be read, written or committed through failures.

#### Replication and consistency

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `replication-and-sharding` — Copies and partitions of data | Choose where a record lives and when a write is acknowledged. | `delivery-and-idempotency`, `logical-clocks` | 4 drawings. Lab, `quorum` |
| `consistency-contracts` — What a read is allowed to return | Evaluate histories against linearizable, causal and eventual consistency contracts. | `replication-and-sharding` | 3 drawings. Lab, `linearize` |
| `partitions-and-pacelc` — Choices during and between partitions | Use the consistency–availability trade-off to specify behavior by operation. | `consistency-contracts` | 3 drawings. Lab, `replicas` |

Cumulative review: `data-replication-review`.

#### Agreement and ownership

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `consensus` — Agreement with missing nodes | Separate consensus safety from progress and calculate a majority threshold. | `partitions-and-pacelc` | 3 drawings. Lab, `voters` |
| `raft-and-paxos` — Raft logs and Paxos ballots | Trace an election and current-term commit, and explain how Paxos carries a chosen value forward. | `consensus` | 4 drawings. Lab, `election` |
| `coordination-and-fencing` — Leases, leaders and fencing | Protect an external resource when a paused owner outlives its leadership. | `raft-and-paxos`, `physical-clocks` | 4 drawings. Lab, `fencing` |

Cumulative review: `coordination-review`.

#### Transactions and workflows

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `atomic-commit` — Two-phase commit across owners | Trace prepare and decision through a coordinator outage. | `consensus`, `consistency-contracts` | 3 drawings. Lab, `commit` |
| `sagas-and-compensation` — Sagas and compensating actions | Plan a workflow with committed intermediate steps and observable compensation. | `atomic-commit`, `delivery-and-idempotency` | 3 drawings. Lab, `saga` |
| `reliable-workflows` — Recovery across workflow boundaries | Decide which evidence is sufficient to resume a durable operation safely. | `sagas-and-compensation`, `coordination-and-fencing` | 3 drawings |

Cumulative review: `workflow-recovery-review`.

### Service operations

Keep essential work within capacity and evaluate recovery with controlled experiments.

#### Serving through faults

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `deadlines-and-retries` — Deadlines, retry budgets and breakers | Allocate caller time and prevent retries from amplifying a dependency outage. | `latency-and-throughput`, `delivery-and-idempotency` | 4 drawings. Lab, `retries` |
| `backpressure-and-capacity` — Backpressure at a bottleneck | Estimate backlog growth, recovery time and capacity with a blocked worker pool. | `deadlines-and-retries`, `queues-streams-pubsub` | 4 drawings. Lab, `failure` |
| `discovery-and-degradation` — Routing and graceful degradation | Keep essential operations available when a pool or dependency is degraded. | `backpressure-and-capacity`, `partitions-and-pacelc` | 4 drawings |

Cumulative review: `resilience-review`.

#### Evidence and architecture

| Lesson | Outcome | Prerequisites | Media |
| --- | --- | --- | --- |
| `distributed-tracing` — Tracing work across services | Read a critical path using spans and connect retries and queued work without comparing raw clocks. | `physical-clocks`, `deadlines-and-retries`, `queues-streams-pubsub` | 3 drawings |
| `failure-injection` — Test histories under controlled faults | Design a reproducible fault experiment that checks an invariant and records recovery. | `distributed-tracing`, `reliable-workflows`, `backpressure-and-capacity` | 3 drawings |
| `architecture-selection` — Choose a service architecture | Translate an invariant, a freshness requirement and a failure budget into an architecture decision. | `failure-injection`, `discovery-and-degradation`, `raft-and-paxos` | 2 drawings |

Cumulative review: `architecture-evidence-review`.

The Harbor County Library capstone joins architecture selection, lost-response recovery, partition behaviour and post-fault capacity. It has four scored interpretation questions and five criteria for the learner’s evidence packet.

## Labs

Every lab draws the protocol itself. Machines are lanes against one clock, or columns when the order of steps is enough. All histories come from pure functions in `labs/models.js`, which the Node tests check.

| Lab and lesson | Opens at | Controls and expected evidence | Model assumptions |
| --- | --- | --- | --- |
| `interleave`, `distributed-state` | Handler A has looked | Buttons for each handler, two steps or one atomic step. Two looks before the first add give two holds. | One copy, two handlers, a shared list. |
| `exchange`, `partial-failure` | Delivered exchange at 10 ms | Delivered, lost request, lost reply or late reply. Deadline 60–160 ms. At 100 ms, losing the request and losing the reply both yield an unknown result, while durable hold counts are 0 and 1. | Request arrives at 20 ms and commits at 40 ms when delivered. Replies arrive at 60 ms, at 140 ms under delay, or never. A reply at the deadline is on time. No retry. |
| `fanout`, `latency-and-throughput` | 2 calls at 99% | Number of calls, share of fast calls, separate reasons or one shared stall. Five calls at 99% give 95.1%. | Expected share of joins. |
| `redelivery`, `delivery-and-idempotency` | Crash between saving and acknowledging | Crash point and worker design. Two holds, one hold with a remembered key, none when the acknowledgement comes first. | One job, one crash, one replacement worker, second delivery at 44 ms. |
| `intervals`, `physical-clocks` | 100 ± 4 ms and 106 ± 4 ms | B’s reading and both bounds. The order is open while the intervals touch or overlap. | Bounds are taken as certain. |
| `clocks`, `logical-clocks` | A’s send, offset 0 | Next event, process C offset −50 to 50 ms. A’s send [2,0,0] precedes B’s receive [2,2,0] and is concurrent with C’s [0,0,1]. The offset moves only calendar times. | Three fixed identities and a scripted causal history. |
| `quorum`, `replication-and-sharding` | 3 replicas, write 2, read 2 | Replicas 3–7, write set and read set. The smallest overlap is the sum of the two sets minus the replicas, at least 0. | Worst-case placement of the two sets. |
| `linearize`, `consistency-contracts` | Read from 27 to 35 ms returns the old value | Start and length of the read, old or new answer. | One write from 8 to 22 ms and one read. |
| `replicas`, `partitions-and-pacelc` | Copies are being sent | C isolated or reachable, one-copy or two-copy read. During isolation C returns version 0 or gives no answer. Repair restores version 1. | One writer, fixed replicas, synchronous delivery stage and explicit repair. |
| `voters`, `consensus` | 5 voters split 3 and 2 | Voters 3–7, voters cut off, voters stopped. At most one side can decide. | Reachability only. Stopped voters are taken from the larger side first. |
| `election`, `raft-and-paxos` | Before the election | All reachable, old leader isolated, or A isolated and C down. A lone copy cannot commit. With B and C working, the new term gets two votes and commits with two copies. | Fixed three-voter Raft example, empty logs, durable protocol state. No election races, conflict repair or read protocol. |
| `fencing`, `coordination-and-fencing` | A pauses 30 s, check on | Pause 0–45 s, token check. The late write is refused once the store has seen token 15. Without the check it replaces newer work. | Lease 20 s, B writes at 25 s, A writes 2 s after waking. |
| `commit`, `atomic-commit` | Coordinator crashed after telling East | Crash point, West waits, gives up or refuses. Only a guess after a saved commit leaves the branches apart. | One transfer, fixed delays, restart at 105 ms with the log intact, abort without a saved decision. |
| `saga`, `sagas-and-compensation` | Seat held, supplies about to fail | Failing step, first seat reply lost. Undo steps run newest first, and a repeated call changes nothing. | Undo steps succeed. |
| `retries`, `deadlines-and-retries` | 3 attempts in 3 layers | Attempts 2–4, layers 2–3, every caller or only the last one. 27 calls, 64 with a fourth attempt, 3 or 4 with one owner. | Every attempt fails and nothing stops the retries. |
| `failure`, `backpressure-and-capacity` | One worker down, 90 requests/s, second 1 | Worker availability, offered 0–150 requests/s, backpressure. The first second has 50 served, 30 queued and 10 rejected. With backpressure it has 50 served and 40 held back. | Six one-second windows, 50 requests/s per worker and 30 waiting slots. No response-time inference. |

Reset restores the opening state of every lab. Playback can be stepped, and the picture shows the same state when it is stepped or played.

The Sources page includes a runnable Node exercise. From the repository root, run:

    node src/courses/distributed-systems/labs/replay.mjs

## Notation and answer benchmarks

| Symbols | Meaning and units | Check |
| --- | --- | --- |
| $p,n$ | Probability of a call meeting a bound, dimensionless, and number of independent calls | $0.99^5 \approx 0.951$ |
| $a,b$ | Event identities in a local/message order | Wall timestamp order alone gives no causal edge. |
| $L_i,L_m$ | Dimensionless current scalar count at receiver and incoming count | At receiver 3 and incoming 7 the receive is stamped 8. |
| $N,R,W,q,f$ | Population, read and write counts, majority threshold and tolerated unavailable voters | Five fixed replicas need a majority of three. A read with two intersects a write with four. |
| $\lambda,\mu,\Delta t,\Delta Q$ | Arrivals and potential completions per second, duration in seconds, change in queued requests | At 120 in and 100 out, a 60-request buffer fills in 3 s. |
| $\overline{K},X,\overline{T}$ | Mean requests in system, admitted throughput in requests per second, mean time in seconds | At 150 requests/s and 0.08 s mean stay, mean population is 12. |

The capacity lab accounts for offers, waiting, service, rejection and deferral separately. Its 30-slot buffer differs from the 60-slot worked case. The capstone’s three zones at 55 lookups/s each are a separate design scenario. Losing one leaves 110 lookups/s, a 10 lookups/s deficit at 120 lookups/s offered.

## Future candidates

- Proofs and implementations for reliable broadcast, Two Generals, Raft reconfiguration and snapshot recovery, Byzantine agreement and fork consistency.
- Collaborative editing, chain replication, distributed file systems, cache platform internals and optimistic concurrency control.
- MapReduce and Ray scheduling, serverless runtimes, public peer-to-peer ledgers and Go-specific concurrency.

## Excluded topics

- Adversarial disruption and offensive fault injection. Exercises use benign faults in isolated synthetic systems.
- Federation time management and numerical co-simulation. Distributed Simulation owns these topics.

## Review and validation record

- 3 December 2026, Codex course author. Self-review of prerequisites, source applicability, answer keys, units, diagrams and lab limits. Benchmarks include tied deadlines, causal paths under clock skew, stale reads, one-copy non-commit and queue conservation after repair.
- Independent AI technical review by Codex Sol on 3 December 2026 checked 24 examples, 48 worked answers and 52 scored items, ran all five models, and enumerated quorum intersections through seven replicas. Review prompted clearer trace start times, atomic allocation across distinct request keys, term-index labels in the Raft lab, Paxos ballot assumptions, and precise capacity and delivery denominators. The course is registered in Software engineering and architecture. Independent AI instructional review by Claude Sonnet on 3 December 2026 covered both distributed courses, all lessons, assessment keys and lab prompts. The revisions clarify the clock handoff, scope the worker-outage fixture, vary the densest lesson estimates, strengthen lab observations and differentiate network partitions from shards and topic partitions. Human subject-matter approval is pending.
- Worker validation passed 176 Node tests, including nine focused course tests, and the replay script. Vite built the worktree and a temporary copy with the course registered. The registered build compiled the lazy course modules. A Vite server-render smoke check rendered five lab defaults, five static figures and the Sources view. The main JavaScript chunk measured 2,911.74 kB minified and 972.95 kB gzip with the course, up 103.27 kB and 36.41 kB respectively in this build pair.
- Registration, preparation links, and interactive browser checks at 320 and 1280 px in both themes belong to Batch 4 integration.
