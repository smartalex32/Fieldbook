# Messaging Protocols & Event-Driven Architecture course plan

## Audience and scope

Messaging Protocols & Event-Driven Architecture is an applied course for software developers and STEM professionals who connect sensors, services, simulations and dashboards. Learners should be able to read a short Java or TypeScript function, trace one HTTP request and its response, and work with rates such as messages per second. The course teaches application-level messaging: what a message means, where it is routed, what each acknowledgement proves, how consumers survive failure, how protocols and middleware differ, and how event-driven designs keep state and workflows correct.

The course reaches engineering practice. Learners finish able to compare MQTT 5, AMQP 1.0, RabbitMQ's AMQP 0-9-1 model, DDS with DDSI-RTPS, NATS Core and JetStream, Apache Kafka, ZeroMQ, WebSockets, server-sent events, gRPC, HTTP webhooks, CoAP, STOMP and Redis Streams against stated requirements, and to defend a design with reproducible failure evidence.

One fictional case runs through the course. The **Saltmarsh Bay Coastal Observatory** has 120 sensor stations (tide gauges, buoys and water-quality sondes). A field-station gateway forwards readings over an intermittent cellular link to an on-premises operations centre. The centre runs ingestion, quality control, a storm-surge forecast model, alerting and an operator dashboard. The centre must keep working when its internet connection is down. A public display and a partner agency receive selected data. Each lesson states the numbers it uses. Numbers are synthetic.

Boundaries with other courses follow the [roadmap](course-roadmap.md):

- Computer Networking owns transport and connectivity. This course names the transport each protocol uses and links to Networking for layering.
- Distributed Systems owns coordination, consistency, logical clocks and the first treatment of delivery semantics. This course applies those ideas to concrete middleware and links to the Distributed Systems lessons as optional refreshers.
- Distributed Simulation owns simulation time, time advance and federation. In this course the forecast model is an ordinary consumer and producer of events. The course never coordinates simulation time.
- Data Engineering owns batch and stream pipelines, event-time windows in analytics, and data contracts for warehouses. This course covers the messaging side and links to Data Engineering for deeper stream analytics.

### Input defaults applied

| Field | Value used |
| --- | --- |
| Course area | Messaging protocols and event-driven architecture, from the Batch 15 roadmap entry |
| Audience | Default STEM professional audience, with Java or TypeScript reading skill |
| Scope | Shared core of CS2023 and SWEBOK v4 on communication and event-driven design, extended by the Enterprise Integration Patterns catalogue and current protocol specifications |
| Provided sources | None. Public specifications, standards and first-party documentation |
| Exclusions | None needed for harm. Vendor pricing and benchmark league tables are excluded as unstable |
| Course ID | `messaging-protocols-event-driven-architecture` (reserved in the roadmap) |
| Review checkpoint | `no`. The plan is committed before authoring as the task requires |

Use SI units, international English, bytes (B) for message sizes and bits per second (bit/s) for link rates. One kilobyte is 1,000 bytes.

### Study time basis

The editorial estimate is **870 minutes**. It counts 11 introductions (77 minutes), 36 practice lessons (648 minutes), 11 five-minute unit reviews (55 minutes) and a 90-minute capstone. The focused test recomputes the lesson total.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Read a short Java or TypeScript function with an interface type | `messages-and-envelopes` | Entry skill stated in the overview. Every snippet is explained line by line in prose. |
| Trace an HTTP request, status code and timeout | `calls-and-messages` | Entry skill. Optional refresher: Distributed Systems `request-reply`. |
| Distinguish transport delivery from application meaning | `messaging-orientation` | Taught in the orientation. Optional refresher: Computer Networking `layering`. |
| Queues, streams and publish–subscribe at an introductory level | `queues-and-topics` | Taught from scratch in `routing-orientation`. Optional refresher: Distributed Systems `queues-streams-pubsub`. |
| Timeouts and unknown outcomes | `acknowledgement-scope` | Taught in `delivery-orientation`. Optional refresher: Distributed Systems `partial-failure`. |
| Idempotency and duplicate effects | `idempotent-consumers` | Taught in `retries-and-duplicates`. Optional refresher: Distributed Systems `delivery-and-idempotency`. |
| Rates, backlogs and the arrival-minus-service rule | `backpressure` | Taught in `flow-orientation`. Optional refresher: Distributed Systems `backpressure-and-capacity`. |
| Hash a key and take a remainder | `partitions-and-groups` | Taught in the lesson with a worked table. |
| TLS and certificates at the level of "who proves what" | `messaging-security` | Summarised in the lesson. Optional refresher: Applied Cryptography `tls-and-forward-secrecy`. |
| Schemas and versioned data contracts | `schema-evolution` | Taught in `contracts-orientation` and `serialization-formats`. Optional refresher: Data Engineering `de-schema`. |
| Happens-before and logical clocks | `event-time-and-causation` | Short refresher in the lesson. Optional: Distributed Systems `logical-clocks`. |
| Event time and watermarks in pipelines | `stream-processing` | Taught briefly in `event-time-and-causation`. Optional: Data Engineering `de-event-time`. |
| Simulation time and time management | `event-time-and-causation` | Not taught. The lesson names the boundary and links Distributed Simulation `simulation-clocks` as further study. |
| Change data capture from a database log | `outbox-and-inbox` | Taught briefly. Optional: Data Engineering `de-cdc-logs`. |
| Sagas and compensation | `sagas-and-workflows` | Taught in the lesson. Optional: Distributed Systems `sagas-and-compensation`. |
| Metrics, counters and gauges | `messaging-observability` | Taught briefly. Optional: Observability `time-series-and-instruments`, Distributed Systems `distributed-tracing`. |

All cross-course links are optional and point to published lessons. The overview names them in text, the integration registry owns the linked overview preparation entries, and lessons link each refresher at the point of use. No overview prerequisite creates a cycle, because no listed course links back to this one.

## Curriculum maps

The course scope is the overlap of two independent bodies of knowledge, extended by a practitioner pattern catalogue.

### Map A. ACM/IEEE-CS/AAAI Computer Science Curricula 2023 (CS2023)

