export function modelGrowth(size) {
  let capacity = 1;
  let copies = 0;
  while (capacity < size) {
    copies += capacity;
    capacity *= 2;
  }
  const levels = [];
  let level = size > 0 ? [size] : [];
  while (level.length) {
    const working = level.filter((count) => count > 1);
    levels.push({
      calls: level.length,
      bases: level.length - working.length,
      work: working.reduce((total, count) => total + count, 0),
    });
    level = working.flatMap((count) => [Math.floor(count / 2), Math.ceil(count / 2)]);
  }
  return {
    triangular: (size * (size - 1)) / 2 || 0,
    linear: size,
    halvings: size > 0 ? Math.ceil(Math.log2(size)) : 0,
    copies,
    writes: size + copies,
    lastCopies: size > 1 && size === capacity / 2 + 1 ? capacity / 2 : 0,
    mergeWork: levels.reduce((total, level) => total + level.work, 0),
    levels,
  };
}

/** Records written by append number `k` when the array starts with one slot and doubles: older copies and the new one. */
export const appendWrites = k => ({ copies: k > 1 && Number.isInteger(Math.log2(k - 1)) ? k - 1 : 0, own: 1 });

/** Every read of a walk over `count` records: which line it needs, whether the cache had it and what the cache holds next. */
export function traceMemory(count, layout, lineCapacity, pattern) {
  const cache = new Set();
  const reads = [];
  const read = (address, record, part) => {
    const line = Math.floor(address / 64);
    const hit = cache.delete(line);
    cache.add(line);
    if (cache.size > lineCapacity) cache.delete(cache.values().next().value);
    reads.push({ record, part, line, hit, cache: [...cache] });
  };
  const indexWidth = 8;
  const payloadBase = Math.ceil((count * indexWidth) / 64) * 64;
  const lanes = pattern === 'strided' ? 8 : 1;
  for (let offset = 0; offset < lanes; offset++) {
    for (let i = offset; i < count; i += lanes) {
      read(i * indexWidth, i, 'packed');
      if (layout === 'scattered') read(payloadBase + i * 64, i, 'payload');
    }
  }
  return reads;
}

export function modelMemory(count, layout, lineCapacity, pattern) {
  const reads = traceMemory(count, layout, lineCapacity, pattern);
  const fills = reads.filter(read => !read.hit).length;
  const payloadBase = Math.ceil((count * 8) / 64) * 64;
  return {
    accesses: reads.length, fills, hits: reads.length - fills,
    allocations: count ? (layout === 'packed' ? 1 : count + 1) : 0,
    reservedBytes: layout === 'packed' ? count * 8 : payloadBase + count * 64,
  };
}
