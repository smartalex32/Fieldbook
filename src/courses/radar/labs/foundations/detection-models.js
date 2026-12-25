import { spread } from '../../figures/spread.js';

/** Two reflectors on a turning disc and a fixed hub, seen at a wavelength of 10 cm. Closing is positive. */
const WAVELENGTH = 0.1;
export function rotor({ rate, radius, tilt }, time) {
  const flat = Math.cos(tilt * Math.PI / 180); const a = 2 * Math.PI * rate * time;
  return { angle: a, near: radius * flat * Math.cos(a), speed: 2 * Math.PI * rate * radius * flat, doppler: -2 * (2 * Math.PI * rate) * radius * flat * Math.sin(a) / WAVELENGTH };
}
/** Spectrum of short pieces of the record, as rows of frequency (top is +450 Hz) and columns of time. 0 to 1. */
export function spectrogram(set, pieceMs, columns = 56, rows = 45, span = 2.2) {
  const fs = 1000; const n = Math.max(8, Math.round(pieceMs * fs / 1000)); const out = new Float32Array(columns * rows);
  const taper = Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / n)); const sum = taper.reduce((s, v) => s + v, 0);
  for (let col = 0; col < columns; col++) {
    const mid = span * (col + 0.5) / columns; const re = []; const im = [];
    for (let i = 0; i < n; i++) { const p = 4 * Math.PI * rotor(set, mid + (i - n / 2) / fs).near / WAVELENGTH; re.push(taper[i] * (0.33 + 0.97 * Math.cos(p))); im.push(taper[i] * 0.13 * Math.sin(p)); }
    for (let row = 0; row < rows; row++) {
      const f = 450 - 900 * row / (rows - 1); let x = 0; let y = 0; const [cs, sn] = [Math.cos(2 * Math.PI * f / fs), Math.sin(2 * Math.PI * f / fs)]; let [u, v] = [1, 0];
      for (let i = 0; i < n; i++) { x += re[i] * u + im[i] * v; y += im[i] * u - re[i] * v; [u, v] = [u * cs - v * sn, u * sn + v * cs]; }
      out[row * columns + col] = Math.min(1, Math.hypot(x, y) / sum);
    }
  }
  return out;
}

/** Share of cells above a threshold given in units of the mean. Both backgrounds have a mean of 1. */
export const tails = { even: x => Math.exp(-x), spiky: x => 0.95 * Math.exp(-x / 0.7) + 0.05 * Math.exp(-x / 6.7) };
function quantile(kind, share) { let [a, b] = [0, 80]; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (tails[kind](m) > share) a = m; else b = m; } return (a + b) / 2; }
export const FIELD = { cols: 32, rows: 15 };
const cellCount = FIELD.cols * FIELD.rows;
const order = list => list.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).map(([, k]) => k);
const places = {
  scattered: order(spread(cellCount, 7)),
  crests: order(spread(cellCount, 7).map((v, k) => { const x = k % FIELD.cols; const y = Math.floor(k / FIELD.cols); return Math.sin((x + 0.45 * y) * 0.62) + 0.5 * Math.cos(y * 0.5 + 0.9) + 0.35 * v; })),
};
/** Echo strength of every cell. The same values are used for both arrangements. */
export function clutterField(kind, layout) {
  const field = new Array(cellCount); places[layout].forEach((place, rank) => { field[place] = quantile(kind, (rank + 0.5) / cellCount); });
  return field;
}
export function clusters(field, threshold) {
  const seen = new Set(); let count = 0;
  field.forEach((v, start) => {
    if (v <= threshold || seen.has(start)) return; count++; const todo = [start]; seen.add(start);
    while (todo.length) { const k = todo.pop(); const x = k % FIELD.cols; [[x > 0, k - 1], [x < FIELD.cols - 1, k + 1], [k >= FIELD.cols, k - FIELD.cols], [k < cellCount - FIELD.cols, k + FIELD.cols]].forEach(([ok, next]) => { if (ok && field[next] > threshold && !seen.has(next)) { seen.add(next); todo.push(next); } }); }
  });
  return count;
}

