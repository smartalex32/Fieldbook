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

/** Two-way Doppler shift in hertz, t seconds from closest approach. Positive while the platform approaches. */
export const dopplerShift = ({ wavelength, range, speed, time }) => -2 * speed * speed * time / (wavelength * Math.hypot(range, speed * time));

/** Frequency at which a shift appears when it is sampled at the pulse rate, in (−PRF/2, PRF/2]. */
export function foldedDoppler(shift, prf) {
  const folded = shift - prf * Math.round(shift / prf);
  return folded <= -prf / 2 ? folded + prf : folded;
}

/**
 * Teaching record of one still reflector over 33 pulses. Its delay bin follows a parabola from 232 at each end to 230 in the middle.
 * `follow` reads each pulse at the predicted bin. Otherwise every pulse is read at bin 230.
 * The echo in a bin falls off as sinc². A residual phase error grows as the square of the distance from the middle.
 */
export const RECORD_PULSES = 33;
export const recordBin = position => 230 + 2 * position * position;
export const binStrength = offset => sinc(offset) ** 2;
export function recordResponse({ follow = true, phaseErrorDeg = 0, halfWidth = 6, imageSamples = 241 }) {
  const pulses = Array.from({ length: RECORD_PULSES }, (_, k) => {
    const position = 2 * k / (RECORD_PULSES - 1) - 1;
    return { position, strength: follow ? 1 : binStrength(recordBin(position) - 230), error: phaseErrorDeg * Math.PI / 180 * position * position };
  });
  const collected = pulses.reduce((sum, pulse) => sum + pulse.strength, 0) / RECORD_PULSES;
  // The offset is in resolution cells, so one cell turns the phase by one cycle from end to end.
  const response = Array.from({ length: imageSamples }, (_, i) => {
    const x = -halfWidth + 2 * halfWidth * i / (imageSamples - 1);
    const [re, im] = pulses.reduce(([a, b], { position, strength, error }) => { const angle = Math.PI * position * x + error; return [a + strength * Math.cos(angle), b + strength * Math.sin(angle)]; }, [0, 0]);
    return [x, Math.hypot(re, im) / RECORD_PULSES];
  });
  return { pulses, collected, response };
}

/**
 * Ideal single-look split of observing time. Bursts share the full record between sub-swaths. A steered spotlight lengthens it.
 * Returns the share of the stripmap record spent on one place and the along-track resolution that follows from it.
 */
export function modeTiming({ antennaLength, strips = 1, staring = 1 }) {
  const share = staring / strips;
  return { share, resolution: stripmapAzimuthResolution(antennaLength) / share };
}

/** Bursts shown along the time axis. The odd count puts the marked place at the centre of the middle burst. */
export const MODE_BLOCKS = 11;
/** Whether the beam points at `strip` during `block`. The first strip always has the middle block. */
export const burstOn = (block, strip, strips) => (((block - (MODE_BLOCKS - 1) / 2 - strip) % strips) + strips) % strips === 0;

/** Brightness left by still-beam bursts. `offset` is the distance from the centre of one beam, in beam spacings. Teaching values. */
export const burstBrightness = offset => 0.4 + 0.6 * Math.cos(Math.PI * offset) ** 2;
