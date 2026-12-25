import { spread } from '../../figures/spread.js';

export function wrappedDoppler(frequency, prf) {
  return ((frequency + prf / 2) % prf + prf) % prf - prf / 2;
}

export function dopplerResponse(frequency, count, tapered) {
  let inPhase = 0;
  let quadrature = 0;
  let weightSum = 0;
  for (let i = 0; i < count; i++) {
    const weight = tapered ? .5 - .5 * Math.cos(2 * Math.PI * i / (count - 1)) : 1;
    const phase = 2 * Math.PI * frequency * i;
    inPhase += weight * Math.cos(phase);
    quadrature += weight * Math.sin(phase);
    weightSum += weight;
  }
  return [inPhase / weightSum, quadrature / weightSum];
}

/** The lessons of this unit round the speed of light to 3 × 10⁸ m/s: 150 m of range for each microsecond. */
export const METRES_PER_US = 150;
export const sinc = x => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/** Wave of one record. Time in ns. The drawn oscillation is slower than a real carrier. */
export function outgoing(kind, t) {
  if (kind === 'tone') return Math.sin(2 * Math.PI * t / 40);
  if (t < 0) return 0;
  if (kind === 'pulse') return t < 40 ? Math.sin(2 * Math.PI * t / 10) : 0;
  return t < 100 ? Math.sin(2 * Math.PI * (t / 40 + t * t / 1600)) : 0;
}
/** How well a distance fits the record of an object at `range`, 0 to 1. Pulse and sweep have about 3 m of width. */
export function fit(kind, candidate, range) {
  if (kind === 'tone') return 1;
  const d = candidate - range;
  return kind === 'pulse' ? Math.max(0, 1 - Math.abs(d) / 6) : Math.abs(sinc(d / 3));
}

/** Compressed response of a linear sweep. Offset in µs, pulse in µs, bandwidth in MHz. Real for a sweep centred on zero. */
export function compressed(offset, pulse, bandwidth, tapered) {
  const plain = t => { const left = 1 - Math.abs(t) / pulse; return left <= 0 ? 0 : left * sinc(bandwidth * t * left); };
  return tapered ? plain(offset) + 0.5 * (plain(offset - 1 / bandwidth) + plain(offset + 1 / bandwidth)) : plain(offset);
}
/** Two echoes after compression at a place in metres. The second is `gap` metres farther and `weaker` dB down. */
export function twoCompressed(x, { pulse, bandwidth, gap, weaker, tapered }) {
  const one = d => compressed(d / METRES_PER_US, pulse, bandwidth, tapered);
  return Math.abs(one(x) + 10 ** (-weaker / 20) * one(x - gap));
}
export const levelDb = (value, floor = -60) => Math.max(floor, 20 * Math.log10(Math.max(1e-9, value)));
/** Is there a peak of its own at the second echo? */
export function secondSeen(set) {
  const cell = METRES_PER_US / set.bandwidth; const step = cell / 40; let best = [-Infinity, 0]; let before = Infinity;
  for (let x = set.gap - cell / 2; x <= set.gap + cell / 2; x += step) { const v = levelDb(twoCompressed(x, set), -90); if (v > best[0]) best = [v, x]; }
  // A side lobe of the first echo can also peak here, so the second echo must be the stronger of the two.
  let lobe = 0;
  for (let x = set.gap - cell / 2; x <= set.gap + cell / 2; x += step) lobe = Math.max(lobe, Math.abs(compressed(x / METRES_PER_US, set.pulse, set.bandwidth, set.tapered)));
  if (levelDb(lobe, -90) >= -set.weaker) return false;
  if (best[1] <= set.gap - cell / 2 + step || best[1] >= set.gap + cell / 2 - step) return false;
  for (let x = Math.max(step, best[1] - 1.5 * cell); x < best[1]; x += step) before = Math.min(before, levelDb(twoCompressed(x, set), -90));
  return best[0] - before > 1 && Math.abs(best[0] + set.weaker) < 4;
}

/** Match between a waveform and a copy shifted in delay and Doppler. Delay in pulse lengths, Doppler in cycles per pulse. */
export const BARKER = [1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1];
export const SWEEP = 10;
export function mismatchResponse(kind, delay, doppler) {
  const left = 1 - Math.abs(delay); if (left <= 0) return 0;
  if (kind !== 'code') { const product = { pulse: 0, up: SWEEP, down: -SWEEP }[kind]; return left * Math.abs(sinc((doppler + product * delay) * left)); }
  // The product of the code and its shifted copy is constant between phase changes, so each piece has an exact integral.
  const n = BARKER.length; const whole = Math.floor(delay * n); const part = delay * n - whole; let re = 0; let im = 0;
  const add = (from, to, sign) => { const long = (to - from) / n; const size = sign * long * sinc(doppler * long); const turn = Math.PI * doppler * (from + to) / n; re += size * Math.cos(turn); im += size * Math.sin(turn); };
  for (let k = 0; k < n; k++) {
    const before = BARKER[k - whole - 1]; const after = BARKER[k - whole];
    if (before && part > 0) add(k, k + part, BARKER[k] * before);
    if (after) add(k + part, k + 1, BARKER[k] * after);
  }
  return Math.hypot(re, im);
}
/** Strongest match along one Doppler shift. `rivals` lists every peak within 2 per cent of it, so more than one means that no delay stands out. */
export function strongestDelay(kind, doppler) {
  const line = Array.from({ length: 1001 }, (_, k) => [k / 500 - 1, mismatchResponse(kind, k / 500 - 1, doppler)]);
  const [delay, level] = line.reduce((best, point) => (point[1] > best[1] + 1e-9 || (Math.abs(point[1] - best[1]) < 1e-9 && Math.abs(point[0]) < Math.abs(best[0])) ? point : best));
  const rivals = kind === 'up' || kind === 'down' ? [[delay, level]] : line.filter(([, v], k) => v >= 0.98 * level && v >= (line[k - 1]?.[1] ?? 0) - 1e-12 && v > (line[k + 1]?.[1] ?? 0) + 1e-12);
  return { delay, level, rivals, clear: rivals.length < 2 };
}

