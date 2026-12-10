import { intro, practice, unit } from './lesson.js';
import { amqp, coap, coapBlock, confirms, cs, dds, dedupWindow, grpc, grpcFlow, jetstream, kafka, kafkaKraft, kafkaShare, leaf, mqtt, nats, observe, pullConsumer, quorum, rabbit, rabbitAmqp, rabbitStreams, redis, retention, rtps, sse, stomp, webhook, ws, zero, zmtp } from './citations.js';
import { javaKafka, javaRabbit, tsMqtt, tsSse } from './examples.js';

export const devices = unit('device-protocols', 'Device and telemetry protocols',
  intro('protocol-orientation', 'How to compare a protocol', 'Compare what a sender, receiver and operator can expect from different messaging tools.', [
    ['Translate the word reliable', 'Two suppliers offer reliable telemetry for the buoys. Ask what survives a dropped link or a restarted program, how a receiver can resume, and which exchange proves the promised result. Use the same questions for routing, storage, order, resource cost, identity and access.'],
    ['Separate a specification from a deployed product', 'A wire protocol defines messages exchanged between endpoints. A programming interface defines what an application can call. A product may implement a protocol and add storage, routing or tools to run it. Record the version and settings before using an advertised feature as part of a design.'],
    ['Choose one hop at a time', 'A battery sonde at the edge, two instruments on a survey vessel and the centre’s forecast service face different power, network and recovery limits. One design can bridge their protocols while preserving message identity, time and units.'],
  ], [cs, mqtt('§1 Introduction'), rtps]),
  practice('mqtt-5', 'MQTT 5 for telemetry', 'Configure a station publication and separate sessions, retained values and offline buffering.', {
    teach: [
      ['Choose lightweight broker routing', 'Message Queuing Telemetry Transport (MQTT) 5 is a client–server publish–subscribe protocol. It uses an ordered, reliable byte stream, commonly Transmission Control Protocol (TCP), and can be carried over WebSocket. Topic names and subscription filters select recipients. Shared subscriptions distribute deliveries within a group. Protect deployed connections with Transport Layer Security (TLS), authenticate each device and authorize its topic scope.'],
      ['Choose state and limits deliberately', 'A session can survive disconnect through a stable client identity, Clean Start settings and Session Expiry Interval. It can keep subscriptions and pending protocol state under server limits. A retained message gives new matching subscribers the latest retained value for a topic. A **will** is a configured message the server can publish after an abnormal disconnect, subject to delay and session rules. Message Expiry bounds usefulness.'],
      ['Name the scope of QoS and properties', 'Quality of service (QoS) 0, 1 and 2 trade packet exchanges and protocol state for delivery behaviour on one hop. Receive Maximum bounds incomplete QoS 1 and 2 publications in one direction. User Properties carry name/value strings. For request–reply, Response Topic and Correlation Data help the applications match replies, which still need deadlines and access rules.'],
    ],
    example: ['Publish a station reading at quality of service 1', 'The TypeScript adapter takes bytes and options. The method sends one typed JavaScript Object Notation (JSON) reading on the station’s topic, disables retain for raw history and sets a 60 s usefulness deadline. It passes a message identity for the consumer to use on redelivery. The promise belongs to the adapter’s publication contract. Depending on the adapter it may report broker acceptance. The forecast needs its own confirmation.\n\n' + tsMqtt],
    questions: [
      ['A new display subscribes after being offline. Which MQTT mechanism can give it the last published water level?', 'Use a retained publication on a dedicated latest-value topic. Use a separate history store for the set of observations it missed.'],
      ['A field gateway loses cellular coverage and new samples continue arriving. Where must it put samples that have never reached the broker?', 'Put them in a durable local spool. Broker session state cannot contain samples that were never sent.'],
    ],
    check: ['Which mechanism can publish a station-offline status after an unexpected disconnect?', ['Session expiry alone', 'A request correlation field', 'A configured will'], 2, 'The broker can emit the will under the protocol’s disconnect and delay rules.'],
    review: ['Why might a centre choose QoS 1 plus an application inbox for raw observations?', ['It handles possible hop redelivery while protecting the local effect', 'It eliminates all transport exchanges during loss', 'It gives a persistent global order across all station topics'], 0, 'QoS 1 can retry delivery. An inbox can keep the same local effect from being committed twice.'],
    sources: [mqtt('§§1, 3.1–3.3, 4.3, 4.8–4.10 and 5')],
  }),
  practice('coap', 'CoAP for constrained devices', 'Choose a confirmable resource request and interpret its acknowledgement separately from a response.', {
    teach: [
      ['Use a small resource request', 'The Constrained Application Protocol (CoAP) uses methods such as GET on named resources, typically over User Datagram Protocol (UDP) under RFC 7252. A confirmable message asks for a protocol acknowledgement and can be retransmitted. A non-confirmable message skips that exchange. A request token matches a response to a request. The message ID serves duplicate detection and acknowledgement matching at the message layer.'],
      ['Read the timing correctly', 'Default initial acknowledgement timeout is selected between 2 and 3 s. After each unsuccessful wait the timeout doubles, with at most four retransmissions. The latest fourth retransmission in that default model is 3 + 6 + 12 + 24 = 45 s after the original send. An empty acknowledgement stops retransmissions of the request while a separate response can arrive later.'],
      ['Extend for updates, large bodies and security', 'Observe registers for changes to a resource and can carry fresh representations as conditions change. It does not establish a durable missed-update queue. Block-wise transfer divides a large body into smaller CoAP exchanges. Datagram Transport Layer Security (DTLS) can protect the transport hop. A sleeping device still needs a wake and recovery policy.'],
    ],
    example: ['Read a sleeping sonde', 'The gateway sends confirmable GET for /salinity when the sonde is scheduled to wake. The sonde acknowledges the message promptly and returns the measured value in a separate response with the matching request token. If the request never arrives before retry limits, the gateway records a missing measurement and can try during a later wake window.'],
    questions: [
      ['An empty CoAP acknowledgement arrives for a confirmable GET. Has the reading value arrived?', 'The acknowledgement reports receipt of the request message. Wait for the separate response carrying the value and matching token.'],
      ['Choose between Observe and a disk spool when every missed measurement must eventually reach the centre.', 'Use a spool or other durable history. Observe can keep a client up to date while the relationship and connectivity work, without promising a durable record of all changes.'],
    ],
    check: ['What associates a separate CoAP response with its request?', ['The block size', 'The request token', 'The resource’s latest timestamp'], 1, 'The request token is returned in its response.'],
    review: ['With a 2 s initial timeout and four retransmissions, when is the fourth sent if there are no acknowledgements?', ['8 s after the original', '30 s after the original', '16 s after the original'], 1, 'Add the four intervals 2 + 4 + 8 + 16 s.'],
    sources: [coap, observe, coapBlock],
  }),
  practice('dds-rtps', 'DDS and DDSI-RTPS', 'Select data-centric quality of service for peer instrumentation on a survey vessel.', {
    teach: [
      ['Publish typed state with named instances', 'Data Distribution Service (DDS) gives a program a data-centric publish–subscribe interface. A keyed instance is the part of a data topic identified by a value such as instrument ID. DDS Interoperability Real-Time Publish–Subscribe (DDSI-RTPS) specifies wire interoperability, including discovery and exchanges between readers and writers. Peer deployments often use User Datagram Protocol (UDP) and multicast discovery on a local network. Implementations can use other supported discovery and transport arrangements.'],
      ['Match offered and requested quality of service', 'A quality-of-service (QoS) policy describes communication behaviour. Reliability chooses best effort or reliable delivery. History limits samples kept per instance or keeps all subject to resource limits. Durability defines what late readers may obtain. Deadline describes expected update frequency, and liveliness lets readers detect lost writers under a policy. Compatible policies and network engineering are both needed to satisfy a latency goal.'],
      ['Check discovery and security before sailing', 'Test which participants can discover one another on the vessel’s actual networks. Set resource bounds and review DDS Security support for participant authentication, permissions and protection. A vendor’s persistence or routing service may change the topology and recovery behaviour.'],
    ],
    example: ['Give a late reader current vessel position', 'Key the Position topic by instrument ID. Keep the latest two samples per instance, and choose transient-local durability with a compatible reader so a late joiner can receive retained samples while the writer is alive. Give the display a deadline for stale-data reporting. A separate recorder is needed if history must survive loss of the writer.'],
    questions: [
      ['The writer offers best effort and the reader requires reliable delivery. What must change?', 'The offered and requested reliability must be compatible. Either configure a reliable writer or choose best effort for the reader if loss is acceptable.'],
      ['Why test discovery across vessel network segments?', 'A lab multicast setup may not reach across the production segments. Test the chosen discovery arrangement, permissions and timing where the instruments will run.'],
    ],
    check: ['Which policy describes the expected interval between updates?', ['Durability', 'Deadline', 'History'], 1, 'Deadline tracks the expected update interval. Durability and history deal with available samples.'],
    review: ['Which statement about DDS and DDSI-RTPS is accurate?', ['DDSI-RTPS is a broker that stores all DDS message history', 'DDS and DDSI-RTPS both refer to a browser session protocol', 'DDS defines the data-centric interface and DDSI-RTPS defines the interoperable wire exchanges'], 2, 'The interface and wire protocol play different roles.'],
    sources: [dds, rtps],
  }),
);

