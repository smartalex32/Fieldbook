import { C, abs, add, div, scale } from './complex.js';

/* Models that make fields, energy and noise visible. Lengths are in wavelengths and phases in radians unless a name says otherwise. */

const turn = 2 * Math.PI;

/**
 * One electric field line of an oscillating short dipole: closed loops as lists of [across, along] in wavelengths. `level` picks the line.
 * Points run the way the field points. Every loop that starts inside `reach` is returned whole, so a drawing must clip it.
 */
export function dipoleFieldLoops(phase, level, reach = 1.6, count = 480) {
  // The lines are contours of sin²θ · g(r), with g from the exact field of an oscillating dipole.
  const strength = r => { const x = turn * r; return Math.cos(x - phase) / x + Math.sin(x - phase); };
  const beyond = r => Math.abs(strength(r)) - level;
  const edges = beyond(0.02) > 0 ? [0.02] : [];
  const step = (reach - 0.02) / count;
  // A loop still open at `reach` closes within half a wavelength, because the field reverses there.
  for (let i = 1; i <= count || (edges.length % 2 && 0.02 + step * i < reach + 1); i++) {
    let [a, b] = [0.02 + step * (i - 1), 0.02 + step * i];
    if (beyond(a) > 0 === beyond(b) > 0) continue;
    for (let pass = 0; pass < 30; pass++) {
      const middle = (a + b) / 2;
      if (beyond(middle) > 0 === beyond(a) > 0) a = middle; else b = middle;
    }
    edges.push((a + b) / 2);
  }
  // Each pair of edges bounds one loop. Points gather at its two ends, where the line turns fastest.
  return Array.from({ length: Math.floor(edges.length / 2) }, (_, k) => {
    const [from, to] = [edges[2 * k], edges[2 * k + 1]];
    const upper = Array.from({ length: 49 }, (_, i) => {
      const r = (from + to) / 2 - (to - from) / 2 * Math.cos(Math.PI * i / 48);
      const theta = Math.asin(Math.sqrt(Math.min(1, level / Math.abs(strength(r)))));
      return [r * Math.sin(theta), r * Math.cos(theta)];
    });
    const loop = [...upper, ...upper.map(([across, along]) => [across, -along]).reverse()];
    return strength((from + to) / 2) > 0 ? loop : loop.reverse();
  });
}

/** Power flowing out through a sphere around a short dipole, relative to its average. Negative values flow back in. */
export function outwardFlow(radius, phase) {
  const x = turn * radius;
  const electric = (1 - 1 / x ** 2) * Math.cos(phase) + Math.sin(phase) / x;
  const magnetic = Math.cos(phase) + Math.sin(phase) / x;
  return 2 * electric * magnetic;
}

/** Field of an evenly lit slot `size` wide at a finite distance, relative to the most that its parts could add up to. */
export function finiteDistanceField(size, distance, angleDeg, parts = 160) {
  const [across, along] = [distance * Math.sin(angleDeg * Math.PI / 180), distance * Math.cos(angleDeg * Math.PI / 180)];
  let [re, im] = [0, 0];
  for (let i = 0; i < parts; i++) {
    const from = size * ((i + 0.5) / parts - 0.5);
    const path = turn * (Math.hypot(across - from, along) - distance);
    re += Math.cos(path);
    im += Math.sin(path);
  }
  return Math.hypot(re, im) / parts;
}

/** Extra phase at the edge of an aperture compared with its centre, in degrees. */
export const edgePhaseDeg = (size, distance) => 360 * size ** 2 / (8 * distance);

/** Radiation resistance in ohms. A uniform current, or one that falls evenly to zero at the tips. */
export const shortDipoleResistance = (length, triangular = false) => (triangular ? 20 : 80) * (Math.PI * length) ** 2;