/** Pulse-Doppler record of a boat and the ground in the same range cell. Closing speeds are positive. */
export const dopplerRadar = { wavelength: 0.1, prf: 1100, groundDb: 20 };
export function dopplerLimits(count) {
  const { wavelength, prf } = dopplerRadar;
  return { limit: wavelength * prf / 4, blind: wavelength * prf / 2, bin: wavelength * prf / (2 * count), dwellMs: 1e3 * count / prf };
}
export const foldSpeed = speed => wrappedDoppler(2 * speed / dopplerRadar.wavelength, dopplerRadar.prf) * dopplerRadar.wavelength / 2;
export const cancellerGain = speed => 2 * Math.abs(Math.sin(Math.PI * speed / dopplerLimits(1).blind));
/** Level in dB at a candidate speed. The boat alone, without a taper or a canceller, peaks at 0 dB. */
export function speedSpectrum(candidate, { speed, count, tapered, cancel, ground = true, object = true, groundDb = dopplerRadar.groundDb }) {
  const { blind } = dopplerLimits(count);
  const [a, b] = dopplerResponse((speed - candidate) / blind, count, tapered); const [c, d] = dopplerResponse(-candidate / blind, count, tapered);
  const own = object ? cancel ? cancellerGain(speed) : 1 : 0; const back = !ground || cancel ? 0 : 10 ** (groundDb / 20);
  return levelDb(Math.hypot(own * a + back * c, own * b + back * d), -40);
}

/** Is the boat less than 3 dB above the ground echo within half a speed cell of the speed it is reported at? */
export function boatHidden(set) {
  const { bin, limit } = dopplerLimits(set.count); const at = foldSpeed(set.speed); const own = levelDb(set.cancel ? cancellerGain(set.speed) : 1, -40);
  const near = Array.from({ length: 21 }, (_, k) => at + bin * (k / 20 - 0.5)).filter(v => Math.abs(v) <= limit);
  return own < Math.max(...near.map(v => speedSpectrum(v, { ...set, object: false }))) + 3;
}
/** One row of the range and speed map. Four levels for each speed cell show the side lobes between the nulls, and both ends are included. */
export function speedRow(set) {
  const { limit } = dopplerLimits(set.count); const steps = 4 * set.count;
  return Array.from({ length: steps + 1 }, (_, k) => { const v = limit * (2 * k / steps - 1); return [v, speedSpectrum(v, set)]; });
}

/** Pulsed radar that looks around in steps of one degree at a wavelength of 10 cm. */
export function scan({ prf, blankUs, pulses, distance }) {
  const interval = 1e6 / prf; const maxKm = interval * 0.15; const delay = distance / 0.15; const late = delay % interval;
  const trip = Math.floor(delay / interval + 1e-9) + 1;
  return { interval, maxKm, blindKm: blankUs * 0.15, trip, shown: late < blankUs - 1e-9 ? null : late * 0.15, late, speedLimit: 0.1 * prf / 4, seconds: 360 * pulses / prf };
}

/** Echo strength in 24 range cells with two objects, and the plots made from cells above a threshold. */
export const CELLS = 24;
const grains = spread(CELLS, 4);
export function cellStrength(gap) {
  const shape = (d, h) => h * Math.exp(-((d / 1.35) ** 2));
  return grains.map((g, k) => 0.6 + 1.1 * g + shape(k - 6.3, 9) + shape(k - 6.3 - gap, 6));
}
export function extractPlots(cells, threshold, bridge) {
  const groups = [];
  cells.forEach((v, k) => { if (v < threshold) return; const last = groups.at(-1); if (last && k - last.at(-1) - 1 <= bridge) last.push(k); else groups.push([k]); });
  return groups.map(list => { const total = list.reduce((s, k) => s + cells[k], 0); return { from: list[0], to: list.at(-1), centre: list.reduce((s, k) => s + k * cells[k], 0) / total, count: list.length }; });
}

/** Sweeps in MHz and µs. Only the part of the sweep that overlaps with the echo gives a beat, so a late echo has a wider range cell. Sweeps start every 50 µs at a wavelength of 4 mm. */
export function sweepBeat({ distance, bandwidth, duration, speed = 0 }) {
  const delay = distance / METRES_PER_US; const slope = bandwidth / duration;
  const turn = 360 * 2 * speed * 50e-6 / 0.004; const folded = wrappedDoppler(turn, 360);
  return { delay, slope, beat: slope * delay, cell: METRES_PER_US / bandwidth * duration / Math.max(1e-9, duration - delay), turn, folded, reported: folded / 360 * 0.004 / (2 * 50e-6), limit: 20 };
}
