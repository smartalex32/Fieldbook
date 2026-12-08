const binaryAxis = [[-1, '0'], [1, '1']];
const grayAxis = [[-3, '00'], [-1, '01'], [1, '11'], [3, '10']];

function squarePoints(axis, scale) {
  return axis.flatMap(([i, first]) => axis.map(([q, second]) => ({
    i: i / scale, q: q / scale, bits: first + second,
  })));
}

const constellations = {
  BPSK: binaryAxis.map(([i, bits]) => ({ i, q: 0, bits })),
  QPSK: squarePoints(binaryAxis, Math.SQRT2),
  '16-QAM': squarePoints(grayAxis, Math.sqrt(10)),
};

function pseudoRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let product = Math.imul(state ^ (state >>> 15), 1 | state);
    product ^= product + Math.imul(product ^ (product >>> 7), 61 | product);
    return ((product ^ (product >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Complementary-error-function approximation, Numerical Recipes form for nonnegative arguments.
function gaussianTail(z) {
  const x = z / Math.SQRT2;
  const t = 1 / (1 + 0.5 * x);
  const coefficients = [1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
  const polynomial = coefficients.reduceRight((value, coefficient) => coefficient + t * value, 0);
  return 0.5 * t * Math.exp(-x * x - 1.26551223 + t * polynomial);
}

export function bpskBer(ebN0Db) {
  return gaussianTail(Math.sqrt(2 * 10 ** (ebN0Db / 10)));
}

export function analyticBer(mode, ebN0Db) {
  if (mode !== '16-QAM') return bpskBer(ebN0Db);
  const u = Math.sqrt(0.8 * 10 ** (ebN0Db / 10));
  return (3 * gaussianTail(u) + 2 * gaussianTail(3 * u) - gaussianTail(5 * u)) / 4;
}

const squaredDistance = (x, y) => (x.i - y.i) ** 2 + (x.q - y.q) ** 2;

function nearestPoint(sample, ideal) {
  return ideal.reduce((best, candidate) =>
    squaredDistance(sample, candidate) < squaredDistance(sample, best) ? candidate : best);
}

// Unit average symbol energy. Real-axis Gaussian noise has variance N0/2.
export function constellationTrial({ mode, ebN0Db, symbolCount = 2_048 }) {
  const ideal = constellations[mode];
  const labelBits = ideal[0].bits.length;
  const noiseDeviation = Math.sqrt(1 / (2 * labelBits * 10 ** (ebN0Db / 10)));
  const select = pseudoRandom(15);
  const noise = pseudoRandom(327);
  let bitErrors = 0;
  let symbolErrors = 0;
  const samples = Array.from({ length: symbolCount }, () => {
    const sent = ideal[Math.floor(select() * ideal.length)];
    const radius = noiseDeviation * Math.sqrt(-2 * Math.log(1 - noise()));
    const angle = 2 * Math.PI * noise();
    const sample = { i: sent.i + radius * Math.cos(angle), q: sent.q + radius * Math.sin(angle) };
    const decoded = nearestPoint(sample, ideal);
    symbolErrors += Number(sent !== decoded);
    for (let bit = 0; bit < labelBits; bit++) {
      bitErrors += Number(sent.bits[bit] !== decoded.bits[bit]);
    }
    return { ...sample, error: sent !== decoded };
  });
  const bitCount = symbolCount * labelBits;
  return {
    ideal,
    samples,
    symbolCount,
    symbolErrors,
    bitCount,
    bitErrors,
    ser: symbolErrors / symbolCount,
    ber: bitErrors / bitCount,
    noiseDeviation,
    theory: analyticBer(mode, ebN0Db),
  };
}
