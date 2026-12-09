export const events = [
  { id: 'A', label: 'Ingress', time: 12, evidence: 'Request accepted at ingress' },
  { id: 'B', label: 'Worker lookup', time: 16, evidence: 'Cache lookup logged' },
  { id: 'C', label: 'Report receipt', time: 31, evidence: 'Sink receives report' },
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

export const stationSamples = [{ station: 'A', date: '2030-01-17', value: 23 }, { station: 'B', date: '2030-01-17', value: 31 }];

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
    title: 'Combined build', stationAware: false, showReport: true,
    prediction: 'The altered parser and the shared cache key can each predict B = 23 in this sequence.',
    finding: 'The discrepancy reproduces. The lookup trace shows B receives a payload filled by A.',
  },
  {
    title: 'Source inventory', showReport: false,
    prediction: 'The missing-source account predicts that an accepted B input is absent.',
    finding: 'Both required inputs are present in the retained fixture. The missing-source prediction is contradicted for this run.',
  },
  {
    title: 'Parser-only build', stationAware: true, showReport: true,
    prediction: 'The parser-only account predicts B = 23 with the changed parser and the previous station-aware key.',
    finding: 'The parser-only build preserves both readings. The parser-only prediction is contradicted in the fixture.',
  },
  {
    title: 'Restore station-aware key', stationAware: true, showReport: true,
    prediction: 'Reinstating station identity in the key while holding parser and inputs fixed predicts distinct payloads.',
    finding: 'Both expected values return. Together with the original hit trace, the replay supports cross-station cache reuse.',
  },
];

export const baseline = { label: 'Baseline', failures: 24, runs: 1200, matched: true };
export const followUps = {
  matched: { label: 'Matched follow-up', failures: 6, runs: 1200, matched: true },
  short: { label: 'Short window', failures: 0, runs: 180, matched: true },
  changed: { label: 'Changed workload', failures: 3, runs: 1200, matched: false },
  repeated: { label: 'Recurring failures', failures: 14, runs: 1200, matched: true },
};

export const failureRate = sample => 100 * sample.failures / sample.runs;

export function effectiveness(sample, ceiling, required = 1200) {
  const reasons = [];
  if (!sample.matched) reasons.push('Workload does not match the baseline');
  if (sample.runs < required) reasons.push('Observation window has too few eligible runs');
  if (failureRate(sample) > ceiling) reasons.push('Observed failure rate exceeds the ceiling');
  return { rate: failureRate(sample), reasons, passes: reasons.length === 0 };
}
