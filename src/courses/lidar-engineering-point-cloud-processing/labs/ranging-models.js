// Ranging, echo strength and waveform models. Pure functions in SI units unless a name says otherwise.

/** Speed of light in vacuum, m/s. The labs ignore the ~0.03 % slowing in air. */
export const C = 299792458;

/** Deterministic pseudo-random generator (Mulberry32). Returns numbers in [0, 1). */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample from a uniform generator (Box–Muller). */
export function normal(random) {
  const u = Math.max(random(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

/** Range in metres from a round-trip delay in seconds: R = c Δt / 2. */
export const rangeFromDelay = delayS => C * delayS / 2;
/** Round-trip delay in seconds for a range in metres. */
export const delayFromRange = rangeM => 2 * rangeM / C;
/** Largest range whose echo returns before the next pulse leaves: c / (2 f_p). */
export const unambiguousRange = prfHz => C / (2 * prfHz);
/** Number of later pulses emitted before the echo from a target at this range arrives. */
export const pulsesInAir = (rangeM, prfHz) => Math.floor(delayFromRange(rangeM) * prfHz + 1e-12);
/** Apparent range if the receiver assumes the echo belongs to the most recent pulse. */
export const foldedRange = (rangeM, prfHz) => {
  const interval = unambiguousRange(prfHz);
  return rangeM - interval * Math.floor(rangeM / interval + 1e-12);
};

/** Ambiguity interval of continuous-wave phase ranging, c / (2 f_m), in metres. */
export const phaseAmbiguity = modulationHz => C / (2 * modulationHz);
/** Phase in radians, wrapped to [0, 2π), of the modulation returned from a target. */
export const phaseOf = (rangeM, modulationHz) => {
  const phase = 4 * Math.PI * modulationHz * rangeM / C;
  return phase - 2 * Math.PI * Math.floor(phase / (2 * Math.PI));
};
/** Range in metres within one ambiguity interval from a phase in radians: R = c φ / (4π f_m). */
export const rangeFromPhase = (phaseRad, modulationHz) => C * phaseRad / (4 * Math.PI * modulationHz);

/**
 * Resolve the whole number of fine ambiguity intervals using a coarse tone.
 * Works while the coarse reading error stays below half the fine interval.
 */
export function unwrapTwoTone(fineRangeM, coarseRangeM, fineModulationHz) {
  const interval = phaseAmbiguity(fineModulationHz);
  const cycles = Math.round((coarseRangeM - fineRangeM) / interval);
  return fineRangeM + cycles * interval;
}

/** FMCW beat frequency in Hz for range R, sweep bandwidth B (Hz) and sweep time T (s): f_b = 2 R B / (c T). */
export const fmcwBeat = (rangeM, bandwidthHz, sweepS) => 2 * rangeM * (bandwidthHz / sweepS) / C;
/** FMCW range resolution c / (2B) in metres. */
export const fmcwResolution = bandwidthHz => C / (2 * bandwidthHz);

/**
 * Repeated pulsed range measurements of one hard target.
 * Timing jitter and bias are in picoseconds and the counter bin in picoseconds.
 * Returns the trials and their statistics in metres.
 */
export function pulsedTrials({ rangeM, jitterPs, biasPs, binPs, trials = 40, seed = 7 }) {
  const random = mulberry32(seed);
  const delay = delayFromRange(rangeM);
  const readings = Array.from({ length: trials }, () => {
    const measured = delay + (biasPs + jitterPs * normal(random)) * 1e-12;
    const counted = binPs > 0 ? Math.round(measured / (binPs * 1e-12)) * binPs * 1e-12 : measured;
    return rangeFromDelay(counted);
  });
  return { readings, ...statistics(readings, rangeM) };
}

/** Phase-ranging trials with phase noise in degrees, returning wrapped and two-tone unwrapped readings. */
export function phaseTrials({ rangeM, modulationHz, coarseModulationHz, phaseNoiseDeg, trials = 40, seed = 11 }) {
  const random = mulberry32(seed);
  const wrapped = [];
  const unwrapped = [];
  const noise = phaseNoiseDeg * Math.PI / 180;
  for (let i = 0; i < trials; i++) {
    const fine = rangeFromPhase(wrapPhase(phaseOf(rangeM, modulationHz) + noise * normal(random)), modulationHz);
    const coarse = rangeFromPhase(wrapPhase(phaseOf(rangeM, coarseModulationHz) + noise * normal(random)), coarseModulationHz);
    wrapped.push(fine);
    unwrapped.push(unwrapTwoTone(fine, coarse, modulationHz));
  }
  const coarseInterval = phaseAmbiguity(coarseModulationHz);
  const fineInterval = phaseAmbiguity(modulationHz);
  const coarseNoiseM = coarseInterval * phaseNoiseDeg / 360;
  const coarseStatus = rangeM >= coarseInterval ? 'Outside coarse interval'
    : Math.min(rangeM, coarseInterval - rangeM) <= 3 * coarseNoiseM ? 'Near coarse wrap' : 'Within coarse interval';
  const relativeNoiseM = Math.hypot(coarseInterval, fineInterval) * phaseNoiseDeg / 360;
  const cycleRisk = 3 * relativeNoiseM >= fineInterval / 2;
  const cycleSlips = unwrapped.filter(reading => Math.abs(reading - rangeM) > fineInterval / 2).length;
  return { wrapped, unwrapped, coarseStatus, cycleRisk, cycleSlips, ...statistics(unwrapped, rangeM) };
}

function wrapPhase(phase) {
  return phase - 2 * Math.PI * Math.floor(phase / (2 * Math.PI));
}

/** Mean, bias, sample standard deviation and RMSE of readings against a true value. */
export function statistics(values, truth) {
  const n = values.length;
  const mean = values.reduce((sum, value) => sum + value, 0) / n;
  const variance = n > 1 ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1) : 0;
  const rmse = Math.sqrt(values.reduce((sum, value) => sum + (value - truth) ** 2, 0) / n);
  return { mean, bias: mean - truth, std: Math.sqrt(variance), rmse };
}

/**
 * Peak received power in watts for an extended Lambertian target that fills the footprint:
 * P_r = P_t ρ cos(i) A_r η T² / (π R²), with one-way transmission T = exp(−α R).
 */
export function receivedPower({ peakPowerW, reflectance, apertureDiameterM, rangeM, extinctionPerKm, efficiency = 0.5, incidenceDeg = 0 }) {
  const area = Math.PI * apertureDiameterM ** 2 / 4;
  const transmission = Math.exp(-extinctionPerKm * rangeM / 1000);
  const range = Math.max(rangeM, 1e-3);
  return peakPowerW * reflectance * Math.max(0, Math.cos(incidenceDeg * Math.PI / 180)) * area * efficiency * transmission ** 2 / (Math.PI * range ** 2);
}

/** Complementary error function (Abramowitz and Stegun 7.1.26, absolute error below 1.5e-7). */
export function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * z);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const value = poly * Math.exp(-z * z);
  return x >= 0 ? value : 2 - value;
}

