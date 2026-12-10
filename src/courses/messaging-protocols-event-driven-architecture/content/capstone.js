export const capstone = {
  id: 'saltmarsh-bay-design',
  title: 'Design messaging for Saltmarsh Bay',
  description: 'Plan for normal operations, a lost acknowledgement and a return from disconnection. The score checks four interpretations. Use the criteria to review the architecture separately.',
  task: `Draw a messaging architecture for 120 Saltmarsh Bay stations sending one 200 B observation per second each. Stations feed a gateway. The on-premises operations centre validates data, runs a storm-surge forecast, issues alerts and serves a browser display. A partner receives selected alerts over HTTPS. Design for a 6 h gateway outage and for loss of internet at the centre. After reconnect, the gateway link can carry 1 Mbit/s of payload. Readings continue during catch-up. Raw observations must remain replayable for seven days at the centre. A live alarm has a 20 min usefulness limit.

Show separate application routes and transport links. Give each hop a protocol, a source of retained state and an identity for retries. Decide how the centre distinguishes an old measurement from a fresh one, how the forecast revises a previous result, and what the browser shows during a gap. Include a version rollout for an optional salinity measurement.

Run two reproducible checks. Use the delivery lab to inject an acknowledgement loss and compare effect counts. Use the recovery lab with the rates above and with insufficient link capacity. Record the settings, outcomes and one limitation in each check. You can also run the Node exercise linked from Sources. Plan for 90 minutes including checks and self-review.`,
  criteria: [
    'Every hop names the producer, receiver, chosen protocol, transport and reason for the choice. The on-premises forecast and operator display keep working with locally available inputs during an internet outage.',
    'Each flow states the acknowledgement boundary, stable identity, order scope and failure policy. The submitted retry trace distinguishes delivery attempts from committed effects.',
    'The outage estimate gives stored bytes, usable service rate, spare capacity and drain time with units. It names the full-spool policy and shows a case with no catch-up.',
    'The schema plan identifies which versions of writers and readers overlap, tests older retained data and keeps absent salinity distinct from a measured zero.',
    'The operations plan names thresholds and owners for stale data, lag and rejected deliveries. It gives scoped identities for station, control, public and partner routes and describes replay without live alert effects.',
  ],
  questions: [
    {
      id: 'confirmed-effect', lessonId: 'idempotent-consumers',
      prompt: 'The consumer commits E17, loses its acknowledgement and receives E17 again. What should the database show when an atomic inbox protects the effect?',
      choices: ['Two committed effects', 'One committed effect', 'No committed effect'],
      correct: 1, explanation: 'The first transaction commits the effect and inbox row. The second attempt finds the same key and skips the effect.',
    },
    {
      id: 'drain-time', lessonId: 'disconnection-and-recovery',
      prompt: 'Using 120 readings/s, 200 B per reading and 1 Mbit/s of payload service, about how long does six hours of buffered data take to drain with live arrivals?',
      choices: ['69.1 minutes', '85.5 minutes', '360 minutes'],
      correct: 1, explanation: 'The backlog is 2,592,000 messages. The spare rate is 625 − 120 = 505 messages/s. Divide to get about 5,133 s or 85.5 min.',
    },
    {
      id: 'version-overlap', lessonId: 'schema-evolution',
      prompt: 'The first upgraded consumer must read six hours of old readings. What compatibility must it satisfy?',
      choices: ['New reader with old writer', 'Old reader with new writer only', 'Only the two readers using their own data'],
      correct: 0, explanation: 'Old data remains in the gateway spool, so a new reader needs backward compatibility.',
    },
    {
      id: 'lost-browser-cursor', lessonId: 'websockets-and-sse',
      prompt: 'The browser’s resume position is older than the gateway’s retained window. How can it return to a coherent current view?',
      choices: ['Mark the missing range as applied and resume from the current event', 'Restart the transport with the same expired cursor indefinitely', 'Fetch a fresh snapshot and continue from its paired cursor'],
      correct: 2, explanation: 'A coherent snapshot and paired cursor let the browser start again without claiming to have processed the missing history.',
    },
  ],
};
