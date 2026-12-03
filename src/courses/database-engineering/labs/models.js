const stations = ['A', 'B', 'C'];
const observations = [
  { station: 'A', time: 60, temperature: 10 },
  { station: 'A', time: 180, temperature: 14 },
  { station: 'A', time: 480, temperature: 20 },
  { station: 'B', time: 180, temperature: null },
];

export function joinStations(join, cutoff) {
  return stations.flatMap(station => {
    const matches = observations.filter(row => row.station === station && row.time >= cutoff);
    const temperatures = matches.map(row => row.temperature).filter(value => value !== null);
    if (join === 'inner' && matches.length === 0) return [];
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
