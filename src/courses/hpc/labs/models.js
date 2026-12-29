// Nonzero counts and offsets refer to canonical entries, with one value per cell.
// Finite rectangular dense input. Returned sizes count payload only.
export function sparseFormats(matrix) {
  const rows = matrix.length;
  const columns = matrix[0].length;
  const entries = matrix.flatMap((row, i) => row.flatMap((value, j) => value === 0 ? [] : [{ i, j, value }]));
  const columnOrder = [...entries].sort((a, b) => a.j - b.j || a.i - b.i);
  function compressed(ordered, major, minor, length) {
    const pointers = Array(length + 1).fill(0);
    for (const entry of ordered) pointers[entry[major] + 1]++;
    for (let i = 1; i < pointers.length; i++) pointers[i] += pointers[i - 1];
    return { pointers, indices: ordered.map(entry => entry[minor]), values: ordered.map(entry => entry.value) };
  }
  const nonzeros = entries.length;
  return {
    entries,
    csr: compressed(entries, 'i', 'j', rows),
    csc: compressed(columnOrder, 'j', 'i', columns),
    bytes: {
      dense: 8 * rows * columns,
      coo: 16 * nonzeros,
      csr: 12 * nonzeros + 4 * (rows + 1),
      csc: 12 * nonzeros + 4 * (columns + 1),
    },
  };
}

export function multiplyRow(csr, row, vector) {
  let total = 0;
  const terms = csr.values.slice(csr.pointers[row], csr.pointers[row + 1]).map((value, offset) => {
    const column = csr.indices[csr.pointers[row] + offset];
    total += value * vector[column];
    return { value, column, input: vector[column], subtotal: total };
  });
  return { terms, total };
}

export function stencilMatrix(width, height) {
  const count = width * height;
  return Array.from({ length: count }, (_, i) =>
    Array.from({ length: count }, (_, j) => {
      if (i === j) return 4;
      const distance = Math.abs(i % width - j % width) +
        Math.abs(Math.floor(i / width) - Math.floor(j / width));
      return distance === 1 ? -1 : 0;
    }),
  );
}

// Cold, aligned 8 × 8 binary64 array. Four elements per cache line.
// Capacities in lines. No stores, prefetches, or timed hardware behavior.
export function cacheTrace(traversal, capacity, mapping) {
  const slots = Array(capacity).fill(null);
  const lastUse = Array(capacity).fill(-1);
  const accesses = Array.from({ length: 64 }, (_, step) => {
    if (traversal === 'column') return (step % 8) * 8 + Math.floor(step / 8);
    if (traversal === 'tile') {
      const tile = Math.floor(step / 16);
      const inside = step % 16;
      const row = 4 * Math.floor(tile / 2) + Math.floor(inside / 4);
      const col = 4 * (tile % 2) + inside % 4;
      return row * 8 + col;
    }
    return step;
  });
  let hits = 0;
  return accesses.map((address, step) => {
    const line = Math.floor(address / 4);
    let slot = mapping === 'direct' ? line % capacity : slots.indexOf(line);
    const hit = slot >= 0 && slots[slot] === line;
    if (slot === -1) {
      slot = slots.indexOf(null);
      if (slot === -1) slot = lastUse.indexOf(Math.min(...lastUse));
    }
    const evicted = hit ? null : slots[slot];
    slots[slot] = line;
    lastUse[slot] = step;
    if (hit) hits++;
    return { address, line, hit, evicted, hits, misses: step + 1 - hits, slots: [...slots] };
  });
}

// Equal blocks on a square grid; binary64 state, face sends in both directions.
// An unsplit periodic axis wraps locally, without a message or payload.
export function haloBudget(side, ranks, layout, width, periodic) {
  const columns = layout === 'slab' ? ranks : Math.sqrt(ranks);
  const rows = ranks / columns;
  if (!Number.isInteger(columns) || !Number.isInteger(rows) ||
      side % columns || side % rows || width < 1 || width > side / Math.max(columns, rows)) {
    throw new RangeError('The grid must divide evenly and the halo must fit in each block.');
  }
  const xCuts = columns - 1 + Number(periodic && columns > 1);
  const yCuts = rows - 1 + Number(periodic && rows > 1);
  const elements = 2 * side * width * (xCuts + yCuts);
  return {
    columns, rows, xCuts, yCuts, elements,
    messages: 2 * (xCuts * rows + yCuts * columns),
    bytes: 8 * elements,
    updatesPerValue: elements ? side ** 2 / elements : null,
  };
}

