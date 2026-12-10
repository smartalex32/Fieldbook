import { intro, practice, unit } from './lesson.js';
import { asyncApi, avro, cbor, clocks, cloud, dataflow, fowler, integration, json, jsonSchema, msgpack, mqtt, otel, outbox, proto, sagas, sw, tls, trace, webhook } from './citations.js';
import { javaRelay, tsWindow } from './examples.js';

export const contracts = unit('contracts-and-schemas', 'Contracts, serialization and schema evolution',
  intro('contracts-orientation', 'A message is a contract', 'Explain how a firmware change can break a receiver even when bytes arrive intact.', [
    ['Write down what each side means', 'A firmware update renames waterLevel to level. The display receives the new payload but shows a blank. A **schema** describes the names, types and structure a reader expects. A **contract** also names meaning, units, identity, delivery and recovery rules. Producers agree to send data that meet the contract. Consumers declare what they can read and how they handle data outside it.'],
    ['Allow old and new software to overlap', 'When a gateway is offline it may still have earlier messages to forward. Compatibility is the ability of a particular reader to interpret data from a particular writer. The next lessons describe encoding, compatibility in both directions and how to test the recorded history before changing either side.'],
  ], [cloud, asyncApi, avro]),
  practice('serialization-formats', 'JSON, Protobuf, Avro, MessagePack and CBOR', 'Compare format and schema requirements and account for measured payload bytes.', {
    teach: [
      ['Separate encoding from meaning', 'Serialization turns values into bytes, and deserialization reads them back. JavaScript Object Notation (JSON) uses text with named object fields. JavaScript Object Notation Schema (JSON Schema) can validate its structure. A value like 3.4 still needs a separately agreed meaning and unit. MessagePack and Concise Binary Object Representation (CBOR) encode common values in a binary form with type information. Neither tells the user whether 3.4 means metres or centimetres.'],
      ['Distinguish writer and reader information', 'Protocol Buffers (Protobuf) encode field numbers and wire types. A schema supplies definitions. Apache Avro binary data uses the writer’s schema to decode and can resolve fields against a different reader schema. A registry or agreed envelope can identify the schema for a stored record. The CloudEvents envelope identifies event format separately from its body’s content type.'],
      ['Measure the actual path', 'Size depends on value distributions and encoding choices. Compression can save bytes at the cost of work and waiting, especially with batches. Test representative records and malformed inputs, include headers, and bound decode or decompression work.'],
    ],
    example: ['Compare two measured sample sizes', 'On a test set, encoding a reading as text takes 200 B, and a binary form takes 120 B. At 120 messages/s, the payload sizes are 24,000 B/s and 14,400 B/s. The difference is 9,600 B/s, or 76,800 bit/s, before adding framing or compression. Choose the binary format only if decoder support and contract checks fit the fleet.'],
    questions: [
      ['The binary record is 90 B, the text record 150 B, and the rate 50 messages/s. What is the payload saving?', 'Save 60 B per record. At 50/s that is 3,000 B/s, or 24,000 bit/s.'],
      ['A receiver can parse a JSON payload but the field’s unit is undocumented. What part of the contract is missing?', 'The field semantics are missing. Record the unit, range and missing-value convention in addition to the JSON structure.'],
    ],
    check: ['Which format typically uses both a writer schema and reader schema when resolving changes?', ['Plain JSON text', 'A UTF-8 line without named fields', 'Avro binary'], 2, 'Avro binary resolution operates on the writer and reader schemas.'],
    review: ['What should a team measure before deciding that a binary codec will fix cellular overload?', ['A schema’s source file length alone', 'The number of field names used in documentation', 'Representative wire bytes and encode/decode cost'], 2, 'Actual payload values, headers and processing costs determine the effect on the link and devices.'],
    sources: [json, jsonSchema, cbor, msgpack, avro, proto, cloud],
  }),
  practice('schema-evolution', 'Schema evolution and registries', 'Test both reader–writer directions and choose a rollout that old data can survive.', {
    teach: [
      ['Name the version on each side', '**Backward compatibility** here means the new reader accepts old data. **Forward compatibility** means the old reader accepts new data. Full compatibility means both. Consumer-first rollout needs backward compatibility for old messages. Producer-first rollout needs forward compatibility. A mixed fleet and long replay horizon may require tests across more than adjacent versions.'],
      ['Apply the rules for the actual encoding', 'Avro resolves fields by name. A newly added reader field needs a default if an older writer did not provide a value. Old readers can ignore an added writer field. Protobuf binary uses stable field numbers. Reserve deleted numbers and names. Renaming can preserve binary compatibility while breaking callers or JavaScript Object Notation (JSON) field names. A binary reader can still decode after a Protobuf field is removed, while its application may require the old value. In an open JSON Schema content model, extra properties may be accepted. A required field or a closed property list can reject old or new data. JSON numbers also need a precision policy: JavaScript Number cannot represent every integer beyond 9,007,199,254,740,991.'],
      ['Keep meaning and metadata together', 'A schema registry stores versioned schemas and can apply a compatibility policy at registration. AsyncAPI describes message shapes, channels and operations. Tests still need to catch changes in meaning, such as a switch of units, and test real encoders, defaults, value ranges and retained versions.'],
    ],
    example: ['Add a salinity value to the centre’s Avro reading', 'The new writer adds an optional value. The new reader has a default representing no measurement. Reading an old record selects that default. The old reader has no salinity field and skips it when reading the new record. Preserve the difference between measured zero and an absent measurement in downstream logic.'],
    questions: [
      ['A new Avro reader expects a field without a default. The old writer has no such field. Which direction fails?', 'Backward compatibility fails, because the new reader cannot fill the missing field in old data.'],
      ['A Protobuf field is deleted and old binary data remains. Why reserve the deleted number?', 'Future fields must not reuse a number that old payloads used with a different meaning. Reserving the name also guards name reuse in the schema and related formats.'],
    ],
    check: ['The producers will upgrade first. Which reader pair must be tested before that rollout?', ['Old reader with new writer', 'New reader with old writer only', 'New reader with new writer only'], 0, 'Existing consumers will read messages produced by the upgrade, so forward compatibility is needed.'],
    review: ['Why can a binary-compatible Protobuf rename still break an integration?', ['A text or JSON client may depend on the old field name', 'Binary decoding always keys fields by their names', 'A rename must automatically change the numeric tag'], 0, 'The same field number can retain binary meaning while the text-facing name changes.'],
    lab: 'schema', labOptions: { kind: 'schema' }, labPrompt: 'Remove a field and compare an Avro producer-first rollout with a Protobuf binary rollout. Inspect what old readers see.',
    labModelNote: 'These verdicts apply to the sample schemas, their value ranges and the stated reader behaviour. Check required application meaning and JSON or text representations separately.',
    refresher: ['data-engineering', 'de-schema', 'Review schema contracts and consumers of recorded data.'],
    sources: [avro, proto, jsonSchema, asyncApi],
  }),
  practice('event-time-and-causation', 'Event time, clocks and causation', 'Choose timestamps and sequence information that preserve how a late reading should be interpreted.', {
    teach: [
      ['Preserve the measurement clock', '**Event time** is when the fact happened. **Ingestion time** is when the centre accepted it. **Processing time** is when a consumer handles it. A local station clock can drift, so record clock quality or an uncertainty bound where decisions depend on timing. The event time of a late reading stays the measurement time.'],
      ['Use sequence and cause for different questions', 'A counter can order samples from one station and clock epoch. A causation identifier connects one message to its direct cause. **Happens-before** means one event could have influenced another along local steps and message exchanges. A Lamport logical clock increments on local events and advances past the received counter on receive. Happens-before implies increasing logical times. A lower logical number alone cannot demonstrate causation.'],
      ['Track progress and simulation time separately', 'A **watermark** is an estimate of event-time progress for handling late data. It can guide when to close a calculation window, while later data can still require a correction. The forecast model can emit ForecastProduced with the wall-clock production time and a separate forecast valid time or simulation step. Time advance inside a simulation federation has its own rules.'],
    ],
    example: ['Restore a late sample to its original window', 'A gateway records station sequence 82 at 08:02, uploads at 14:01 and quality control handles it at 14:04. It belongs to the observation window containing 08:02. If that window was final under policy, emit a versioned correction or quarantine the late sample. The 14:04 timestamp helps explain processing delay and should remain available for diagnosis.'],
    questions: [
      ['A service’s Lamport clock is 8 when it receives a message stamped 12. What value does it record for the receive?', 'Take the maximum of 8 and 12 and add one. The receive gets 13, which follows the send in logical order.'],
      ['A forecast output is generated at 14:04 but predicts conditions at 16:00. Which time should control the display’s valid-time label?', 'Use the forecast valid time of 16:00. Keep 14:04 separately so the operator can see when the forecast was generated.'],
    ],
    check: ['Which time puts a stored reading into its original observation window after reconnect?', ['Ingestion time', 'Processing time', 'Event time'], 2, 'The observation window uses the time the fact happened, subject to the station’s clock quality.'],
    review: ['Two unrelated readings have logical timestamp 22 and 23. What can you infer from those counters alone?', ['The earlier number directly caused the later one', 'The same station produced both messages', 'The counters alone do not establish causation'], 2, 'Lamport order is a necessary consequence of causation, but a numerical comparison alone does not establish it.'],
    relevance: 'Review [Distributed Systems · Logical clocks](#course/distributed-systems/logical-clocks) and [Data Engineering · Event time](#course/data-engineering/de-event-time). For time advance inside a model, see [Distributed Simulation · Simulation clocks](#course/distributed-simulation/simulation-clocks).',
    sources: [clocks, dataflow, cloud],
  }),
);

