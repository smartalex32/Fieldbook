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
const windowWidth = 10; // seconds, origin zero, half-open windows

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

// Station A moves from North to West at `moveAt`. Times are minutes after midnight.
export const movingReadings = [
  { key: 'A/1', station: 'A', at: 715, kelvins: 292 },
  { key: 'B/1', station: 'B', at: 720, kelvins: 296 },
  { key: 'A/2', station: 'A', at: 725, kelvins: 294 },
];

export function joinStationHistory(moveAt, keepHistory, matchTime) {
  const lookup = [
    ...(keepHistory ? [{ station: 'A', site: 'North', from: -Infinity, to: moveAt }] : []),
    { station: 'A', site: 'West', from: keepHistory ? moveAt : -Infinity, to: Infinity },
    { station: 'B', site: 'South', from: -Infinity, to: Infinity },
  ];
  const rows = movingReadings.flatMap(reading => lookup
    .filter(({ station, from, to }) => station === reading.station && (!matchTime || (reading.at >= from && reading.at < to)))
    .map(({ site }) => {
      const trueSite = reading.station === 'B' ? 'South' : reading.at < moveAt ? 'North' : 'West';
      return { ...reading, site, correct: site === trueSite };
    }));
  return { lookup, rows, meanKelvins: rows.reduce((sum, { kelvins }) => sum + kelvins, 0) / rows.length };
}

// One day is rewritten as two part files and then published as version 42.
export const rewriteFiles = [
  { id: 'day3', rows: 24, writtenAt: 0 }, { id: 'day4-old', rows: 24, writtenAt: 0 },
  { id: 'day4-part1', rows: 12, writtenAt: 1 }, { id: 'day4-part2', rows: 12, writtenAt: 2 },
];
const versionFiles = { 41: ['day3', 'day4-old'], 42: ['day3', 'day4-part1', 'day4-part2'] };

export function readDuringRewrite(step, reader) {
  const written = rewriteFiles.filter(file => file.writtenAt <= step);
  const version = reader === 'latest' && step === 3 ? 42 : 41;
  const read = written.filter(({ id }) => reader === 'folder' || versionFiles[version].includes(id));
  return { written, version: reader === 'folder' ? null : version, read: read.map(({ id }) => id), rows: read.reduce((sum, file) => sum + file.rows, 0) };
}

// Two daily files with two groups of rows each. Sizes are invented, in kB per group.
export const scanColumns = [
  { name: 'event_time', size: 80 }, { name: 'station', size: 20 }, { name: 'temperature_k', size: 40 }, { name: 'diagnostics', size: 260 },
];
export const scanGroups = [
  { day: 3, min: 288, max: 293 }, { day: 3, min: 291, max: 296 }, { day: 4, min: 290, max: 295 }, { day: 4, min: 294, max: 302 },
];

/** Blocks a query has to read. Only the column layout can skip columns or use the range of a group. */
export function scanPlan({ byColumn, wholeRow, oneDay, atLeast }) {
  const blocks = scanGroups.flatMap(({ day, max }, group) => scanColumns.map(({ name, size }) => {
    const skippedBy = oneDay && day !== 4 ? 'day'
      : byColumn && max < atLeast ? 'range'
        : byColumn && !wholeRow && name !== 'station' && name !== 'temperature_k' ? 'column' : null;
    return { group, name, size, skippedBy, read: !skippedBy };
  }));
  const bytes = blocks.reduce((sum, { size, read }) => sum + (read ? size : 0), 0);
  return { blocks, bytes, total: blocks.reduce((sum, { size }) => sum + size, 0) };
}

// The snapshot was taken at position 100. The last entry is the first one, delivered again.
export const stationChanges = [
  { position: 105, station: 'A', site: 'West' }, { position: 112, station: 'B', site: 'Port' },
  { position: 121, station: 'A', site: null }, { position: 105, station: 'A', site: 'West' },
];

export function applyStationChanges(count, checkPosition) {
  const rows = { A: { site: 'North', position: 100 }, B: { site: 'South', position: 100 } };
  let ignored = false;
  for (const { position, station, site } of stationChanges.slice(0, count)) {
    ignored = checkPosition && position <= rows[station].position;
    if (!ignored) rows[station] = { site, position };
  }
  return { rows, ignored };
}

export const dailyTasks = [
  { id: 'stations', name: 'Station list', after: [] }, { id: 'uploadA', name: 'Upload A', after: [] }, { id: 'uploadB', name: 'Upload B', after: [] },
  { id: 'map', name: 'Site map', after: ['stations'] }, { id: 'stage', name: 'Stage', after: ['uploadA', 'uploadB'] },
  { id: 'archive', name: 'Archive B', after: ['uploadB'] }, { id: 'check', name: 'Check', after: ['stations', 'stage'] },
  { id: 'publish', name: 'Publish', after: ['check'] },
];