/**
 * Threshold detection against Gaussian noise. Noise powers are in watts and add in quadrature as standard deviations.
 * Returns the noise level, the threshold, single-sample false-alarm probability and whether the echo is detected.
 */
export function detection({ signalW, darkNoiseW, backgroundNoiseW, thresholdFactor }) {
  const noise = Math.hypot(darkNoiseW, backgroundNoiseW);
  const threshold = thresholdFactor * noise;
  return {
    noise, threshold,
    snr: noise > 0 ? signalW / noise : null,
    falseAlarm: 0.5 * erfc(thresholdFactor / Math.SQRT2),
    probability: noise > 0 ? 0.5 * erfc((threshold - signalW) / (noise * Math.SQRT2)) : Number(signalW > 0),
    detected: signalW > 0 && signalW >= threshold,
  };
}

/** Largest range in metres at which the echo still reaches the threshold, by bisection on [0.001 m, maxRangeM]. */
export function maxDetectableRange(params, thresholdW, maxRangeM = 20000) {
  const power = rangeM => receivedPower({ ...params, rangeM });
  if (power(0.001) < thresholdW) return 0;
  if (power(maxRangeM) >= thresholdW) return maxRangeM;
  let low = 0.001;
  let high = maxRangeM;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (power(mid) >= thresholdW) low = mid; else high = mid;
  }
  return low;
}

/** Full width at half maximum to Gaussian standard deviation. */
export const fwhmToSigma = fwhm => fwhm / (2 * Math.sqrt(2 * Math.log(2)));

/**
 * Synthetic forest waveform. Heights are metres above ground. The canopy top echo arrives at startNs.
 * Each surface returns a Gaussian copy of the pulse. Returns samples on a 0.1 ns grid.
 */
export function forestWaveform({ pulseWidthNs, understoreyHeightM, canopyHeightM = 22, canopyAmplitude = 0.55, understoreyAmplitude = 0.35, groundAmplitude = 0.8, startNs = 10, spanNs = 190 }) {
  const nsPerMetre = 2e9 / C;
  const surfaces = [
    { name: 'Canopy top', height: canopyHeightM, amplitude: canopyAmplitude },
    { name: 'Understorey', height: understoreyHeightM, amplitude: understoreyAmplitude },
    { name: 'Ground', height: 0, amplitude: groundAmplitude },
  ].map(surface => ({ ...surface, timeNs: startNs + (canopyHeightM - surface.height) * nsPerMetre }));
  const sigma = fwhmToSigma(Math.max(0.1, pulseWidthNs));
  const durationNs = Math.max(spanNs, Math.ceil(Math.max(...surfaces.map(surface => surface.timeNs)) + 4 * sigma));
  const samples = [];
  for (let i = 0; i <= durationNs * 10; i++) {
    const t = i / 10;
    const value = surfaces.reduce((sum, s) => sum + s.amplitude * Math.exp(-((t - s.timeNs) ** 2) / (2 * sigma * sigma)), 0);
    samples.push([t, value]);
  }
  return { samples, surfaces, nsPerMetre };
}

/**
 * Discrete-return detector: local maxima above the threshold, ignoring peaks within the dead time after a detection.
 * Returns { timeNs, amplitude } in arrival order. At most maxReturns are kept, as many sensors record five.
 */
export function detectReturns(samples, thresholdAmplitude, deadTimeNs, maxReturns = 5) {
  const found = [];
  let blockedUntil = -Infinity;
  for (let i = 1; i < samples.length - 1; i++) {
    const [t, value] = samples[i];
    if (value < thresholdAmplitude || t < blockedUntil) continue;
    if (value >= samples[i - 1][1] && value > samples[i + 1][1]) {
      found.push({ timeNs: t, amplitude: value });
      blockedUntil = t + deadTimeNs;
      if (found.length === maxReturns) break;
    }
  }
  return found;
}

/** Minimum separation in metres for two equal echoes of a pulse with this FWHM, using the common c τ / 2 rule. */
export const rangeResolution = pulseWidthNs => C * pulseWidthNs * 1e-9 / 2;
