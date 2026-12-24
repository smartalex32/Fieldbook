export const sampleRate = 80;

export function realAlias(frequency, rate) {
  return Math.abs(frequency - rate * Math.round(frequency / rate));
}

export function cosine(frequency, time) {
  return Math.cos(2 * Math.PI * frequency * time);
}

export function linearConvolution(input, taps) {
  if (input.length === 0 || taps.length === 0) return [];
  const output = Array(input.length + taps.length - 1).fill(0);
  input.forEach((value, n) => {
    taps.forEach((tap, k) => { output[n + k] += value * tap; });
  });
  return output;
}

const vibration = [2, -1, 1];
const smoothing = [0.5, 0.5];

export function convolutionExample(index) {
  const selected = vibration.map((value, n) => n === index ? value : 0);
  return {
    input: vibration[index],
    contribution: linearConvolution(selected, smoothing),
    output: linearConvolution(vibration, smoothing),
  };
}

// Real input, forward sign convention. Only the magnitude is needed for these labs.
export function dftMagnitude(samples, frequency, rate) {
  let real = 0;
  let imaginary = 0;
  samples.forEach((value, n) => {
    const angle = 2 * Math.PI * frequency * n / rate;
    real += value * Math.cos(angle);
    imaginary -= value * Math.sin(angle);
  });
  return Math.hypot(real, imaginary);
}

export function windowSpectrum(tone, transformLength, kind) {
  const count = sampleRate;
  const weights = Array.from({ length: count }, (_, n) =>
    kind === 'hann' ? 0.5 - 0.5 * cosine(1, n / count) : 1);
  const weighted = weights.map((weight, n) => weight * cosine(tone, n / sampleRate));
  const coherentSum = weights.reduce((sum, weight) => sum + weight, 0);
  return Array.from({ length: Math.floor(transformLength / 2) + 1 }, (_, k) => {
    const frequency = k * sampleRate / transformLength;
    const isSingleBin = k === 0 || k * 2 === transformLength;
    const amplitude = (isSingleBin ? 1 : 2) * dftMagnitude(weighted, frequency, sampleRate) / coherentSum;
    return [frequency, amplitude];
  });
}

// State before the first update is zero. The plotted input gain stays fixed.
export function recursiveStep(pole, count, inputGain = 0.25) {
  let output = 0;
  return Array.from({ length: count }, () => {
    output = inputGain + pole * output;
    return output;
  });
}

/** Final value of the recursive step, and the largest value its chart must hold. A final value far above the output is left off. */
export function stepRange(pole, count = 24, inputGain = 0.25) {
  const reached = recursiveStep(pole, count, inputGain).at(-1);
  const settled = pole < 1 ? inputGain / (1 - pole) : null;
  const shown = settled !== null && settled <= 2 * reached;
  return { settled, shown, largest: Math.max(1.1, reached, shown ? settled : 0) };
}

export const vibrationCase = {
  inputRate: sampleRate,
  outputRate: sampleRate / 2,
  wantedFrequency: 5,
  unwantedFrequency: 25,
  unwantedAmplitude: 0.6,
  minimumWantedGain: 0.9,
  maximumAliasGain: 0.1,
  maximumDelayMs: 25,
};

export function averagingTaps(passes) {
  let taps = [1];
  for (let pass = 0; pass < passes; pass++) {
    taps = linearConvolution(taps, smoothing);
  }
  return taps;
}

