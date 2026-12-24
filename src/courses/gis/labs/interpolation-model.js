/** Six invented rain gauges on a 10 by 8 km area. Positions are in km and daily totals in mm. */
export const area = { width: 10, height: 8 };
export const rainGauges = [
  { id: 'A', x: 1.5, y: 1.5, rain: 9 }, { id: 'B', x: 4.5, y: 1, rain: 12 }, { id: 'C', x: 8.5, y: 2, rain: 24 },
  { id: 'D', x: 2, y: 5.5, rain: 14 }, { id: 'E', x: 5.5, y: 4.5, rain: 18 }, { id: 'F', x: 8, y: 6.8, rain: 30 },
];

/** Share of each sample under inverse distance weighting. A sample at the point itself takes the whole weight. */
export function distanceWeights(distances, power) {
  const here = distances.findIndex(distance => distance < 1e-9);
  if (here >= 0) return distances.map((_, index) => Number(index === here));
  const nearest = Math.min(...distances);
  const raw = distances.map(distance => (nearest / distance) ** power);
  const total = raw.reduce((sum, value) => sum + value, 0);
  return raw.map(value => value / total);
}

export function inverseDistance(samples, power) {
  const weights = distanceWeights(samples.map(sample => sample.distance), power);
  return samples.reduce((sum, sample, index) => sum + weights[index] * sample.value, 0);
}

/** Estimate at (x, y) in km. `without` names a gauge that is held out. */
export function estimateRain(x, y, power, without) {
  const used = rainGauges.filter(gauge => gauge.id !== without);
  const weights = distanceWeights(used.map(gauge => Math.hypot(gauge.x - x, gauge.y - y)), power);
  return { shares: used.map((gauge, index) => ({ ...gauge, share: weights[index] })), rain: used.reduce((sum, gauge, index) => sum + weights[index] * gauge.rain, 0) };
}