// Decimal units: MFLOP / MB = FLOP/B and MFLOP / ms = GFLOP/s.
// Ceilings use the same precision and memory boundary as the point.
export function rooflinePoint({ compute, bandwidth, operations, bytes, milliseconds }) {
  if ([compute, bandwidth, operations, bytes, milliseconds].some(value => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError('The log plot requires positive finite ceilings, work, traffic and time.');
  }
  const intensity = operations / bytes;
  const ridge = compute / bandwidth;
  const ceiling = Math.min(compute, intensity * bandwidth);
  const observed = operations / milliseconds;
  return {
    intensity, ridge, ceiling, observed,
    regime: intensity < ridge ? 'Bandwidth ceiling' : intensity > ridge ? 'Compute ceiling' : 'Ridge',
  };
}

export function logPoint(intensity, rate) {
  return [Math.log10(intensity), Math.log10(rate)];
}

/** One explicit diffusion step. The two end cells are held. */
export const heatStep = (cells, ratio) => cells.map((value, i) => i === 0 || i === cells.length - 1
  ? value : value + ratio * (cells[i - 1] - 2 * value + cells[i + 1]));

/** Rows of a warm patch, 280 K with 8 K extra in the three middle cells, after 0 to `steps` updates. */
export function heatRun(ratio, steps, count = 21) {
  const middle = (count - 1) / 2;
  const rows = [Array.from({ length: count }, (_, i) => Math.abs(i - middle) <= 1 ? 288 : 280)];
  while (rows.length <= steps) rows.push(heatStep(rows.at(-1), ratio));
  return rows;
}

const f32 = Math.fround;
/** Adds `count` copies of 0.1 in binary32. The exact answer is count × (0.1 rounded to binary32). */
export function sumTenths(count, method, threads = 1) {
  const term = f32(0.1);
  const run = length => { let total = 0; for (let i = 0; i < length; i++) total = f32(total + term); return total; };
  let total;
  if (method === 'pairwise') {
    // Equal halves repeat, so the tree over equal terms needs only one value per distinct length.
    const known = new Map([[1, term]]);
    const sum = length => { if (!known.has(length)) known.set(length, f32(sum(Math.ceil(length / 2)) + sum(Math.floor(length / 2)))); return known.get(length); };
    total = count ? sum(count) : 0;
  } else if (method === 'kahan') {
    let [sum, low] = [0, 0];
    for (let i = 0; i < count; i++) { const adjusted = f32(term - low); const next = f32(sum + adjusted); low = f32(f32(next - sum) - adjusted); sum = next; }
    total = sum;
  } else {
    const share = Math.floor(count / threads);
    total = 0;
    const [part, first] = [run(share), run(share + count - share * threads)];
    for (let t = 0; t < threads; t++) total = f32(total + (t === 0 ? first : part));
  }
  const exact = count * term;
  return { total, exact, error: total - exact };
}

/** Byte offset of one element in a rows × columns array of 8-byte values. */
export const byteOffset = (row, col, rows, cols, order) => 8 * (order === 'row' ? row * cols + col : col * rows + row);
/** Offsets in the order a double loop visits them. `inner` names the index that moves fastest. */
export function loopOffsets(rows, cols, order, inner) {
  return Array.from({ length: rows * cols }, (_, k) => {
    const [row, col] = inner === 'col' ? [Math.floor(k / cols), k % cols] : [k % rows, Math.floor(k / rows)];
    return { row, col, offset: byteOffset(row, col, rows, cols, order) };
  });
}

/** Cache lines fetched by a tiled n × n matrix multiply. Fully associative, least recently used, four values a line. */
export function multiplyMisses(n, tile, capacity) {
  const cache = new Map();
  let misses = 0;
  const touch = line => {
    if (cache.has(line)) cache.delete(line);
    else { misses++; if (cache.size >= capacity) cache.delete(cache.keys().next().value); }
    cache.set(line, true);
  };
  const size = n * n;
  for (let ii = 0; ii < n; ii += tile) for (let kk = 0; kk < n; kk += tile) for (let jj = 0; jj < n; jj += tile)
    for (let i = ii; i < Math.min(n, ii + tile); i++) for (let k = kk; k < Math.min(n, kk + tile); k++) for (let j = jj; j < Math.min(n, jj + tile); j++) {
      touch(Math.floor((i * n + k) / 4)); touch(Math.floor((size + k * n + j) / 4)); touch(Math.floor((2 * size + i * n + j) / 4));
    }
  return { misses, bytes: 32 * misses, flops: 2 * n ** 3, intensity: 2 * n ** 3 / (32 * misses) };
}

/** A group of lanes meets a branch. Lanes that take path B need `slowB` issue slots, the rest need `slowA`. */
export function branchSlots(lanes, onB, slotsA, slotsB) {
  const onA = lanes - onB;
  const slots = (onA ? slotsA : 0) + (onB ? slotsB : 0);
  const useful = onA * slotsA + onB * slotsB;
  return { onA, slots, useful, share: useful / (slots * lanes) };
}

export const rowWork = [3, 3, 4, 3, 4, 3, 4, 4, 18, 20, 16, 14, 4, 3, 4, 3]; // Nonzeros in 16 rows. Four rows are long.
/** Assigns rows to threads. Work is one unit per nonzero, and each chunk handed out costs `dispatch` units. */
export function scheduleRows(threads, kind, chunk, dispatch = 1) {
  const size = kind === 'static' ? Math.ceil(rowWork.length / threads) : chunk;
  const chunks = [];
  for (let start = 0; start < rowWork.length; start += size) chunks.push({ start, rows: rowWork.slice(start, start + size) });
  const ready = Array(threads).fill(0);
  const placed = chunks.map(({ start, rows }, k) => {
    const thread = kind === 'static' ? k : ready.indexOf(Math.min(...ready));
    const cost = kind === 'static' ? 0 : dispatch;
    const work = rows.reduce((a, b) => a + b, 0);
    const from = ready[thread];
    ready[thread] = from + cost + work;
    return { thread, from, cost, work, rows: rows.map((_, i) => start + i) };
  });
  const total = rowWork.reduce((a, b) => a + b, 0);
  const finish = Math.max(...ready);
  return { chunks: placed, ready, finish, total, speedup: total / finish, idle: threads * finish - ready.reduce((a, b) => a + b, 0) };
}

/** Thirty-two periodic cells on four ranks, smoothed with (left + 2 centre + right) / 4. A rank without fresh ghosts keeps using the first ones. */
export function haloRun(steps, exchange) {
  const [ranks, owned] = [4, 8];
  const total = ranks * owned;
  const start = Array.from({ length: total }, (_, i) => i >= 6 && i < 10 ? 8 : 0);
  let [split, whole] = [start, start];
  const firstGhosts = Array.from({ length: ranks }, (_, rank) => [start[(rank * owned + total - 1) % total], start[((rank + 1) * owned) % total]]);
  const rows = [{ split, whole }];
  for (let step = 0; step < steps; step++) {
    const old = split;
    split = old.map((value, i) => {
      const rank = Math.floor(i / owned);
      const left = i % owned === 0 && !exchange ? firstGhosts[rank][0] : old[(i + total - 1) % total];
      const right = i % owned === owned - 1 && !exchange ? firstGhosts[rank][1] : old[(i + 1) % total];
      return (left + 2 * value + right) / 4;
    });
    const before = whole;
    whole = before.map((value, i) => (before[(i + total - 1) % total] + 2 * value + before[(i + 1) % total]) / 4);
    rows.push({ split, whole });
  }
  return rows.map(row => ({ ...row, error: row.split.reduce((sum, value, i) => sum + Math.abs(value - row.whole[i]), 0) }));
}

export const device = { link: 12, launch: 0.02, cpuRate: 20, gpuRate: 400 }; // GB/s, ms per launch, and GB/s of array data processed.
/** Milliseconds for `steps` passes over a field of `megabytes`. Split sends the field over and back at every pass. */
export function offloadTime(megabytes, steps, resident) {
  const transfers = resident ? 2 : 2 * steps;
  const copy = transfers * megabytes / device.link;
  const launch = steps * device.launch;
  const kernel = steps * 2 * megabytes / device.gpuRate;
  return { copy, launch, kernel, gpu: copy + launch + kernel, cpu: steps * 2 * megabytes / device.cpuRate };
}

/** Seconds for one run: a serial part, a shared part, halo messages that shrink with the block edge, and a reduction that grows with log2 of the ranks. */
export function scalingTime(ranks, mode, serial) {
  const cells = mode === 'weak' ? ranks : 1;
  const work = 64 * (1 - serial) * cells / ranks;
  const halo = ranks === 1 ? 0 : 0.6 * Math.sqrt(cells / ranks);
  const reduce = 0.15 * Math.log2(ranks);
  const fixed = 64 * serial;
  const time = work + halo + reduce + fixed;
  return { work, halo, reduce, fixed, time };
}

/** Chunks a request touches in a (time, y, x) archive of 64 frames of 64 × 64 float32 values. */
export function chunkCost(timeLength, spatial, query) {
  const [frames, side] = [64, 64];
  const across = side / spatial;
  const alongTime = frames / timeLength;
  const chunks = query === 'map' ? across ** 2 : alongTime;
  const wanted = query === 'map' ? side * side : frames;
  const decoded = chunks * timeLength * spatial ** 2;
  return { chunks, wanted: 4 * wanted, decoded: 4 * decoded, amplification: decoded / wanted, stored: across ** 2 * alongTime };
}

/** Threads placed on the cores of one node, filled in order. */
export function placeJob({ nodes, tasks, cpus, threads, cores = 8 }) {
  const load = Array(cores).fill(0);
  const owner = Array(cores).fill(null);
  const fits = tasks * cpus <= cores;
  for (let task = 0; task < tasks; task++) for (let t = 0; t < threads; t++) {
    const core = (task * cpus + t % cpus) % cores;
    load[core]++;
    owner[core] ??= task;
  }
  return { fits, load, owner, ranks: nodes * tasks, workers: nodes * tasks * threads, busiest: Math.max(...load), idle: load.filter(count => count === 0).length };
}

/** Root-mean-square error of a travelling, fading wave on a periodic 1 m line at 0.25 s. The mistake uses a stale neighbour at the middle of the line. */
export function waveError(count, fault = 'none') {
  const h = 1 / count;
  const steps = Math.ceil(count * count / 8);
  const dt = 0.25 / steps;
  const [speed, spread] = [0.2, 0.01];
  const k = 2 * Math.PI;
  const exact = (x, t) => Math.exp(-spread * k * k * t) * Math.sin(k * (x - speed * t));
  const xs = Array.from({ length: count }, (_, i) => (i + 0.5) * h);
  let field = xs.map(x => exact(x, 0));
  const stale = field[count / 2];
  const rate = u => u.map((value, i) => {
    const west = u[(i + count - 1) % count];
    const east = fault === 'halo' && i === count / 2 - 1 ? stale : u[(i + 1) % count];
    const slope = fault === 'upwind' ? (value - west) / h : (east - west) / (2 * h);
    return -speed * slope + spread * (east - 2 * value + west) / (h * h);
  });
  for (let step = 0; step < steps; step++) {
    const first = rate(field);
    const middle = rate(field.map((value, i) => value + 0.5 * dt * first[i]));
    field = field.map((value, i) => value + dt * middle[i]);
  }
  const target = xs.map(x => exact(x, 0.25));
  return { xs, field, target, error: Math.sqrt(field.reduce((sum, value, i) => sum + (value - target[i]) ** 2, 0) / count) };
}
