import { storagePulse } from './models.js';

export const samples = (fn, start, end, n = 120) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = start + ((end - start) * i) / n;
    return [x, fn(x)];
  });
export const logger = (t) => 5 * Math.exp(-t / 90);
export const waitFor = (gap) => -90 * Math.log(gap / 5);
export const pointer = (degrees, radius = 1) => [
  radius * Math.cos((degrees * Math.PI) / 180),
  radius * Math.sin((degrees * Math.PI) / 180),
];
export const arc = (x, y, r, a, b) =>
  samples((t) => t, a, b, 60).map(([t]) => {
    const [dx, dy] = pointer(t, r);
    return [x + dx, y - dy];
  });
export const force = (u, v) => [3 * u - v, 3 * v - u];
export const depth = (t) => 0.2 + 0.00002 * t * t;
export const rate = (t) => 0.00004 * t;
export function windowRate(seconds) {
  const start = 100 - seconds;
  return { start, slope: (depth(100) - depth(start)) / seconds };
}
export const lining = (w) => w + 4 / w;
export const storm = (t) => (t <= 120 ? t / 200 : (300 - t) / 300);
export const drive = (w) => 100000 / Math.hypot(40000 - 1000 * w * w, 4000 * w);
export const release = [
  (t) => Math.exp(-2 * t) * (Math.cos(6 * t) + Math.sin(6 * t) / 3),
  (t) => (1 + Math.sqrt(40) * t) * Math.exp(-Math.sqrt(40) * t),
  (t) => (10 * Math.exp(-4 * t) - 4 * Math.exp(-10 * t)) / 6,
];
export const pulse = (capped) => storagePulse({ inflow: 0.5, coefficient: 0.5, capped });

export const poolDepth = (volume, width) => volume / (10 * width);
export const poolGradient = (width, depth) => [10 * depth, 10 * width];

// A 100 m² basin starts at 0.25 m. Both outlets initially pass 0.25 m³/s.
export const emptying = (time, squareRoot) =>
  squareRoot ? Math.max(0, 0.5 - time / 400) ** 2 : 0.25 * Math.exp(-time / 100);

export const powerLevel = (watts, reference) => 10 * Math.log10(watts / reference);
export const cubeMeasures = (side) => ({ face: side ** 2, volume: side ** 3 });

// Tangent to w + 4/w at a one-metre base.
export const tangentLining = (w) => lining(1) - 3 * (w - 1);
export const fadingFlow = (t) => 0.5 * Math.exp(-t / 60);
export const collected = (t) => 60 * (fadingFlow(0) - fadingFlow(t));
export const motion = (t) => pointer(360 * t, 3)[0];
