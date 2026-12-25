export const chipPatterns = { a: [1, 1, -1, -1], b: [1, -1, 1, -1] };

/**
 * One symbol of station A, +1, with station B on top. B sends −1 and then +1, and runs `early` chips ahead.
 * The score is the average of the received chips times A's pattern.
 */
export function despread({ strength, early }) {
  const b = [-1, 1].flatMap(symbol => chipPatterns.b.map(chip => symbol * chip)).slice(early, early + 4);
  const wanted = chipPatterns.a;
  const other = b.map(chip => strength * chip);
  const received = wanted.map((chip, k) => chip + other[k]);
  const products = received.map((value, k) => value * chipPatterns.a[k]);
  return { wanted, other, received, products, score: products.reduce((sum, value) => sum + value, 0) / 4 };
}

/** Running average of one complex tone compared with another that makes `difference` more turns in the window. */
export function toneOverlap(difference, count = 160) {
  const at = t => difference === 0 ? [t, 0] : [Math.sin(2 * Math.PI * difference * t) / (2 * Math.PI * difference), (1 - Math.cos(2 * Math.PI * difference * t)) / (2 * Math.PI * difference)];
  const path = Array.from({ length: count + 1 }, (_, k) => at(k / count));
  return { path, size: Math.hypot(...at(1)) };
}

/** Two antennas each see a weighted sum of two symbols. The weights are unit rows `angle` degrees apart. */
export function twoStreams({ angle, noise }) {
  const rad = Math.PI / 180;
  const rows = [45, 45 - angle].map(a => [Math.cos(a * rad), Math.sin(a * rad)]);
  const [[a, b], [p, q]] = rows;
  const spread = Math.sin(angle * rad);
  const solvable = spread > 1e-9;
  // Standard deviation of each recovered symbol when both antennas carry the same independent noise.
  const error = solvable ? [noise * Math.hypot(b, q) / spread, noise * Math.hypot(a, p) / spread] : [Infinity, Infinity];
  // Error of the worse symbol for one unit of noise, so it also holds when the noise is zero.
  const growth = solvable ? Math.max(Math.hypot(b, q), Math.hypot(a, p)) / spread : Infinity;
  return { rows, spread, solvable, error, growth };
}
