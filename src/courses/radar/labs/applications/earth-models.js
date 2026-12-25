/* Models for radar images, heights, ground radar and planetary radar. Angles in degrees. */

const rad = degrees => degrees * Math.PI / 180;
const c0 = 3e8;

/** Slant and ground range resolution in metres. */
export const slantCell = megahertz => c0 / (2 * megahertz * 1e6);
export const groundCell = (megahertz, incidence) => slantCell(megahertz) / Math.sin(rad(incidence));
/** Length of a facing slope in the image compared with flat ground of the same map length. Negative: the top comes first. */
export const slopeScale = (slope, incidence) => 1 - Math.tan(rad(slope)) / Math.tan(rad(incidence));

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
