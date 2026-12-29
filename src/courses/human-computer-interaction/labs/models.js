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

/** Chance that at least one of `sessions` independent sessions shows an issue that appears with probability `p` in each. */
export const discoveryChance = (p, sessions) => 1 - (1 - p) ** sessions;

const spread = (index, step) => (index * step) % 1;

/**
 * Marks of one visual search display. The target is a filled triangle. With `kind` 'shape' every other mark is a circle.
 * With 'both' the others are outlined triangles and filled circles, so neither feature is enough on its own.
 */
export function searchDisplay(kind, count, trial) {
  const present = spread(trial + 1, 0.618) < 0.5;
  const target = Math.floor(spread(trial + 1, 0.382) * count);
  return Array.from({ length: count }, (_, index) => {
    if (present && index === target) return { triangle: true, filled: true, target: true };
    if (kind === 'shape') return { triangle: false, filled: (index + trial) % 2 === 0 };
    const triangle = (index * 7 + trial) % 2 === 0;
    return { triangle, filled: !triangle };
  });
}

/** Times are minutes after 09:00. The station fell silent after its reading from 08:58. */
export const firstView = { now: 1, observed: -2 };

/** One press of Refresh, a minute after the last one. Only a sending station puts a newer reading into the store. */
export const refresh = ({ now, observed }, sending) => ({ now: now + 1, observed: sending ? now + 1 : observed });

/** 2.5.8 for equal square buttons in a row. Circles of 24 px on the button centres may touch, but not overlap. */
export function targetSize(size, gap) {
  return size >= 24 ? 'size' : size + gap >= 24 ? 'spacing' : 'close';
}

/** A chance as a whole percentage that never turns a possible outcome into a certain or an impossible one. */
export function chanceText(chance) {
  const whole = Math.round(100 * chance);
  return whole === 100 && chance < 1 ? 'over 99%' : whole === 0 && chance > 0 ? 'under 1%' : whole + '%';
}

/** Lines of the menu tree as they are drawn: every top-level entry, plus the children of each entry on the current path. */
export function menuLines(tree, path) {
  const lines = [];
  const walk = (nodes, depth, parentOpen) => {
    for (const node of nodes) {
      const open = parentOpen && path[depth] === node;
      lines.push({ label: node.label, depth, open, current: open && depth === path.length - 1, destination: node.destination });
      if (open && node.children) walk(node.children, depth + 1, true);
    }
  };
  walk(tree.children, 0, true);
  return lines;
}

/** Text sizes of a station card, from the exception down to the source. Equal sizes give no order. */
export const cardStyles = {
  plain: { status: 13, name: 13, age: 13, source: 13, strong: ['status', 'name', 'age', 'source'], loud: [] },
  structured: { status: 18, name: 14, age: 14, source: 13, strong: ['status', 'name'], loud: ['status'] },
  shouting: { status: 18, name: 18, age: 18, source: 18, strong: ['status', 'name', 'age', 'source'], loud: ['status', 'name', 'age', 'source'] },
};

/** How many pieces of text on `cards` cards share the strongest look, taking stale cards as the only exceptions. */
export function strongestItems(style, ages) {
  if (style !== 'structured') return ages.length * 4;
  return ages.filter(age => freshness(age) !== 'Current').length;
}

/** Distance a pointer has covered at `time` after it starts, for a smooth reach that takes `movement` milliseconds. */
export function pointerAt(time, distance, movement) {
  const part = Math.min(1, Math.max(0, time / movement));
  return distance * (10 * part ** 3 - 15 * part ** 4 + 6 * part ** 5);
}

/** Example colours for one badge in two themes. The dark theme keeps the role name and changes its value. */
export const paints = { 'amber-700': '#8b5600', 'amber-500': '#b87a00', 'amber-300': '#f6bd41' };
export const themeTokens = {
  light: { surface: '#fdf3de', text: paints['amber-700'] },
  dark: { surface: '#2a2212', text: paints['amber-300'] },
};

/** Pixels of a fixed-width page that a window cannot show. A page that reflows always fits. */
export const cutOff = (windowWidth, contentWidth, reflows) => reflows ? 0 : Math.max(0, contentWidth - windowWidth);

/** Next screen of the clickable prototype. Without an error path, an empty form is reported as saved. */
export function prototypeStep(screen, action, hasNote, errorPath) {
  if (action === 'open') return 'station';
  if (action === 'handoff') return 'form';
  if (action === 'submit') return hasNote || !errorPath ? 'saved' : 'error';
  return 'overview';
}

/** CIE lightness of an sRGB colour, from 0 for black to 100 for white. */
export function lightness(hex) {
  const y = luminance(hex);
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
}

/** Ten colours per scale. The sequential scale samples viridis. The rainbow runs from blue to red at full saturation. */
export const colourRamps = {
  sequential: ['#440154', '#482878', '#3e4989', '#31688e', '#26828e', '#1f9e89', '#35b779', '#6ece58', '#b5de2b', '#fde725'],
  diverging: ['#2166ac', '#4393c3', '#92c5de', '#d1e5f0', '#eef3f6', '#f9efe9', '#fddbc7', '#f4a582', '#d6604d', '#b2182b'],
  rainbow: ['#0000ff', '#0071ff', '#00e3ff', '#00ffaa', '#00ff39', '#39ff00', '#aaff00', '#ffe300', '#ff7100', '#ff0000'],
};

