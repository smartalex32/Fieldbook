import { scored } from './lesson.js';

export const sourcesReview = {
  id: 'data-sources-assessment',
  title: 'Trace the sensor lifecycle',
  task: 'Sketch the temperature pipeline from a gateway file and an operational station table to an hourly analytical product. Mark where one station edit takes effect and where the two inputs receive version identifiers.',
  criteria: [
    'The sketch identifies a source and the expected analytical consumer.',
    'The ingestion interval and completion evidence are explicit.',
    'The diagram shows where the acknowledged write and the served version can diverge in time.',
  ],
  questions: [
    scored('workloads', 'de-workloads', 'Why keep the scan of a year of readings off the station edit path?',
      ['The scan and the edit use different access patterns and latency budgets', 'Both require a single writer to the same physical journal', 'The scan always sees operational edits sooner than local writes'], 0,
      'Short indexed edits and long analytical scans have different resource profiles and consumer promises.'),
    scored('ingestion', 'de-ingestion', 'What evidence most directly identifies the same files on an hourly retry?',
      ['The timestamp when a worker started', 'A versioned manifest of input objects and checksums', 'The total capacity of the staging bucket'], 1,
      'A versioned manifest makes file membership and contents reproducible across attempts.'),
  ],
};

export const modelingReview = {
  id: 'data-modeling-assessment',
  title: 'Defend the analytical grain',
  task: 'Draft a reading fact and a station dimension for the analyst. Give a sample key and join, then show how the team will replace a day without forcing a reader to see half the rewrite.',
  criteria: [
    'The fact has one unambiguous observation grain and one matching dimension version.',
    'The mart preserves counts and sums needed to re-aggregate temperature.',
    'A coherent publication points readers to a specific version and file set.',
  ],
  questions: [
    scored('grain', 'de-dimensional', 'A has two readings, 292 and 294 K. B has one, 296 K. What is the per-reading mean?',
      ['293.6 K', '294.0 K', '294.5 K'], 1, 'Divide the sum of all three observations by three. Equal station weighting would yield 294.5 K.'),
    scored('snapshot', 'de-platform-storage', 'A writer is replacing a day’s files. What guarantees that a reader sees the prior complete release or the new complete release?',
      ['The filename includes a calendar date', 'Each file uses the same compression settings', 'A single atomic table metadata commit selects the file set'], 2,
      'The snapshot commit defines a coherent extant set of files.'),
  ],
};

export const contractsReview = {
  id: 'data-contracts-assessment',
  title: 'Evolve a normalised data product',
  task: 'Write a reader/writer compatibility matrix for the quality field using fixtures with and without a reader default. Propose a read-back for the accepted observations in Parquet and state the columns the test needs.',
  criteria: [
    'Both reader directions have an observable expected result.',
    'The record unit contract is tested independently from the type contract.',
    'The storage check identifies a file and the expected projected values.',
  ],
  questions: [
    scored('transform', 'de-transforms', 'What belongs in the rejected-record evidence for a changed temperature at an existing key?',
      ['The conflicting key, source payloads and the reason', 'One averaged value under a new observation key', 'The total input files and the last worker identifier'], 0,
      'Conflict evidence should preserve what differed and which observation identity was reused.'),
    scored('compatibility', 'de-schema', 'A V2 reader adds a required quality field with no default. What happens when it reads V1?',
      ['The reader infers a quality value from the record timestamp', 'The read fails because V1 did not encode the field', 'The V1 record silently becomes a complete V2 record'], 1,
      'The reader requires a field missing from the writer and has no default to supply it.'),
    scored('projection', 'de-columnar', 'A query only returns station and temperature. How can Parquet layout help?',
      ['It makes the dimension key unique', 'It gives every query the same runtime', 'It allows the reader to skip unneeded column chunks'], 2,
      'Column chunks isolate physical storage by column within each row group.'),
  ],
};

