// Geometry uses one CSS-pixel axis. Coefficients are illustrative milliseconds.
export function targetModel(distance, width, choices) {
  const difficulty = Math.log2(1 + distance / width);
  const entropy = Math.log2(choices);
  return { difficulty, movement: 70 + 100 * difficulty, entropy, choice: 180 + 120 * entropy };
}

function luminance(hex) {
  const weights = [0.2126, 0.7152, 0.0722];
  return weights.reduce((total, weight, index) => {
    const channel = Number.parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255;
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return total + weight * linear;
  }, 0);
}

// Inputs are opaque six-digit sRGB hex colours. Classify before rounding.
export function contrastRatio(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function freshness(ageSeconds) {
  if (!Number.isFinite(ageSeconds) || ageSeconds < 0) return 'Unknown';
  return ageSeconds > 120 ? 'Stale' : 'Current';
}

export function handoffErrors(station, note) {
  const name = station.trim();
  let stationError = '';
  if (!name) stationError = 'Enter the station identifier.';
  else if (!stationRows.some(({ id }) => id === name)) stationError = 'Enter a station from the exercise.';
  return {
    station: stationError,
    note: note.trim() ? '' : 'Enter a handoff note.',
  };
}

export const stationRows = [
  { id: 'North 07', age: 180, time: '09:01', wind: 12, temp: 14.2, channel: 'N7-A' },
  { id: 'East 04', age: 120, time: '09:02', wind: 11, temp: 14.6, channel: 'E4-A' },
  { id: 'West 02', age: 40, time: '09:03:20', wind: 8, temp: 15.0, channel: 'W2-B' },
  { id: 'South 01', age: null, time: null, wind: null, temp: null, channel: 'S1-A' },
];

export const navTrees = {
  system: {
    label: 'System terms',
    children: [
      { label: 'Assets', children: [{ label: 'Acquisition', children: [{ label: 'Last report time', destination: 'report' }] }] },
      { label: 'Documents', children: [{ label: 'Shift handoff', destination: 'handoff' }] },
      { label: 'Streams', children: [{ label: 'Wind trend', destination: 'trend' }] },
    ],
  },
  tasks: {
    label: 'Task terms',
    children: [
      { label: 'Stations', children: [{ label: 'Last report time', destination: 'report' }] },
      { label: 'Handoffs', children: [{ label: 'Shift handoff', destination: 'handoff' }] },
      { label: 'Trends', children: [{ label: 'Wind trend', destination: 'trend' }] },
    ],
  },
};

export const forecastMean = 12;
export const forecastDeviation = 3;
// Rounded standard-normal midpoint quantiles for 20 equal-mass bins.
const midpointZ = [-1.960, -1.440, -1.150, -0.935, -0.755, -0.598, -0.454, -0.319, -0.189, -0.063,
  0.063, 0.189, 0.319, 0.454, 0.598, 0.755, 0.935, 1.150, 1.440, 1.960];
export const forecastDots = midpointZ.map(z => forecastMean + forecastDeviation * z);

// Abramowitz and Stegun 26.2.17; absolute CDF error below 7.5e-8.
export function exceedance(threshold) {
  const z = (threshold - forecastMean) / forecastDeviation;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const density = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const upper = density * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 +
    t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? upper : 1 - upper;
}

// An already-recorded 60 s fixture. Repeats share the same station, response and incident key.
export const alarmEvents = Array.from({ length: 40 }, (_, index) => {
  const second = index + 1;
  if (index >= 9 && index < 19) {
    return { second, key: 'north-outage', title: 'North 07 feed outage', action: 'Check last observation and file a handoff',
      priority: 'High', response: 'Before the handoff in 45 s' };
  }
  if (index === 25) {
    return { second, key: 'south-clock', title: 'South 01 clock unknown', action: 'Check clock synchronisation',
      priority: 'Medium', response: 'Before the next review in 5 min' };
  }
  return { second, key: 'sync', title: 'Refresh job completed' };
});

export function alarmQueue(events) {
  const queue = new Map();
  for (const event of events) {
    if (event.action) {
      const first = queue.get(event.key);
      queue.set(event.key, {
        ...event, second: first?.second ?? event.second, repeats: (first?.repeats ?? 0) + 1,
      });
    }
  }
  return [...queue.values()];
}

export function susScore(responses) {
  if (responses.length !== 10 || responses.some(value => !Number.isInteger(value) || value < 1 || value > 5)) {
    throw new RangeError('SUS requires ten integer responses from 1 to 5.');
  }
  return responses.reduce((total, value, index) => total + (index % 2 === 0 ? value - 1 : 5 - value), 0) * 2.5;
}

export const pilot = {
  a: [
    { time: 32, result: 'Unassisted', sus: [4,2,4,2,4,2,4,2,4,2] },
    { time: 42, result: 'Unassisted', sus: [3,2,4,3,4,2,3,2,3,3] },
    { time: 25, result: 'Wrong station', sus: [4,2,4,2,4,2,4,2,4,2] },
    { time: 60, result: 'Timed out', sus: [2,4,3,4,3,3,2,4,2,4] },
  ],
  b: [
    { time: 27, result: 'Unassisted', sus: [4,2,5,2,4,1,4,2,4,2] },
    { time: 36, result: 'Unassisted', sus: [4,2,4,2,4,2,4,2,4,2] },
    { time: 49, result: 'Unassisted', sus: [4,3,4,2,4,2,3,2,4,3] },
    { time: 60, result: 'Assisted', sus: [3,3,3,3,3,3,3,3,3,3] },
  ],
};

export function studySummary(attempts, cutoff) {
  const times = attempts.filter(attempt => attempt.result === 'Unassisted')
    .map(attempt => attempt.time).sort((a, b) => a - b);
  const middle = (times.length - 1) / 2;
  return {
    attempts: attempts.length,
    successes: times.length,
    timely: times.filter(time => time <= cutoff).length,
    median: times.length ? (times[Math.floor(middle)] + times[Math.ceil(middle)]) / 2 : null,
    meanSus: attempts.length ? attempts.reduce((sum, attempt) => sum + susScore(attempt.sus), 0) / attempts.length : null,
  };
}