/** How often a scale switches between getting lighter and getting darker. */
export function reversals(colours) {
  const steps = colours.slice(1).map((colour, index) => Math.sign(lightness(colour) - lightness(colours[index])));
  return steps.slice(1).filter((step, index) => step !== steps[index]).length;
}

/** Example wind field in m/s, 12 columns by 8 rows. The feed of three cells is down. */
export const windField = Array.from({ length: 8 }, (_, row) => Array.from({ length: 12 }, (_, column) => {
  if ((row === 2 && (column === 7 || column === 8)) || (row === 3 && column === 8)) return null;
  const calm = Math.hypot(column - 3, row - 5);
  return Math.min(19, Math.max(0, calm * 2.1 + (column - 3) * 0.35));
}));

/** Example wind readings, one per minute, with one short gust. */
export const gust = [9, 10, 9, 11, 10, 9, 10, 18, 10, 9, 10, 11, 10, 9, 10];

/** Mean, lowest and highest value of each block of `size` readings. */
export function windowMeans(values, size) {
  return Array.from({ length: Math.ceil(values.length / size) }, (_, index) => {
    const block = values.slice(index * size, (index + 1) * size);
    return { mean: block.reduce((sum, value) => sum + value, 0) / block.length, low: Math.min(...block), high: Math.max(...block) };
  });
}

/** Example wind that hovers around an alarm limit of 15 m/s. */
export const chatter = [12.6, 13.4, 14.4, 15.4, 14.6, 15.6, 14.4, 15.9, 14.7, 16.1, 14.5, 15.5, 14.2, 13.8, 13.1, 12.7].map((value, index) => [index, value]);

/** Alarm state after each reading. It is raised above `limit` and cleared at or below `limit - deadband`. */
export function onsets(values, limit, deadband) {
  let on = false;
  let count = 0;
  const states = values.map(value => {
    if (!on && value > limit) { on = true; count += 1; } else if (on && value <= limit - deadband) on = false;
    return on;
  });
  return { states, count };
}

/** Example completion times in seconds of four operators who tried both prototypes. */
export const paired = [{ a: 34, b: 36 }, { a: 40, b: 38 }, { a: 42, b: 38 }, { a: 44, b: 36 }];

/** Two values shown with one encoding. The task is to say how many times as large the second one is, and the slider in steps of 0.1 can reach every ratio. */
export const guessPairs = [[4, 12], [10, 15], [12, 6], [5, 20], [10, 12], [20, 4], [6, 15], [18, 9]];

/** Size of an estimate's error relative to the true ratio, in percent. */
export const ratioError = (guess, [first, second]) => Math.abs(guess - second / first) / (second / first) * 100;

/** Live view after `minute` minutes. The station sends every minute until it falls silent after `lastSent`. */
export function streamView(minute, lastSent, pausedAt) {
  const observed = Math.min(minute, lastSent);
  const shown = pausedAt === null ? observed : Math.min(pausedAt, observed);
  return { now: minute, observed, age: (minute - observed) * 60, status: freshness((minute - observed) * 60), trendEnd: shown, waiting: observed - shown };
}

/** Station ages on the replay screen at a given second. North 07 is silent, so its age passes 120 s during the replay. */
export function replayAges(second) {
  return [{ id: 'North 07', age: 75 + second }, { id: 'East 04', age: second % 30 }, { id: 'West 02', age: (second + 12) % 40 }];
}

/** Page positions for the sticky-panel lab. Each control is 36 px high. The browser scrolls just far enough to show the focused one. */
export const pageControls = [['Station', 20], ['Note', 80], ['Priority', 140], ['Preview', 200], ['Submit', 260]];
export function focusView(index, windowHeight, panel, padding) {
  let scroll = 0;
  for (const [, top] of pageControls.slice(0, index + 1)) {
    const lowest = windowHeight - (padding ? panel : 0);
    if (top + 36 + 8 - scroll > lowest) scroll = top + 36 + 8 - lowest;
    if (top - 8 - scroll < 0) scroll = Math.max(0, top - 8);
  }
  const y = pageControls[index][1] - scroll;
  const visible = Math.max(0, Math.min(36, windowHeight - panel - y));
  return { scroll, y, visible };
}

/** Grey with the same luminance as a colour. */
export function greyOf(hex) {
  const y = luminance(hex);
  const channel = Math.round(255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055));
  return '#' + channel.toString(16).padStart(2, '0').repeat(3);
}

export const stationFilters = {
  all: { label: 'All stations', test: () => true },
  stale: { label: 'Stale only', test: row => freshness(row.age) === 'Stale' },
  windy: { label: 'Wind above 20 m/s', test: row => row.wind !== null && row.wind > 20 },
};

/** Rows by age. A station without a time stays at the end in both directions, because it has no age. */
export const sortByAge = (rows, direction) => [...rows].sort((a, b) => a.age === null ? 1 : b.age === null ? -1 : direction === 'ascending' ? a.age - b.age : b.age - a.age);

/** Example wind at North 07 in m/s for each minute after 09:00. */
export const streamWind = minute => [11, 12, 11, 13, 12, 14, 13, 15, 14, 16, 15, 17, 16][minute];

/** Right answers to the three questions of the freeze probe. */
export function probeAnswers(second) {
  const [{ age }] = replayAges(second);
  const support = state => state === 'Current' ? 'yes' : 'no';
  return { seen: age <= 95 ? 'a' : age <= 115 ? 'b' : 'c', meaning: support(freshness(age)), soon: support(freshness(age + 30)) };
}