export const brokers = unit('brokers-and-logs', 'Enterprise brokers and event logs',
  intro('broker-orientation', 'Two specifications named AMQP', 'Ask which protocol and which broker features a procurement note actually promises.', [
    ['Read the version number', 'The Advanced Message Queuing Protocol (AMQP) name appears in two different wire designs. AMQP 0-9-1 describes exchanges, bindings and queues. AMQP 1.0 describes transfers between endpoints over links. RabbitMQ is broker software that can support both. Clients still need to use the matching protocol.'],
    ['Decide how work survives and how it is read', 'A broker queue can hold work until a worker acknowledges it. A retained log keeps records for readers at several independent positions. Some products offer both models. The next lessons follow three separate questions: how a route is chosen, when stored work is accepted, and what a worker can read again.'],
    ['Recognise a historical term', 'An enterprise service bus combines routing with integration work such as translating message shapes between systems. Broker software can support some of those jobs. The course follows the queue and log contracts that the observatory needs.'],
  ], [amqp, rabbit, rabbitAmqp, kafka('The Consumer', 'the-consumer')]),
  practice('amqp-and-rabbitmq', 'AMQP 0-9-1, AMQP 1.0 and RabbitMQ', 'Compare queue routing with link transfer and configure separate publisher and consumer checks.', {
    teach: [
      ['Route alert work with an exchange', 'Advanced Message Queuing Protocol (AMQP) 0-9-1 topic bindings can select routing keys such as region.severity. Direct exchanges use exact keys, fanout exchanges copy to every bound queue, and headers exchanges match header values. An unroutable message can be returned to a publisher using the mandatory flag. A publisher confirm can still acknowledge an unroutable publication after the exchange determines it has no destinations.'],
      ['Choose the queue or retained stream', 'RabbitMQ quorum queues replicate queue state and can place a delivery limit on repeated deliveries. Recent versions default that limit to 20 for quorum queues, so check version and policy. RabbitMQ streams keep append-only history for readers by offset. Use persistent publication and verify queue durability, replication and confirmation policies for the intended failure. Use Transport Layer Security (TLS), authenticated identities and scoped virtual-host and resource permissions.'],
      ['Read AMQP 1.0 by its own rules', 'AMQP 1.0 connects sending and receiving endpoints with links in a session. The receiving endpoint issues link credit. Dispositions report delivery state and settlement controls when state is forgotten. A product maps addresses to its queues, topics or other endpoints. The standard does not require the 0-9-1 exchange and binding model.'],
    ],
    example: ['Commit before a manual RabbitMQ acknowledgement', 'The Java callback asks a processor to validate and commit the alert intent. It requests acknowledgement only after the processor returns. A deterministic invalid alert is rejected without requeue, which requires a configured dead-letter route to preserve it. Other failures leave recovery to the surrounding channel and retry policy. The interfaces describe the broker adapter and processor. The delivery tag belongs to this channel.\n\n' + javaRabbit],
    questions: [
      ['An alert key has no bound queue. What two signals let a 0-9-1 publisher tell broker acceptance from routing?', 'Use publisher confirms for acceptance and mandatory returns for unroutable publications. Treat them as separate signals in the publisher state machine.'],
      ['What controls how many new transfers a receiver permits on an AMQP 1.0 link?', 'The receiver’s link credit. It grants a number of transfers from the sender, independent of how the receiving product implements storage.'],
    ],
    check: ['Which 0-9-1 record does a consumer send after processing a manual-ack delivery?', ['Consumer acknowledgement', 'Publisher confirm', 'Link credit allocation'], 0, 'The consumer acknowledgement completes its delivery under the configured queue contract.'],
    review: ['A team needs several independent replays from existing RabbitMQ infrastructure. Which storage choice fits?', ['A fanout exchange by itself', 'A stream with suitable retention', 'A single auto-ack work queue'], 1, 'A stream retains history and supports reads by position.'],
    sources: [amqp, rabbit, rabbitAmqp, rabbitStreams, confirms, quorum],
  }),
  practice('kafka-event-log', 'Apache Kafka as an event log', 'Scope replica acknowledgement, producer retries and Kafka transactions to the evidence they provide.', {
    teach: [
      ['Choose partitions and replicas for different jobs', 'Kafka routes a record to a topic partition by a key or a producer partitioning policy. Replicas copy a partition for availability. An in-sync replica is caught up within Kafka’s configured rules. With acks=all, acknowledgements wait for the current in-sync replica set, subject to the configured minimum in-sync replicas. Total replica count and the current in-sync set can differ.'],
      ['Separate producer retries from effects', 'An idempotent producer uses broker-tracked producer identity and sequence numbers to avoid duplicate appends on retries under its contract. Kafka transactions can write output records and advance input offsets atomically inside Kafka. Readers using read_committed see committed transactional records. A write to an ordinary external database still needs a separate atomic or idempotent effect contract.'],
      ['Choose a read and operations model', 'Traditional groups have one owner per partition. Kafka 4.4 share groups use individual record acquisition and acknowledgement for competing workers. The default acquisition lock is 30 s. The 4.4 release adds share-group dead-letter support. Kafka 4.x uses the Kafka Raft metadata mode (KRaft). Budget for storage, replica traffic, recovery and security configuration such as Transport Layer Security (TLS) and topic access control lists.'],
    ],
    example: ['Publish one keyed observation', 'The Java adapter submits station-07 as the key, carries the stable event ID in the encoded body and returns the broker-assigned partition and offset from the adapter. A production adapter configures acks=all and producer idempotence. These settings govern the append. Commit offsets together with outputs when the processing target supports that contract.\n\n' + javaKafka],
    questions: [
      ['Three replicas exist and only two are in sync. What does acks=all refer to?', 'It refers to the current in-sync replica set, under the configured minimum. With a minimum of two, this example can acknowledge when those two have the data.'],
      ['A worker emits to Kafka and also writes a separate alerts database. Which result can a Kafka transaction commit atomically with input offsets?', 'Kafka output records in the same transaction. The external database write needs its own transaction and deduplication protocol or a separate reconciliation strategy.'],
    ],
    check: ['Which Kafka read mode hides records from aborted transactions?', ['acks=all', 'KRaft', 'read_committed'], 2, 'read_committed controls transactional visibility for consumers.'],
    review: ['Which cost normally grows when you add a replica to every partition?', ['Storage and replication traffic', 'The number of offsets per message', 'The number of consumers required to read one group'], 0, 'Another replica maintains another copy and requires data transfer.'],
    sources: [kafka('The Producer', 'the-producer'), kafka('Message Delivery Semantics', 'message-delivery-semantics'), kafka('Share groups', 'share-groups'), kafkaKraft, kafkaShare],
  }),
  practice('nats-and-jetstream', 'NATS Core and JetStream', 'Choose between live subject messaging and persisted streams or work queues.', {
    teach: [
      ['Start with live subjects', 'Core NATS routes by subject and supports request–reply through a reply subject. Queue groups share requests or publications among available members. Core delivery is best effort and at most once. An offline receiver misses publications unless another system captures them. Use identities, subject permissions and Transport Layer Security (TLS) for a service bus.'],
      ['Add storage and consumption state explicitly', 'JetStream captures matching subjects in a configured stream. A consumer can track progress and acknowledge work. Durable consumers preserve state across reconnects, within the stream and consumer policies. Limits, Interest and WorkQueue retention have different removal rules. A publisher can use Nats-Msg-Id for duplicate suppression within a configured window that defaults to two minutes. Keep an application key for retries outside that window.'],
      ['Plan for sites and slow consumers', 'A pull consumer requests batches as it is ready. MaxAckPending limits simultaneously outstanding acknowledgements. A leaf node can extend subject connectivity and keep suitable local routes available when a wide-area network (WAN) link fails. A leaf connection alone does not turn Core publications into durable cross-site delivery. Validate local stream and replication configuration separately.'],
    ],
    example: ['Keep the field bus useful during a link outage', 'Local instruments can continue to exchange health requests on Core NATS. A local JetStream stream captures telemetry for a pull consumer forwarding toward the centre. Preserve message IDs at the centre. Test outage capture, local disk limits and redelivery when the connection comes back.'],
    questions: [
      ['A status monitor is offline while a Core NATS heartbeat is published. Where can it read the heartbeat later?', 'Core NATS alone does not retain it. Capture qualifying heartbeats in JetStream or an application store if history is required.'],
      ['A producer retries the same JetStream message after three minutes with the default duplicate window. What can the application assume?', 'It cannot rely on the default two-minute duplicate window to suppress that submission. The receiving effect needs a deduplication policy that covers the longer retry.'],
    ],
    check: ['Which NATS component can persist qualifying publications for later reads?', ['A Core queue group alone', 'A reply subject alone', 'A JetStream stream'], 2, 'JetStream streams store matching messages according to their storage and retention settings.'],
    review: ['Several live workers can handle any one health request. Which mechanism distributes that request among them?', ['Core NATS queue group', 'JetStream message ID header', 'A separate plain subscription per worker'], 0, 'A Core queue group distributes delivery among members. Independent subscriptions would each match.'],
    sources: [nats, jetstream, retention, dedupWindow, pullConsumer, leaf],
  }),
  practice('redis-stomp-zeromq', 'Redis Streams, STOMP and ZeroMQ', 'Match three familiar tools to their storage, acknowledgement and queue policies.', {
    teach: [
      ['Redis Streams', 'A Redis stream stores entries by stream ID. Consumer groups track a position and a pending entries list for deliveries that still need acknowledgement. XACK clears pending state for the group. XAUTOCLAIM transfers ownership of sufficiently idle pending entries. Trimming, Redis persistence and replication settings determine what actually survives. Set memory limits and review Transport Layer Security (TLS) and access control lists.'],
      ['STOMP', 'Simple Text Oriented Messaging Protocol (STOMP) 1.2 defines text frames and operations such as SEND, SUBSCRIBE, ACK and NACK. The default auto mode lets the server assume delivery. In client mode an acknowledgement is cumulative for the subscription. In client-individual mode it acknowledges an individual message. Destinations, persistence and broker permissions depend on the implementation. Heartbeats detect gaps in traffic under negotiated timing.'],
      ['ZeroMQ', 'ZeroMQ is a socket-pattern library. Patterns include publish–subscribe, request–reply and push–pull. ZeroMQ Message Transport Protocol (ZMTP) governs one common wire transport. The high-water mark bounds local queued messages. A PUB socket can drop for a slow subscriber. A PUSH socket can block when no peer can accept work. Use explicit persistence and suitable peer authentication or a protected transport where needed.'],
    ],
    example: ['Recover an unacknowledged Redis entry', 'Worker A reads a calibration task into its group’s pending list and stops. Worker B waits past the idle threshold, claims the entry, commits the effect with the same identity and acknowledges it. If A had already committed before stopping, the inbox lets B acknowledge without repeating the effect.'],
    questions: [
      ['A STOMP client processes messages in parallel and may complete message 9 before message 8. Which ack mode better matches independent completion?', 'Use client-individual if the broker supports the intended semantics. A cumulative client-mode acknowledgement for 9 could also acknowledge earlier outstanding deliveries.'],
      ['A restart erases in-memory ZeroMQ buffers while an archive receiver is down. What design change would support later reads?', 'Add a durable log or spool on the publishing side and define a replay position. A socket high-water mark only bounds queuing behaviour.'],
    ],
    check: ['What does Redis XAUTOCLAIM change?', ['Ownership of eligible idle pending deliveries', 'The durable effect of the original worker', 'The order of every entry in the stream'], 0, 'It transfers eligible pending work so another consumer can try it.'],
    review: ['Which tool defines frame acknowledgement modes while leaving durable storage to the server implementation?', ['Redis Streams', 'ZeroMQ PUB', 'STOMP 1.2'], 2, 'STOMP specifies the client/broker exchange. Local broker configuration supplies storage behaviour.'],
    sources: [redis, stomp, zero, zmtp],
  }),
);

