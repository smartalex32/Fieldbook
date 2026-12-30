// All intervals use a logical clock in milliseconds. The replay performs no I/O.
export const scenarios = {
  baseline: 'Baseline',
  cpu: 'CPU work',
  memory: 'Memory pressure',
  network: 'Network delay',
  database: 'Database scan',
  dependency: 'Dependency error',
};

const readings = {
  north: { station: 'north', temperatureC: 18.4, ageSeconds: 30 },
  south: { station: 'south', temperatureC: 21.1, ageSeconds: 42 },
};

export const deadlineMs = 250;
export const freshnessSeconds = 60;
const slotDurationMs = 400;
const faultEvents = {
  cpu: 'encoding_work_high',
  memory: 'memory_pause',
  network: 'metadata_transport_wait',
  database: 'database_scan',
  dependency: 'metadata_failed',
};

export function nearestRank(values, fraction) {
  if (values.length === 0) return null;
  return [...values].sort((a, b) => a - b)[Math.ceil(values.length * fraction) - 1];
}

function faultAtSlot(scenario, slot, mitigated) {
  return (!mitigated || scenario === 'dependency') && slot % 5 === 0 ? scenario : 'baseline';
}

// This simulated sampler uses fixed-duration resource windows and no trace IDs.
// Join it to the request stream by resource identity and logical time.
export function sampleStationResources(scenario, mitigated = false) {
  return Array.from({ length: 100 }, (_, slot) => {
    const fault = faultAtSlot(scenario, slot, mitigated);
    const windowStartMs = slot * slotDurationMs;
    return {
      windowStartMs,
      windowEndMs: windowStartMs + slotDurationMs,
      resources: {
        'readings-api': {
          cpuTimeMs: fault === 'cpu' ? 210 : 10,
          gcPauseMs: fault === 'memory' ? 220 : 0,
          residentMiB: fault === 'memory' ? 480 : 96,
        },
        'readings-db': { rowsExamined: fault === 'database' ? 5000 : 1 },
        'metadata-client': { transportWaitMs: fault === 'dependency' ? 10 : fault === 'network' ? 220 : 20 },
        'station-metadata': { failedCalls: fault === 'dependency' ? 1 : 0 },
      },
    };
  });
}

export function meetsStationObjective(request, expectedStation) {
  const expected = readings[expectedStation];
  const reading = request.reading;
  return request.status === 200 && request.elapsedMs >= 0 && request.elapsedMs <= deadlineMs &&
    Boolean(expected && reading && reading.station === expectedStation &&
      reading.temperatureC === expected.temperatureC && Number.isFinite(reading.ageSeconds) &&
      reading.ageSeconds >= 0 && reading.ageSeconds <= freshnessSeconds);
}

export function replayRequest(scenario, requestIndex, mitigated = false) {
  const station = requestIndex % 2 === 0 ? 'north' : 'south';
  const traceId = (requestIndex + 1).toString(16).padStart(32, '0');
  const active = faultAtSlot(scenario, requestIndex, mitigated);
  const overlayUnavailable = active === 'dependency';
  const dependencyFailed = overlayUnavailable && !mitigated;
  const cpuMs = active === 'cpu' ? 210 : 10;
  const pauseMs = active === 'memory' ? 220 : 0;
  const residentMiB = active === 'memory' ? 480 : 96;
  const prepMs = cpuMs + pauseMs;
  const databaseMs = active === 'database' ? 260 : 40;
  const rowsExamined = active === 'database' ? 5000 : 1;
  const handlerMs = overlayUnavailable ? 10 : 40;
  const transportMs = overlayUnavailable ? 10 : active === 'network' ? 220 : 20;
  const metadataMs = handlerMs + transportMs;
  const branch = databaseMs > metadataMs ? 'database' : 'metadata';
  const elapsedMs = prepMs + Math.max(databaseMs, metadataMs) + 10;
  const spans = [
    { key: 'api', label: 'Reading API', parent: null, start: 0, duration: elapsedMs },
    { key: 'prepare', label: 'Prepare reading', parent: 'api', start: 0, duration: prepMs },
    { key: 'database', label: 'Database read', parent: 'api', start: prepMs, duration: databaseMs },
    { key: 'metadata', label: 'Metadata client', parent: 'api', start: prepMs, duration: metadataMs },
    { key: 'handler', label: 'Metadata handler', parent: 'metadata', start: prepMs + transportMs / 2, duration: handlerMs },
    { key: 'finish', label: 'Return reading', parent: 'api', start: elapsedMs - 10, duration: 10 },
  ].map((span, index) => ({ ...span, spanId: (index + 1).toString(16).padStart(16, '0') }));
  const degraded = overlayUnavailable && mitigated;
  const eventSpan = { cpu: 'prepare', memory: 'prepare', network: 'metadata', database: 'database', dependency: 'handler' }[active] ?? 'api';
  function logEvent(key, eventName, severity) {
    const span = spans.find(candidate => candidate.key === key);
    return {
      traceId, spanId: span.spanId, eventName, severity,
      service: key === 'handler' ? 'station-metadata' : 'readings-api',
      timestampMs: requestIndex * slotDurationMs + span.start + span.duration,
    };
  }
  const severity = overlayUnavailable ? 'ERROR' : active === 'baseline' ? 'INFO' : 'WARN';
  const events = [logEvent(eventSpan, faultEvents[active] ?? 'reading_returned', severity)];
  if (degraded) events.push(logEvent('api', 'overlay_unavailable', 'WARN'));
  const status = dependencyFailed ? 503 : 200;
  const reading = dependencyFailed ? null : readings[station];
  return {
    traceId, station, startMs: requestIndex * slotDurationMs, elapsedMs, status, reading, spans,
    degraded,
    criticalPath: ['prepare', branch, 'finish'],
    evidence: { cpuMs, pauseMs, residentMiB, rowsExamined, databaseMs, transportMs, handlerMs },
    events, event: events.at(-1),
  };
}

export function isCriticalSpan(trace, key) {
  return key === 'api' || trace.criticalPath.includes(key === 'handler' ? 'metadata' : key);
}

export function replay(scenario, mitigated = false) {
  const requests = Array.from({ length: 100 }, (_, index) => replayRequest(scenario, index, mitigated));
  const good = requests.filter((request, index) => meetsStationObjective(request, index % 2 === 0 ? 'north' : 'south')).length;
  return {
    eligible: requests.length,
    good,
    errors: requests.filter(request => request.status >= 500).length,
    late: requests.filter(request => request.elapsedMs > deadlineMs).length,
    degraded: requests.filter(request => request.degraded).length,
    p95Ms: nearestRank(requests.map(request => request.elapsedMs), 0.95),
    requests,
  };
}