export const patterns = unit('event-patterns', 'Event-driven state and workflows',
  intro('patterns-orientation', 'From messages to system design', 'Identify the authoritative owner, each derived view and the state of work in progress.', [
    ['Give every important fact an owner', 'The station service owns which calibration is approved. The dashboard keeps a copy for fast display, called a **derived view** because it is built from the owner’s data. A delay between approval and display is possible. Give readers enough version or freshness information to decide what to do with that delay.'],
    ['Record work that crosses service boundaries', 'Commissioning a station needs inventory, calibration and publication to finish. A **workflow** records which steps happened, what should happen next and what to do after failure. These lessons distinguish reliable publication, rebuilding a view and coordinating work across several owners.'],
  ], [fowler, outbox, sagas]),
  practice('outbox-and-inbox', 'Transactional outbox and inbox', 'Close the database-to-broker gap while making relay retries safe.', {
    teach: [
      ['Find the dual-write failure', 'Writing a corrected reading to a database and publishing an event are two separate writes. If the process stops between them, one succeeds alone. An **outbox** is a table of events to publish, written within the same local transaction as the business update. Either both database records commit or neither does.'],
      ['Have a relay resume the work', 'A **relay** reads committed outbox entries and publishes them. It may poll the table or use **change data capture** (CDC), which reads changes from a database log. Mark publication after the broker confirms durable acceptance under the configured contract. If the relay crashes before recording confirmation, it may publish again.'],
      ['Pair the relay with an inbox', 'The consumer stores the event identity and intended local effect in one transaction, then acknowledges. Preserve per-key order in the relay where required, for example with a per-station sequence and a documented publishing strategy. Measure unsent age and retain confirmed rows under a cleanup policy.'],
    ],
    example: ['Recover after the relay loses its own progress', 'The Java relay receives a committed outbox row and calls publishConfirmed with the stable event ID. Once that call returns, it marks the row sent. A crash between those calls makes the row eligible for republication. The jointly committed consumer inbox and effect absorb that repeat. The adapter and caller implement durable storage, iteration and retry limits.\n\n' + javaRelay],
    questions: [
      ['The quality service crashes before the transaction commits the correction and outbox row. What does the relay see?', 'Neither row becomes visible to a relay that reads committed changes. Retry the original operation under its business identity.'],
      ['The broker confirms publication and the relay then crashes before storing the sent flag. What should happen on restart?', 'The relay can publish the same ID again because the outcome recorded in its own table is incomplete. A consumer inbox or other idempotent effect handles the repeat.'],
    ],
    check: ['Which two writes share the producer’s local transaction?', ['Broker publish and consumer acknowledgement', 'Business update and outbox insert', 'Trace export and consumer cursor commit'], 1, 'Those two producer database writes can commit together in one local resource.'],
    review: ['How can log-based change data capture help the relay?', ['It guarantees every remote database effect exactly once', 'It lets the relay discover committed outbox changes', 'It moves consumer effects into the producer transaction'], 1, 'Change data capture is a way to read committed changes. Delivery and consumer effects still need their own contracts.'],
    illustration: true, figureAfter: 'Pair the relay with an inbox', refresher: ['data-engineering', 'de-cdc-logs', 'Review how a relay reads changes from a database log.'], sources: [outbox, integration],
  }),
  practice('event-sourcing-and-cqrs', 'Event sourcing and CQRS', 'Decide what stores authoritative history and how queries see derived state.', {
    teach: [
      ['Store changes as the source of truth', 'In **event sourcing**, the authoritative state is reconstructed from stored events such as CalibrationRequested and CalibrationApproved. An expected-version check prevents a stale writer from appending a conflicting change. A **snapshot** stores a state at a known event sequence so a reload can apply only the remaining events. Keep recoverable history and compatible handlers.'],
      ['Build a view for how users read', 'A **projection** applies events to build a view, such as the current calibration for each station. **Command–query responsibility segregation** (CQRS) separates write and read responsibilities. It can use event sourcing or an ordinary database. If projections are updated asynchronously, show their checkpoint or freshness to users who need to know whether a write is visible.'],
      ['Budget for rebuilding and schema changes', 'An ordinary service can publish events after a database update without using those events as its source of truth. Use event sourcing when the history itself justifies its costs, including versioned events, replayable business rules and controls for private data. A retained integration log may have a shorter retention policy than an authoritative event store.'],
    ],
    example: ['Recreate a station calibration view', 'The station’s snapshot at version 10 has correction +0.02 m. Replay version 11 CalibrationApproved with +0.03 m and version 12 CalibrationRevoked. The current view is now uncalibrated. The event store retains the reasons and ordering. A rebuilt projection can be compared before replacing the old query view.'],
    questions: [
      ['The read view still shows version 10 after the command service accepts version 11. Which information should the interface expose?', 'Expose the accepted write version and the current projection version or age. The operator can see whether the read model has caught up.'],
      ['A retained log expires records after a week but a regulatory audit needs annual calibration history. What must change?', 'Give the authoritative history a policy that preserves the required year, or store it separately. A one-week integration log cannot reconstruct a year.'],
    ],
    check: ['Which pattern separates the model used for writes from the model used to answer queries?', ['CQRS', 'Transactional inbox', 'Event notification'], 0, 'CQRS separates command and query responsibilities.'],
    review: ['A team can rebuild every station directly from its event store. What makes that event sourcing?', ['The stored changes are the authority for current state', 'The team has a separate read cache', 'The team uses a broker to notify the dashboard'], 0, 'Event sourcing derives authoritative state from the stored sequence of changes.'],
    illustration: true, figureAfter: 'Build a view for how users read', sources: [fowler],
  }),
  practice('sagas-and-workflows', 'Sagas, process managers and workflows', 'Design a recoverable workflow with named state and a compensating action.', {
    teach: [
      ['Track local commits across owners', 'A **saga** is a sequence of local transactions with recovery actions for later failure. **Compensation** is a further business action, such as releasing a reserved inventory item. It cannot erase an email or guarantee a remote action will reverse. Define a manual path for uncertain or irreversible steps.'],
      ['Decide who knows the next step', 'In **choreography**, participants react to events and infer their next action. In **orchestration**, a coordinator sends commands based on recorded progress. A **process manager** stores the state for each workflow. A durable workflow engine can preserve that progress while workers restart, while service actions still need retry and idempotency rules.'],
      ['Handle repeats and concurrent work', 'Give each step a stable key derived from workflow and step. Persist outcome or ambiguity, set deadlines and retry only when the step allows it. Run compensations under their own permission and retry rules. An owner still checks its local invariants when other workflows overlap.'],
    ],
    example: ['Commission station B12', 'Inventory reserves a bracket. Calibration writes an approved test record. A final command makes the station visible. If calibration fails permanently before activation, the process manager records the failed step and commands inventory to release the reservation. If activation’s reply is lost, it first queries the station’s state using the commissioning ID before deciding whether to compensate.'],
    questions: [
      ['A reservation release times out. What should the process manager do first?', 'Record the unknown outcome and retry with the same release key or query reservation state. Keep recovery visible until the release is confirmed or assigned for investigation.'],
      ['A public alert was already sent before a later step failed. What can compensation do?', 'Issue a correction or retraction if the recipient accepts one, and record the original send. Compensation can create a new business outcome but cannot unsend a received alert.'],
    ],
    check: ['Which design gives one service durable knowledge of the next step?', ['Orchestration with a process manager', 'A transport heartbeat', 'A topic naming convention'], 0, 'The process manager records progress and directs work.'],
    review: ['What does compensation for a reserved bracket ordinarily do?', ['Erases every log record of the reservation', 'Releases the reservation through a new business action', 'Rolls back another service’s committed transaction directly'], 1, 'Compensation acts through the resource owner and leaves an auditable record.'],
    refresher: ['distributed-systems', 'sagas-and-compensation', 'Review which recovery actions can reverse or compensate for completed work.'], sources: [sagas, integration, sw],
  }),
  practice('stream-processing', 'Stream processing and state', 'Compute a time window and decide how late observations can correct the result.', {
    teach: [
      ['Choose when an operation keeps memory', 'An **operator** transforms data. Stateless validation checks each message independently. Stateful processing keeps information between messages, such as the recent values needed for a moving mean. A window gives an interval for the calculation. A **join** combines two inputs by agreed keys and, for live inputs, time bounds.'],
      ['Use event time and bound late work', 'A ten-minute event-time window can estimate mean water level. A watermark guides when to emit the result. Define how long you accept late data and how you publish revisions. Complex event processing looks for patterns across events, such as a high-level reading followed by a sensor fault. Set bounds on the state and define what a match means.'],
      ['Recover state together with progress', 'On restart a worker needs a consistent view of its stored state and reader position, or a replay starting point and idempotent output. For the forecast, record the input range and version with the result. A corrected input can trigger a new forecast version rather than silently replacing the provenance.'],
    ],
    example: ['Recompute one ten-minute station window', 'The TypeScript function filters to one station and the window ending at endMs. It keeps one physical observation per stable ID, then computes the mean or returns undefined for an empty window. For 1.2, 1.5 and 1.8 m it returns 1.5 m. A late 1.9 m in the same interval yields 1.6 m when policy allows a new result. The example reads a bounded set of validated values and assumes immutable payloads for repeated IDs.\n\n' + tsWindow],
    questions: [
      ['A reading with event time 10:09 arrives at 10:15. Which window is it eligible for if the interval is (10:00, 10:10]?', 'It belongs to (10:00, 10:10] by event time. The allowed-lateness rule determines whether it triggers a revised output.'],
      ['What state does a join need while waiting for a matching forecast at the same station?', 'Keep eligible unmatched records by station and the relevant time range. Expire them when policy says no later match will be accepted.'],
    ],
    check: ['Which operator is stateful?', ['Checking whether one reading is finite', 'Maintaining a rolling mean for each station', 'Decoding one validated JSON reading'], 1, 'The rolling mean depends on earlier events still in the window.'],
    review: ['A corrected value changes a result that was already shown. What preserves a useful audit trail?', ['Overwrite the old result and remove its input identifiers', 'Publish a versioned correction with the input range', 'Give the old result a new transport connection'], 1, 'Versions and input provenance let readers interpret and reproduce the correction.'],
    refresher: ['data-engineering', 'de-event-time', 'Review the difference between event time, processing time and watermarks.'], sources: [sw, dataflow],
  }),
);

