import { TWO_PI } from './physics.js';

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const toDb = (x) => 10 * Math.log10(x);
export const fromDb = (x) => Math.pow(10, x / 10);
export const wrapPi = (a) => a - TWO_PI * Math.round(a / TWO_PI);

export function sig(v, n = 3) {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e6 || a < 1e-3) return v.toExponential(n - 1).replace('e+', '×10^').replace('e-', '×10^-');
  return String(Number(v.toPrecision(n)));
}
export const fix = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
export const signed = (v, d = 1) => (Number.isFinite(v) ? `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}` : '—');
export const lenParts = (m) => (Math.abs(m) >= 1000 ? { value: sig(m / 1000), unit: 'km' } : { value: sig(m), unit: 'm' });
export const timeParts = (s) => {
  const a = Math.abs(s);
  if (a >= 1e-3) return { value: sig(s * 1e3), unit: 'ms' };
  if (a >= 1e-6) return { value: sig(s * 1e6), unit: 'µs' };
  return { value: sig(s * 1e9), unit: 'ns' };
};

/** Deterministic PRNG so noisy figures stay stable while sliders move. */
export function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard-normal quantile (Abramowitz & Stegun 26.2.23). */
export function normQuantile(p) {
  const q = p < 0.5 ? p : 1 - p;
  const t = Math.sqrt(-2 * Math.log(q));
  const x = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t);
  return p < 0.5 ? -x : x;
}
