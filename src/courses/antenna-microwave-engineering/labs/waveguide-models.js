export const C0 = 299792458; // exact vacuum speed of light in m/s
export const ETA0 = 376.730313412; // free-space wave impedance in ohms (CODATA 2022 value)

export const bands = {
  wr90: { label: 'WR-90 (X band, 22.86 × 10.16 mm)', a: 22.86e-3, b: 10.16e-3, recommended: [8.2, 12.4] },
  wr62: { label: 'WR-62 (Ku band, 15.80 × 7.90 mm)', a: 15.799e-3, b: 7.899e-3, recommended: [12.4, 18] },
  wr42: { label: 'WR-42 (K band, 10.67 × 4.32 mm)', a: 10.668e-3, b: 4.318e-3, recommended: [18, 26.5] },
};

export const modes = [
  { key: 'TE10', kind: 'TE', m: 1, n: 0 },
  { key: 'TE20', kind: 'TE', m: 2, n: 0 },
  { key: 'TE01', kind: 'TE', m: 0, n: 1 },
  { key: 'TE11', kind: 'TE', m: 1, n: 1 },
  { key: 'TM11', kind: 'TM', m: 1, n: 1 },
];

/** Cutoff frequency in hertz for a rectangular guide filled with a lossless dielectric of relative permittivity epsilonR. */
export function cutoffHz({ a, b, m, n, epsilonR = 1 }) {
  return C0 / (2 * Math.sqrt(epsilonR)) * Math.sqrt((m / a) ** 2 + (n / b) ** 2);
}

/** Propagation quantities at frequency f. At cutoff there is neither axial phase advance nor exponential decay. */
export function propagation({ a, b, m, n, kind = 'TE', frequencyHz, epsilonR = 1 }) {
  const fc = cutoffHz({ a, b, m, n, epsilonR });
  const speed = C0 / Math.sqrt(epsilonR);
  const eta = ETA0 / Math.sqrt(epsilonR);
  if (frequencyHz <= fc) {
    const attenuationNpPerM = (2 * Math.PI / speed) * Math.sqrt((fc - frequencyHz) * (fc + frequencyHz));
    return {
      fc, propagates: false, atCutoff: frequencyHz === fc,
      attenuationDbPerMm: attenuationNpPerM * 20 * Math.LOG10E / 1000,
    };
  }
  const root = Math.sqrt((frequencyHz - fc) * (frequencyHz + fc)) / frequencyHz;
  return {
    fc, propagates: true, atCutoff: false,
    guideWavelength: speed / frequencyHz / root,
    phaseVelocityOverC: 1 / root / Math.sqrt(epsilonR),
    groupVelocityOverC: root / Math.sqrt(epsilonR),
    waveImpedance: kind === 'TE' ? eta / root : eta * root,
  };
}

/** Transverse electric field [across the broad wall, across the narrow wall] of mode (m, n), relative to its larger part. u = x/a and v = y/b. */
export function transverseVector({ kind, m, n, a, b }, u, v) {
  const sx = Math.sin(m * Math.PI * u);
  const cx = Math.cos(m * Math.PI * u);
  const sy = Math.sin(n * Math.PI * v);
  const cy = Math.cos(n * Math.PI * v);
  const ka = m / a;
  const kb = n / b;
  // The two parts cannot reach their maxima together. Normalise by the larger coefficient.
  const largest = Math.max(ka, kb);
  return (kind === 'TE' ? [kb * cx * sy, -ka * sx * cy] : [ka * cx * sy, kb * sx * cy]).map(part => part / largest);
}

export const transverseField = (mode, u, v) => Math.hypot(...transverseVector(mode, u, v));

/** Angle in degrees between the guide axis and the two plane waves that make up a mode, or null below cutoff. */
export const bounceAngleDeg = (cutoff, frequencyHz) => frequencyHz > cutoff ? Math.asin(cutoff / frequencyHz) * 180 / Math.PI : null;

/** All TE and TM modes with cutoff at or below the limit, sorted by cutoff. Used for the mode table. */
export function modeList({ a, b, epsilonR = 1, limitHz }) {
  const list = [];
  for (let m = 0; m <= 6; m++) {
    for (let n = 0; n <= 6; n++) {
      if (m === 0 && n === 0) continue;
      const fc = cutoffHz({ a, b, m, n, epsilonR });
      if (fc <= limitHz) {
        list.push({ key: 'TE' + m + n, kind: 'TE', m, n, fc });
        if (m >= 1 && n >= 1) list.push({ key: 'TM' + m + n, kind: 'TM', m, n, fc });
      }
    }
  }
  return list.sort((p, q) => p.fc - q.fc || p.key.localeCompare(q.key));
}

/** Frequency window with only the dominant mode: from TE10 cutoff to the next-lowest cutoff. */
export function singleModeWindow({ a, b, epsilonR = 1 }) {
  const fc10 = cutoffHz({ a, b, m: 1, n: 0, epsilonR });
  const next = Math.min(cutoffHz({ a, b, m: 2, n: 0, epsilonR }), cutoffHz({ a, b, m: 0, n: 1, epsilonR }));
  return { lowHz: fc10, highHz: next };
}

/** Circular guide cutoff in hertz for the first roots of J1' (TE11) and J0 (TM01). radius in metres. */
export const circularCutoffHz = (radius, root, epsilonR = 1) => root * C0 / (2 * Math.PI * radius * Math.sqrt(epsilonR));
export const CIRCULAR_ROOTS = { TE11: 1.8412, TM01: 2.4048, TE21: 3.0542, TE01: 3.8317 };