export const operations = unit('operations', 'Operating event-driven systems',
  intro('operations-orientation', 'Running the system you designed', 'Decide what the night operator needs to tell healthy progress from silent delay.', [
    ['Give silence several possible explanations', 'The dashboard has not moved. The tide may be steady, a gateway might be offline, or the centre may have a backlog. An operator needs evidence from each stage. Record when the latest reading was measured, when it was accepted, and when the display last applied an update.'],
    ['Name who responds and what they use', 'A **runbook** tells an operator how to investigate a signal and recover safely. Name an owner for each route and the limits on age, storage and retries. The owner needs permission to inspect the right data without exposing private station details on the public display.'],
  ], [sw, otel]),
  practice('messaging-observability', 'Tracing, metrics and lag', 'Locate an alert delay using route-level traces and separate depth from age.', {
    teach: [
      ['Make the delay measurable', 'A **counter** accumulates events such as retries. A **gauge** reports a value that can move up or down, such as queue depth. Consumer lag on a log often measures how far a reader position is from the end. Keep the position and units explicit. Oldest-message age is the elapsed time since the oldest waiting item under a stated clock. End-to-end latency measures from a named start to a named effect.'],
      ['Follow the work across hops', 'World Wide Web Consortium (W3C) Trace Context defines traceparent and related fields. A **span** describes one operation with timing and context. OpenTelemetry messaging conventions describe operations and links for message processing. A batch or fan-out can link a processing span to several producer contexts. Use stable message IDs for forensic correlation and bound the number of metric labels.'],
      ['Use signals with an action', 'Set an age limit for each critical flow and record who responds. Track retries, drops, expired messages and unacknowledged work. Distinguish ingestion delay from processing delay. Never use individual message IDs as metric labels; they are suitable for sampled traces or controlled logs.'],
    ],
    example: ['Locate the forty-minute delay', 'The reading was measured at 10:00 and reached the centre at 10:34. The quality service completed at 10:35 and alerting committed at 10:40. The total is 40 min, of which 34 min elapsed before centre ingestion, 1 min in the quality stage and 5 min after that. Confirm clock quality and drill into gateway coverage and local buffer age first.'],
    questions: [
      ['A queue has 20 items in both the morning and afternoon. The oldest item ages from 5 s to 20 min. What did depth hide?', 'Depth hid how long some work had been waiting. Add an age signal and check whether particular keys or repeated failures are holding items back.'],
      ['A single consumer batch handles readings from five different producers. How can tracing retain those connections?', 'Attach links from the processing operation to the relevant producer contexts according to the instrumentation convention. A single chosen parent can hide the other inputs.'],
    ],
    check: ['Which instrument best reports the current backlog depth?', ['Lifetime published counter', 'Gauge', 'Per-message trace ID'], 1, 'Backlog can rise and fall, which is what a gauge records.'],
    review: ['Which signal reveals stale work in a small queue?', ['Only the number of open connections', 'Only the number of subjects in the catalog', 'Oldest-message age'], 2, 'A small number of waiting items can still include a very old item.'],
    relevance: 'Review [Observability · Time series and instruments](#course/observability-reliability-engineering/time-series-and-instruments) and [Distributed Systems · Distributed tracing](#course/distributed-systems/distributed-tracing).',
    sources: [trace, otel],
  }),
  practice('messaging-security', 'Security, tenancy and access control', 'Protect each hop and restrict which identities can read or change observatory state.', {
    teach: [
      ['Separate identity and permissions', 'Transport Layer Security (TLS) can encrypt a connection and authenticate a server with a certificate. Mutual TLS (mTLS) also authenticates the client with a certificate. **Authorization** answers which actions an identity may take. An access control list grants specific publishes, subscriptions or operations. **Least privilege** means giving only the actions needed for the task.'],
      ['Treat every route as a boundary to enforce', 'A tenant is a group whose data or resources need separation. A topic prefix is useful for naming, while broker and gateway rules enforce who may reach it. Test wildcard permissions as well as exact routes. Keep public reads on a limited view, and bind station identity to a station-scoped publishing rule. Use a separate control identity for calibration commands.'],
      ['Preserve evidence across intermediaries', 'Payload signing can let a downstream recipient verify origin and integrity after a gateway forwards a message. It does not encrypt the body. Record signature scope, timestamp bounds and a stable identity to handle repeats. A centre designed for offline operation needs local identity verification, bounded credential lifetimes and a rotation plan that can tolerate outages.'],
    ],
    example: ['Separate control and the public display', 'The public gateway identity can read approved summaries and cannot publish to station control. The station identity can submit observations only for its own station. The authenticated operator sends a calibration request to a centre service that authorizes and records it. During an internet outage, local verification and configured credentials keep the operations dashboard usable.'],
    questions: [
      ['A TLS connection from the public gateway succeeds. What must separately prevent it from publishing a command?', 'The broker or service authorization rule must deny that identity publishing permission on control routes. An encrypted connection by itself does not grant or restrict that action.'],
      ['A signed webhook is replayed inside the accepted timestamp tolerance. What detects a repeat?', 'Check the stable webhook ID against a durable deduplication record. A valid signature and recent timestamp do not prove it is a new delivery.'],
    ],
    check: ['Which control decides whether one authenticated service may subscribe to raw station events?', ['A permission rule at the message boundary', 'The TLS record size', 'The event time field'], 0, 'Authorisation applies to the identity and action after authentication.'],
    review: ['What helps the centre authenticate local devices during an internet outage?', ['Locally available verification and valid scoped credentials', 'Relaxing permissions on all internal routes', 'Requiring an unreachable external check per message'], 0, 'The local path can keep enforcing identity and scoped permissions when the external dependency is unavailable.'],
    refresher: ['applied-cryptography', 'tls-and-forward-secrecy', 'Review what each endpoint proves during a TLS handshake.'], sources: [tls, mqtt('§5 Security'), webhook],
  }),
);
