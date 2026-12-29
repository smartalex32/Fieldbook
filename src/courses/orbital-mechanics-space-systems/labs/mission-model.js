import { MU, period } from './orbit-model.js';

// Mission sizing uses kilometres, seconds and km/s at the interface.
export function transfer(outer, inner = 7000) {
  const a = (inner + outer) / 2;
  const speed = (r, axis) => Math.sqrt(MU / 1e9 * (2 / r - 1 / axis));
  const departure = speed(inner, inner), arrival = speed(outer, outer);
  const first = speed(inner, a) - departure, second = arrival - speed(outer, a);
  return { inner, outer, a, departure, arrival, first, second, coast: outer === inner ? 0 : period(a * 1000) / 2 };
}

export function reserve(minutes) {
  const delivered = 45 * minutes / 60;
  return { delivered, nominal: delivered / (0.8 * 0.9) };
}