/** A failed task holds back everything after it. A retry runs only those tasks. */
export function runDailyTasks(failed, retried) {
  const states = {};
  for (const { id, after } of dailyTasks) {
    const stopped = id === failed ? 'failed' : after.some(task => ['failed', 'held'].includes(states[task])) ? 'held' : 'done';
    states[id] = stopped;
  }
  if (retried) for (const id in states) if (states[id] !== 'done') states[id] = 'rerun';
  return states;
}

/** 100 MB in four station groups. Groups go to the least busy task, largest first. */
export function shuffleLoad(taskCount, hotShare, split) {
  const pieces = split ? 4 : 1;
  const groups = [
    ...Array.from({ length: pieces }, (_, index) => ({ name: split ? 'A' + (index + 1) : 'A', size: hotShare / pieces })),
    ...['B', 'C', 'D'].map(name => ({ name, size: (100 - hotShare) / 3 })),
  ].sort((a, b) => b.size - a.size);
  const tasks = Array.from({ length: taskCount }, () => ({ groups: [], total: 0 }));
  for (const group of groups) {
    const task = tasks.reduce((least, candidate) => candidate.total < least.total ? candidate : least);
    task.groups.push(group);
    task.total += group.size;
  }
  return { tasks, busiest: Math.max(...tasks.map(({ total }) => total)) };
}

// Each item lists what it was made from.
export const lineage = {
  M18: [], M19: [], S12: [], R41: ['M18', 'S12'], R42: ['M19', 'S12'], v41: ['R41'], v42: ['R42'],
  weekly: ['v41'], dashboard: ['v42'], features: ['v42'],
};

export function madeFrom(id) {
  return new Set(lineage[id].flatMap(input => [input, ...madeFrom(input)]));
}

export function reachedBy(id) {
  return new Set(Object.keys(lineage).filter(item => madeFrom(item).has(id)));
}

/** One reading is due each minute. `fault` began `minutes` ago, when everything was up to date. */
export function feedSignals(fault, minutes) {
  const sent = fault === 'source' ? 0 : minutes;
  const waiting = fault === 'worker' || fault === 'stopped' ? sent : 0;
  const heldBack = fault === 'check' ? sent : 0;
  return { alive: fault !== 'stopped', sent, waiting, heldBack, age: minutes - (sent - waiting - heldBack) };
}

// Minutes after midnight. Revision 2 corrects the reading of 11:50 and is published at 12:04.
export const featureVersions = [
  { eventAt: 700, availableAt: 702, revision: 1, kelvins: 285 },
  { eventAt: 710, availableAt: 712, revision: 1, kelvins: 286 },
  { eventAt: 710, availableAt: 724, revision: 2, kelvins: 288 },
];

export function featureAt(decisionAt, lookback, checkAvailability) {
  return featureVersions
    .filter(({ eventAt, availableAt }) => eventAt <= decisionAt && eventAt >= decisionAt - lookback && (!checkAvailability || availableAt <= decisionAt))
    .sort((a, b) => b.eventAt - a.eventAt || b.availableAt - a.availableAt || b.revision - a.revision)[0] ?? null;
}

// Minute and temperature in kelvins, with nothing received between minutes 27 and 71.
export const irregularSamples = [
  [3, 291], [9, 291.4], [16, 292], [18, 292.4], [27, 292.8], [71, 296.2], [78, 296], [84, 295.6], [95, 295], [101, 294.6], [112, 294],
];

export function resample(width, minimum) {
  return Array.from({ length: 120 / width }, (_, index) => {
    const from = index * width;
    const values = irregularSamples.filter(([minute]) => minute >= from && minute < from + width).map(([, kelvins]) => kelvins);
    const enough = values.length >= minimum;
    return { from, to: from + width, count: values.length, mean: enough ? values.reduce((sum, value) => sum + value, 0) / values.length : null };
  });
}

/** Backlog in MB after an outage. Each station sends 200 B/s before compression over a 10 Mbit/s link. */
export function uplinkBacklog(stations, compression, outageMinutes) {
  const feed = stations * 200 / compression / 1e6;
  const spare = 1.25 - feed;
  const peak = feed * outageMinutes * 60;
  const drainSeconds = peak === 0 && spare >= 0 ? 0 : spare > 0 ? peak / spare : Infinity;
  const at = minute => minute <= outageMinutes ? feed * minute * 60 : Math.max(0, peak - spare * (minute - outageMinutes) * 60);
  return { feed, spare, peak, drainSeconds, at };
}
