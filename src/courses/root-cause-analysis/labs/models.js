export const events = [
  { id: 'A', label: 'Ingress', time: 12, evidence: 'T12 · Request accepted at ingress' },
  { id: 'B', label: 'Worker lookup', time: 16, evidence: 'W27 · Cache lookup logged' },
  { id: 'C', label: 'Report receipt', time: 31, evidence: 'R31 · Sink receives report' },
];

export function interval(time, bound) {
  return [time - bound, time + bound];
}

export function orderRelation(first, second) {
  if (first[1] < second[0]) return 'First strictly precedes second';
  if (second[1] < first[0]) return 'Second strictly precedes first';
  if (first[1] === second[0] && second[1] === first[0]) return 'Times coincide';
  if (first[1] === second[0]) return 'First precedes or coincides with second';
  if (second[1] === first[0]) return 'Second precedes or coincides with first';
  return 'Both orders and coincidence are possible';
}

export const faultModels = {
  report: {
    label: 'Report deadline',
    expression: '(Q AND R) OR C',
    names: { Q: 'Primary queue blocked', R: 'Standby unavailable', C: 'Invalid configuration' },
    active: ({ Q, R, C }) => (Q && R) || C,
    detail: ({ Q, R, C }) => [['Blocked queue and unavailable standby', Q && R], ['Invalid configuration', C]],
  },
  shared: {
    label: 'Shared dependency',
    expression: '(A OR C) AND (B OR C)',
    names: { A: 'Primary local fault', B: 'Standby local fault', C: 'Shared dependency unavailable' },
    active: ({ A, B, C }) => (A || C) && (B || C),
    detail: ({ A, B, C }) => [['Primary failure', A || C], ['Standby failure', B || C]],
  },
};

export function minimalSets(model) {
  const keys = Object.keys(model.names);
  const candidates = Array.from({ length: 2 ** keys.length }, (_, mask) =>
    keys.filter((_, index) => mask & (1 << index)));
  const active = candidates.filter(set => model.active(Object.fromEntries(keys.map(key => [key, set.includes(key)]))));
  return active.filter(set => !active.some(other => other.length < set.length && other.every(key => set.includes(key))));
}

export const stationSamples = [
  { id: 'C14-A', station: 'A', date: '2030-01-17', raw: '23', value: 23 },
  { id: 'C14-B', station: 'B', date: '2030-01-17', raw: '31', value: 31 },
];

export function reportReplay(samples, stationAware) {
  const cache = new Map();
  return samples.map(sample => {
    const { date, station, value } = sample;
    const key = stationAware ? date + '/' + station : date;
    const hit = cache.has(key);
    if (!hit) cache.set(key, { value, source: station });
    const payload = cache.get(key);
    return { station, key, input: value, hit, output: payload.value, source: payload.source };
  });
}

export const replaySteps = [
  {
    title: 'both changes', id: 'RUN-4', parser: 'P4', key: 'K1',
    prediction: 'The altered parser and the shared cache key can each predict B = 23 in this sequence.',
    finding: 'The discrepancy reproduces. The lookup trace shows B receives a payload filled by A.',
  },
  {
    title: 'the samples', id: 'C14',
    prediction: 'The missing-source account predicts that an accepted B input is absent.',
    finding: 'Both required inputs are present in the saved samples. The missing-source prediction is contradicted for this run.',
  },
  {
    title: 'old build', id: 'RUN-3', parser: 'P3', key: 'K2',
    prediction: 'The prior parser and station-aware key are expected to preserve each accepted station value.',
    finding: 'Each input yields its expected reading. Use this run, with the same inputs, as the parser-only control.',
  },
  {
    title: 'new parser only', id: 'RUN-P', parser: 'P4', key: 'K2',
    prediction: 'The parser-only account predicts B = 23 with the changed parser and the previous station-aware key.',
    finding: 'The parser-only build preserves both readings. The parser-only prediction is contradicted for these samples.',
  },
  {
    title: 'key repaired', id: 'RUN-K', parser: 'P4', key: 'K2',
    prediction: 'Reinstating station identity in the key while holding parser and inputs fixed predicts distinct payloads.',
    finding: 'Both expected values return. RUN-K has the same settings as RUN-P. Against RUN-3 only the parser differs, and against RUN-4 only the key differs. Together with the original hit trace, the replay supports cross-station cache reuse.',
  },
];

export function parseStationReading(raw, parser) {
  const value = parser === 'P4' ? raw.trim() : raw;
  if (!/^[0-9]+$/.test(value)) throw new RangeError('Expected a nonnegative integer station reading.');
  return Number(value);
}

export function replayBuild(samples, { parser, key }) {
  const parsed = samples.map(sample => ({ ...sample, value: parseStationReading(sample.raw, parser) }));
  return reportReplay(parsed, key === 'K2').map((row, index) => ({ ...row, record: parsed[index].id, raw: parsed[index].raw }));
}

export const baseline = { id: 'F0', label: 'Baseline', failures: 24, runs: 1200, matched: true };
export const followUps = {
  matched: { id: 'F1', label: 'Matched follow-up', failures: 6, runs: 1200, matched: true },
  short: { id: 'F2', label: 'Short window', failures: 0, runs: 180, matched: true },
  changed: { id: 'F3', label: 'Changed workload', failures: 3, runs: 1200, matched: false },
  repeated: { id: 'F4', label: 'Recurring failures', failures: 14, runs: 1200, matched: true },
};

export const failureRate = sample => 100 * sample.failures / sample.runs;

export function effectiveness(sample, ceiling, required = 1200) {
  const reasons = [];
  if (!sample.matched) reasons.push('Workload does not match the baseline');
  if (sample.runs < required) reasons.push('Observation window has too few eligible runs');
  if (failureRate(sample) > ceiling) reasons.push('Observed failure rate exceeds the ceiling');
  return { rate: failureRate(sample), reasons, passes: reasons.length === 0 };
}

export const requestGroups = { old: { fast: 40, slow: 80 }, new: { fast: 44, slow: 84 } };

/** Mean latency in milliseconds when `slowShare` of the requests are in the slow group. */
export function mixedMean({ fast, slow }, slowShare) {
  return (1 - slowShare) * fast + slowShare * slow;
}

/** Queue length each minute. A worker that is allowed finishes `perWorker` jobs a minute, and never more than are waiting. */
export function queueRun({ start = 5, arrivals = 4, workers = 0, perWorker = 2, minutes = 10 }) {
  const lengths = [start];
  let completed = 0;
  for (let minute = 0; minute < minutes; minute++) {
    const waiting = lengths.at(-1) + arrivals;
    const done = Math.min(waiting, workers * perWorker);
    completed += done;
    lengths.push(waiting - done);
  }
  return { lengths, arrived: arrivals * minutes, completed, ending: lengths.at(-1) };
}
