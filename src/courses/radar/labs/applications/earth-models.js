/* Models for radar images, heights, ground radar and planetary radar. Angles in degrees. */

const rad = degrees => degrees * Math.PI / 180;
const c0 = 3e8;

/** Slant and ground range resolution in metres. */
export const slantCell = megahertz => c0 / (2 * megahertz * 1e6);
export const groundCell = (megahertz, incidence) => slantCell(megahertz) / Math.sin(rad(incidence));
/** Length of a facing slope in the image compared with flat ground of the same map length. Negative: the top comes first. */
export const slopeScale = (slope, incidence) => 1 - Math.tan(rad(slope)) / Math.tan(rad(incidence));

/** Where the ray over the summit reaches flat ground, counted from the middle of the hill in half-widths. Shadow starts when the far slope is steeper than the view. */
export const inShadow = (slope, incidence) => slope > 90 - incidence;
export const shadowEnd = (slope, incidence) => Math.tan(rad(slope)) * Math.tan(rad(incidence));

/** Phase in degrees against movement in cm along the line of sight, as unbroken pieces. It starts at 0 and jumps after each half turn. */
export const cBandFringe = 2.8;
export const fringePieces = turns => [[[0, 0], [cBandFringe / 2, 180]], ...Array.from({ length: turns - 1 }, (_, k) => [[(k + 0.5) * cBandFringe, -180], [(k + 1.5) * cBandFringe, 180]]), [[(turns - 0.5) * cBandFringe, -180], [turns * cBandFringe, 0]]];

/** The same even field with one look, and as real averages of 4 by 4 of those pixels. */
export function speckleField(columns = 16, rows = 12, block = 4) {
  let seed = 1102; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const one = Array.from({ length: rows }, () => Array.from({ length: columns }, () => -Math.log(1 - 0.9999 * random())));
  const averaged = Array.from({ length: rows / block }, (_, j) => Array.from({ length: columns / block }, (_, i) => one.slice(j * block, (j + 1) * block).flatMap(row => row.slice(i * block, (i + 1) * block)).reduce((a, b) => a + b) / block ** 2));
  return { one, averaged };
}

/** Half axes of the drawn curve of equal detour, and the distance of the two stations from its middle. */
export const equalDetour = { a: 158, b: 78, focus: Math.sqrt(158 ** 2 - 78 ** 2) };

function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x < 0 ? -y : y;
}
/** Two-way time in ns by which a higher sea makes the echo earlier. */
export const seaShift = metres => 2 * metres / c0 * 1e9;
/** Width in ns of the leading edge: the pulse itself and waves of the given significant height. */
export const edgeWidth = waves => Math.hypot(1.6, 2 * (waves / 4) / c0 * 1e9);
/** Echo power of an ocean altimeter at a time in ns, compared with a calm sea at level 0. */
export const seaEcho = (ns, waves, level) => { const t = ns + seaShift(level); return 0.5 * (1 + erf(t / (Math.SQRT2 * edgeWidth(waves)))) * Math.exp(-Math.max(0, t) / 220); };

/** Ground radar: speed in m/ns, and the time in ns there and back to a point at a depth and a sideways distance. */
export const groundSpeed = permittivity => 0.3 / Math.sqrt(permittivity);
export const groundTime = (depth, aside, permittivity) => 2 * Math.hypot(depth, aside) / groundSpeed(permittivity);
export const depthFrom = (time, permittivity) => time * groundSpeed(permittivity) / 2;

export const fringe = 28;
const smooth = t => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };
/** Line-of-sight change in mm at a place from 0 to 1, when the right side sinks by `sunk` mm and is seen at 35 degrees. */
export const sightChange = (place, sunk) => sunk * Math.cos(rad(35)) * smooth(place);
export const river = [0.4, 0.6];
/** Places, real change, folded phase in degrees and the change found by joining neighbours. */
export function fringeProfile({ sunk, gap }) {
  let last = null; let total = 0;
  return Array.from({ length: 201 }, (_, k) => {
    const place = k / 200;
    const real = sightChange(place, sunk);
    const phase = ((360 * real / fringe + 180) % 360 + 360) % 360 - 180;
    if (gap && place > river[0] && place < river[1]) return { place, real, phase: null, joined: null };
    if (last !== null) { let step = phase - last; if (step > 180) step -= 360; if (step < -180) step += 360; total += step; }
    last = phase;
    return { place, real, phase, joined: total * fringe / 360 };
  });
}

/** Passive radar: transmitter at 0 and receiver at `base` km on the x axis. */
export function detour([x, y], base = 8) {
  const [first, second] = [Math.hypot(x, y), Math.hypot(x - base, y)];
  return { first, second, sum: first + second, extra: first + second - base, microseconds: (first + second - base) / 0.3 };
}

/** Asteroid of 1 km radius that turns once in 4 hours. Depth in m behind the nearest point and closing speed in cm/s. */
export function spotOnAsteroid({ latitude, longitude, view }) {
  const [lat, lon, look] = [latitude, longitude, view].map(rad);
  const facing = Math.sin(lat) * Math.sin(look) + Math.cos(lat) * Math.cos(look) * Math.cos(lon);
  return { visible: facing > 0, depth: 1000 * (1 - facing), speed: -100 * 1000 * 2 * Math.PI / 14400 * Math.cos(lat) * Math.sin(lon) * Math.cos(look), x: Math.cos(lat) * Math.sin(lon), y: Math.sin(lat) * Math.cos(look) - Math.cos(lat) * Math.sin(look) * Math.cos(lon) };
}
