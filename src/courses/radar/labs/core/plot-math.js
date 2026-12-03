import { clamp } from './numeric.js';

export function fmtTick(v) {
  if (!Number.isFinite(v)) return '';
  if (Math.abs(v) >= 10000) return `${Number((v / 1000).toPrecision(3))}k`;
  return String(Number(v.toPrecision(4)));
}

export function niceTicks(lo, hi, count = 5) {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(12)));
  }
  return out;
}

export function niceCeil(v) {
  if (!(v > 0)) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * mag >= v * (1 - 1e-9)) return m * mag;
  return 10 * mag;
}

export function logTicks(lo, hi, decadesOnly) {
  const out = [];
  const a = Math.floor(Math.log10(lo));
  const b = Math.ceil(Math.log10(hi));
  for (let e = a; e <= b; e++) {
    for (const m of decadesOnly ? [1] : [1, 2, 5]) {
      const v = m * Math.pow(10, e);
      if (v >= lo * (1 - 1e-9) && v <= hi * (1 + 1e-9)) out.push(v);
    }
  }
  return out;
}

export function makeScale([d0, d1], [r0, r1], kind) {
  if (kind === 'log') {
    const a = Math.log10(d0);
    const b = Math.log10(d1);
    return (v) => r0 + ((Math.log10(Math.max(v, 1e-30)) - a) / (b - a)) * (r1 - r0);
  }
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

export const pathOf = (pts) => {
  let d = '';
  for (let i = 0; i < pts.length; i++) d += `${i ? 'L' : 'M'}${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  return d;
};

/** Build an SVG path from data arrays, skipping non-finite values. */
export function curve(xs, ys, fx, fy, yClamp) {
  let d = '';
  let pen = false;
  for (let i = 0; i < xs.length; i++) {
    if (!Number.isFinite(xs[i]) || !Number.isFinite(ys[i])) {
      pen = false;
      continue;
    }
    const py = clamp(fy(ys[i]), -yClamp, yClamp);
    d += `${pen ? 'L' : 'M'}${fx(xs[i]).toFixed(1)} ${py.toFixed(1)}`;
    pen = true;
  }
  return d;
}
