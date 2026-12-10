import { intro, practice, unit } from './lesson.js';
import { cloud, cs, fowler, integration, kafka, mqtt, rabbit, subjects, sw, zero } from './citations.js';
import { javaEnvelope, tsRequest } from './examples.js';

export const interactions = unit('interactions', 'Messages and interaction styles',
  intro('messaging-orientation', 'Why systems send messages', 'Follow one coastal reading from a station to the people and programs that use it.', [
    ['One reading has several jobs', 'At Saltmarsh Bay, 120 tide gauges, buoys and water-quality stations send observations. The on-premises operations centre checks readings, feeds a storm-surge simulation, issues alerts and shows current conditions. The field gateway sits between the stations and a cellular link that sometimes drops. The centre also sends selected information to a public display and a partner agency.'],
    ['What crosses the link', 'A **message** is a unit of information sent from one program to another. The program that sends it is the **producer**. A **consumer** receives it and decides what to do. Messaging middleware is software between those programs that can route or hold messages. The transport moves bytes between endpoints. The application gives the bytes meaning, such as a water level in metres at a particular station and time.'],
    ['Follow acceptance separately from effects', 'A working connection lets the gateway send bytes. A centre service still has to read the fields, check the units and act. Each later unit adds one decision to this case, from the message itself to how the station and centre recover. The case uses synthetic measurements and rates.'],
  ], [cs, sw], { illustration: true,
    relevance: 'For the layers below the message, see [Computer Networking · Layering](#course/computer-networking/layering).' }),
  practice('messages-and-envelopes', 'Messages, envelopes and metadata', 'Identify the sender, body, event identity and links to related messages.', {
    teach: [
      ['Keep handling information with the reading', 'The **body** holds the reading. **Metadata** describes it, such as the station, message type and content type, which tells a consumer how to decode the body. An **envelope** combines metadata and body. A protocol header carries information the messaging software needs, such as a destination. Some protocols can also carry application metadata in header fields.'],
      ['Give each identifier one job', 'A message ID identifies a distinct message across retries. A **correlation ID** ties together messages from one request or workflow. A **causation ID** points to the message that directly triggered this one. If reading E17 produces correction E18, the correction has its own identity and names E17 as its cause. Both can share the ID of the processing job.'],
      ['Use a common event envelope', 'CloudEvents defines required attributes id, source, specversion and type. A consumer can use the pair (source, id) to identify an event. Optional attributes include time and datacontenttype. The source identifies the context in which the event happened. Correlation and causation can be conventions agreed by participants.'],
    ],
    example: ['Represent E17 in Java', 'The Java record groups the fields and gives each a named accessor. The Reading record keeps the station and value together. Calling identity returns source and id as a pair, so delimiters inside those strings cannot make distinct pairs look equal. A retry reuses the same pair. The records are application values. An encoder still has to put the fields on the wire.\n\n' + javaEnvelope],
    questions: [
      ['Station 7 and station 12 both use local ID E17. What should the centre store as the deduplication key?', 'Store (source, id). The station-specific source distinguishes the two readings, and the repeated pair identifies a retry.'],
      ['A recheck request R8 leads to a correction E19 triggered by reading E17. Which ID links directly to the trigger?', 'Use E17 as E19’s causation ID if the reading directly triggered the correction. Use R8 as the correlation ID for the recheck workflow. E19 remains the identity of the new event.'],
    ],
    check: ['Which field tells a service how to decode the reading body?', ['Correlation ID', 'Content type', 'Causation ID'], 1, 'Content type identifies the encoding of the body.'],
    review: ['A quality service retries publishing the same correction. Which envelope fields identify it across both attempts?', ['Original reading source and ID', 'Correction time and body length', 'Correction source and correction ID'], 2, 'The correction’s source and ID identify that event across attempts.'],
    illustration: true, figureAfter: 'Keep handling information with the reading', sources: [cloud, integration],
  }),
  practice('calls-and-messages', 'Synchronous calls and asynchronous messages', 'Choose when a caller should wait and explain what a timeout leaves unknown.', {
    teach: [
      ['Decide whether the caller can go on', 'In a synchronous interaction, the caller waits for a result before taking its next step. An asynchronous sender can go on while another program handles the message. Both styles can report errors. Waiting for a service creates **temporal coupling**, because the caller and service need to work at overlapping times. A durable intermediary can let them work at different times.'],
      ['Request a later answer', 'A request–reply exchange over messaging sends a request and names a reply address. The responder sends the correlation ID back so the caller can match the reply. A local deadline limits how long the caller waits. When that deadline passes, the callee might already have run the operation. A retry of a state-changing request needs a stable operation ID or a way to check the outcome.'],
    ],
    example: ['Request a corrected reading', 'The dashboard makes a read request for E17. This TypeScript helper subscribes before publishing, matches the reply ID, and removes the subscription on completion or timeout. It returns a promise, so awaiting its result still creates a wait in the caller even though the request travels through a message system. The bus interface is a local teaching contract and the deadline covers the wait on this client.\n\n' + tsRequest],
    questions: [
      ['An operator starts a long recheck that should continue after the browser closes. What response can the service give immediately?', 'Confirm durable acceptance and return a job ID. A later query or event reports completion. Losing the browser connection then leaves a recoverable job record.'],
      ['A state-changing request times out after 2 s. What does the caller know about the change?', 'It knows it received no timely response. The request could have been lost, delayed or handled with the reply lost. Query the operation ID or retry under the same idempotency contract.'],
    ],
    check: ['Why does a reply subscription need a correlation ID?', ['To find the requesting client’s transport', 'To encrypt the body before encoding', 'To match a reply to the waiting request'], 2, 'Several requests may share a reply path. The echoed ID identifies which request the reply answers.'],
    review: ['The browser must remain useful while quality control restarts. How can it show the last known value?', ['Read a local projection with freshness', 'Wait indefinitely on a direct call', 'Make every request a calibration command'], 0, 'A local copy can answer immediately while showing how old the value is.'],
    refresher: ['distributed-systems', 'request-reply', 'Review the path of one request and one reply.'], sources: [integration, mqtt('§4.10 Request/Response')],
  }),
  practice('message-intent', 'Commands, events, queries and notifications', 'Choose a message shape by what the sender expects the receiver to do.', {
    teach: [
      ['Name the intent before picking a channel', 'A **command** asks an owner to change something and may be refused. A **query** asks for information with no intended state change. An **event** records something that happened. A document message carries a useful piece of data, such as a calibration certificate. A reply can carry that document.'],
      ['Choose how much state to carry', 'An **event notification** says that something happened and can point to where details live. A consumer may need a second request. **Event-carried state transfer** sends the fields the consumer needs so it can maintain a local copy. This costs more bytes and makes the shared field contract more important. An event named in the past tense helps keep the producer from silently directing another service.'],
    ],
    example: ['Separate the calibration decision from its report', 'Send CalibrateSensor to the station control service with a command ID. The service authorises it and may refuse if a test is already running. On success it publishes SensorCalibrated with a new event ID. The dashboard and inventory can update their own views. A GetCalibration query lets an operator fetch the current record without requesting another calibration.'],
    questions: [
      ['Which service should receive a command to silence the station alarm?', 'Send the command to the owner of alarm state. That owner can enforce permissions and current-state rules, then emit AlarmSilenced if it succeeds.'],
      ['A dashboard must keep showing calibration values when the station service is offline. What should the event carry?', 'Carry the versioned fields needed for the dashboard’s local view, including the measured correction and the calibration time. An ID-only notification would require a call to the offline service.'],
    ],
    check: ['Which message records a fact for independent receivers?', ['CalibrationCompleted', 'SetCalibration', 'GetCalibration'], 0, 'CalibrationCompleted reports an outcome that already happened.'],
    review: ['A lightweight change event holds just a record ID. What cost shifts to the receiver?', ['Becoming the owner of the original record', 'Fetching the record when it needs details', 'Applying the original command a second time'], 1, 'The notification saves bytes and can require a read from the source.'],
    sources: [integration, fowler],
  }),
);

