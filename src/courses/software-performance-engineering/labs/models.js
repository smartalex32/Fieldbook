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

export function nearestRank(values, fraction) {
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

/** The sentence under the cache lab. What the change does depends on whether an entry is still usable at 3 ms. */
export function cacheResult({ ttl, invalidate }) {
  const { reads, misses, stale } = replayCache({ ttl, invalidate });
  if (stale) return `${stale} ${stale === 1 ? 'read gets' : 'reads get'} the old value after the change. The cache still trusts its entry.`;
  if (ttl === 0) return 'No entry may be used again, so every read goes to the database.';
  const filled = reads.filter(({ at, hit }) => at < 3 && !hit).at(-1).at;
  if (filled + ttl <= 3) return `The entry has expired before the change, so there is nothing old to read. ${misses} of 4 reads go to the database.`;
  if (!invalidate) return `The entry has expired before the first read after the change. That depends on the timing. ${misses} of 4 reads go to the database.`;
  const extra = misses - replayCache({ ttl, invalidate: false }).misses;
  return `The change clears the entry, so the next read fetches the new value. ${extra ? 'This costs one more miss.' : 'With this time to live it costs no extra miss.'}`;
}

/** Repeatable pseudo-random numbers in [0, 1), so that a picture and its caption always agree. */
export function randomFrom(seed) {
  let state = seed;
  return () => {
    state = state + 0x6D2B79F5 | 0;
    let mixed = Math.imul(state ^ state >>> 15, state | 1);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, mixed | 61);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}

// One worker, first come first served, all requests admitted. Times are in milliseconds.
// Gaps between arrivals vary at random. 'varied' service also varies, with the same mean of 10 ms.
export function simulateLoad({ rate, varied = true, seconds = 20, seed = 7, service = 10 }) {
  const random = randomFrom(seed);
  const draw = mean => -Math.log(1 - random()) * mean;
  const jobs = [];
  let [arrival, free, busy] = [0, 0, 0];
  for (;;) {
    arrival += draw(1000 / rate);
    const length = varied ? draw(service) : service;
    if (arrival >= seconds * 1000) break;
    const start = Math.max(arrival, free);
    free = start + length;
    busy += Math.max(0, Math.min(free, seconds * 1000) - Math.min(start, seconds * 1000));
    jobs.push({ arrival, start, finish: free, response: free - arrival });
  }
  const responses = jobs.map(job => job.response);
  const sampled = [];
  for (let at = 0, [came, left] = [0, 0]; at <= seconds * 1000; at += 100) {
    while (came < jobs.length && jobs[came].arrival <= at) came += 1;
    while (left < jobs.length && jobs[left].finish <= at) left += 1;
    sampled.push([at / 1000, came - left]);
  }
  return {
    jobs, sampled, busy: busy / (seconds * 1000), left: jobs.filter(job => job.finish > seconds * 1000).length,
    p50: nearestRank(responses, 0.5), p95: nearestRank(responses, 0.95), p99: nearestRank(responses, 0.99),
    mean: responses.reduce((sum, value) => sum + value, 0) / responses.length,
  };
}

/** Walks a matrix and counts the cache lines fetched. The cache keeps the lines used last. */
export function walkMatrix({ order, rows = 8, columns = 8, lineValues = 8, slots = 2, steps = rows * columns }) {
  let kept = [];
  let fetched = 0;
  const visits = Array.from({ length: Math.min(steps, rows * columns) }, (_, index) => {
    const [row, column] = order === 'row' ? [Math.floor(index / columns), index % columns] : [index % rows, Math.floor(index / rows)];
    const line = Math.floor((row * columns + column) / lineValues);
    const hit = kept.includes(line);
    if (!hit) fetched += 1;
    kept = [...kept.filter(other => other !== line), line].slice(-slots);
    return { row, column, line, hit };
  });
  return { visits, kept, fetched };
}

/** Time to send a payload as it is, or compressed. Encoding, transfer and decoding follow one another. Sizes in kB, rate in MB/s, times in ms. */
export function compareCodec({ size, ratio, rate, codec }) {
  const plain = size / rate;
  const transfer = size * ratio / rate;
  // Codec speed is given in ms for each MB of original data, split 3 to 1 between encoding and decoding.
  const work = codec * size / 1000;
  return { plain, encode: work * 0.75, transfer, decode: work * 0.25, total: work + transfer, breakEven: 1000 * (1 - ratio) / codec };
}

// One callback occupies the loop for `work` ms, cut into equal pieces. A press waits for the piece that is running.
export const presses = [13, 58, 103, 148, 193];
export function eventLoop({ work, pieces, start = 20 }) {
  const tasks = [];
  let [now, done, next] = [0, 0, 0];
  const piece = work / pieces;
  while (done < pieces || next < presses.length) {
    const pressReady = next < presses.length && presses[next] <= now;
    const workReady = done < pieces && work > 0 && now >= start;
    if (pressReady) {
      tasks.push({ kind: 'press', from: now, to: now + 5, pressed: presses[next] });
      now += 5;
      next += 1;
    } else if (workReady) {
      tasks.push({ kind: 'work', from: now, to: now + piece });
      now += piece;
      done += 1;
    } else {
      if (work === 0) done = pieces;
      now = Math.min(next < presses.length ? presses[next] : Infinity, done < pieces ? Math.max(start, now) : Infinity);
      if (now === Infinity) break;
    }
  }
  const waits = tasks.filter(({ kind }) => kind === 'press').map(task => ({ at: task.pressed, response: task.to - task.pressed }));
  return { tasks, waits, worst: Math.max(...waits.map(({ response }) => response)), finished: Math.max(start, ...tasks.filter(({ kind }) => kind === 'work').map(({ to }) => to)) };
}

/** Workers repeat `outside` ms of parallel work and `hold` ms under one lock. The lock goes to whoever has waited longest. */
export function lockSchedule({ workers, hold, outside, until = 100 }) {
  const ready = Array(workers).fill(0);
  const spans = [];
  let free = 0;
  while (Math.min(...ready) < until) {
    const worker = ready.indexOf(Math.min(...ready));
    const asks = ready[worker] + outside;
    const from = Math.max(asks, free);
    free = from + hold;
    spans.push({ worker, starts: ready[worker], asks, from, to: free });
    ready[worker] = free;
  }
  return {
    spans, done: spans.filter(({ to }) => to <= until).length, bound: 1000 / hold,
    perSecond: 1000 * Math.min(workers / (outside + hold), 1 / hold),
  };
}

// Matched pairs measured on a noisy host. `slowdown` is the true change in p95, in ms.
export function gateTrial({ slowdown, noise, pairs, limit = 10, seed = 3 }) {
  const random = randomFrom(seed);
  // The sum of six uniform numbers is close to a bell curve. Scaled to a standard deviation of `noise`.
  const jitter = () => (Array.from({ length: 6 }, random).reduce((sum, value) => sum + value, 0) - 3) * Math.SQRT2 * noise;
  const run = () => {
    const changes = Array.from({ length: pairs }, () => slowdown + jitter());
    const sorted = [...changes].sort((a, b) => a - b);
    const middle = pairs % 2 ? sorted[(pairs - 1) / 2] : (sorted[pairs / 2 - 1] + sorted[pairs / 2]) / 2;
    return { changes, median: middle, blocks: middle > limit };
  };
  const first = run();
  const repeats = Array.from({ length: 200 }, run);
  return { ...first, medians: repeats.map(({ median }) => median), blocked: repeats.filter(({ blocks }) => blocks).length / 200 };
}

/** Mean of each variant when the host gets `drift` ms slower with every run. */
export function driftComparison(order, { a = 20, b = 18, drift = 1 } = {}) {
  const runs = [...order].map((variant, index) => ({ variant, time: (variant === 'A' ? a : b) + drift * index }));
  const mean = variant => { const own = runs.filter(run => run.variant === variant); return own.reduce((sum, { time }) => sum + time, 0) / own.length; };
  return { runs, a: mean('A'), b: mean('B'), saving: mean('A') - mean('B') };
}

/** Heap in MiB for steady allocation in MiB/s. A collection starts at `full` and leaves `live`. */
export function heapSawtooth({ rate = 400, live = 40, full = 140, seconds = 1 }) {
  const points = [[0, live]];
  for (let at = 0; at < seconds - 1e-9;) {
    const next = Math.min(seconds, at + (full - live) / rate);
    points.push([next, live + (next - at) * rate]);
    if (next < seconds - 1e-9) points.push([next, live]);
    at = next;
  }
  return points;
}
