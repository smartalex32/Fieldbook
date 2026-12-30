export const sample = (f, a, b, n = 100) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + (i * (b - a)) / n;
    return [x, f(x)];
  });
export function clock(e) {
  const start = 2 ** e,
    gap = 2 ** (e - 23);
  return {
    start,
    gap,
    offset: Math.fround(start + 1) - start,
    ticks: sample(() => 0, 0, 8, 8 / gap).map(([t]) => t),
  };
}
export const flow = (t) => t * t;
export const residual = (x) => flow(x) - 2;
export function trapezia(n) {
  const edge = sample(flow, 0, 2, n);
  return { edge, volume: edge.slice(1).reduce((total, [, v], i) => total + (v + edge[i][1]) / n, 0) };
}
export const allowance = (v) => 0.001 + 0.0001 * v;
export const objective = (x) => 2 * (x - 3) ** 2;
export function descent(step) {
  const positions = [0];
  for (let n = 0; n < 4; n++) {
    const x = positions.at(-1);
    positions.push(x - step * 4 * (x - 3));
  }
  return positions;
}
export function stages(h) {
  const a = -1,
    b = -(1 + (h * a) / 2),
    c = -(1 + (h * b) / 2),
    d = -(1 + h * c);
  return { slopes: [a, b, c, d], next: 1 + (h * (a + 2 * b + 2 * c + d)) / 6 };
}
export const temperatures = [0, 2, 8, 2, 0];
export const diffuse = (row) =>
  row.map((v, i) => (i === 0 || i === row.length - 1 ? v : (row[i - 1] + 2 * v + row[i + 1]) / 4));
export const benchmark = (h) => 8 + 0.025 * h * h;
