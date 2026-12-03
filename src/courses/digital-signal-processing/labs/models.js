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
