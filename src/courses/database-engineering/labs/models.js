export const stations = ['A', 'B', 'C'];
export const observations = [
  { station: 'A', time: 60, temperature: 10 },
  { station: 'A', time: 180, temperature: 14 },
  { station: 'A', time: 480, temperature: 20 },
  { station: 'B', time: 180, temperature: null },
];

// `filterLater` moves the time test from ON to WHERE, which also removes the placeholder rows.
export function joinStations(join, cutoff, filterLater = false) {
  return stations.flatMap(station => {
    const matches = observations.filter(row => row.station === station && row.time >= cutoff);
    const temperatures = matches.map(row => row.temperature).filter(value => value !== null);
    if ((join === 'inner' || filterLater) && matches.length === 0) return [];
    return [{
      station,
      times: matches.map(row => row.time),
      rows: Math.max(matches.length, 1),
      measurements: temperatures.length,
      mean: temperatures.length === 0 ? null
        : temperatures.reduce((sum, value) => sum + value, 0) / temperatures.length,
    }];
  });
}

/** Rows of a left join that matches by station ID only, before and after WHERE tests the time. A station without readings gets a placeholder. */
export function filterAfterJoin(cutoff) {
  return stations.map(station => {
    const found = observations.filter(row => row.station === station);
    const rows = (found.length ? found : [{ station, time: null, temperature: null }]).map(row => ({ ...row, kept: row.time !== null && row.time >= cutoff }));
    return { station, rows, removed: rows.some(({ kept }) => kept) ? null : found.length ? 'early' : 'placeholder' };
  });
}

// Packed teaching tree. 200 entries per leaf, 100 children per internal page.
// A range starts at a leaf boundary and requests up to 400 consecutive entries.
export function indexWork(rows, query) {
  let pages = Math.ceil(rows / 200);
  const levels = [pages];
  while (pages > 1) {
    pages = Math.ceil(pages / 100);
    levels.unshift(pages);
  }
  const leafReads = query === 'range' ? Math.ceil(Math.min(rows, 400) / 200) : 1;
  return {
    levels,
    leafReads,
    treeVisits: levels.length - 1 + leafReads,
    runCandidates: 4,
    hashEligible: query === 'equality',
  };
}

// One simulated table, 100 rows per page, no timestamps or hardware timings.
// Costs represent simplified work, with a scan cost of one unit per page.
export function explainWork({ indexed, range, broad, stale }) {
  const tableRows = 1_000_000;
  const tablePages = tableRows / 100;
  const actualRows = broad ? 400_000 : 200;
  const estimatedRows = stale ? 10_000 : actualRows;
  const estimatedProbes = Math.min(estimatedRows, tablePages);
  const indexCost = 3 + 4 * estimatedProbes;
  const useIndex = indexed && range && indexCost < tablePages;
  const candidates = useIndex ? actualRows : tableRows;
  return {
    scan: useIndex ? 'Index Scan' : 'Seq Scan',
    condition: useIndex ? 'Index condition' : 'Filter',
    indexCost: indexed && range ? indexCost : null,
    scanCost: tablePages,
    estimatedRows,
    actualRows,
    candidates,
    estimatedCost: useIndex ? indexCost : tablePages,
  };
}

// Fixed schedule with both transactions reading before either writes.
// Commit order and abort victim are chosen for the lesson.
export function coverageHistory(mode) {
  const safe = mode === 'serializable';
  return [
    { event: 'Both stations begin reporting.', a: 'On', b: 'On', active: 2 },
    { event: 'T1 reads two reporting stations and plans to pause A.', a: 'On', b: 'On', active: 2 },
    { event: 'T2 reads the same count and plans to pause B.', a: 'On', b: 'On', active: 2 },
    { event: 'T1 and T2 update different rows. The writes are pending.', a: 'On (pending pause)', b: 'On (pending pause)', active: 2 },
    { event: 'T1 commits its change to A.', a: 'Off', b: 'On (pending pause)', active: 1 },
    safe
      ? { event: 'T2 is rejected with 40001 in this replay. Its change rolls back.', a: 'Off', b: 'On', active: 1 }
      : { event: 'T2 commits its change to B. Both are off, violating the coverage rule.', a: 'Off', b: 'Off', active: 0 },
    safe
      ? { event: 'T2 retries from a fresh snapshot, sees just one reporting station and declines the pause.', a: 'Off', b: 'On', active: 1 }
      : { event: 'A fresh transaction verifies that zero stations are reporting.', a: 'Off', b: 'Off', active: 0 },
  ];
}

export const points = [
  [0, 0], [1, 2], [2, 1], [3, 2], [4, 0], [5, 2], [6, 1], [7, 2], [8, 0],
];
const edges = [
  [1, 2], [0, 3], [0, 3, 4], [1, 2, 5], [2, 6],
  [3, 6, 7], [4, 5, 8], [5, 8], [6, 7],
];
export const landmarks = { west: [1, 1], central: [4, 1], east: [7, 1] };