| CS2023 knowledge unit and topic | Destination |
| --- | --- |
| PDC-Communication 1a. Media: channels (message passing or I/O), shared memory, data stores | `messaging-orientation`, `calls-and-messages` |
| PDC-Communication 2a–b. Explicit named party-to-party channels. APIs including sockets, RPC and toolkits | `calls-and-messages`, `brokers-and-brokerless`, `grpc-streaming` |
| PDC-Communication 5a. Topologies: unicast, multicast, mailboxes, routing | `queues-and-topics`, `topic-routing`, `dds-rtps` |
| PDC-Communication 5b. Ordering, consistency, idempotency | `ordering-scopes`, `idempotent-consumers` |
| PDC-Communication 5c. Latency, bandwidth, congestion, reliability, acks, timeouts | `acknowledgement-scope`, `retries-and-duplicates`, `batching-and-fan-out` |
| PDC-Communication 5d. Integrity, privacy, authentication, authorization | `messaging-security` |
| PDC-Communication 5e. Data formats: marshaling, validation, compression | `serialization-formats`, `schema-evolution` |
| PDC-Communication 5f. Channel policies: endpoints, sessions, buffering, saturation response (waiting versus dropping), rate control | `backpressure`, `mqtt-5`, `disconnection-and-recovery` |
| PDC-Communication 5i. Queuing theory to predict performance | `backpressure`, `disconnection-and-recovery` |
| PDC-Communication 5o. Faults, partitioning and partial failures | `delivery-orientation`, `disconnection-and-recovery` |
| PDC-Communication outcome 4. Compare buffered and unbuffered producer–consumer programs | `backpressure` lab |
| FPL-Event-Driven 1–3. Reactive programming, event sources, listeners, dispatchers, state-transition models | `message-intent`, `patterns-orientation` |
| SPD-Web 9c. Event-driven versus RESTful architectures | `calls-and-messages`, `protocol-selection` |
| SPD-Web 7–8. Computing services and data management | `event-sourcing-and-cqrs`, `retention-and-replay` |

### Map B. IEEE Computer Society SWEBOK Guide v4.0

| SWEBOK v4.0 section | Destination |
| --- | --- |
| Software Architecture 2.2, distributed styles: client–server, broker, publish–subscribe, point-to-point, REST | `queues-and-topics`, `brokers-and-brokerless`, `calls-and-messages` |
| Software Design 5.7 Event-Driven Design: indirect invocation, topics, broker decoupling, point-to-point contrast | `routing-orientation`, `queues-and-topics`, `message-intent` |
| Software Design 5.7: simple event processing, event stream processing, complex event processing | `stream-processing` |
| Software Design 5.7: anonymous asynchronous message and event processing for scalability | `calls-and-messages`, `partitions-and-groups` |
| Software Construction 4.11 Middleware: message passing, persistence, location transparency, message-oriented middleware | `broker-orientation`, `amqp-and-rabbitmq`, `kafka-event-log` |
| Software Construction 4.12 Distributed and cloud software: parallelism, communication, fault tolerance, saga-based eventual consistency | `sagas-and-workflows`, `outbox-and-inbox` |
| Software Design 2 behavioural patterns: observer and publish–subscribe | `queues-and-topics` |
| Software Quality and Security KAs: interface contracts, access control | `contracts-orientation`, `messaging-security` |

### Practice reference. Enterprise Integration Patterns catalogue

| Pattern group | Destination |
| --- | --- |
| Integration styles: remote procedure invocation, messaging | `calls-and-messages` |
| Message channel, point-to-point channel, publish–subscribe channel, durable subscriber | `queues-and-topics` |
| Command, document and event messages | `message-intent` |
| Request–reply, return address, correlation identifier | `calls-and-messages`, `messages-and-envelopes` |
| Message expiration, dead letter channel, invalid message channel, guaranteed delivery | `dead-letters-and-expiry`, `acknowledgement-scope` |
| Content-based router, message filter, recipient list, message broker | `topic-routing` |
| Resequencer, message sequence | `ordering-scopes` |
| Envelope wrapper, format indicator, claim check, canonical data model | `messages-and-envelopes`, `serialization-formats` |
| Competing consumers, selective consumer, idempotent receiver, transactional client | `partitions-and-groups`, `idempotent-consumers`, `outbox-and-inbox` |
| Process manager, routing slip, aggregator, scatter–gather | `sagas-and-workflows` |
| Messaging bridge, channel adapter | `disconnection-and-recovery`, `webhooks` |

## Sources

All sources were accessed 9 December 2026. Specification text was retrieved and searched for every protocol claim listed in the verification register.

### Bodies of knowledge