export function decimationExample(passes) {
  const { inputRate, outputRate, wantedFrequency, unwantedFrequency, unwantedAmplitude } = vibrationCase;
  // Two seconds of input. Observe the second second, after the FIR startup.
  const input = Array.from({ length: 2 * inputRate }, (_, n) =>
    cosine(wantedFrequency, n / inputRate) + unwantedAmplitude * cosine(unwantedFrequency, n / inputRate));
  const taps = averagingTaps(passes);
  const filtered = linearConvolution(input, taps);
  const output = Array.from({ length: outputRate }, (_, n) => filtered[inputRate + 2 * n]);
  const aliasFrequency = realAlias(unwantedFrequency, outputRate);
  const wantedAmplitude = 2 * dftMagnitude(output, wantedFrequency, outputRate) / output.length;
  const aliasAmplitude = 2 * dftMagnitude(output, aliasFrequency, outputRate) / output.length;
  return {
    wantedAmplitude,
    aliasAmplitude,
    aliasFrequency,
    delayMs: 1000 * (taps.length - 1) / (2 * inputRate),
  };
}

/** How a sampler treats a real tone. A tone at exactly half the rate can sample to all zeros, so it is not safe. */
export function toneVerdict(frequency, rate) {
  if (2 * frequency === rate) return 'limit';
  return 2 * frequency < rate ? 'safe' : 'aliased';
}

/** Rounds to the nearest level of a grid and holds values at the ends of the range. */
export function digitise(value, step, low, high) {
  const rounded = low + step * Math.round((value - low) / step);
  return { code: Math.min(high, Math.max(low, rounded)), clipped: value > high || value < low };
}

export const roomTemperature = seconds => 18.4 + 1.5 * Math.sin(2 * Math.PI * seconds / 4) + 0.3 * Math.sin(2 * Math.PI * seconds);

/** Rules for the system tests. Each starts from rest and returns as many samples as it is given. */
export const rules = {
  average: input => input.map((value, n) => 0.5 * value + 0.5 * (input[n - 1] ?? 0)),
  magnitude: input => input.map(Math.abs),
  index: input => input.map((value, n) => n * value),
  sum: input => input.map((_, n) => input.slice(0, n + 1).reduce((total, value) => total + value, 0)),
};

/** Changes the input before the rule and the output after it. A linear, time-invariant rule gives the same result both ways. */
export function testRule(rule, input, { scale = 1, delay = 0 }) {
  const change = values => [...Array(delay).fill(0), ...values].slice(0, values.length).map(value => scale * value);
  const before = rules[rule](change(input));
  const after = change(rules[rule](input));
  return { before, after, difference: Math.max(...before.map((value, n) => Math.abs(value - after[n]))) };
}

/** Score for each lag, with the trace first and the template second. Both are zero outside their records. */
export function crossCorrelation(trace, template) {
  return Array.from({ length: trace.length + template.length - 1 }, (_, k) => {
    const lag = k - template.length + 1;
    return [lag, template.reduce((sum, value, n) => sum + value * (trace[n + lag] ?? 0), 0)];
  });
}

/** Scores only for the lags at which the whole template lies over the trace. */
export const overlapScores = (trace, template) =>
  crossCorrelation(trace, template).filter(([lag]) => lag >= 0 && lag <= trace.length - template.length);

/** Running totals of x[n] times a clockwise rotation by `omega` per sample. The last one is the transform. */
export function runningTransform(values, omega) {
  let real = 0;
  let imaginary = 0;
  return [[0, 0], ...values.map((value, n) => {
    real += value * Math.cos(omega * n);
    imaginary -= value * Math.sin(omega * n);
    return [real, imaginary];
  })];
}

export function response(taps, frequency, rate = sampleRate) {
  const [real, imaginary] = runningTransform(taps, 2 * Math.PI * frequency / rate).at(-1);
  const gain = Math.hypot(real, imaginary);
  return { real, imaginary, gain, phase: gain < 1e-9 ? null : Math.atan2(imaginary, real) };
}

/** Values of a one-pole sequence. Forwards is a^n from 0. Backwards is -a^n from -1 towards earlier indices. */
export function poleSequence(pole, count, backwards = false) {
  const points = Array.from({ length: count }, (_, k) => backwards ? [-k - 1, -(pole ** (-k - 1))] : [k, pole ** k]);
  const ratio = backwards ? 1 / pole : pole;
  return { points, stable: ratio < 1, total: ratio < 1 ? (backwards ? ratio : 1) / (1 - ratio) : Infinity };
}

