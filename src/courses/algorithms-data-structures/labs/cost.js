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

export function modelMemory(count, layout, lineCapacity, pattern) {
  const cache = new Set();
  let fills = 0;
  let accesses = 0;

  function read(address) {
    const line = Math.floor(address / 64);
    accesses++;
    if (!cache.delete(line)) fills++;
    cache.add(line);
    if (cache.size > lineCapacity) cache.delete(cache.values().next().value);
  }

  const indexWidth = 8;
  const payloadBase = Math.ceil((count * indexWidth) / 64) * 64;
  const lanes = pattern === 'strided' ? 8 : 1;
  for (let offset = 0; offset < lanes; offset++) {
    for (let i = offset; i < count; i += lanes) {
      read(i * indexWidth);
      if (layout === 'scattered') read(payloadBase + i * 64);
    }
  }
  return {
    accesses, fills, hits: accesses - fills,
    allocations: count ? (layout === 'packed' ? 1 : count + 1) : 0,
    reservedBytes: layout === 'packed' ? count * indexWidth : payloadBase + count * 64,
  };
}
