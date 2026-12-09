export const symbolSequences = {
  'Long runs': 'AAAAAAAABBBBBBBBCCCCCCCCDDDDDDDD',
  'Skewed symbols': 'AABAAACADAABABACABDAABAACBBACDAD',
  'Alternating pair': 'ABABABABABABABABABABABABABABABAB',
  'Mixed symbols': 'DCBADCABDACBBDCAADBCCDABBAACDBCD',
};

const prefixCode = { A: '0', B: '10', C: '110', D: '111' };

export function exactRepresentations(sequence) {
  const symbols = [...sequence];
  const runs = [];
  const tokens = [];
  for (const symbol of symbols) {
    const last = runs.at(-1);
    if (last?.symbol === symbol && last.count < 255) last.count++;
    else runs.push({ symbol, count: 1 });
  }
  for (let position = 0; position < symbols.length;) {
    let best = { length: 0, distance: 0 };
    for (let distance = 1; distance <= Math.min(position, 15); distance++) {
      let length = 0;
      while (length < 15 && position + length < symbols.length &&
             symbols[position + length] === symbols[position + length - distance]) length++;
      if (length > best.length) best = { length, distance };
    }
    if (best.length >= 2) {
      tokens.push(best);
      position += best.length;
    } else {
      tokens.push({ literal: symbols[position] });
      position++;
    }
  }
  const prefixBits = symbols.map(symbol => prefixCode[symbol]).join('');
  const referenceBits = 9 * tokens.length;
  return { rawBits: 8 * symbols.length, fixedBits: 2 * symbols.length, runBits: 16 * runs.length, prefixBits, referenceBits, runs, tokens };
}

export function decodeReferences(tokens) {
  const output = [];
  for (const token of tokens) {
    if (token.literal) output.push(token.literal);
    else for (let i = 0; i < token.length; i++) output.push(output.at(-token.distance));
  }
  return output.join('');
}

export const sampleSignals = {
  Ramp: [8, 16, 24, 32, 40, 48, 56, 64],
  Edge: [16, 16, 16, 16, 64, 64, 64, 64],
  Alternating: [16, 64, 16, 64, 16, 64, 16, 64],
};

export function cosineBasis(size) {
  return Array.from({ length: size }, (_, k) => Array.from({ length: size }, (_, x) => {
    const scale = Math.sqrt((k === 0 ? 1 : 2) / size);
    return scale * Math.cos(Math.PI * (x + 0.5) * k / size);
  }));
}

const sum = values => values.reduce((total, value) => total + value, 0);
const dot = (a, b) => sum(a.map((value, i) => value * b[i]));
const basis = cosineBasis(8);

export function cosineForward(samples) {
  return basis.map(pattern => dot(pattern, samples));
}

export function cosineInverse(coefficients) {
  return basis[0].map((_, x) => sum(coefficients.map((coefficient, k) => coefficient * basis[k][x])));
}

export function haarForward(samples) {
  let coarse = samples;
  let details = [];
  while (coarse.length > 1) {
    const averages = [];
    const differences = [];
    for (let i = 0; i < coarse.length; i += 2) {
      averages.push((coarse[i] + coarse[i + 1]) / Math.SQRT2);
      differences.push((coarse[i] - coarse[i + 1]) / Math.SQRT2);
    }
    coarse = averages;
    details = [...differences, ...details];
  }
  return [...coarse, ...details];
}

export function haarInverse(coefficients) {
  let coarse = coefficients.slice(0, 1);
  for (let length = 1; length < coefficients.length; length *= 2) {
    coarse = coarse.flatMap((average, i) => [
      (average + coefficients[length + i]) / Math.SQRT2,
      (average - coefficients[length + i]) / Math.SQRT2,
    ]);
  }
  return coarse;
}

export function signalTransform(signal, transform, retained) {
  const isHaar = transform === 'Haar wavelet';
  const coefficients = isHaar ? haarForward(signal) : cosineForward(signal);
  const selected = coefficients.map((coefficient, i) => i < retained ? coefficient : 0);
  const reconstructed = isHaar ? haarInverse(selected) : cosineInverse(selected);
  const energy = sum(coefficients.map(value => value ** 2));
  return {
    coefficients, reconstructed,
    energyShare: energy ? sum(selected.map(value => value ** 2)) / energy : 1,
    rmse: Math.sqrt(sum(signal.map((value, i) => (value - reconstructed[i]) ** 2)) / signal.length),
  };
}
