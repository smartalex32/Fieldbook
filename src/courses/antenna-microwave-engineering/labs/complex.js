// Minimal complex arithmetic on [re, im] pairs. Pure functions keep the lab models testable in Node.
export const C = (re, im = 0) => [re, im];
export const add = ([a, b], [c, d]) => [a + c, b + d];
export const sub = ([a, b], [c, d]) => [a - c, b - d];
export const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
export const scale = ([a, b], k) => [a * k, b * k];
export const conj = ([a, b]) => [a, -b];
export const abs = ([a, b]) => Math.hypot(a, b);
export const arg = ([a, b]) => Math.atan2(b, a);
export const polar = (magnitude, angle) => [magnitude * Math.cos(angle), magnitude * Math.sin(angle)];
export function div([a, b], [c, d]) {
  const denominator = c * c + d * d;
  return [(a * c + b * d) / denominator, (b * c - a * d) / denominator];
}