/** Lowest Q of a single dipole mode inside a sphere with radius `radius` in wavelengths, and the bandwidth it allows. */
export function smallAntennaLimit(radius, vswr = 2) {
  const ka = turn * radius;
  const q = 1 / ka ** 3 + 1 / ka;
  return { ka, q, bandwidth: (vswr - 1) / (q * Math.sqrt(vswr)) };
}

/** Feed impedance of a patch: a single resonance of quality factor q, tapped `inset` of the way in from the edge. */
export function patchImpedance({ edge, inset, q, ratio }) {
  const tapped = edge * Math.cos(Math.PI * inset) ** 2;
  return div(C(tapped), C(1, q * (ratio - 1 / ratio)));
}

/** Transmission at `ratio` = f / f0 through a resonator coupled equally to two ports. */
export function resonatorTransmission({ unloaded, external, ratio }) {
  const loaded = 1 / (1 / unloaded + 1 / external);
  return div(C(loaded / external), C(1, loaded * (ratio - 1 / ratio)));
}
export const loadedQ = (unloaded, external) => 1 / (1 / unloaded + 1 / external);

/** Noise temperatures at the antenna end of a warm lead, one for each source. With the amplifier first, its power gain divides the lead's share. */
export function feedNoise({ antennaK, lossDb, cableK, amplifierK, amplifierFirst = false, amplifierGainDb = 20 }) {
  const loss = 10 ** (lossDb / 10);
  const lead = (loss - 1) * cableK;
  const parts = amplifierFirst
    ? { antenna: antennaK, cable: lead / 10 ** (amplifierGainDb / 10), amplifier: amplifierK }
    : { antenna: antennaK, cable: lead, amplifier: loss * amplifierK };
  return { loss, ...parts, total: parts.antenna + parts.cable + parts.amplifier };
}

/** Shape of one echo after a windowed sweep. `x` is delay times span. The half-height width is 1.95. */
export function echoShape(x, beta = 6) {
  const inside = beta ** 2 - (Math.PI * x) ** 2;
  const root = Math.sqrt(Math.abs(inside));
  const value = root < 1e-6 ? 1 : inside > 0 ? Math.sinh(root) / root : Math.sin(root) / root;
  return value * beta / Math.sinh(beta);
}

/** Two neighbouring echoes show as one peak until their gap is a little more than one peak width. */
export const echoesMerge = (gap, peakWidth) => gap < 1.1 * peakWidth;

/** Size of the time response at `distance` metres. The response repeats after half a wave per frequency step. */
export function echoResponse({ echoes, spanHz, points, speed, centreHz = 6e9 }, distance) {
  const range = speed * (points - 1) / (2 * spanHz);
  const total = echoes.reduce((sum, { at, size }) => {
    const offset = ((distance - at) % range + 1.5 * range) % range - range / 2;
    const phase = -2 * turn * centreHz * at / speed;
    return add(sum, scale([Math.cos(phase), Math.sin(phase)], size * echoShape(2 * offset * spanHz / speed)));
  }, C(0));
  return { size: abs(total), range };
}

/** Share of the ideal gain that a horn opening `width` keeps in one plane when its walls meet `apex` behind it, all in wavelengths. */
export function hornShare(width, apex, taper = 'uniform', parts = 400) {
  let [re, im, power] = [0, 0, 0];
  for (let i = 0; i < parts; i++) {
    const s = 2 * (i + 0.5) / parts - 1;
    const field = taper === 'cosine' ? Math.cos(Math.PI * s / 2) : 1;
    const lag = Math.PI * (s * width / 2) ** 2 / apex;
    re += field * Math.cos(lag);
    im += field * Math.sin(lag);
    power += field ** 2;
  }
  return (re ** 2 + im ** 2) / (parts * power);
}

/** Loss in dB for pointing `errorDeg` away from the centre of a beam. */
export const pointingLossDb = (errorDeg, beamwidthDeg) => 12 * (errorDeg / beamwidthDeg) ** 2;