export const changeReview = {
  id: 'data-change-assessment',
  title: 'Trace changes, late data and replay',
  task: 'Write a trace that starts with a station snapshot, applies a move and delete, classifies a reading at t = 10 s, then replays one input after the sink writes and before progress advances.',
  criteria: [
    'The log boundary and delete are reflected in the resulting current-state table.',
    'The reading at the window boundary has an explicit destination.',
    'The sink’s visible state and committed next offset are shown before and after recovery.',
  ],
  questions: [
    scored('windows', 'de-event-time', 'With half-open ten-second windows starting at t = 0 s, where does t = 10 s land?',
      ['[10, 20) s', '[0, 10) s', 'Both adjacent windows'], 0,
      'A tumbling window includes its start and excludes its end.'),
    scored('deletion', 'de-cdc-logs', 'Which final current-state result follows a station update and a later delete for the same key?',
      ['Two current rows are visible for the station', 'The station is absent from current state', 'The original row is restored from the initial snapshot'], 1,
      'Apply changes in source order and give the delete the appropriate effect at the sink.'),
    scored('scope', 'de-delivery', 'A worker writes an external database row inside a Kafka transaction block. What protects that external row on retry?',
      ['A read_committed setting on the Kafka consumer alone', 'A shorter timeout for the Kafka producer alone', 'A repeatable external write under a durable identity'], 2,
      'Broker transactions cover the Kafka outputs and offsets. An external effect needs its own protection.'),
  ],
};

export const operationReview = {
  id: 'data-operation-assessment',
  title: 'Plan a bounded backfill',
  task: 'Show a three-day backfill using fixed source manifests, one tested promotion path and a concurrency limit. Include a proposed stage measurement for one day where a single station produces most events.',
  criteria: [
    'Each run identifies its data window and input revision.',
    'A failed candidate cannot claim the published version.',
    'The skew hypothesis uses per-task or per-partition measurements and a correctness check.',
  ],
  questions: [
    scored('intervals', 'de-orchestration', 'What should select the rows for a historical run?',
      ['The declared data interval of that run', 'The machine clock when a worker is ready', 'The wall-clock time the browser opened the dashboard'], 0,
      'Historical processing depends on the labelled data slice even if the run starts much later.'),
    scored('skew', 'de-distributed', 'Which change addresses an associative sum dominated by one skewed key?',
      ['Increasing output compression regardless of the query plan', 'Computing sub-key partial sums and recombining them', 'Switching the dashboard to the previous refresh interval'], 1,
      'The work for the heavy key is spread across partial groups and its exact measure is restored by combination.'),
  ],
};

export const trustedReview = {
  id: 'data-trusted-assessment',
  title: 'Audit a visible data release',
  task: 'Write a release checklist for the six-attempt sensor fixture. Attach versioned inputs, the quarantine decisions, candidate join checks, the expected fleet coverage and a reader-facing publication deadline.',
  criteria: [
    'All attempts have a mutually exclusive disposition.',
    'The release has provenance, an owner and an explicit reader access policy.',
    'The signal detects incomplete or stale output even while the processor is responsive.',
  ],
  questions: [
    scored('coverage', 'de-quality', 'Why compare expected reporting stations to the accepted records?',
      ['A valid subset can omit an entire station', 'A type check implies missing stations are joined back', 'An accepted count alone specifies which stations reported'], 0,
      'An independent expectation supplies evidence about absent input.'),
    scored('lineage', 'de-lineage', 'Which combination identifies an output’s provenance most directly?',
      ['Output colour, station count and UI version', 'Input snapshots, producing run and output snapshot', 'Catalogue title, alert mailbox and timezone'], 1,
      'The linked identities describe which concrete inputs contributed to a given publication.'),
    scored('freshness', 'de-reliability', 'Which finding shows a user-facing freshness problem despite a live process?',
      ['All model fields have recognised types', 'All input partitions have a worker', 'The newest validated publication misses its age target'], 2,
      'Freshness is measured at the visible product, so process liveness cannot settle it.'),
  ],
};

