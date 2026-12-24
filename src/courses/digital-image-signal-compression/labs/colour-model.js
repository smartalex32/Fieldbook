/* Brightness and colour-difference planes with the usual full-range JPEG weights (red 0.299, green 0.587, blue 0.114). */
export const toPlanes = ([r, g, b]) => { const y = 0.299 * r + 0.587 * g + 0.114 * b; return [y, (b - y) / 1.772, (r - y) / 1.402]; };
export const toColour = ([y, cb, cr]) => {
  const [r, b] = [y + 1.402 * cr, y + 1.772 * cb];
  return [r, (y - 0.299 * r - 0.114 * b) / 0.587, b].map(value => Math.min(255, Math.max(0, Math.round(value))));
};

/** Splits rows of colours into three planes and averages the two colour planes over 2 by 2 pixels. */
export function subsample(rows) {
  const planes = rows.map(row => row.map(toPlanes));
  const small = [1, 2].map(plane => Array.from({ length: rows.length / 2 }, (_, r) => Array.from({ length: rows[0].length / 2 }, (_, k) =>
    (planes[2 * r][2 * k][plane] + planes[2 * r + 1][2 * k][plane] + planes[2 * r][2 * k + 1][plane] + planes[2 * r + 1][2 * k + 1][plane]) / 4)));
  const decoded = planes.map((row, r) => row.map(([y], k) => toColour([y, small[0][r >> 1][k >> 1], small[1][r >> 1][k >> 1]])));
  return { light: planes.map(row => row.map(([y]) => y)), small, decoded, stored: rows.flat().length + 2 * small[0].flat().length };
}