const comparison = `In this table, HTTP is Hypertext Transfer Protocol and HTTPS is HTTP over Transport Layer Security (TLS). DDSI-RTPS is the Data Distribution Service Interoperability Real-Time Publish–Subscribe wire protocol.

| Technology | Routing and storage | Ordering and resources | Security and typical use |
| --- | --- | --- | --- |
| MQTT 5 | Broker matches topics. Sessions and retained last values under configured limits. | Scoped hop order and retry rules. Small packets and per-client state. | TLS and topic permissions for device telemetry. |
| AMQP 1.0 | Addressed links between endpoints. Storage follows endpoint contract. | Delivery state and link credit. Measure in-flight state and reconnect cost. | TLS and Simple Authentication and Security Layer (SASL) mechanisms for interoperable transfers. |
| RabbitMQ over AMQP 0-9-1 | Exchange bindings route to queues. Quorum queues or streams cover different durability needs. | Queue delivery order can diverge from effect order. Budget prefetch, storage and replicas. | TLS and resource permissions for service work queues. |
| DDS / DDSI-RTPS | Discovery connects typed publishers and subscribers. Configured durability and history. | Instance policies and resource limits. Test deadlines on the real network. | DDS Security support for peer instruments and real-time state. |
| Core NATS | Subject fan-out, queue groups and replies. No native persistence. | Live delivery and slow-consumer limits. | TLS and subject permissions for lightweight service messages. |
| NATS JetStream | Subject-backed streams, durable consumers and configurable retention. | Stored sequence and per-consumer progress. Budget disk and ack windows. | Account and subject controls for replay and persistent work. |
| Apache Kafka | Partitioned retained log with independent groups. | Order within each partition. Budget storage, replicas and recovery traffic. | TLS, SASL and resource permissions for shared retained history. |
| ZeroMQ | Socket-pattern routing. Application provides durable storage. | Pattern-specific local queue behaviour. Test high-water marks. | Configure ZMTP security or a protected transport for direct process links. |
| WebSocket | Live duplex connection. Handler owns routing and history. | Ordered frames on a connection. Bound per-client queues. | Secure transport and application authentication for interactive browsers. |
| Server-sent events | One-way HTTP response. Gateway owns resume history. | Sequential event stream per connection. Bound client lag. | HTTPS and gateway access controls for live dashboards. |
| gRPC | Services address procedures. Streams live within calls. | Order per stream direction. Budget concurrent calls and flow buffers. | TLS and service identity for internal typed calls. |
| HTTP webhooks | A sender calls the receiver’s configured URL. Sender owns durable retries. | Retries can reorder. Budget timeouts and queued work. | HTTPS plus signature verification for partner events. |
| CoAP | Resource request/reply and optional Observe. Application stores missing history. | Timed retries for confirmable messages. Small device and datagram budgets. | DTLS for protected constrained-device access. |
| STOMP | Broker-defined destinations with text frames. Storage depends on broker. | Acknowledgement modes and queue behaviour depend on the configured path. | TLS and broker permissions for interoperable broker clients. |
| Redis Streams | Stored append entries, group cursors and pending claims. | Stream IDs order entries. Budget memory, trimming and storage settings. | TLS and access control lists for work in a Redis deployment. |`;