export const productsReview = {
  id: 'data-products-assessment',
  title: 'Choose a downstream contract and deployment',
  task: 'Draft a handoff for a point-in-time feature dataset and a gridded scientific product. Select where to ingest, validate and serve them when raw files must remain on site.',
  criteria: [
    'The feature joins only observations available at decision time.',
    'The scientific release records coordinate axes, time reference, units and missing values.',
    'The deployment decision accounts for an approved export and the entire latency budget.',
  ],
  questions: [
    scored('point-in-time', 'de-features', 'A correction arrives after a decision but has an earlier observation time. How should a reconstruction of the decision inputs treat it?',
      ['Use the correction because its event time is earlier', 'Exclude it because it was unavailable at decision time', 'Merge it with the original because both have the same timestamp'], 1,
      'The reconstruction must reflect what was available to the deployed system.'),
    scored('coordinates', 'de-scientific', 'What describes how to use a scientific grid’s time axis?',
      ['Publication checksum and owner', 'Chunk layout and image resolution', 'Time units, reference instant and calendar'], 2,
      'Those metadata define the interpretation of a coordinate value.'),
    scored('placement', 'de-platforms', 'Which phase can put an HPC job over its delivery target even when execution is fast?',
      ['Queueing for the allocation', 'Retaining a previous published snapshot', 'Using a pre-existing schema registry entry'], 0,
      'Scheduler queueing delays when the work can start and contributes to end-to-end latency.'),
  ],
};

