// Radiation from a plane aperture with a separable amplitude taper, in the far field.
// Coordinates are normalised to the aperture half-size, so s runs from -1 to 1 (rectangular cut) or rho from 0 to 1 (circular).
// The pattern is the Fourier transform of the aperture field. The obliquity factor of the aperture's own element is ignored.

export const rectangularTapers = {
  uniform: { label: 'Uniform', firstZero: Math.PI, fn: () => 1 },
  cosine: { label: 'Cosine', firstZero: 1.5 * Math.PI, fn: s => Math.cos(Math.PI * s / 2) },
  cosineSquared: { label: 'Cosine squared', firstZero: 2 * Math.PI, fn: s => Math.cos(Math.PI * s / 2) ** 2 },
};

export const circularTapers = {
  uniform: { label: 'Uniform', power: 0, firstZero: 3.8317059702 },
  parabolic: { label: 'Parabolic, (1 − ρ²)', power: 1, firstZero: 5.1356223018 },
  parabolicSquared: { label: 'Parabolic squared, (1 − ρ²)²', power: 2, firstZero: 6.3801618959 },
};

function simpson(fn, from, to, intervals) {
  const h = (to - from) / intervals;
  let sum = fn(from) + fn(to);
  for (let i = 1; i < intervals; i++) sum += fn(from + i * h) * (i % 2 ? 4 : 2);
  return sum * h / 3;
}

/** Bessel function of the first kind of integer order by its integral representation. */
export function besselJ(order, x) {
  const intervals = Math.max(200, Math.ceil(Math.abs(x) * 4) * 2);
  return simpson(tau => Math.cos(order * tau - x * Math.sin(tau)), 0, Math.PI, intervals) / Math.PI;
}

/** Normalised field pattern of a rectangular aperture of width widthWavelengths at u = sin(theta). Peak is 1 at u = 0. */
export function rectangularField(taper, widthWavelengths, u) {
  const fn = rectangularTapers[taper].fn;
  const k = Math.PI * widthWavelengths * u;
  const real = simpson(s => fn(s) * Math.cos(k * s), 0, 1, 200);
  return Math.abs(real) / simpson(fn, 0, 1, 200);
}

/** Normalised field of a circular aperture with taper (1 - rho^2)^p: (p+1)! (2/x)^(p+1) J_(p+1)(x), x = pi D u / lambda. */
export function circularField(taper, diameterWavelengths, u) {
  const p = circularTapers[taper].power;
  const x = Math.PI * diameterWavelengths * Math.abs(u);
  if (x < 1e-6) return 1;
  const factorial = [1, 2, 6][p];
  return Math.abs(factorial * (2 / x) ** (p + 1) * besselJ(p + 1, x));
}

/** Taper efficiency: how much the taper reduces directivity compared with a uniform aperture of the same area. */
export function rectangularTaperEfficiency(taper) {
  const fn = rectangularTapers[taper].fn;
  return simpson(fn, -1, 1, 2000) ** 2 / (2 * simpson(s => fn(s) ** 2, -1, 1, 2000));
}

export function circularTaperEfficiency(taper) {
  const p = circularTapers[taper].power;
  const a = simpson(rho => (1 - rho * rho) ** p * rho, 0, 1, 2000);
  const b = simpson(rho => (1 - rho * rho) ** (2 * p) * rho, 0, 1, 2000);
  return a * a / (0.5 * b);
}

/** Directivity from the aperture area in square wavelengths and taper efficiency: D = 4 pi A eps / lambda^2. */
export const apertureDirectivity = (areaWavelengthsSquared, efficiency) => 4 * Math.PI * areaWavelengthsSquared * efficiency;

export function aperturePatternAt({ shape, taper, sizeWavelengths }, thetaDeg) {
  const u = Math.sin(thetaDeg * Math.PI / 180);
  return shape === 'circular' ? circularField(taper, sizeWavelengths, u) : rectangularField(taper, sizeWavelengths, u);
}

/** Pattern cut over theta from -90 to 90 degrees with half-power beamwidth, first-null full width and peak sidelobe level. */
export function apertureCut({ shape, taper, sizeWavelengths, samples = 721 }) {
  const thetas = Array.from({ length: samples }, (_, i) => -90 + 180 * i / (samples - 1));
  const values = thetas.map(theta => aperturePatternAt({ shape, taper, sizeWavelengths }, theta));
  const centre = (samples - 1) / 2;
  const half = 1 / Math.SQRT2;
  let hpbw = null;
  for (let i = centre; i < samples - 1; i++) {
    if (values[i + 1] <= half) {
      const t = (values[i] - half) / (values[i] - values[i + 1]);
      hpbw = 2 * (thetas[i] + t * (thetas[i + 1] - thetas[i]));
      break;
    }
  }
  const tapers = shape === 'circular' ? circularTapers : rectangularTapers;
  const sineAtNull = tapers[taper].firstZero / (Math.PI * sizeWavelengths);
  const nullAngle = sineAtNull <= 1 ? Math.asin(sineAtNull) * 180 / Math.PI : null;
  let side = 0;
  if (nullAngle !== null) {
    for (let i = centre; i < samples; i++) {
      if (thetas[i] > nullAngle) side = Math.max(side, values[i]);
    }
  }
  return {
    thetas, values, hpbwDeg: hpbw,
    firstNullDeg: nullAngle === null ? null : 2 * nullAngle,
    sidelobeDb: side > 0 ? 20 * Math.log10(side) : null,
  };
}

/** Field added up along the strip at `s` across an opening, with 1 at the centre. Circular strips get shorter toward the edge. */
export function stripWeight({ shape, taper }, s) {
  return shape === 'circular' ? Math.max(0, 1 - s * s) ** (circularTapers[taper].power + 0.5) : rectangularTapers[taper].fn(s);
}
