// Shared constants and helpers for the SAR lab models. No React or DOM imports.

/** Speed of light in vacuum, metres per second. */
export const SPEED_OF_LIGHT = 299_792_458;

/** Mean Earth radius used for the spherical-Earth geometry, metres. */
export const EARTH_RADIUS = 6_371_000;

/** Sentinel-1 C-SAR centre frequency (ESA SentiWiki), hertz. */
export const SENTINEL1_FREQUENCY = 5.405e9;

/** Wavelength presets in metres. NISAR uses the nominal 1.257 GHz handbook frequency. */
export const BANDS = {
  c: { label: 'Sentinel-1 C-band (λ ≈ 5.55 cm)', wavelength: SPEED_OF_LIGHT / SENTINEL1_FREQUENCY },
  l: { label: 'NISAR L-band (λ ≈ 23.85 cm)', wavelength: SPEED_OF_LIGHT / 1.257e9 },
};

export const toRadians = degrees => degrees * Math.PI / 180;
export const toDegrees = radians => radians * 180 / Math.PI;

/** Power ratio to decibels, floored so a zero power never yields −Infinity. */
export function powerToDb(power, floorDb = -40) {
  if (!(power > 0)) return floorDb;
  return Math.max(floorDb, 10 * Math.log10(power));
}

export const dbToPower = db => 10 ** (db / 10);

/** Wrap a phase in radians into the interval (−π, π]. */
export function wrapPhase(phase) {
  const turn = 2 * Math.PI;
  let wrapped = phase - turn * Math.round(phase / turn);
  if (wrapped <= -Math.PI) wrapped += turn;
  return wrapped;
}

/** Deterministic Mulberry32 generator returning numbers in [0, 1). */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample by the Box–Muller method from a uniform generator. */
export function gaussian(random) {
  const u = Math.max(random(), 1e-12);
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Circular complex Gaussian sample with unit mean power, as [re, im]. */
export function complexGaussian(random) {
  const u = Math.max(random(), 1e-12);
  const v = random();
  const radius = Math.sqrt(-Math.log(u));
  return [radius * Math.cos(2 * Math.PI * v), radius * Math.sin(2 * Math.PI * v)];
}

/** Format a finite number with fixed decimals, or return the fallback text. */
export function fixed(value, digits = 1, fallback = '—') {
  if (!Number.isFinite(value)) return fallback;
  const text = value.toFixed(digits);
  return text.startsWith('-') && Number(text) !== 0 ? '−' + text.slice(1) : text.replace(/^-/, '');
}

export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}