/** Two equal paths. The lowest frequency falls in a null. Power in units of one path. Offset in MHz, extra path in m. */
export const twoPathPower = (offset, extra) => 4 * Math.sin(Math.PI * offset * extra / 300) ** 2;

/** Amplitudes in units of the RMS noise. `snr` is a power ratio. */
export const noiseShape = r => 2 * r * Math.exp(-r * r);
const besselScaled = z => { let s = 0; const n = 120; for (let k = 0; k < n; k++) s += Math.exp(z * (Math.cos(2 * Math.PI * k / n) - 1)); return s / n; };
export const echoShape = (r, snr, fading) => (fading ? 2 * r / (1 + snr) * Math.exp(-r * r / (1 + snr)) : 2 * r * Math.exp(-((r - Math.sqrt(snr)) ** 2)) * besselScaled(2 * r * Math.sqrt(snr)));
/** Function that gives the detection probability for a power threshold. */
export function detector(snr, fading) {
  if (fading) return power => Math.exp(-power / (1 + snr));
  const step = 0.02; const top = Math.sqrt(snr) + 6; const tail = [0];
  for (let r = top; r > 0; r -= step) tail.push(tail.at(-1) + step * echoShape(r - step / 2, snr, false));
  return power => { const at = (top - Math.sqrt(power)) / step; if (at <= 0) return 0; const k = Math.min(tail.length - 2, Math.floor(at)); return Math.min(1, tail[k] + (tail[k + 1] - tail[k]) * Math.min(1, at - k)); };
}

/** Threshold factors for exponential noise with n training cells on each side. */
const choose = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = v * (n - k + i) / i; return v; };
export const rankOf = n => Math.round(1.5 * n);
export function falseAlarmRate(method, n, factor) {
  if (method === 'mean') return (1 + factor / (2 * n)) ** (-2 * n);
  if (method === 'rank') { let p = 1; for (let i = 0; i < rankOf(n); i++) p *= (2 * n - i) / (2 * n - i + factor); return p; }
  const s = factor / n; let smaller = 0; for (let k = 0; k < n; k++) smaller += 2 * choose(n + k - 1, k) * (2 + s) ** -(n + k);
  return method === 'smaller' ? smaller : 2 * (1 + s) ** -n - smaller;
}
export function thresholdFactor(method, n, rate) { let [a, b] = [0, 1e4]; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (falseAlarmRate(method, n, m) > rate) a = m; else b = m; } return (a + b) / 2; }

export const CFAR_CELLS = 96; export const GUARD = 2;
/** Background and boats of one scene. Strength in units of the quiet noise. */
export function cfarScene(kind) {
  const boats = kind === 'pair' ? [[34, 60], [40, 200]] : kind === 'step' ? [[30, 60], [46, 40], [75, 500]] : [[30, 60], [66, 25]];
  const level = k => (kind === 'step' && k >= 50 ? 16 : 1); const random = spread(CFAR_CELLS, 661);
  const cells = random.map((u, k) => -Math.log(1 - 0.999 * u) * level(k)); boats.forEach(([k, v]) => { cells[k] += v; });
  return { boats: boats.map(([k]) => k), cells, level: random.map((_, k) => level(k)) };
}
export function background(cells, at, n, method) {
  if (at - n - GUARD < 0 || at + n + GUARD >= cells.length) return null;
  const left = cells.slice(at - GUARD - n, at - GUARD); const right = cells.slice(at + GUARD + 1, at + GUARD + 1 + n); const mean = list => list.reduce((s, v) => s + v, 0) / list.length;
  const [a, b] = [mean(left), mean(right)];
  return method === 'mean' ? (a + b) / 2 : method === 'larger' ? Math.max(a, b) : method === 'smaller' ? Math.min(a, b) : [...left, ...right].sort((x, y) => x - y)[rankOf(n) - 1];
}
/** Upper 95% limit of a rate after no event in n independent trials. */
export const upperRate = n => 1 - 0.05 ** (1 / n);
