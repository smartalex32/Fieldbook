import { SPEED_OF_LIGHT } from './common.js';

/** Real-aperture along-track footprint (and synthetic aperture length) λR / L_a in metres. */
export function realApertureFootprint({ wavelength, range, antennaLength }) {
  return wavelength * range / antennaLength;
}

/** Ideal stripmap azimuth resolution L_a / 2 in metres. */
export const stripmapAzimuthResolution = antennaLength => antennaLength / 2;

/** Azimuth resolution for a processed synthetic aperture of length L_s: λR / (2 L_s). */
export function processedAzimuthResolution({ wavelength, range, syntheticLength }) {
  if (!(syntheticLength > 0)) return null;
  return wavelength * range / (2 * syntheticLength);
}

/** Minimum pulse repetition frequency 2v / L_a in hertz (one pulse per half antenna length). */
export const minimumPrf = (speed, antennaLength) => 2 * speed / antennaLength;

/** Largest unambiguous slant-range window c / (2 PRF) in metres. */
export const unambiguousRangeWindow = prf => SPEED_OF_LIGHT / (2 * prf);

const sinc = x => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/**
 * One-dimensional azimuth point response for a point scatterer at azimuth 0 and closest range R0.
 * The platform samples positions u across a processed fraction of the full synthetic aperture λR0/L_a.
 * coherent: phase-corrected sum with a reference phase history (focused SAR).
 * incoherent: real-antenna reference with no phase processing, as a normalised amplitude.
 * phaseErrorDeg adds a quadratic phase error that reaches the stated value at the aperture edges.
 * Returns [azimuth position in metres, amplitude relative to the error-free peak].
 */
export function pointResponse({
  wavelength, range, antennaLength, apertureFraction = 1, mode = 'coherent', phaseErrorDeg = 0,
  halfWidth = 40, imageSamples = 161, apertureSamples = 241,
}) {
  if (mode === 'incoherent') {
    return Array.from({ length: imageSamples }, (_, i) => {
      const x = -halfWidth + 2 * halfWidth * i / (imageSamples - 1);
      return [x, Math.abs(sinc(antennaLength * x / (wavelength * range)))];
    });
  }
  const fullLength = realApertureFootprint({ wavelength, range, antennaLength });
  const usedLength = Math.max(1e-3, Math.min(1, apertureFraction)) * fullLength;
  const k = 4 * Math.PI / wavelength;
  const edgeError = phaseErrorDeg * Math.PI / 180;
  const positions = Array.from({ length: apertureSamples }, (_, i) => -usedLength / 2 + usedLength * i / (apertureSamples - 1));
  const echoes = positions.map(u => {
    const distance = Math.hypot(range, u);
    const beam = sinc(antennaLength * u / (wavelength * range));
    const error = edgeError * (2 * u / usedLength) ** 2;
    return { u, amplitude: Math.abs(beam), phase: -k * distance + error };
  });
  const samples = Array.from({ length: imageSamples }, (_, i) => -halfWidth + 2 * halfWidth * i / (imageSamples - 1));
  const raw = samples.map(x => {
    let re = 0;
    let im = 0;
    for (const { u, amplitude, phase } of echoes) {
      const reference = k * Math.hypot(range, u - x);
      re += amplitude * Math.cos(phase + reference);
      im += amplitude * Math.sin(phase + reference);
    }
    return Math.hypot(re, im);
  });
  const peak = echoes.reduce((sum, echo) => sum + echo.amplitude, 0);
  return samples.map((x, i) => [x, raw[i] / peak]);
}

/** Width in metres where the amplitude response falls to 1/√2 (half power) around the main peak. */
export function halfPowerWidth(response) {
  if (response.length < 3) return null;
  const peakIndex = response.reduce((best, [, a], i) => (a > response[best][1] ? i : best), 0);
  const threshold = response[peakIndex][1] * Math.SQRT1_2;
  const crossing = direction => {
    for (let i = peakIndex; i >= 0 && i < response.length; i += direction) {
      const next = i + direction;
      if (next < 0 || next >= response.length) return null;
      const [x1, a1] = response[i];
      const [x2, a2] = response[next];
      if (a1 >= threshold && a2 < threshold) return x1 + (threshold - a1) * (x2 - x1) / (a2 - a1);
    }
    return null;
  };
  const left = crossing(-1);
  const right = crossing(1);
  return left === null || right === null ? null : right - left;
}
