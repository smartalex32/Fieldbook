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
