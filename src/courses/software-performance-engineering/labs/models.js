export const stacks = {
  cpu: [
    { path: ['request', 'decode', 'tokenise'], weight: 50 },
    { path: ['request', 'decode'], weight: 10 },
    { path: ['request', 'lookup'], weight: 30 },
    { path: ['request', 'write'], weight: 10 },
  ],
  wait: [
    { path: ['request', 'socket', 'read'], weight: 65 },
    { path: ['request', 'socket'], weight: 10 },
    { path: ['request', 'pool'], weight: 25 },
  ],
};

// The x offset is cumulative event weight, with siblings placed in input order.
export function flameFrames(samples) {
  const root = { children: new Map() };
  for (const { path, weight } of samples) {
    let node = root;
    for (const name of path) {
      if (!node.children.has(name)) {
        node.children.set(name, { name, weight: 0, self: 0, children: new Map() });
      }
      node = node.children.get(name);
      node.weight += weight;
    }
    node.self += weight;
  }

  const frames = [];
  function visit(parent, path, depth, start) {
    for (const node of parent.children.values()) {
      const id = [...path, node.name].join(' → ');
      frames.push({ id, name: node.name, weight: node.weight, self: node.self, depth, start });
      visit(node, [...path, node.name], depth + 1, start);
      start += node.weight;
    }
  }

  visit(root, [], 0, 0);
  return frames;
}

// Each record contributes 1 KiB. A lookup is 1 KiB and rooted separately.
export function allocationSnapshot(cycles, bounded) {
  const allocated = 8 * cycles;
  const retainedByCache = bounded ? Math.min(4, 2 * cycles) : 2 * cycles;
  return { allocated, retainedByCache, live: retainedByCache + 1 };
}

function nearestRank(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * fraction) - 1];
}

// FIFO with one server. Arrivals are finite milliseconds in ascending order,
// and serviceTime(index) returns a positive finite duration in milliseconds.
// waitingSlots is a nonnegative integer for jobs that have yet to start.
// At zero slots, arrivals while the server is busy are rejected. A completion
// at the same time frees capacity first. Empty input has undefined percentiles.
export function simulateQueue({ arrivals, waitingSlots, serviceTime }) {
  const finishes = [];
  const jobs = [];
  let completed = 0;
  for (const [index, arrival] of arrivals.entries()) {
    while (completed < finishes.length && finishes[completed] <= arrival) completed++;
    if (finishes.length - completed > waitingSlots) {
      jobs.push({ arrival, rejected: true });
      continue;
    }
    const start = Math.max(arrival, finishes.at(-1) ?? arrival);
    const finish = start + serviceTime(index);
    finishes.push(finish);
    jobs.push({ arrival, start, finish, response: finish - arrival });
  }
  const responses = jobs.filter(job => !job.rejected).map(job => job.response);
  return {
    jobs, admitted: responses.length, rejected: arrivals.length - responses.length,
    p50: nearestRank(responses, 0.5), p95: nearestRank(responses, 0.95),
  };
}

// Single key with serial, instantaneous admission and a revision change at 3 ms.
export function replayCache({ ttl, invalidate }) {
  let entry;
  let stale = 0;
  let hits = 0;
  let latency = 0;
  const reads = [0, 2, 4, 6].map((at) => {
    const originRevision = at < 3 ? 1 : 2;
    if (invalidate && at === 4) entry = undefined;
    const hit = entry !== undefined && at - entry.at < ttl;
    if (!hit) entry = { at, revision: originRevision };
    const isStale = entry.revision !== originRevision;
    hits += Number(hit);
    stale += Number(isStale);
    const duration = hit ? 1 : 8;
    latency += duration;
    return { at, hit, revision: entry.revision, isStale, duration };
  });
  return { reads, hits, misses: reads.length - hits, stale, mean: latency / reads.length };
}
