export function grid(start, end, count) {
  return Array.from({ length: count }, (_, i) => start + (end - start) * i / (count - 1));
}

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  };
}

export function normal(random) {
  return Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
}

export function softmax(values) {
  const max = Math.max(...values);
  const weights = values.map(value => Math.exp(value - max));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / total);
}