// A single-layer, connected graph. Budget counts frontier expansions.
// Discovered candidates are ordered by squared Euclidean distance then ID.
export function searchNeighbors(location, budget) {
  const [x, y] = landmarks[location];
  const distances = points.map(([px, py]) => (px - x) ** 2 + (py - y) ** 2);
  const byDistance = (a, b) => distances[a] - distances[b] || a - b;
  const exact = points.map((_, index) => index).sort(byDistance).slice(0, 3);
  const discovered = new Set([0]);
  const frontier = [0];
  const expanded = [];
  while (expanded.length < budget && frontier.length > 0) {
    frontier.sort(byDistance);
    const next = frontier.shift();
    expanded.push(next);
    for (const neighbor of edges[next]) {
      if (discovered.has(neighbor)) continue;
      discovered.add(neighbor);
      frontier.push(neighbor);
    }
  }
  const found = [...discovered].sort(byDistance).slice(0, 3);
  return {
    exact,
    found,
    expanded,
    discovered: [...discovered],
    recall: found.filter(index => exact.includes(index)).length / exact.length,
  };
}

export const links = edges.flatMap((neighbors, from) => neighbors
  .filter(to => to > from).map(to => [from, to]));

/** Four sorted runs whose key spans overlap, as shares of the key space. The newest run comes first. */
export const sortedRuns = [
  { name: 'newest', from: 0.08, to: 0.86 },
  { name: 'run 2', from: 0.3, to: 0.97 },
  { name: 'run 3', from: 0.02, to: 0.72 },
  { name: 'oldest', from: 0.18, to: 0.92 },
];

const stationA = [[60, 10], [180, 14]];

// Trailing mean over station A's readings, with the third reading at `lastAt`.
// 'seconds' keeps readings from the last `span` seconds, both ends included. 'rows' keeps this row and the one before.
export function trailingMeans({ lastAt, frame, span }) {
  const rows = [...stationA, [lastAt, 20]].map(([time, temperature]) => ({ time, temperature }));
  return rows.map((row, index) => {
    const used = rows.filter((other, at) => at <= index && (frame === 'rows' ? at >= index - 1 : other.time >= row.time - span));
    return { ...row, from: frame === 'rows' ? used[0].time : row.time - span, used: used.map(({ time }) => time), mean: used.reduce((sum, { temperature }) => sum + temperature, 0) / used.length };
  });
}

// Two updates followed through memory, log and data file. T1 fills in station B's missing 11.5 °C.
// T2 changes station A's first reading from 10 to 12 °C. The numbers are log positions.
export const crashMoments = [
  'T1 changes B in memory',
  'T1 adds its commit record',
  'the log is flushed for T1',
  'T2 changes A in memory',
  'a checkpoint writes the page',
  'the log is flushed for T2’s commit',
];
export function crashState(moment, { replyEarly = false } = {}) {
  const log = [
    { at: 20, text: 'T1: B = 11.5', from: 0, durable: 2 },
    { at: 30, text: 'T1: commit', from: 1, durable: 2 },
    { at: 40, text: 'T2: A = 12', from: 3, durable: 4 },
    { at: 50, text: 'T2: commit', from: 5, durable: 5 },
  ].filter(({ from }) => moment >= from).map(record => ({ at: record.at, text: record.text, durable: moment >= record.durable }));
  const survives = at => log.some(record => record.at === at && record.durable);
  return {
    log,
    memory: { A: moment >= 3 ? 12 : 10, B: 11.5 },
    // The checkpoint can store T2's row early, because its log record is flushed first.
    file: { A: moment >= 4 ? 12 : 10, B: moment >= 4 ? 11.5 : null },
    told: { T1: moment >= (replyEarly ? 1 : 2), T2: moment >= 5 },
    // Readers after the restart see a change only if its commit record survived.
    restarted: { A: survives(50) ? 12 : 10, B: survives(30) ? 11.5 : null },
  };
}

/** Requests arrive every 10 ms, wait in order for a free connection and hold it for `hold` ms. */
export function poolSchedule({ size, hold, count = 12, every = 10 }) {
  const free = Array(size).fill(0);
  return Array.from({ length: count }, (_, index) => {
    const arrives = index * every;
    const connection = free.indexOf(Math.min(...free));
    const starts = Math.max(arrives, free[connection]);
    free[connection] = starts + hold;
    return { id: index + 1, arrives, connection, starts, ends: starts + hold, waits: starts - arrives };
  });
}

// One commit a second for ten seconds. `link` is the one-way delay and `replay` the time to apply one commit, both in seconds.
export function replicaState({ time, link, replay, acknowledge }) {
  let applied = 0;
  const commits = Array.from({ length: 10 }, (_, index) => {
    const made = index + 1;
    const received = made + link;
    applied = Math.max(applied, received) + replay;
    const told = { primary: made, received: received + link, applied: applied + link }[acknowledge];
    return { id: made, made: time >= made, received: time >= received, applied: time >= applied, told: time >= told };
  }).filter(({ made }) => made);
  const last = key => commits.filter(commit => commit[key]).at(-1)?.id ?? 0;
  return { commits, made: last('made'), received: last('received'), applied: last('applied'), told: last('told'), lost: Math.max(0, last('told') - last('received')) };
}