export const web = unit('web-and-service-protocols', 'Web and service protocols',
  intro('web-orientation', 'Messages that cross the web edge', 'Identify the different contracts needed by browsers, services and partners.', [
    ['Different receivers need different interfaces', 'The dashboard needs live readings on a browser connection. A partner wants updates on its own server. The on-premises forecast needs to ask quality control for a corrected series. These goals differ in who initiates traffic, which direction data flows and whether the receiver needs to resume later.'],
    ['Put the boundary at a gateway', 'A gateway can read the internal message system and offer an interface suited to a receiver, such as the browser’s Hypertext Transfer Protocol (HTTP) connection. A proxy relays traffic and can add connection time limits or buffering. A gateway must define identity and access, translate the event contract and decide where reconnect history comes from.'],
  ], [ws, sse, grpc, webhook]),
  practice('websockets-and-sse', 'WebSockets and server-sent events', 'Choose a dashboard connection and design what reconnect does to a missing range.', {
    teach: [
      ['Choose the direction of communication', 'WebSocket gives both sides a connection for sending framed messages. Ping and pong frames can check whether a peer responds on that connection. Application acknowledgement, message identity and replay need an application design. **Server-sent events** (SSE) use a Hypertext Transfer Protocol (HTTP) response with the text/event-stream format. A browser EventSource receives server-to-client updates and can make ordinary HTTP requests for its commands.'],
      ['Design resumption at the application boundary', 'An SSE event can carry an id. EventSource can send Last-Event-ID when reconnecting so the server knows where to start. The gateway must keep a history or send a fresh snapshot if that position has expired. Make snapshot and cursor agree so there is no gap between them. WebSocket can support a similar restart protocol through application messages.'],
      ['Bound resources and permissions', 'Long-lived connections use gateway and proxy resources. Use secure connections and validate identity and authorization at the edge. Test proxy buffering and idle timeouts. SSE comment lines can provide keepalive traffic. Handle slow clients with a bounded buffer or snapshot resynchronisation.'],
    ],
    example: ['Use an EventSource for the operator display', 'The TypeScript function subscribes to the centre’s feed, passes each event ID and body to a handler and returns a function that closes the connection. The caller validates the body before changing the display. The browser can reconnect automatically, and the server owns the history needed to honour the ID.\n\n' + tsSse],
    questions: [
      ['A reconnecting browser asks for event 80 and the gateway history starts at 100. How should the gateway recover?', 'Offer a fresh snapshot with a known cursor and continue from that boundary, or signal a gap explicitly if history is mandatory. Do not silently represent events 81 through 99 as delivered.'],
      ['An operator sends commands occasionally but watches frequent updates. Is one full-duplex socket required?', 'No. Server-sent events can carry updates, with ordinary HTTP requests for commands. Choose WebSocket when ongoing bidirectional messaging justifies its application protocol and lifecycle.'],
    ],
    check: ['What turns Last-Event-ID into actual replay?', ['Server history indexed by usable event IDs', 'A client transport ping', 'A longer browser request timeout'], 0, 'The server must have a record of the missing range and understand its cursor.'],
    review: ['A WebSocket ping receives a pong. What does that show?', ['The browser committed the most recent update', 'The gateway persisted every prior event', 'The connection peer responded to a control frame'], 2, 'Ping and pong concern the connection. Application state needs separate evidence.'],
    sources: [ws, sse],
  }),
  practice('grpc-streaming', 'gRPC calls and streams', 'Choose a request/response shape and bound the work waiting on either end.', {
    teach: [
      ['Choose a call shape', 'gRPC is a remote procedure call (RPC) framework. A unary call sends one request and one response. Server streaming sends a stream after one request. Client streaming collects a stream into a response. Bidirectional streaming allows both sides to send a stream. A service definition names procedures and usually uses Protocol Buffers for message types.'],
      ['Constrain the call lifecycle', 'Set a deadline for how long the caller can wait. Cancellation can tell the server to stop work, but application code must observe cancellation and decide what to do about already committed effects. Flow control in streaming limits the data a slow peer can receive. An accepted framework write can still be buffered locally.'],
      ['Separate live flow from retained history', 'A streaming call gives ordered messages within each stream direction. An interrupted call needs an application cursor or another store to recover a missing range. Protect internal calls with Transport Layer Security (TLS) and authenticate the services. Browser clients may need a compatible gateway or gRPC-Web.'],
    ],
    example: ['Get a corrected series for the forecast', 'The forecast sends one station, time range and requested schema. Quality control streams validated blocks of data and the model consumes them as capacity allows. The caller supplies a deadline. If it loses the connection after a block, restart from the last accepted block identifier against a consistent range or rerun the whole query.'],
    questions: [
      ['Which gRPC call shape fits one request yielding many readings?', 'Use server streaming, because the client sends one request while the server returns a sequence of responses.'],
      ['A command deadline expires after the server updates state. What must a retry use to avoid repeating the effect?', 'Reuse the operation identity under an idempotency contract or query the outcome before retrying. A deadline limits waiting, not previously committed effects.'],
    ],
    check: ['Which gRPC calls use the documented streaming flow control?', ['Only one-request-one-response calls', 'Streaming calls', 'Only failed calls after cancellation'], 1, 'The flow-control guide applies to streams.'],
    review: ['Why might the forecast supply a resume position after restarting a stream?', ['The new live stream does not by itself know which blocks the model accepted', 'The deadline automatically extends to cover every replay', 'A server stream gives a durable global history to all clients'], 0, 'A resume position is part of the service’s application contract.'],
    sources: [grpc, grpcFlow],
  }),
  practice('webhooks', 'HTTP webhooks', 'Accept a signed partner callback safely and distinguish acceptance from partner processing.', {
    teach: [
      ['Use a receiver-owned callback URL', 'A webhook is a sender-initiated Hypertext Transfer Protocol (HTTP) request to a configured receiver. Prefer Hypertext Transfer Protocol Secure (HTTPS). Decide what successful status responses mean. A receiver can acknowledge durable acceptance and handle slow work from its own queue. The sender needs bounded retries, an expiry policy and a route for events that never succeed.'],
      ['Authenticate the received message', 'Standard Webhooks defines webhook-id, webhook-timestamp and webhook-signature headers. Verify the signature over the specified fields and raw body before accepting. Check the timestamp against a bounded clock tolerance. Separate verifiable identity from retry attempts. Keep the webhook ID as a deduplication key and support key rotation.'],
      ['Handle uncertain outcomes and delays', 'The partner may have saved a delivery before its response was lost. Retrying with the same ID preserves identity. Reordering can happen when later events arrive before a retry. A partner that updates current state needs a version check or a deliberate policy for late events.'],
    ],
    example: ['Push a signed flood alert', 'The centre signs the alert with its message ID and the attempt timestamp and sends it to the configured HTTPS endpoint. The partner verifies the signed bytes and time, writes an inbox row and a work item in one local transaction, then responds with success. If transmission of the response fails, a repeat with the same ID can be acknowledged without adding another work item.'],
    questions: [
      ['Why verify the signature against raw received bytes?', 'Parsing and reserialising can change spacing or field order and therefore the signed bytes. Follow the agreed signature format before trusting the message.'],
      ['The centre has no internet connection for an hour and partner alerts expire after 20 minutes. What needs a decision?', 'Decide whether to expire those deliveries, notify the partner of the gap, or send a fresh summary when access returns. Retrying stale alerts can cause an inappropriate response.'],
    ],
    check: ['Which field lets a partner recognise a retried copy as the same event?', ['A freshly generated attempt timestamp', 'The received HTTP status', 'The stable webhook ID'], 2, 'Keep the ID stable across attempts and use the timestamp to evaluate freshness of the signed request.'],
    review: ['A partner returns success after durably scheduling work. What can the centre infer?', ['Every downstream partner operation is complete', 'The partner accepted the event for later work under the contract', 'The partner can replay all earlier alerts on demand'], 1, 'The status proves the agreed acceptance milestone. Completion needs its own signal.'],
    sources: [webhook],
  }),
  practice('protocol-selection', 'Choosing a protocol', 'Defend one protocol per observatory hop using requirements, costs and failure evidence.', {
    teach: [
      ['Start with hard constraints', 'State recipients, offline interval, needed replay, order scope, resource budget and who can use each route. Reject candidates that cannot meet a hard requirement in the proposed configuration. Score remaining candidates by priorities such as operational work or protocol overhead. A weighted score multiplies each fit by its stated importance and adds the results. Review whether the top choice still works under the worst relevant failure.'],
      ['Compare the same dimensions', 'The comparison table below separates routing and retention from ordering, resources and security. A product’s supported feature may require a deployment decision, such as keeping a durable queue, provisioning a disk budget or adding an edge gateway. Transport encryption and authorisation settings need to be verified separately.'],
    ],
    example: ['Choose three different observatory hops', 'For buoys, Message Queuing Telemetry Transport (MQTT) 5 keeps packets lean and supports topic-based telemetry. A durable spool on the gateway covers sources while cellular coverage is absent. For centre quality control and forecast rebuilds, choose a retained log with station key and independent group cursors. For the dashboard, use server-sent events (SSE) from a gateway that can serve a snapshot and resume live updates. Test client identity, log retention under pressure and the dashboard’s response when a cursor is too old.'],
    questions: [
      ['The partner accepts only HTTPS callbacks and can be unavailable for an hour. What keeps alerts available for delivery?', 'Use signed webhooks with a durable sending queue and bounded retries. Check the alert’s usefulness window and use one stable identity across attempts.'],
      ['The local vessel needs peer discovery and writer-liveliness policies during a centre outage. Which starting candidate fits?', 'Data Distribution Service (DDS) with compatible policies and DDSI-RTPS discovery fits the peer case. Verify discovery, resource limits and security on the vessel network.'],
    ],
    check: ['Which requirement eliminates raw WebSocket without additional server storage?', ['Interactive duplex traffic', 'Replay of seven days of readings', 'Direct browser connectivity'], 1, 'The connection provides live frames. Historical replay needs a retained application store.'],
    review: ['Which evidence would best support a shortlisted field-to-centre design?', ['A nominal throughput claim with no outage', 'A disconnected run with measured data loss and drain time', 'A feature matrix with all optional add-ons marked native'], 1, 'An outage run checks whether the actual storage and link policies meet the provisioned requirements.'],
    applications: comparison,
    lab: 'selection', labOptions: { kind: 'selection' }, labPrompt: 'Compare the vessel, dashboard and partner presets. Add history replay to the dashboard and inspect what storage the gateway needs.',
    sources: [mqtt('§§4–5'), amqp, rabbit, dds, rtps, nats, jetstream, kafka('Design', 'design'), zero, ws, sse, grpc, webhook, coap, stomp, redis],
  }),
);