- ACM/IEEE-CS/AAAI Joint Task Force. *Computer Science Curricula 2023*, Body of Knowledge, knowledge units PDC-Communication, FPL-Event-Driven and SPD-Web (2024). [Body of Knowledge PDF](https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf)
- Washizaki, H. (ed.). *Guide to the Software Engineering Body of Knowledge (SWEBOK Guide) Version 4.0*. IEEE Computer Society (2024). Software Design §5.7, Software Construction §§4.11–4.12, Software Architecture §2.2. [SWEBOK v4](https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4)
- Hohpe, G. and Woolf, B. *Enterprise Integration Patterns*. Addison-Wesley (2003). Pattern catalogue. [Messaging patterns](https://www.enterpriseintegrationpatterns.com/patterns/messaging/)

### Specifications and standards

- OASIS. *MQTT Version 5.0*, OASIS Standard (7 March 2019). §3.1.2.11 CONNECT properties, §3.3 PUBLISH, §4.3 QoS levels, §4.6 Message ordering, §4.7 Topic names and filters, §4.8.2 Shared subscriptions, §4.9 Flow control, §4.10 Request/response. [Specification](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html)
- OASIS. *Advanced Message Queuing Protocol (AMQP) Version 1.0*, Part 2 Transport, §§2.6.7 flow control and 2.6.12 settlement (2012). Also ISO/IEC 19464:2014. [Transport](https://docs.oasis-open.org/amqp/core/v1.0/os/amqp-core-transport-v1.0-os.html)
- Object Management Group. *Data Distribution Service (DDS) Version 1.4* (2015), §2.2.3 QoS policies. [Specification](https://www.omg.org/spec/DDS/1.4/)
- Object Management Group. *DDS Interoperability Wire Protocol (DDSI-RTPS) Version 2.5*, formal/22-04-01 (April 2022). [Specification](https://www.omg.org/spec/DDSI-RTPS/2.5/)
- IETF RFC 7252, *The Constrained Application Protocol (CoAP)* (2014), §§4.2–4.5 and 4.8. [RFC 7252](https://www.rfc-editor.org/rfc/rfc7252)
- IETF RFC 7641, *Observing Resources in CoAP* (2015). [RFC 7641](https://www.rfc-editor.org/rfc/rfc7641)
- IETF RFC 6455, *The WebSocket Protocol* (2011), §§1.5, 5.5. [RFC 6455](https://www.rfc-editor.org/rfc/rfc6455)
- WHATWG. *HTML Living Standard*, §9.2 Server-sent events. [Specification](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- STOMP. *STOMP Protocol Specification, Version 1.2* (2012). SUBSCRIBE ack header, ACK, NACK, heart-beating. [Specification](https://stomp.github.io/stomp-specification-1.2.html)
- ZeroMQ RFC 23, *ZeroMQ Message Transport Protocol (ZMTP) 3.0*. [Specification](https://rfc.zeromq.org/spec/23/)
- CNCF. *CloudEvents Specification v1.0.2*, Required and optional attributes. [Specification](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md)
- AsyncAPI Initiative. *AsyncAPI Specification 3.0.0* (2023). [Specification](https://www.asyncapi.com/docs/reference/specification/v3.0.0)
- Standard Webhooks. *Standard Webhooks Specification*. Headers and signature scheme. [Specification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md)
- IETF RFC 8259, *The JavaScript Object Notation (JSON) Data Interchange Format* (2017). [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)
- IETF RFC 8949, *Concise Binary Object Representation (CBOR)* (2020). [RFC 8949](https://www.rfc-editor.org/rfc/rfc8949)
- MessagePack. *MessagePack specification*. [Specification](https://github.com/msgpack/msgpack/blob/master/spec.md)
- Apache Avro. *Specification 1.12.0*, Schema Resolution. [Specification](https://avro.apache.org/docs/1.12.0/specification/)
- Google. *Protocol Buffers Language Guide (proto 3)*, Updating a message type and Reserved fields. [Guide](https://protobuf.dev/programming-guides/proto3/)
- W3C. *Trace Context Level 1* (2021). [Recommendation](https://www.w3.org/TR/trace-context/)
- OpenTelemetry. *Semantic conventions for messaging spans*. [Specification](https://opentelemetry.io/docs/specs/semconv/messaging/messaging-spans/)

### First-party product documentation

- Apache Kafka 4.4 Documentation, Design: The Producer, The Consumer, Message Delivery Semantics, Share groups. [Design](https://kafka.apache.org/44/design/design/)
- Apache Kafka 4.4.0 Release Announcement (22 October 2026). Share-group dead-letter queues. [Announcement](https://kafka.apache.org/blog/2026/10/22/apache-kafka-4.4.0-release-announcement/)
- Apache Kafka 4.0.0 Release Announcement (18 March 2025). KRaft-only operation. [Announcement](https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/)
- RabbitMQ. *AMQP 0-9-1 Model Explained*. Exchanges, bindings, queues. [Documentation](https://www.rabbitmq.com/tutorials/amqp-concepts)
- RabbitMQ. *Consumer Acknowledgements and Publisher Confirms*. [Documentation](https://www.rabbitmq.com/docs/confirms)
- RabbitMQ. *Dead Letter Exchanges*. [Documentation](https://www.rabbitmq.com/docs/dlx)
- RabbitMQ. *Quorum Queues*, Poison message handling. [Documentation](https://www.rabbitmq.com/docs/quorum-queues)
- NATS. *Core NATS*. [Documentation](https://docs.nats.io/nats-concepts/core-nats)
- NATS. *JetStream Streams* and *JetStream Model Deep Dive*, Message deduplication. [Streams](https://docs.nats.io/nats-concepts/jetstream/streams) · [Deep dive](https://docs.nats.io/using-nats/jetstream/model_deep_dive)
- Redis. *Redis Streams*. Consumer groups, pending entries list, XAUTOCLAIM. [Documentation](https://redis.io/docs/latest/develop/data-types/streams/)
- ZeroMQ. *ØMQ – The Guide*, Chapter 2, High-Water Marks. [Guide](https://zguide.zeromq.org/docs/chapter2/)
- gRPC. *Core concepts, architecture and lifecycle* and *Flow Control*. [Core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/) · [Flow control](https://grpc.io/docs/guides/flow-control/)

### Patterns and architecture

- Fowler, M. *What do you mean by "Event-Driven"?* (7 February 2017). Event notification, event-carried state transfer, event sourcing, CQRS. [Article](https://martinfowler.com/articles/201701-event-driven.html)
- Microsoft Azure Architecture Center. *Cloud design patterns*: Competing Consumers, Queue-Based Load Leveling, Claim Check, Event Sourcing, CQRS, Saga. [Patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)
- AWS Prescriptive Guidance. *Transactional outbox pattern*. [Guide](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
- Garcia-Molina, H. and Salem, K. *Sagas* (1987), §§2–4. [Paper](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf)
- Lamport, L. *Time, Clocks, and the Ordering of Events in a Distributed System* (1978). [Paper](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- Akidau, T. et al. *The Dataflow Model* (2015), §§2–3. Event time, processing time and watermarks. [Paper](https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/)
- Little, J. D. C. *A Proof for the Queuing Formula L = λW* (1961). [Paper](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/05/ContentServer.pdf)

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Why systems exchange messages; message versus transport | CS2023 PDC-Communication 1; SWEBOK Design 5.7 | `messaging-orientation` |
| Message, header, body, envelope, identifiers, correlation and causation | EIP Envelope Wrapper, Correlation Identifier; CloudEvents attributes | `messages-and-envelopes` |
| Synchronous call, asynchronous message, request–reply over messaging, temporal coupling | EIP Remote Procedure Invocation, Request-Reply, Return Address; MQTT §4.10 | `calls-and-messages` |
| Commands, events, queries, documents, notifications, event-carried state transfer | EIP Command/Document/Event Message; Fowler 2017 | `message-intent` |
| Where messages go; channel vocabulary | SWEBOK Design 5.7; EIP Message Channel | `routing-orientation` |
| Point-to-point, publish–subscribe, competing consumers, durable subscriber, fan-out | EIP channel patterns; SWEBOK Architecture 2.2 | `queues-and-topics` |
| Topic names, wildcards, exchange types, bindings, subjects, content-based routing | MQTT §4.7; RabbitMQ AMQP 0-9-1 model; NATS subjects; EIP routers | `topic-routing` |
| Broker, distributed log, brokerless peer-to-peer | SWEBOK Construction 4.11; ZeroMQ Guide; DDS | `brokers-and-brokerless` |
| What can fail between sender and receiver | CS2023 PDC-Communication 5c, 5o | `delivery-orientation` |
| Acknowledgement boundaries, publisher confirms, consumer acks, MQTT QoS, AMQP settlement | MQTT §4.3; AMQP 1.0 §2.6.12; RabbitMQ confirms | `acknowledgement-scope` |
| At-most-once, at-least-once, effectively-once scope, retries and backoff | Kafka delivery semantics; MQTT §4.4 | `retries-and-duplicates` |
| Idempotent receiver, deduplication window, inbox table | EIP Idempotent Receiver; NATS dedup; Kafka idempotent producer | `idempotent-consumers` |
| Poison messages, dead-letter channels, time to live, delivery limits | EIP Dead Letter Channel, Message Expiration; RabbitMQ DLX and quorum queues; MQTT expiry | `dead-letters-and-expiry` |
| Which order matters | CS2023 PDC-Communication 5b | `ordering-orientation` |
| Ordering scopes, resequencing, retry reorder | MQTT §4.6; Kafka partitions; EIP Resequencer | `ordering-scopes` |
| Partitions, keys, consumer groups, share groups, shared subscriptions, queue groups, rebalancing | Kafka design; MQTT §4.8.2; NATS queue groups | `partitions-and-groups` |
| Retention, compaction, offsets, replay | Kafka design; JetStream retention; Redis Streams | `retention-and-replay` |
| Producers outrunning consumers | CS2023 PDC-Communication 5f | `flow-orientation` |
| Credit, prefetch, receive maximum, high-water marks, block versus drop, shedding | AMQP 1.0 §2.6.7; MQTT §4.9; ZeroMQ HWM; gRPC flow control | `backpressure` |
| Batching, linger, fan-out cost, message size and bandwidth | Kafka producer batching; CS2023 5c, 5l | `batching-and-fan-out` |
| Disconnection, store-and-forward, sessions, catch-up and drain time | MQTT sessions; CS2023 5i; Little 1961 | `disconnection-and-recovery` |
| Dimensions for comparing protocols; specification versus product | All protocol specifications | `protocol-orientation` |
| MQTT 5 | OASIS MQTT 5.0 | `mqtt-5` |
| CoAP and Observe | RFC 7252, RFC 7641 | `coap` |
| DDS and DDSI-RTPS | OMG DDS 1.4; DDSI-RTPS 2.5 | `dds-rtps` |
| AMQP 1.0 versus AMQP 0-9-1; queues versus logs | AMQP 1.0; RabbitMQ model; SWEBOK Construction 4.11 | `broker-orientation` |
| RabbitMQ exchanges, quorum queues, streams; AMQP 1.0 links and credit | RabbitMQ docs; AMQP 1.0 | `amqp-and-rabbitmq` |
| Kafka replication, acks, idempotent producer, transactions, KRaft, share groups | Kafka 4.4 | `kafka-event-log` |
| NATS Core and JetStream | NATS documentation | `nats-and-jetstream` |
| Redis Streams, STOMP, ZeroMQ | Redis, STOMP 1.2, ZeroMQ Guide | `redis-stomp-zeromq` |
| Browser and service edges | RFC 6455; WHATWG §9.2 | `web-orientation` |
| WebSockets and server-sent events | RFC 6455; WHATWG §9.2 | `websockets-and-sse` |
| gRPC unary and streaming calls, deadlines, flow control | gRPC documentation | `grpc-streaming` |
| HTTP webhooks, signatures, replay protection | Standard Webhooks | `webhooks` |
| Protocol selection against requirements | CS2023 SPD-Web 9c; all specifications | `protocol-selection` |
| Messages as contracts | SWEBOK Quality; AsyncAPI 3.0 | `contracts-orientation` |
| JSON, Protobuf, Avro, MessagePack, CBOR | RFC 8259, RFC 8949, Avro 1.12, protobuf proto3, MessagePack | `serialization-formats` |
| Compatibility, schema registries, field numbers, defaults, AsyncAPI | Avro schema resolution; protobuf updating; AsyncAPI | `schema-evolution` |
| Event time, processing time, sequence numbers, causation | Lamport 1978; Dataflow Model; CloudEvents `time` | `event-time-and-causation` |
| From messages to architecture | SWEBOK Design 5.7; Fowler 2017 | `patterns-orientation` |
| Dual writes, transactional outbox, change data capture, inbox | AWS outbox; EIP Transactional Client | `outbox-and-inbox` |
| Event sourcing, projections, snapshots, CQRS | Fowler 2017; Azure patterns | `event-sourcing-and-cqrs` |
| Sagas, choreography, orchestration, process managers, durable workflows | Garcia-Molina and Salem; EIP Process Manager; SWEBOK 4.12 | `sagas-and-workflows` |
| Simple, stream and complex event processing; stateful operators; windows | SWEBOK Design 5.7; Dataflow Model | `stream-processing` |
| Operating an event-driven system | SWEBOK Operations | `operations-orientation` |
| Trace context, messaging spans, consumer lag, oldest-message age | W3C Trace Context; OpenTelemetry messaging | `messaging-observability` |
| TLS, authentication, topic access control, payload signing, tenancy | CS2023 PDC-Communication 5d; MQTT §5; Standard Webhooks | `messaging-security` |
| Simulation time advance and federation | Roadmap boundary | Deferred to Distributed Simulation, linked from `event-time-and-causation` |
| Complex event processing languages | SWEBOK 5.7 | Deferred. Named in `stream-processing` only |
| Enterprise service bus products | SWEBOK 4.11 | Deferred. Named in `broker-orientation` as historical context |

## Outline

Every unit opens with an explanation-only introduction (marked *intro*). The first practice lesson in each unit names that introduction in its prerequisites. Prerequisites point only to earlier lessons.

### Group 1. Messages and routing

Describe what a message carries, what it asks for and where it goes.

#### Unit `interactions` · Messages and interaction styles

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `messaging-orientation` — Why systems send messages (*intro*) | A tide reading must reach a forecast model, an alert service and a dashboard while the cellular link drops. Message, producer, consumer, middleware, transport versus application meaning, case tour. Figure: observatory topology. |
| `messages-and-envelopes` — Messages, envelopes and metadata | A reading arrives twice and nobody can tell which station sent it. Header, body, envelope, message ID, correlation ID, causation ID, content type, CloudEvents attributes. Java envelope record. Prereq `messaging-orientation`. Figure: envelope anatomy. |
| `calls-and-messages` — Synchronous calls and asynchronous messages | The dashboard calls quality control directly and stalls during an outage. Temporal coupling, synchronous call, asynchronous message, request–reply over messaging, reply address, timeouts. TypeScript request helper. Prereq `messages-and-envelopes`. |
| `message-intent` — Commands, events, queries and notifications | A "CalibrateSensor" message is published to every subscriber by mistake. Command, event, query, document message, event notification, event-carried state transfer. Prereq `calls-and-messages`. |
| Review | Interaction styles and envelope fields |

#### Unit `channels-and-routing` · Channels, topics and routing

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `routing-orientation` — Where does a message go? (*intro*) | Readings must reach some services and not others. Channel, destination, subscription, routing rule, decoupling in space. |
| `queues-and-topics` — Queues, topics and fan-out | Alert work must be done once; every reading must reach three services. Point-to-point channel, competing consumers, publish–subscribe, fan-out, durable subscription. Prereq `routing-orientation`. Figure: queue versus fan-out. |
| `topic-routing` — Topic names, filters and routing rules | An operator subscribes to `bay/+/water-level` and misses buoy readings. MQTT levels and wildcards, AMQP 0-9-1 exchanges and bindings, NATS subjects, content-based routing, message filter. Prereq `queues-and-topics`. Lab: routing. |
| `brokers-and-brokerless` — Brokers, logs and brokerless links | The field station must keep running when the broker host fails. Message broker, distributed log, brokerless messaging, what each centralises. Prereq `topic-routing`. Figure: four topologies. |
| Review | Routing decisions |

### Group 2. Delivery under failure

Decide what each acknowledgement proves and keep consumers correct through retries, reordering, overload and outages.

#### Unit `delivery-guarantees` · Delivery guarantees and acknowledgements

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `delivery-orientation` — What can go wrong between sender and receiver (*intro*) | A buoy publish times out. Did the reading arrive? Loss, delay, duplicate, reorder, crash before and after processing, hop versus end-to-end. |
| `acknowledgement-scope` — Acknowledgements and their scope | The gateway gets an acknowledgement but the forecast never sees the reading. Publisher confirm, consumer acknowledgement, MQTT QoS 0/1/2, AMQP settlement. Prereq `delivery-orientation`. Figure: acknowledgement hops. |
| `retries-and-duplicates` — Retries, redelivery and duplicates | A consumer crash causes the same alert to be sent twice. At-most-once, at-least-once, effectively-once, exponential backoff with jitter, redelivery. Prereq `acknowledgement-scope`. Lab: delivery. |
| `idempotent-consumers` — Idempotent consumers and inbox tables | The alert service must send one alert per threshold crossing despite redelivery. Idempotent receiver, natural versus assigned keys, inbox table, deduplication window. Java consumer. Prereq `retries-and-duplicates`. |
| `dead-letters-and-expiry` — Dead letters, poison messages and expiry | A malformed reading blocks a queue for an hour. Poison message, delivery limit, dead-letter channel, time to live, MQTT message expiry, triage. Prereq `idempotent-consumers`. |
| Review | Acknowledgement and duplicate handling |

#### Unit `ordering-and-groups` · Ordering, partitions and consumer groups

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `ordering-orientation` — Which order matters? (*intro*) | A falling tide is displayed as rising. Order per producer, per key, per partition, global order and its cost. |
| `ordering-scopes` — Order per publisher, key and partition | MQTT's 1,2,3,2,3,4 example. Sequence number, per-key order, retry reordering, resequencer, last-writer rules. Prereq `ordering-orientation`. |
| `partitions-and-groups` — Partitions, keys and consumer groups | Quality control falls behind; adding consumers does not help. Partition, partition key, consumer group, rebalance, skew, share groups, shared subscriptions, queue groups. Prereq `ordering-scopes`. Figure: keyed partitions and two groups. Lab: partitions. |
| `retention-and-replay` — Retention, offsets and replay | A bug in quality control corrupted a week of derived values. Retention by time and size, compaction, offset commit, replay, Redis pending entries, JetStream retention policies. Prereq `partitions-and-groups`. |
| Review | Ordering and group decisions |

#### Unit `flow-and-recovery` · Flow control, backpressure and recovery

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `flow-orientation` — When producers outrun consumers (*intro*) | Storm conditions triple the reading rate. Arrival rate, service rate, buffer, backlog growth. |
| `backpressure` — Credit, prefetch and backpressure | Choose between slowing producers and discarding readings. Flow control, credit, prefetch, Receive Maximum, high-water mark, block versus drop, load shedding. Prereq `flow-orientation`. Figure: four flow-control contracts. Lab: backpressure. |
| `batching-and-fan-out` — Batching, fan-out and bandwidth | The cellular link cost depends on bytes sent. Batch size, linger time, batching delay, fan-out multiplication, bandwidth. Prereq `backpressure`. |
| `disconnection-and-recovery` — Disconnection, store-and-forward and catch-up | The field station is offline for six hours. Store-and-forward, persistent sessions, retained last value, drain time, catch-up priorities. Prereq `batching-and-fan-out`. Lab: recovery. |
| Review | Capacity and recovery calculations |

### Group 3. Protocols and middleware

Compare protocols and products by the same dimensions and check each claim against its specification.

#### Unit `device-protocols` · Device and telemetry protocols

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `protocol-orientation` — How to compare a protocol (*intro*) | Two vendors both claim "reliable messaging". Comparison dimensions, specification versus implementation, wire protocol versus API. |
| `mqtt-5` — MQTT 5 | Buoys on a constrained link need small packets and a last-known value. Topics, QoS, retained messages, will message, sessions, shared subscriptions, expiry, Receive Maximum, user properties. TypeScript publisher. Prereq `protocol-orientation`. |
| `coap` — CoAP for constrained devices | A battery sonde sleeps most of the time. Confirmable and non-confirmable messages, retransmission timing, Observe, DTLS, block-wise transfer. Prereq `mqtt-5`. |
| `dds-rtps` — DDS and DDSI-RTPS | A survey vessel's onboard systems share state without a central broker. Data-centric publish–subscribe, keyed instances, QoS policies, discovery, RTPS. Prereq `coap`. |
| Review | Device protocol choices |

#### Unit `brokers-and-logs` · Enterprise brokers and event logs

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `broker-orientation` — Two specifications named AMQP (*intro*) | A procurement note says "supports AMQP". Which one? Queue brokers versus logs; AMQP 0-9-1 model versus AMQP 1.0 transfer protocol. |
| `amqp-and-rabbitmq` — AMQP 0-9-1, AMQP 1.0 and RabbitMQ | Route alerts by severity and region. Exchanges, bindings, publisher confirms, prefetch, quorum queues, streams, links, credit, settlement. Java consumer. Prereq `broker-orientation`. |
| `kafka-event-log` — Apache Kafka as an event log | Keep every reading for replay. Replication, in-sync replicas, `acks`, idempotent producer, transactions, KRaft, share groups. Java producer. Prereq `amqp-and-rabbitmq`. |
| `nats-and-jetstream` — NATS Core and JetStream | A lightweight bus at the field station and the centre. Subjects, at-most-once core, request–reply, queue groups, JetStream streams and consumers, deduplication window, leaf nodes. Prereq `kafka-event-log`. |
| `redis-stomp-zeromq` — Redis Streams, STOMP and ZeroMQ | Three smaller tools already in the estate. Redis consumer groups and pending entries, STOMP frames and ack modes, ZeroMQ socket patterns and high-water marks. Prereq `nats-and-jetstream`. |
| Review | Broker and log choices |

#### Unit `web-and-service-protocols` · Web and service protocols

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `web-orientation` — Messages that cross the web edge (*intro*) | Browsers, partner agencies and internal services each need data. Browser constraints, proxies, gateways, HTTP semantics. |
| `websockets-and-sse` — WebSockets and server-sent events | The operator dashboard shows live readings. Full-duplex frames, ping and pong, event streams, `Last-Event-ID`, reconnection, bridging from a broker. TypeScript client. Prereq `web-orientation`. |
| `grpc-streaming` — gRPC calls and streams | The forecast model asks quality control for a corrected series. Unary and streaming calls, deadlines, cancellation, flow control. Prereq `websockets-and-sse`. |
| `webhooks` — HTTP webhooks | A partner agency wants flood alerts pushed to its server. Callback URL, signature, timestamp tolerance, retry schedule, receiver idempotency. Prereq `grpc-streaming`. |
| `protocol-selection` — Choosing a protocol | Assign a protocol to each hop of the observatory. Requirements matrix, elimination, weighted trade-off, operational fit, decision record. Prereq `webhooks`. Lab: selection. |
| Review | Edge protocol choices |

### Group 4. Event-driven architecture

Design contracts, state and workflows on top of messaging, and operate the result.

#### Unit `contracts-and-schemas` · Contracts, serialization and schema evolution

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `contracts-orientation` — A message is a contract (*intro*) | A firmware update renamed a field and the dashboard showed blanks. Producer and consumer obligations, schema, compatibility, contract documents. |
| `serialization-formats` — JSON, Protobuf, Avro, MessagePack and CBOR | The cellular budget forces smaller messages. Text versus binary, self-describing versus schema-required, size arithmetic. Prereq `contracts-orientation`. |
| `schema-evolution` — Schema evolution and registries | Add a salinity field without breaking old readers. Backward, forward and full compatibility, defaults, field numbers, reserved fields, schema registry, AsyncAPI. Prereq `serialization-formats`. Lab: schema. |
| `event-time-and-causation` — Event time, clocks and causation | Readings from a gateway that was offline arrive hours late. Event time, ingestion time, processing time, sequence numbers, causation chains, simulation-time boundary. Prereq `schema-evolution`. |
| Review | Contract and evolution decisions |

#### Unit `event-patterns` · Event-driven state and workflows

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `patterns-orientation` — From messages to system design (*intro*) | Where should the truth about a station live? State ownership, derived state, workflow. |
| `outbox-and-inbox` — Transactional outbox and inbox | Quality control writes a corrected value and must publish it. Dual write, transactional outbox, relay, change data capture, inbox. Java relay. Prereq `patterns-orientation`. Figure: outbox flow. |
| `event-sourcing-and-cqrs` — Event sourcing and CQRS | Rebuild a station's calibration history. Event store, projection, snapshot, command–query responsibility segregation, read-model lag. Prereq `outbox-and-inbox`. Figure: write model and projections. |
| `sagas-and-workflows` — Sagas, process managers and workflows | Commission a new station across inventory, calibration and dashboard services. Saga, compensation, choreography, orchestration, process manager, durable workflow engine. Prereq `event-sourcing-and-cqrs`. |
| `stream-processing` — Stream processing and state | Compute a 10-minute rolling mean and detect a surge. Stateless and stateful operators, windows, watermarks, joins, complex event processing. TypeScript operator. Prereq `sagas-and-workflows`. |
| Review | State and workflow decisions |

#### Unit `operations` · Operating event-driven systems

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `operations-orientation` — Running the system you designed (*intro*) | The night operator asks "is data flowing?" Signals, runbooks, ownership of topics. |
| `messaging-observability` — Tracing, metrics and lag | An alert arrives 40 minutes late. Trace context in headers, producer and consumer spans, consumer lag, oldest-message age, end-to-end latency. Prereq `operations-orientation`. |
| `messaging-security` — Security, tenancy and access control | The public display must not publish commands. TLS and mutual TLS, client identity, topic access control lists, least privilege, payload signing, tenant isolation. Prereq `messaging-observability`. |
| Review | Operations and security |

### Capstone · Saltmarsh Bay messaging design

The capstone asks the learner to produce a messaging architecture for the observatory with reproducible evidence from the course labs or the Node replay script. Four scored questions check interpretation. Five criteria guide self-review: hop-by-hop protocol choices with rationale, delivery and ordering contracts per flow, a disconnection drain calculation, a schema evolution plan, and an operations and security plan with measurable signals.

## Labs

All labs share one lazy component (`labs/MessagingLab.jsx`) and one pure model module (`labs/models.js`) with no React or DOM imports. Each lab is a deterministic state machine with native controls, a **Model assumptions and limits** note and a `<details>` table of exact values. No lab simulates more than 2,000 messages, 64 trace steps or 120 time steps. Readouts are guarded so `Home` and `End` on any slider never produce `NaN`, `Infinity` or `undefined`.

The labs adapt the Gemini Batch 15 design (Labs 5A–5D). Lab 5A is split into `routing` and `partitions` so each lesson gets its own control set. Lab 5C keeps the seconds-scale backpressure and replay design, and a separate `recovery` lab applies the same reasoning to the hours-scale coastal outage. Lab 5D is split into `schema` and `selection`.

| Lab | Gemini source | Relationship shown | Controls | Lessons | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| `routing` | 5A | Which subscriptions receive a published topic under MQTT 5 filters and `$share`, an AMQP 0-9-1 topic exchange, or NATS subjects | Routing model, published message | `topic-routing` | Four fixed messages and six subscriptions per model. Pattern matching only; permissions, retained messages and queue state are out of scope. |
| `partitions` | 5A | How partition count bounds active consumers, how keys keep per-station order, and what a consumer failure does | Partitions \(P\) (1–8), consumers \(C\) (1–8), key strategy, fail consumer C1 | `partitions-and-groups` | Range assignment, a deterministic string hash, no rebalance pause. Witness: \(P = 6\), \(C = 4\) gives 2, 2, 1, 1; \(C = 8\) leaves 2 idle. |
| `delivery` | 5B | How a delivery contract and one injected failure change frames, losses, duplicate effects and order | Delivery contract, injected failure, trace step with Previous and Next | `retries-and-duplicates` | Four messages, one consumer, fixed retry timeout. The deduplication store keeps every key for the whole trace. |
| `backpressure` | 5C | Queue growth, drops, throttling and catch-up when producers outrun consumers or a consumer disconnects | Scenario, overflow policy, producer rate \(r_p\), consumer rate \(r_c\), buffer cap or disconnect window | `backpressure` | Fluid-rate model, 1 s ticks over 30 s. Witness: \(r_p = 120\), \(r_c = 80\), cap 200 saturates after 5.0 s. Guards: "Never (stable)" and "Does not catch up". |
| `recovery` | 5C (coastal scale) | Whether a gateway buffer and link capacity recover a field-station outage, and how long the backlog takes to drain | Outage hours, gateway buffer hours, link capacity | `disconnection-and-recovery` | 120 messages/s of 200 B; link capacity counts payload only; arrivals continue during drain. Witness: 6 h outage on 1 Mbit/s drains in about 5,133 s. |
| `schema` | 5D | Which schema changes keep old and new readers working for a given rollout order | Wire format, proposed change, rollout order | `schema-evolution` | Avro resolution by name with defaults; Protobuf by field number with unknown-field skipping; JSON Schema readers with an open content model. |
| `selection` | 5D | How requirements eliminate and rank protocols for one hop | Observatory hop preset, requirement checkboxes | `protocol-selection` | A teaching rule table built from the course comparison table. It ranks for discussion and is not a benchmark. |

### Visual direction

The Gemini Batch 15 visual and lab specification (design `15970f96`, integrated `0b7a720d`, file `docs/batch-15/visual-design.md` on the integration branch) governs figures and labs. Carried over:

- Theme roles from `src/styles/theme.css` through CSS custom properties only. `color.lime` and `color.amber` are used for strokes and fills, never for small text. SVG labels use `var(--text)` or `var(--muted)` with a `var(--chart-halo)` stroke halo where they cross lines.
- Non-colour encoding: every state carries a text tag (`DELIVERED`, `NO MATCH`, `IDLE`, `OFFLINE`, `DUP`, `LOST`, `SKIPPED`, `DROP`, `PASS`, `FAIL`) or a dash pattern.
- Native deterministic controls: `<select>`, checkboxes, PlotKit `Slider` and Previous and Next step buttons. No animation loops are required.
- Bounded rendering and readable numeric equivalents: every figure has a caption that states its content in words; every lab has a `<details>` table of exact values.
- Messaging figures separate application routes and contracts from transport links.

Static figures (in `Illustration.jsx`):

| Lesson | Figure | Gemini source |
| --- | --- | --- |
| `messaging-orientation` | Observatory topology: stations, gateway, cellular link, centre services, dashboard and partner | Course case |
| `messages-and-envelopes` | Envelope anatomy: transport frame, protocol header, application metadata, body | Course |
| `queues-and-topics` | One publication fanned out to three subscriptions, one with competing workers | Course |
| `brokers-and-brokerless` | Four topologies: work queue, topic fan-out, partitioned log with group cursors, brokerless peers | `msg-topology-patterns` |
| `acknowledgement-scope` | At-most-once, at-least-once with a lost acknowledgement, and QoS 2 hop handshake beside an application idempotency store | `msg-delivery-semantics-handshakes` |
| `partitions-and-groups` | Keyed telemetry in three partitions read by two consumer groups with separate offsets | `msg-ordering-groups-partitions` |
| `backpressure` | Receive Maximum, link credit, pull fetch and high-water mark compared | `msg-backpressure-contracts` |
| `outbox-and-inbox` | Local transaction writes state and outbox row; relay publishes; consumer inbox | Course |
| `event-sourcing-and-cqrs` | Commands to an event store, projections to read models | Course |

## Assessments

- Each practice lesson has one scored knowledge check and two to four revealable practice questions with worked answers.
- Each unit has a review with one question per practice lesson, linked back to that lesson.
- The capstone has four scored questions and a project task with five criteria.

## Symbol list

| Symbol | Meaning | Unit |
| --- | --- | --- |
| \(\lambda\) | Arrival or publish rate | messages/s |
| \(\mu\) | Service or drain rate of a consumer or link | messages/s |
| \(Q\) | Backlog: messages waiting | messages |
| \(m\) | Message size on the wire | B |
| \(B\) | Bandwidth used | bit/s |
| \(s\) | Number of subscriptions receiving each publication | count |
| \(b\) | Batch size | messages |
| \(T_{\text{ret}}\) | Retention period | s |
| \(R\) | Replication factor | count |
| \(P\) | Partition count | count |
| \(C\) | Consumers in a group | count |
| \(L\), \(W\) | Mean number in system and mean time in system (Little's law) | messages, s |

## Verification register

Every claim below was checked against the retrieved text of the named source on 9 December 2026.

| Claim taught | Source and location | Status |
| --- | --- | --- |
| MQTT QoS 0 is at most once with no retry; QoS 1 at least once; QoS 2 exactly once between client and server | MQTT 5.0 §4.3.1–4.3.3 | Verified |
| MQTT ordered topics: a resend can produce 1,2,3,2,3,4 at a subscriber; servers treat topics as ordered on non-shared subscriptions | MQTT 5.0 §4.6, non-normative comment and MQTT-4.6.0-6 | Verified |
| MQTT shared subscription syntax `$share/{ShareName}/{filter}` | MQTT 5.0 §4.8.2 | Verified |
| MQTT Receive Maximum limits unacknowledged QoS 1 and 2 PUBLISH packets and applies per network connection | MQTT 5.0 §3.3.4, §4.9 | Verified |
| CoAP defaults ACK_TIMEOUT 2 s, ACK_RANDOM_FACTOR 1.5, MAX_RETRANSMIT 4, NSTART 1; MAX_TRANSMIT_SPAN 45 s | RFC 7252 §4.8, §4.8.2 | Verified |
| AMQP 1.0 uses link credit for flow control and settlement states; settlement is one-way | AMQP 1.0 Part 2 §2.6.7, §2.6.12 | Verified |
| AMQP 0-9-1 brokers provide direct, fanout, topic and headers exchanges | RabbitMQ AMQP 0-9-1 Model Explained | Verified |
| RabbitMQ quorum queues default to a delivery limit of 20 since 4.0 | RabbitMQ Quorum Queues, poison message handling | Verified |
| RabbitMQ dead-letters on rejection, expiry by TTL, queue length limit and delivery limit; whole-queue expiry does not dead-letter | RabbitMQ Dead Letter Exchanges | Verified |
| Kafka `acks=all` waits for current in-sync replicas; idempotent producer uses producer ID and sequence numbers; `read_committed` hides aborted transactions | Kafka 4.4 Design | Verified |
| Kafka share groups let several consumers read one partition, with a 30 s default acquisition lock | Kafka 4.4 Design, Share groups | Verified |
| Kafka 4.0 removed ZooKeeper mode; 4.2 made queues for Kafka production-ready; 4.4 added share-group DLQ | Kafka release announcements and 4.2 upgrade notes | Verified through release announcements; DLQ detail taken from the 4.4 announcement summary |
| Core NATS is best-effort at-most-once; JetStream adds at-least-once and deduplication | NATS Core concepts | Verified |
| JetStream deduplicates by `Nats-Msg-Id` with a default 2-minute window; WorkQueue and Interest retention policies | NATS JetStream streams and deep dive | Verified |
| ZeroMQ default HWM is 1,000 messages (v3+); PUB and ROUTER drop at HWM, other socket types block | ZeroMQ Guide chapter 2 | Verified |
| STOMP 1.2 ack modes `auto`, `client`, `client-individual`, default `auto` | STOMP 1.2 SUBSCRIBE ack header | Verified |
| Redis Streams consumer groups keep a pending entries list; XAUTOCLAIM claims idle pending entries | Redis Streams documentation | Verified |
| SSE reconnection sends `Last-Event-ID`; authors can send comment lines about every 15 s to keep proxies open | WHATWG HTML §9.2.4, §9.2.7 | Verified |
| WebSocket defines ping and pong control frames and no application acknowledgement | RFC 6455 §5.5 | Verified |
| gRPC flow control applies to streaming RPCs and not unary ones | gRPC Flow Control guide | Verified |
| CloudEvents requires `id`, `source`, `specversion`, `type`; `source` + `id` is unique per distinct event | CloudEvents 1.0.2 | Verified |
| Standard Webhooks headers `webhook-id`, `webhook-timestamp`, `webhook-signature` | Standard Webhooks spec | Verified |
| Avro reader uses its default for a field missing from the writer; error if no default | Avro 1.12 Schema Resolution | Verified |
| Protobuf: do not reuse field numbers; reserve deleted numbers and names | Protobuf proto3 guide | Verified |
| DDSI-RTPS 2.5 is the current formal version (April 2022) | OMG specification listing | Verified via OMG listing; the DDS 1.4 page refused automated access, so DDS QoS names are taught from the DDS 1.4 specification as previously published |
| Event notification, event-carried state transfer, event sourcing and CQRS are distinct patterns | Fowler 2017 | Verified |

Product behaviour changes by version and configuration. Lessons name the version they describe and tell learners to confirm settings for their deployment.

## Common misconceptions addressed

| Misconception | Corrected in |
| --- | --- |
| "Asynchronous" means "unreliable" or "fire and forget" | `calls-and-messages` |
| An event tells another service what to do | `message-intent` |
| A broker acknowledgement means the consumer processed the message | `acknowledgement-scope` |
| "Exactly once" is a property of a protocol rather than of a scoped effect | `retries-and-duplicates`, `kafka-event-log` |
| A deduplication window protects against every duplicate | `idempotent-consumers` |
| Retrying a poison message will eventually succeed | `dead-letters-and-expiry` |
| A topic or queue gives global order | `ordering-scopes` |
| Adding consumers always increases throughput | `partitions-and-groups` |
| A log keeps data forever | `retention-and-replay` |
| Bigger buffers fix overload | `backpressure` |
| Catch-up is instant once the link returns | `disconnection-and-recovery` |
| "AMQP" names one protocol | `broker-orientation` |
| MQTT QoS 2 means end-to-end exactly-once processing | `mqtt-5` |
| WebSockets guarantee delivery to the browser | `websockets-and-sse` |
| A JSON message has no schema | `contracts-orientation` |
| Processing time equals the time the reading was taken | `event-time-and-causation` |
| Simulation time can be carried in an ordinary event timestamp | `event-time-and-causation` |
| Publishing after a database commit is safe | `outbox-and-inbox` |
| Event sourcing is required for event-driven design | `event-sourcing-and-cqrs` |
| Topic names are a security boundary by themselves | `messaging-security` |

## Future candidates

- Simulation time coordination for forecast coupling. Owned by Distributed Simulation.
- Complex event processing languages and engines. Named only; a full treatment needs its own unit.
- Enterprise service bus products and mediation. Historical context only.
- Edge fleet management and over-the-air updates. Planned Edge Computing & IoT Architecture.
- Quantitative broker benchmarking. Results depend on hardware and configuration and age quickly.

## Excluded topics

- Vendor pricing and managed-service tier comparisons (unstable, not instructional).

## Review record

| Date | Reviewer | Scope | Findings and disposition |
| --- | --- | --- | --- |
| 9 December 2026 | Claude Opus 5.5 (author) | Plan, source register and verification register | Initial plan committed before authoring. |
| 9 December 2026 | Gemini, independent AI review | All 47 lessons, labs, figures and scored assessments | [Findings](batch-15/reviews/graph-and-messaging.md) addressed in integration. |
| Pending | Human subject-matter expert | Whole course | Not yet requested. |
