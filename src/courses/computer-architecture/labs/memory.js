// Memory access model: roofline bound, DRAM row-buffer latency, bytes in flight and TLB reach.
// Units: bytes, seconds (nanoseconds in the parameters), FLOP per second, FLOP per byte.
// Illustrative fixed parameters (not measurements of any product):
//   row hit 20 ns, row miss 50 ns, page-walk 40 ns, 64-byte lines, 10 outstanding misses, 64-entry TLB.

export const memoryParameters = {
  rowHitNs: 20, rowMissNs: 50, walkNs: 40, lineBytes: 64, outstanding: 10, tlbEntries: 64, rowBytes: 8192,
  workingSetBytes: 64 * 1024 * 1024,
};

export const presets = {
  stream4k: { title: '4 KiB pages, streaming', pageBytes: 4096, pattern: 'stream' },
  random4k: { title: '4 KiB pages, random', pageBytes: 4096, pattern: 'random' },
  huge2m: { title: '2 MiB huge pages, random', pageBytes: 2 * 1024 * 1024, pattern: 'random' },
};

/** Attainable performance in FLOP/s: the lesser of the compute roof and the memory roof. */
export function roofline(intensity, peak, bandwidth) {
  return Math.min(peak, intensity * bandwidth);
}

/** Ridge point: the arithmetic intensity at which the two roofs meet. */
export function ridgePoint(peak, bandwidth) {
  return bandwidth > 0 ? peak / bandwidth : Infinity;
}

export const regime = (intensity, peak, bandwidth) => (intensity < ridgePoint(peak, bandwidth) ? 'Memory-bound' : 'Compute-bound');

/** Bytes in flight needed to sustain a bandwidth at a latency (Little's law). */
export const bytesInFlight = (bandwidthBytesPerSecond, latencySeconds) => bandwidthBytesPerSecond * latencySeconds;

export const tlbReach = (entries, pageBytes) => entries * pageBytes;

/** Fractions of accesses that miss the TLB and the DRAM row buffer, for a preset or for `{ pageBytes, pattern }`. */
export function missFractions(presetId, parameters = memoryParameters) {
  const { pageBytes, pattern } = presets[presetId] ?? presetId;
  const { lineBytes, rowBytes, tlbEntries, workingSetBytes } = parameters;
  if (pattern === 'stream') {
    return { tlbMiss: lineBytes / pageBytes, rowMiss: lineBytes / rowBytes };
  }
  const reach = tlbReach(tlbEntries, pageBytes);
  return { tlbMiss: Math.max(0, 1 - reach / workingSetBytes), rowMiss: 1 };
}

/** Average latency of one memory access in nanoseconds, including page walks. */
export function averageLatencyNs(presetId, parameters = memoryParameters) {
  const { rowHitNs, rowMissNs, walkNs } = parameters;
  const { tlbMiss, rowMiss } = missFractions(presetId, parameters);
  return rowMiss * rowMissNs + (1 - rowMiss) * rowHitNs + tlbMiss * walkNs;
}

/**
 * Sustainable bandwidth in bytes per second: the peak pins, or the bytes in flight divided by latency, whichever is lower.
 */
export function effectiveBandwidth(presetId, peakBandwidth, parameters = memoryParameters) {
  const latency = averageLatencyNs(presetId, parameters) * 1e-9;
  const limited = (parameters.outstanding * parameters.lineBytes) / latency;
  return Math.min(peakBandwidth, limited);
}

/** Roofline evaluation used by the lab. Intensity in FLOP/B, peak in GFLOP/s, bandwidth in GB/s. */
export function evaluate({ intensity, peakGflops, bandwidthGBs, preset }) {
  const effective = effectiveBandwidth(preset, bandwidthGBs * 1e9) / 1e9;
  const peakRoof = roofline(intensity, peakGflops, bandwidthGBs);
  const effectiveRoof = roofline(intensity, peakGflops, effective);
  return {
    attainable: effectiveRoof,
    peakRoof,
    effectiveBandwidth: effective,
    ridge: ridgePoint(peakGflops, bandwidthGBs),
    effectiveRidge: ridgePoint(peakGflops, effective),
    regime: regime(intensity, peakGflops, effective),
    latencyNs: averageLatencyNs(preset),
    reachBytes: tlbReach(memoryParameters.tlbEntries, presets[preset].pageBytes),
    ...missFractions(preset),
  };
}

/** Intensity slider index 0..27 maps to 2^(-3 + index/3) FLOP/B, from 0.125 to 64. */
export const intensityAt = (index) => 2 ** (-3 + index / 3);

export function formatBytes(bytes) {
  if (bytes >= 1024 ** 3) return bytes / 1024 ** 3 + ' GiB';
  if (bytes >= 1024 ** 2) return bytes / 1024 ** 2 + ' MiB';
  if (bytes >= 1024) return bytes / 1024 + ' KiB';
  return bytes + ' B';
}

/**
 * Eight requests to a DRAM array with 8 rows, with row 2 open at the start. Streaming crosses from row 2 to row 3 after
 * four lines, which is also a page boundary. Random requests always need another row, and with 4 KiB pages another page.
 */
export function rowRequests(presetId, { rowHitNs, rowMissNs, walkNs } = memoryParameters) {
  const { pattern, pageBytes } = presets[presetId];
  const stream = pattern === 'stream';
  const places = stream ? [[2, 12], [2, 13], [2, 14], [2, 15], [3, 0], [3, 1], [3, 2], [3, 3]] : [[6, 3], [0, 11], [5, 7], [3, 14], [7, 1], [1, 9], [4, 5], [2, 12]];
  return places.map(([row, column], i) => {
    const hit = row === (i ? places[i - 1][0] : 2);
    const walk = !hit && pageBytes === 4096;
    return { row, column, hit, walk, ns: (hit ? rowHitNs : rowMissNs) + (walk ? walkNs : 0) };
  });
}