export const channels = unit('channels-and-routing', 'Channels, topics and routing',
  intro('routing-orientation', 'Where does a message go?', 'Explain how named routes connect a publisher to the programs that need a message.', [
    ['Name the route instead of the program', 'The observatory needs quality control to see a raw salinity reading and the public display to see an approved tide level. A **channel** is the path messages take in the application. A destination is a name a sender uses to address that path. A **subscription** registers what a receiver wants. The rule that maps a message to destinations is its routing rule.'],
    ['Decide who shares the work', 'A **queue** holds work for receivers. Workers on the same work queue can share its jobs. In **publish–subscribe**, a producer publishes a message and each independent matching subscription can receive a copy. Sending to several subscriptions is called **fan-out**. The next lessons show how to combine copies for independent purposes with shared work within each purpose.'],
    ['Change receivers without changing the sender', 'A sender that uses a stable route can continue when the address or number of workers changes. That separation is called spatial decoupling. The message type and delivery contract still bind the participants, even if they can change machines independently.'],
  ], [sw, integration]),
  practice('queues-and-topics', 'Queues, topics and fan-out', 'Count independent copies and explain why workers on one queue share them.', {
    teach: [
      ['Share one copy within a work queue', 'In a point-to-point channel, a message is intended for one receiver. Several **competing consumers** can read one queue. On a normal delivery, one of them handles each message. Failure may cause another worker to receive the same message again.'],
      ['Give independent purposes independent subscriptions', 'A topic is a named publication route. Each matching subscription can have its own copy or its own position in retained history. A **durable subscription** preserves subscription state or eligible messages while the receiver is away, within the broker’s limits. The publisher chooses the topic without having to know each consumer.'],
    ],
    example: ['Send one reading to three purposes', 'A corrected reading fans out to forecast, archive and alert subscriptions. There are three logical deliveries. Two workers share the alert queue, so one alert worker gets the alert copy on a normal attempt. The forecast and archive services each see a copy regardless of which worker gets the alert.'],
    questions: [
      ['Four workers share the forecast queue. How many receive one message on its first normal delivery?', 'One worker receives it. Adding workers shares work out, while adding an independent subscription creates another logical copy.'],
      ['The archive leaves for an hour and needs to see eligible messages on return. What must survive?', 'Its subscription or cursor must survive, and the messages it missed must stay available within a suitably configured broker or log. A topic name alone cannot promise either.'],
    ],
    check: ['Two services each need every raw reading. Which arrangement fits?', ['Two consumers on one work queue', 'One subscription that alternates receivers', 'Two independent subscriptions'], 2, 'Independent subscriptions let each purpose see every matching message.'],
    review: ['A dashboard and an archive both need every reading. The archive needs three workers. How many logical copies are needed before retries?', ['One per reading', 'Two per reading', 'Four per reading'], 1, 'There is one dashboard copy and one archive copy. Archive workers compete for the archive’s work.'],
    illustration: true, figureAfter: 'Give independent purposes independent subscriptions', refresher: ['distributed-systems', 'queues-streams-pubsub', 'Compare the core queue, stream and publish–subscribe models.'], sources: [integration, sw],
  }),
  practice('topic-routing', 'Topic names, filters and routing rules', 'Trace a publication through wildcard filters and identify independent and shared deliveries.', {
    teach: [
      ['Match the entire route', 'Message Queuing Telemetry Transport (MQTT) separates topic levels with slash. The + wildcard matches one whole level. A final # matches zero or more remaining levels. A first-level wildcard does not match a topic beginning with `$`. A shared subscription uses `$share/group/filter` and distributes matching messages among members of that shared subscription.'],
      ['Keep wildcard rules local to their protocol', 'In the Advanced Message Queuing Protocol (AMQP) 0-9-1 model, an **exchange** routes a publication to queues according to **bindings**, rules linking the exchange and queues. A direct exchange matches routing keys exactly. A fanout exchange sends to all bound queues. A topic exchange splits keys on dots, with * for one word and # for zero or more. A NATS subject is also dot-separated, with * for one token and final > for one or more.'],
      ['Separate filtering from permissions', 'A **content-based router** inspects fields such as severity as well as the route. The field needs a defined meaning and validation. A filter decides where a message matches. The broker’s access rules decide whether the sender or receiver may use that route.'],
    ],
    example: ['Trace the station 7 flood alert', 'For bay/station-07/alert/flood, the archive filter bay/# matches. The dashboard filter bay/+/tide/level differs at the third level. Two alert workers use the same shared filter `$share/alerts/bay/+/alert/#`. The archive gets a copy and the shared subscription sends its copy to one worker.'],
    questions: [
      ['Does MQTT filter bay/+/level match bay/station-07/tide/level?', 'No. After bay, + consumes station-07. The next filter level is level, while the next topic level is tide. Use bay/+/tide/level for this naming scheme.'],
      ['Do NATS filter bay.> and AMQP 0-9-1 topic binding bay.# both match a standalone route named bay?', 'Only the AMQP binding matches. Its # allows zero extra words. NATS > requires at least one extra token.'],
    ],
    check: ['Which AMQP 0-9-1 exchange routes by an exact binding key?', ['Fanout exchange', 'Direct exchange', 'Headers exchange'], 1, 'A direct exchange matches the routing key exactly.'],
    review: ['Two alert workers use the same MQTT shared subscription and a separate archive filter also matches. What happens on a normal publication?', ['Both alert workers and the archive receive it', 'Only the archive receives it', 'One alert worker and the archive receive it'], 2, 'The shared subscription delivers one copy among its members. The independent archive also matches.'],
    lab: 'routing', labOptions: { kind: 'routing' }, labPrompt: 'Publish the flood alert and find the two independent deliveries. Switch to the heartbeat and trace which filter matches.',
    sources: [mqtt('§§4.7–4.8.2 Topic Names and Filters, Shared Subscriptions'), rabbit, subjects, integration],
  }),
  practice('brokers-and-brokerless', 'Brokers, logs and brokerless links', 'Locate the routing, buffering and recovery responsibility in four topologies.', {
    teach: [
      ['Locate the intermediary and its state', 'A **broker** accepts messages from producers and routes them to consumers. A work queue typically removes work after the acknowledged delivery. With a topic exchange, several queues can each keep a copy for a purpose. Clustered brokers can replicate state, but the application still depends on an available routing service.'],
      ['Read retained records by position', 'A **distributed log** stores ordered, append-only records across servers. Clients read by position and groups can move independently. A record remains available until a retention rule removes it, even when one group has read it. This makes logs useful for catch-up and rebuilding derived state.'],
      ['Place responsibility at the peers', 'In a brokerless link, peers can exchange messages without a central broker. An application still needs decisions about peer discovery, reconnection and what to do if the far side is down. A socket connection is transport connectivity. The route may be one-to-one, fan-out or a work distribution pattern.'],
    ],
    example: ['Keep two vessel instruments communicating', 'A vessel’s depth and position instruments exchange latest state on a local peer network. They can continue when the shore broker is unavailable. A gateway keeps a separate disk buffer for readings that must reach the centre. The local peer route and the store-and-forward route have different failure responsibilities.'],
    questions: [
      ['Two teams need to rebuild different views from the same seven days of readings. Which property matters most?', 'Keep a history that both can read from their own positions. A log with at least seven days of verified retention lets either group reread data without moving the other group’s position.'],
      ['A brokerless process restarts with only in-memory buffers. Who provides recovery for unsent messages?', 'The application or an additional storage system must provide it. A peer connection alone cannot restore messages that vanished with the process.'],
    ],
    check: ['What makes retained log reads independent?', ['Each reader uses its own position in retained data', 'Every reader shares one removal acknowledgement', 'Each transport reconnect starts from the log end'], 0, 'Readers advance independent positions while retention controls record availability.'],
    review: ['A local vessel exchange must work without the centre. What design question remains after choosing peer-to-peer?', ['Whether the centre assigns the next queue worker', 'Whether peer discovery and offline recovery work locally', 'Whether the centre commits each peer’s socket sequence'], 1, 'Peers still need discovery and a plan for data that must survive disconnection.'],
    illustration: true, figureAfter: 'Place responsibility at the peers', sources: [sw, zero, kafka('The Consumer', 'the-consumer')],
  }),
);