const sinc = u => u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u);

/** Odd-length low-pass taps that add up to 1. */
export function lowPassTaps(count, cutoff, rate = sampleRate, kind = 'hann') {
  const centre = (count - 1) / 2;
  const factor = 2 * cutoff / rate;
  const raw = Array.from({ length: count }, (_, n) =>
    (kind === 'hann' ? 0.5 - 0.5 * Math.cos(2 * Math.PI * n / (count - 1)) : 1) * factor * sinc(factor * (n - centre)));
  const total = raw.reduce((sum, value) => sum + value, 0);
  return raw.map(value => value / total);
}

export const windowWeights = (kind, count) => Array.from({ length: count }, (_, n) =>
  kind === 'hann' ? 0.5 - 0.5 * Math.cos(2 * Math.PI * n / count) : 1);

/** One-sided tone amplitudes between two frequencies, for tones given as [frequency, amplitude]. */
export function recordSpectrum({ tones, seconds = 1, padding = 1, kind = 'rectangular', from = 0, to = sampleRate / 2 }) {
  const count = Math.round(seconds * sampleRate);
  const weights = windowWeights(kind, count);
  const total = weights.reduce((sum, value) => sum + value, 0);
  const record = weights.map((weight, n) => weight * tones.reduce((sum, [frequency, amplitude]) => sum + amplitude * cosine(frequency, n / sampleRate), 0));
  const spacing = sampleRate / (padding * count);
  const points = [];
  for (let k = Math.ceil(from / spacing - 1e-9); k * spacing <= to + 1e-9; k++) {
    const single = k === 0 || 2 * k === padding * count;
    points.push([k * spacing, (single ? 1 : 2) * dftMagnitude(record, k * spacing, sampleRate) / total]);
  }
  return { points, spacing, count };
}

/** Group delay of the one-pole smoother in samples. */
export const onePoleDelay = (pole, omega) => (pole * Math.cos(omega) - pole ** 2) / (1 - 2 * pole * Math.cos(omega) + pole ** 2);

/** Samples before and after dropping every second one, for the vibration case. */
export function decimationTrace(passes, count = 25) {
  const { inputRate, wantedFrequency, unwantedFrequency, unwantedAmplitude } = vibrationCase;
  const input = Array.from({ length: 2 * inputRate }, (_, n) =>
    cosine(wantedFrequency, n / inputRate) + unwantedAmplitude * cosine(unwantedFrequency, n / inputRate));
  const filtered = linearConvolution(input, averagingTaps(passes));
  return Array.from({ length: count }, (_, n) => ({ ms: 1000 * n / inputRate, input: input[inputRate + n], filtered: filtered[inputRate + n], kept: n % 2 === 0 }));
}

export const responses = { smoother: [0.5, 0.5], difference: [1, -1], echo: [1, 0, 0.5] };

/** Contribution of every input sample of the vibration record, and their sum. */
export function convolutionTable(kind) {
  const taps = responses[kind];
  const rows = vibration.map((_, k) => linearConvolution(vibration.map((value, n) => n === k ? value : 0), taps));
  return { input: vibration, taps, rows, output: linearConvolution(vibration, taps) };
}

/**
 * Traces for the correlation lab. The template is 1, 3, -2 and the feature starts at `delay`.
 * The offset climbs to `offsetTop`. Up to `latestStart` it is large enough to win at the last lag, whatever the start.
 */
export const lagTemplate = [1, 3, -2];
export const offsetTop = 24;
export const latestStart = kind => kind === 'offset' ? 7 : 9;
export function lagTrace(kind, delay, length = 14) {
  const at = n => lagTemplate[kind === 'repeats' ? (((n - delay) % 5) + 5) % 5 : n - delay] ?? 0;
  return Array.from({ length }, (_, n) => at(n) + (kind === 'offset' ? offsetTop * n / (length - 1) : 0));
}