export const shardStations = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
// Writes per minute. Station A can be busier than the others, which send 10 each. The hash is a small teaching function.
export function shardLoad({ rule, shards, busy }) {
  const place = index => rule === 'time' ? shards - 1 : (index * 5 + 3) % 8 % shards;
  const load = Array.from({ length: shards }, () => []);
  shardStations.forEach((station, index) => load[place(index)].push({ station, writes: station === 'A' ? busy : 10 }));
  const totals = load.map(items => items.reduce((sum, { writes }) => sum + writes, 0));
  return { load, totals, total: totals.reduce((sum, value) => sum + value, 0), oneStation: rule === 'time' ? shards : 1, home: place(0) };
}

const slotsPerPage = 6;
// Three stations, one row each. Every minute replaces all three rows with new versions.
// A version stays needed while a snapshot from before its replacement is open.
export function versionPages({ minutes, reportFrom = null, vacuum }) {
  const slots = [];
  const put = version => {
    const free = slots.indexOf(null);
    if (free >= 0) slots[free] = version; else slots.push(version);
  };
  for (const station of ['A', 'B', 'C']) put({ station, born: 0, died: null });
  for (let minute = 1; minute <= minutes; minute += 1) {
    if (vacuum) slots.forEach((slot, index) => {
      if (slot && slot.died !== null && (reportFrom === null || minute - 1 < reportFrom || slot.died <= reportFrom)) slots[index] = null;
    });
    for (const station of ['A', 'B', 'C']) {
      slots.find(slot => slot?.station === station && slot.died === null).died = minute;
      put({ station, born: minute, died: null });
    }
  }
  const open = reportFrom !== null && minutes >= reportFrom;
  const state = slot => !slot ? 'free' : slot.died === null ? 'live' : open && slot.born <= reportFrom && slot.died > reportFrom ? 'read' : open && slot.died > reportFrom ? 'held' : 'dead';
  const filled = [...slots, ...Array((slotsPerPage - slots.length % slotsPerPage) % slotsPerPage).fill(null)];
  const pages = Array.from({ length: filled.length / slotsPerPage }, (_, page) => filled.slice(page * slotsPerPage, (page + 1) * slotsPerPage).map(slot => ({ ...slot, state: state(slot) })));
  const count = name => pages.flat().filter(slot => slot.state === name).length;
  return { pages, live: count('live'), read: count('read'), held: count('held'), dead: count('dead'), free: count('free') };
}

/** Sites in kilometres, stored in four index boxes. */
export const siteGroups = [
  [[-8, 6], [-6, 8], [-5, 4]],
  [[4, 4], [2, 3], [7, 7], [6, 2]],
  [[-7, -5], [-3, -2], [-5, -7]],
  [[3, -4], [8, -3], [5, -7]],
];
export const boxOf = points => ({ left: Math.min(...points.map(([x]) => x)), right: Math.max(...points.map(([x]) => x)), bottom: Math.min(...points.map(([, y]) => y)), top: Math.max(...points.map(([, y]) => y)) });
export function radiusSearch({ x, y, radius }) {
  const groups = siteGroups.map(points => {
    const box = boxOf(points);
    const opened = box.left <= x + radius && box.right >= x - radius && box.bottom <= y + radius && box.top >= y - radius;
    return { box, opened, sites: points.map(([px, py]) => {
      const distance = Math.hypot(px - x, py - y);
      const inSquare = opened && Math.abs(px - x) <= radius && Math.abs(py - y) <= radius;
      return { x: px, y: py, distance, state: !opened ? 'skipped' : !inSquare ? 'outside' : distance <= radius ? 'match' : 'corner' };
    }) };
  });
  const count = state => groups.flatMap(({ sites }) => sites).filter(site => site.state === state).length;
  return { groups, opened: groups.filter(({ opened }) => opened).length, matches: count('match'), corners: count('corner') };
}

/** Which groups are read because their own two minutes contain the wanted time, and which only because of a late row. */
export function blockRangeReasons({ late, from, length = 15 }) {
  const read = blockRanges({ late, from, length }).filter(range => range.read);
  const own = range => range.own <= from + length - 1 && range.own + 119 >= from;
  return { own: read.filter(own), late: read.filter(range => !own(range) && range.matches > 0), wasted: read.filter(range => range.matches === 0) };
}

// Six block ranges of 120 one-second rows. Each late upload puts one old row into one of the newest ranges.
export function blockRanges({ late, from, length = 15 }) {
  const lateSeconds = [40, 160, 280, 90, 20];
  return Array.from({ length: 6 }, (_, range) => {
    const own = range * 120;
    const old = range >= 6 - late ? lateSeconds[5 - range] : null;
    const min = old === null ? own : Math.min(own, old);
    const max = own + 119;
    const read = min <= from + length - 1 && max >= from;
    const matches = Math.max(0, Math.min(max, from + length - 1) - Math.max(own, from) + 1) + (old !== null && old >= from && old < from + length ? 1 : 0);
    return { range, own, old, min, max, read, matches };
  });
}
