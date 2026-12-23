// A single-level data cache model with 3C miss classification.
// Units: bytes, cycles. Fixed assumptions: 512-byte capacity, 32-bit byte addresses, write-allocate,
// read-only trace, one-cycle hit time. Replacement is LRU or FIFO. The 3C reference is a fully associative LRU
// cache of the same capacity and block size.

export const cacheBytes = 512;
export const hitTime = 1;
export const addressBits = 32;

export const associativities = { 1: 'Direct-mapped (1-way)', 2: '2-way set-associative', 4: '4-way set-associative', full: 'Fully associative' };

const log2 = (value) => Math.log2(value);

export function geometry({ blockBytes, ways }) {
  const lines = cacheBytes / blockBytes;
  const associativity = ways === 'full' ? lines : Math.min(Number(ways), lines);
  const sets = lines / associativity;
  const offsetBits = log2(blockBytes);
  const indexBits = log2(sets);
  const tagBits = addressBits - indexBits - offsetBits;
  const overheadBits = tagBits + 2; // valid and dirty bits
  return { lines, ways: associativity, sets, offsetBits, indexBits, tagBits, overhead: overheadBits / (8 * blockBytes) };
}

// Trace fixtures. Each returns byte addresses of word reads.
export const traces = {
  sequential: { title: 'Sequential array (spatial locality)', make: () => Array.from({ length: 64 }, (_, i) => i * 4) },
  conflict: {
    title: 'Two blocks 512 B apart (conflict)',
    make: () => Array.from({ length: 64 }, (_, i) => (i % 2) * cacheBytes),
  },
  capacity: {
    title: 'Working set twice the cache (capacity)',
    make: () => Array.from({ length: 128 }, (_, i) => (i % 64) * 16),
  },
  favourite: {
    title: 'One favourite block and two visitors (replacement)',
    make: () => Array.from({ length: 48 }, (_, i) => [0, cacheBytes, 0, 2 * cacheBytes][i % 4]),
  },
  'matrix-row': { title: '2D matrix, row order', make: () => matrix('row') },
  'matrix-column': { title: '2D matrix, column order', make: () => matrix('column') },
};

// An 8x8 block of 4-byte values taken from the top of a 64-column matrix, so rows are 256 bytes apart.
function matrix(order) {
  const rowStride = 256;
  const out = [];
  if (order === 'row') for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) out.push(r * rowStride + c * 4);
  else for (let c = 0; c < 8; c++) for (let r = 0; r < 8; r++) out.push(r * rowStride + c * 4);
  return out;
}

/** Simulate the trace. Returns per-access records and totals. */
export function simulate({ trace, blockBytes = 32, ways = 1, policy = 'lru' }) {
  const g = geometry({ blockBytes, ways });
  const sets = Array.from({ length: g.sets }, () => []); // each set: tags, oldest first
  const reference = []; // fully associative LRU, oldest first
  const seen = new Set();
  const records = [];
  const counts = { hit: 0, compulsory: 0, capacity: 0, conflict: 0 };
  for (const [index, address] of trace.entries()) {
    const block = Math.floor(address / blockBytes);
    const setIndex = block % g.sets;
    const tag = Math.floor(block / g.sets);
    const set = sets[setIndex];
    const position = set.indexOf(tag);
    const hit = position >= 0;
    const refPosition = reference.indexOf(block);
    const refHit = refPosition >= 0;
    let kind = 'hit';
    let evicted = null;
    if (hit) {
      if (policy === 'lru') { set.splice(position, 1); set.push(tag); }
    } else {
      kind = !seen.has(block) ? 'compulsory' : refHit ? 'conflict' : 'capacity';
      if (set.length === g.ways) evicted = set.shift();
      set.push(tag);
    }
    if (refHit) reference.splice(refPosition, 1);
    else if (reference.length === g.lines) reference.shift();
    reference.push(block);
    seen.add(block);
    counts[kind] += 1;
    records.push({
      access: index + 1, address, tag, setIndex, offset: address % blockBytes, hit, kind, evicted,
      snapshot: sets.map((s) => s.slice()),
    });
  }
  const total = trace.length;
  const misses = total - counts.hit;
  return {
    geometry: g, records, counts, total, misses,
    hitRate: total ? counts.hit / total : 0,
    missRate: total ? misses / total : 0,
  };
}

/** Average memory access time for one level in front of a slower level. */
export const amat = (hit, missRate, penalty) => hit + missRate * penalty;

/** Average memory access time through several levels. Each level lists its hit time and local miss rate. */
export function multilevelAmat(levels, memoryTime) {
  let result = memoryTime;
  for (const { hit, localMissRate } of [...levels].reverse()) result = hit + localMissRate * result;
  return result;
}

/** Where each block sits after every access. A tag keeps its way until it is evicted. Returns `sets[set][way]` and the way used. */
export function placements({ geometry: { sets, ways }, records }) {
  let lines = Array.from({ length: sets }, () => Array(ways).fill(null));
  return records.map(({ tag, setIndex, hit, evicted }) => {
    const way = lines[setIndex].indexOf(hit ? tag : evicted);
    if (!hit) lines = lines.map((set, index) => index === setIndex ? set.with(way, tag) : set);
    return { lines, way };
  });
}
