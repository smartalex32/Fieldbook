import { DEG, TWO_PI } from './physics.js';
import { toDb } from './numeric.js';

export const MESH_NT = 60; // theta intervals (0 → 90°)
export const MESH_NP = 96; // phi intervals (0 → 360°)
export const MESH_DIR = (() => {
  const out = new Float32Array((MESH_NT + 1) * (MESH_NP + 1) * 3);
  for (let i = 0; i <= MESH_NT; i++) {
    const th = (i / MESH_NT) * (Math.PI / 2);
    for (let j = 0; j <= MESH_NP; j++) {
      const ph = (j / MESH_NP) * TWO_PI;
      const o = (i * (MESH_NP + 1) + j) * 3;
      out[o] = Math.sin(th) * Math.cos(ph);
      out[o + 1] = Math.sin(th) * Math.sin(ph);
      out[o + 2] = Math.cos(th);
    }
  }
  return out;
})();

function taperWeights(n, kind) {
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (kind === 'hamming') w[i] = n > 1 ? 0.54 - 0.46 * Math.cos((TWO_PI * i) / (n - 1)) : 1;
    else if (kind === 'hann') w[i] = 0.5 - 0.5 * Math.cos((TWO_PI * (i + 1)) / (n + 1));
    else w[i] = 1;
  }
  return w;
}

/** Real-valued array factor of a symmetric, centred line of n elements. */
function lineFactor(n, d, kind) {
  const w = taperWeights(n, kind);
  const pos = new Float64Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    pos[i] = i - (n - 1) / 2;
    sum += w[i];
  }
  const k = TWO_PI * d;
  return {
    sum,
    at: (s) => {
      let a = 0;
      for (let i = 0; i < n; i++) a += w[i] * Math.cos(k * pos[i] * s);
      return a / sum;
    },
  };
}

function crossing(db, ipk, dir) {
  let i = ipk;
  while (i + dir >= 0 && i + dir < db.length) {
    const a = db[i];
    const b = db[i + dir];
    if (b <= -3.0103) return Math.abs(i - ipk) + (a + 3.0103) / (a - b);
    i += dir;
  }
  return null;
}

function peakSidelobe(db, ipk) {
  let best = -Infinity;
  for (const dir of [1, -1]) {
    let i = ipk;
    while (i + dir >= 0 && i + dir < db.length && db[i + dir] <= db[i]) i += dir;
    if (i + dir < 0 || i + dir >= db.length) continue; // ran off the end: no sidelobes this side
    for (let j = i; j >= 0 && j < db.length; j += dir) best = Math.max(best, db[j]);
  }
  return best > -100 ? best : null;
}

export function computePattern({ nx, ny, d, theta0, phi0, taper, range }) {
  const ax = lineFactor(nx, d, taper);
  const ay = lineFactor(ny, d, taper);
  const t0 = theta0 * DEG;
  const p0 = phi0 * DEG;
  const u0 = Math.sin(t0) * Math.cos(p0);
  const v0 = Math.sin(t0) * Math.sin(p0);
  const power = (u, v) => {
    const cz = 1 - u * u - v * v;
    if (cz <= 0) return 0;
    const a = ax.at(u - u0) * ay.at(v - v0);
    return a * a * Math.sqrt(cz); // element pattern cos θ
  };

  const V = (MESH_NT + 1) * (MESH_NP + 1);
  const raw = new Float64Array(V);
  let pmax = 0;
  for (let q = 0; q < V; q++) {
    const p = power(MESH_DIR[q * 3], MESH_DIR[q * 3 + 1]);
    raw[q] = p;
    if (p > pmax) pmax = p;
  }

  // principal cuts through the beam peak, 0.1° apart
  const nCut = 1801;
  const cutAng = new Float64Array(nCut);
  const scanRaw = new Float64Array(nCut);
  const crossRaw = new Float64Array(nCut);
  const bx = Math.sin(t0) * Math.cos(p0);
  const by = Math.sin(t0) * Math.sin(p0);
  const bz = Math.cos(t0);
  const tx = -Math.sin(p0);
  const ty = Math.cos(p0);
  for (let i = 0; i < nCut; i++) {
    const a = (-90 + i * 0.1) * DEG;
    cutAng[i] = -90 + i * 0.1;
    scanRaw[i] = power(Math.sin(a) * Math.cos(p0), Math.sin(a) * Math.sin(p0)); // plane through broadside and the beam
    crossRaw[i] = power(bx * Math.cos(a) + tx * Math.sin(a), by * Math.cos(a) + ty * Math.sin(a));
    pmax = Math.max(pmax, scanRaw[i], crossRaw[i]);
  }
  const toDbN = (p) => Math.max(-120, toDb(p / pmax + 1e-12));
  const scanDb = Array.from(scanRaw, toDbN);
  const crossDb = Array.from(crossRaw, toDbN);
  let iScan = 0;
  let iCross = 0;
  for (let i = 0; i < nCut; i++) {
    if (scanDb[i] > scanDb[iScan]) iScan = i;
    if (crossDb[i] > crossDb[iCross]) iCross = i;
  }
  const hp = (db, ip) => {
    const a = crossing(db, ip, 1);
    const b = crossing(db, ip, -1);
    return a !== null && b !== null ? (a + b) * 0.1 : null;
  };
  const scanPeakAngle = cutAng[iScan];

  // directivity: ∫P dΩ = ∬ |AFx AFy|² du dv because the cos θ element cancels the Jacobian
  const NU = 401;
  const du = 2 / (NU - 1);
  const fxs = new Float64Array(NU);
  const fys = new Float64Array(NU);
  for (let i = 0; i < NU; i++) {
    const s = -1 + i * du;
    const a = ax.at(s - u0);
    const b = ay.at(s - v0);
    fxs[i] = a * a;
    fys[i] = b * b;
  }
  let integ = 0;
  for (let i = 0; i < NU; i++) {
    const u = -1 + i * du;
    for (let j = 0; j < NU; j++) {
      const v = -1 + j * du;
      if (u * u + v * v < 1) integ += fxs[i] * fys[j];
    }
  }
  integ *= du * du;
  const D = (4 * Math.PI * pmax) / integ;

  // grating lobes: any other Floquet order that lands inside the visible disc
  let grating = false;
  for (let kx = -2; kx <= 2; kx++) {
    for (let ky = -2; ky <= 2; ky++) {
      if (!kx && !ky) continue;
      const gu = u0 + kx / d;
      const gv = v0 + ky / d;
      if (gu * gu + gv * gv < 1) grating = true;
    }
  }

  return {
    nx,
    ny,
    pmax,
    raw,
    range,
    scanAng: cutAng,
    scanDb,
    crossDb,
    scanPeakAngle,
    hpbwScan: hp(scanDb, iScan),
    hpbwCross: hp(crossDb, iCross),
    psl: peakSidelobe(scanDb, iScan),
    dirDbi: toDb(D),
    scanLossDb: toDb(Math.cos(t0)),
    grating,
    u0,
    v0,
    beam: [bx, by, bz],
  };
}