export const capstone = {
  id: 'data-release-capstone',
  title: 'Publish and recover a sensor data product',
  description: 'Use the project criteria to review your release evidence. The scored questions assess specific decisions from the same monitoring case.',
  task: `Deliver a reproducible release for the synthetic monitoring network. Use the supplied inputs below.

1. Record input versions, observation keys, units and interval boundaries. Keep a disposition ledger and produce station counts and means in SQL, Python or JavaScript.
2. Build a station mart at a declared grain. Introduce a duplicate station mapping, show the inflated candidate and demonstrate that the gate stops publication.
3. Show which old and new readers can read the added quality field. Include a release test that catches a silent change of temperature units.
4. Trace an event on the 10 s boundary and a late reading in the timing fixture. In the separate batch fixture below, simulate a crash after publishing the correction but before recording progress. Retry the same correction and verify the visible output.
5. Package the output manifest and versioned evidence. Describe the intended analytical or scientific consumer and defend placement and access under an hourly deadline or restricted boundary. Estimate bytes per day and the average link load at your assumed scale.

### Input fixtures

Save these six newline-delimited JSON rows as \`attempts.jsonl\` in delivery order. Use line number as the delivery identifier for the ledger and catalogue stations A and B. Preserve JSON types, including the null temperature on line 5 and the quoted sequence on line 6.

\`\`\`json
{"station":"A","sequence":1,"value":292,"unit":"K"}
{"station":"A","sequence":2,"value":20.85,"unit":"°C"}
{"station":"B","sequence":1,"value":296,"unit":"K"}
{"station":"A","sequence":2,"value":20.85,"unit":"°C"}
{"station":"B","sequence":2,"value":null,"unit":"K"}
{"station":"A","sequence":"2","value":20.85,"unit":"°C"}
\`\`\`

The rows are already assigned to the UTC reporting interval \`[2026-12-04T00:00:00Z, 2026-12-04T01:00:00Z)\`. They have no per-record clocks. The independent timeline fixture uses event times \`[2, 10, 8, 17, 7, 19]\` in arrival order, in seconds from \`2026-12-04T00:00:00Z\`. Apply the lab’s ten-second tumbling windows and compare 5 s and 15 s watermark delays.

### Correction fixture

Use the three accepted readings as revision 1 of each key for the UTC reporting interval above. The correction changes A/2 from 294 K to 300 K at revision 2 in the same hour. Keep the original release and replace the served aggregates for that hour using the latest revision of each key. A newer revision replaces the current value. An older revision is ignored. A repeat of the current revision and temperature is a replay. A different temperature at the current revision is a conflict and must be rejected and investigated.

| Release | Station A | Station B | All readings |
| --- | --- | --- | --- |
| Baseline | 2 at 293 K mean | 1 at 296 K mean | 3 at 294 K mean |
| Corrected and after retry | 2 at 296 K mean | 1 at 296 K mean | 3 at 296 K mean |

Copy the code to \`correction.mjs\` and run \`node correction.mjs\`. The assertions compare the visible readings and aggregates in memory. For your release evidence, show how the chosen sink durably enforces the revision policy and replaces the aggregate for the affected hour.

\`\`\`js
import assert from 'node:assert/strict';

const readings = new Map([
  ['A/1', { revision: 1, kelvins: 292 }],
  ['A/2', { revision: 1, kelvins: 294 }],
  ['B/1', { revision: 1, kelvins: 296 }],
]);

function applyReading(key, revision, kelvins) {
  const current = readings.get(key);
  if (revision < current.revision) return;
  if (revision === current.revision) {
    if (kelvins !== current.kelvins) throw new Error('Conflicting revision');
    return;
  }
  readings.set(key, { revision, kelvins });
}

function aggregate(station) {
  const rows = [...readings].filter(([key]) => !station || key.startsWith(station + '/'));
  const total = rows.reduce((sum, [, reading]) => sum + reading.kelvins, 0);
  return { count: rows.length, meanK: total / rows.length };
}

const release = () => ({ A: aggregate('A'), B: aggregate('B'), all: aggregate() });
const baseline = release();
assert.deepEqual(baseline, {
  A: { count: 2, meanK: 293 }, B: { count: 1, meanK: 296 }, all: { count: 3, meanK: 294 },
});

applyReading('A/2', 2, 300);
const corrected = release();
assert.deepEqual(corrected, {
  A: { count: 2, meanK: 296 }, B: { count: 1, meanK: 296 }, all: { count: 3, meanK: 296 },
});

// Simulate redelivery after publication and before saving progress.
applyReading('A/2', 2, 300);
assert.deepEqual(release(), corrected);
applyReading('A/2', 1, 294);
assert.throws(() => applyReading('A/2', 2, 301), /Conflicting revision/);
assert.deepEqual(readings.get('A/2'), { revision: 2, kelvins: 300 });
assert.deepEqual(release(), corrected);
\`\`\``,
  criteria: [
    'A reader can recreate the identified inputs and verify the 3 accepted, 1 replayed and 2 quarantined attempts, including a 294 K overall mean.',
    'The model preserves one observation per key and blocks a dimension join that would produce five rows from the three facts.',
    'The compatibility evidence tests both directions and demonstrates which semantic changes still require contract tests.',
    'The timeline labels half-open windows and its watermark policy. Correction evidence identifies A/2 and its revision, reproduces both releases and shows that retry preserves three facts and the 296 K overall mean.',
    'Versioned lineage links input, run and output. The deployment evidence gives the average volume and link load, an authorisation boundary, a user-facing freshness or coverage indicator, and a recovery procedure.',
  ],
  questions: [
    scored('count', 'de-transforms', 'Six input attempts include one exact replay and two quarantines. How many facts reach the quality gate?',
      ['2', '3', '4'], 1, 'The three categories account for all six attempts. Subtract one replay and two quarantines.'),
    scored('reader', 'de-schema', 'When the V2 Avro reader defaults quality to unknown, which read requires that default?',
      ['V1 reader consumes V2', 'V2 reader consumes V2', 'V2 reader consumes V1'], 2, 'The V1 writer did not supply the field the V2 reader now expects.'),
    scored('curve', 'de-event-time', 'The lab has seen 17 s and uses a 5 s delay. What happens when 7 s arrives?',
      ['The [0, 10) s window is closed and the record goes to correction', 'The [10, 20) s window receives the record based on arrival order', 'The [0, 10) s window reopens automatically in the model'], 0,
      'The prior watermark is 12 s. The exclusive end of the event’s window is at or before 12 s.'),
    scored('replay', 'de-delivery', 'What demonstrates idempotence at an external sink after one offset is delivered twice?',
      ['The processor has received two acknowledgement events', 'The sink shows one correct row under the stable identity', 'The topic had only one partition when the run began'], 1,
      'The effect is measured in the target state. The stable key unifies the replayed write.'),
    scored('release', 'de-reliability', 'One of 24 hourly outputs is missing and one is late. What value is reported for the on-time SLI?',
      ['24 / 24', '23 / 24', '22 / 24'], 2, 'All 24 outputs were due, and only 22 met the deadline.'),
  ],
};
