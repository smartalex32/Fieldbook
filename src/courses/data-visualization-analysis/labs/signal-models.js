const range = (count, at) => Array.from({ length: count }, (_, index) => at(index));

export function sampleCosine(toneHz, rateHz, durationS = 2) {
  return range(durationS * rateHz, index => {
    const seconds = index / rateHz;
    return { seconds, valueK: Math.cos(2 * Math.PI * toneHz * seconds) };
  });
}

/** Length of the Fourier sum at any frequency, divided by the number of samples. */
export function toneStrength(samples, rateHz, hz) {
  let real = 0;
  let imaginary = 0;
  samples.forEach(({ valueK }, index) => {
    const phase = 2 * Math.PI * hz * index / rateHz;
    real += valueK * Math.cos(phase);
    imaginary -= valueK * Math.sin(phase);
  });
  return Math.hypot(real, imaginary) / samples.length;
}

// Rectangular window and a one-sided amplitude spectrum. A direct sum suits these short records.
export function amplitudeSpectrum(samples, rateHz) {
  const count = samples.length;
  if (count === 0) return [];
  return range(Math.floor(count / 2) + 1, bin => {
    const mirrored = bin !== 0 && 2 * bin !== count;
    const hz = bin * rateHz / count;
    return { hz, magnitudeK: toneStrength(samples, rateHz, hz) * (mirrored ? 2 : 1) };
  });
}

/** Lowest frequency that passes through the same samples as a zero-phase cosine. */
export function apparentFrequency(toneHz, rateHz) {
  const rest = toneHz % rateHz;
  return Math.min(rest, rateHz - rest);
}

/** Weights that fade both ends of a record to zero. */
export const hannTaper = count => range(count, index => 0.5 - 0.5 * Math.cos(2 * Math.PI * index / count));

/** Taper a record and divide by the mean weight, so a tone keeps its amplitude. */
export function tapered(samples) {
  const weights = hannTaper(samples.length);
  const gain = weights.reduce((sum, weight) => sum + weight, 0) / samples.length;
  return samples.map((sample, index) => ({ ...sample, valueK: sample.valueK * weights[index] / gain }));
}

// The test rig runs at 3 Hz and changes to 7 Hz at 1.1 s without a jump in its value.
export const rig = { rateHz: 40, durationS: 3, switchS: 1.1, beforeHz: 3, afterHz: 7 };

export function rigValue(seconds) {
  const early = Math.min(seconds, rig.switchS);
  return Math.cos(2 * Math.PI * (rig.beforeHz * early + rig.afterHz * (seconds - early)));
}

export const rigSamples = range(rig.rateHz * rig.durationS, index => ({ seconds: index / rig.rateHz, valueK: rigValue(index / rig.rateHz) }));

/** One amplitude spectrum per window. Only windows that lie inside the record are used. */
export function spectrogram(windowS, hopS, samples = rigSamples, rateHz = rig.rateHz) {
  const size = Math.round(windowS * rateHz);
  const step = Math.round(hopS * rateHz);
  return range(Math.floor((samples.length - size) / step) + 1, index => {
    const start = index * step;
    const [fromS, toS] = [start / rateHz, (start + size) / rateHz];
    return { fromS, toS, centreS: (fromS + toS) / 2, bins: amplitudeSpectrum(samples.slice(start, start + size), rateHz) };
  });
}

/**
 * Forecast matched to a reading, in minutes. `backward` allows no later valid time. `nearest` takes the
 * closest one and the earlier of two equally close ones. `arrivedOnly` leaves out messages still under way.
 */
export function matchForecast(minute, forecasts, { direction, tolerance, arrivedOnly = false }) {
  const allowed = forecasts.filter(({ valid, arrived }) => (direction === 'nearest' || valid <= minute) && (!arrivedOnly || arrived <= minute));
  const distance = ({ valid }) => Math.abs(valid - minute);
  const closest = allowed.toSorted((a, b) => distance(a) - distance(b) || a.valid - b.valid)[0];
  if (!closest) return { closest: null, match: null };
  return { closest, match: distance(closest) <= tolerance ? closest : null };
}

/** Mean of [time, value] readings when each value holds until the next reading or the end. */
export function timeWeightedMean(readings, end) {
  const spans = readings.map(([time], index) => (readings[index + 1]?.[0] ?? end) - time);
  return readings.reduce((sum, [, value], index) => sum + value * spans[index], 0) / (end - readings[0][0]);
}

// Minutes and °C. The logger reports more often once the temperature climbs.
export const burst = [[0, 20], [20, 20], [40, 28], [42, 29], [44, 30], [46, 29], [48, 28], [50, 20]];
