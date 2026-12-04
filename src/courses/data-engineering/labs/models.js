// Temperature records identify a physical observation by station and sequence.
// The lab has no connection to a live source. Temperatures use kelvins.
const sensorAttempts = [
  { station: 'A', sequence: 1, value: 292, unit: 'K' },
  { station: 'A', sequence: 2, value: 20.85, unit: '°C' },
  { station: 'B', sequence: 1, value: 296, unit: 'K' },
  { station: 'A', sequence: 2, value: 20.85, unit: '°C' },
  { station: 'B', sequence: 2, value: null, unit: 'K' },
  { station: 'A', sequence: '2', value: 20.85, unit: '°C' },
];

export function transformSensorBatch(attempts, stations) {
  const seen = new Map();
  return attempts.map((record, index) => {
    const { station, sequence, value, unit } = record;
    const attempt = index + 1;
    if (!Number.isSafeInteger(sequence) || sequence < 1) {
      return { ...record, attempt, key: null, status: 'quarantined', reason: 'Sequence must be a positive safe integer' };
    }
    const key = station + '/' + sequence;
    const base = { ...record, attempt, key };
    const kelvins = unit === '°C' ? value + 273.15 : value;
    if (!stations.has(station)) return { ...base, status: 'quarantined', reason: 'Unknown station' };
    if (!Number.isFinite(value) || (unit !== 'K' && unit !== '°C') || kelvins <= 0) {
      return { ...base, status: 'quarantined', reason: 'Invalid temperature or unit' };
    }
    if (seen.has(key)) {
      const first = seen.get(key);
      return first.value === value && first.unit === unit
        ? { ...base, status: 'replay', reason: 'Identical observation' }
        : { ...base, status: 'quarantined', reason: 'Conflicting observation identity' };
    }
    seen.set(key, record);
    return { ...base, kelvins, status: 'accepted', reason: 'Valid observation' };
  });
}

export function sensorPipeline(duplicateStation) {
  const stations = [
    { id: 'A', row: 'Station A' },
    { id: 'B', row: 'Station B' },
  ];
  if (duplicateStation) stations.push({ id: 'A', row: 'Station A copy' });
  const stationIds = new Set(stations.map(station => station.id));
  const records = transformSensorBatch(sensorAttempts, stationIds);
  const accepted = records.filter(record => record.status === 'accepted');
  const joined = accepted.flatMap(record => stations
    .filter(station => station.id === record.station)
    .map(station => ({ ...record, match: station.row })));
  const quarantined = records.filter(record => record.status === 'quarantined').length;
  const replayed = records.filter(record => record.status === 'replay').length;
  const publishable = stationIds.size === stations.length && joined.length === accepted.length;
  const meanKelvins = accepted.reduce((sum, record) => sum + record.kelvins, 0) / accepted.length;
  return { records, accepted, replayed, quarantined, joined, publishable, meanKelvins };
}

// The Avro teaching case keeps the record name and base fields the same. The
// only schema change adds one string field, with an optional reader default.
export function sensorSchemaRead(writerVersion, readerVersion, readerDefault) {
  const base = { station_id: 'A', sequence: 1, temperature_k: 292 };
  if (readerVersion === 1) return { record: base, result: writerVersion === 1 ? 'Base fields matched' : 'Writer-only field ignored' };
  if (writerVersion === 2) return { record: { ...base, quality: 'calibrated' }, result: 'Stored value read' };
  if (readerDefault) return { record: { ...base, quality: 'unknown' }, result: 'Reader default used' };
  return { record: null, result: 'Missing reader field with no default' };
}

export const timelineTimes = [2, 10, 8, 17, 7, 19];
export const windowWidth = 10; // seconds, origin zero, half-open windows

// Evaluate a window against the watermark from previous arrivals. After every
// arrival, update the maximum. State, triggers and multi-input Spark operators
// are outside this deterministic, single-trace window-closing rule.
export function sensorTimeline(eventTimes, delaySeconds) {
  let maximum = null;
  return eventTimes.map(eventTime => {
    const windowStart = Math.floor(eventTime / windowWidth) * windowWidth;
    const windowEnd = windowStart + windowWidth;
    const priorWatermark = maximum === null ? null : maximum - delaySeconds;
    const late = priorWatermark !== null && windowEnd <= priorWatermark;
    maximum = maximum === null ? eventTime : Math.max(maximum, eventTime);
    return { eventTime, windowStart, windowEnd, priorWatermark, watermark: maximum - delaySeconds, late };
  });
}

// One partition, one input at offset 12 and a single simulated crash followed
// by recovery. Committed progress stores the next offset. For Kafka mode,
// staging an output and offset has no committed visibility before atomic commit.
export function deliveryTrace(strategy, crash) {
  let nextOffset = 12;
  let rows = 0;
  const steps = [];
  const record = action => steps.push({ action, rows, nextOffset });

  if (strategy === 'transaction') {
    record('Stage output and next offset in one Kafka transaction');
    if (crash) {
      record('Crash before commit; staged transaction is aborted');
      record('Refetch offset 12 and stage the transaction again');
    }
    rows = 1;
    nextOffset = 13;
    record('Commit Kafka output and next offset');
  } else if (strategy === 'progress-first') {
    nextOffset = 13;
    record('Save the next offset before writing');
    if (crash) {
      record('Crash before writing; restart at offset 13');
    } else {
      rows = 1;
      record('Write the observation');
    }
  } else {
    rows = 1;
    record('Write the observation before saving the next offset');
    if (crash) {
      record('Crash after write; restart at offset 12');
      rows = strategy === 'replace' ? 1 : 2;
      record(strategy === 'replace' ? 'Replace the row under the same key' : 'Append a second row');
    }
    nextOffset = 13;
    record('Save the next offset');
  }
  return { steps, rows, nextOffset };
}
