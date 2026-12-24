// Uniform prior, two pose hypotheses, identical-strength independent cues favouring one gate.
// Reliability is in [0.5, 1]; count is a nonnegative integer.
export function gateBelief(reliability, count, favouredGate = 0) {
  const otherWeight = count === 0 ? 1 : ((1 - reliability) / reliability) ** count;
  const favouredProbability = 1 / (1 + otherWeight);
  const otherProbability = otherWeight / (1 + otherWeight);
  return favouredGate === 0 ? [favouredProbability, otherProbability] : [otherProbability, favouredProbability];
}

// Ordered cells along one beam and a known sensor pose. A null hit is a *valid*
// clear-to-range observation; a lost or invalid observation is represented by count = 0.
export function rayOccupancy(cellCount, hitIndex, count) {
  return Array.from({ length: cellCount }, (_, index) => {
    const observed = count > 0 && (hitIndex === null || index <= hitIndex);
    const sign = index === hitIndex ? 1 : -1;
    const logOdds = observed ? sign * count * Math.log(3) : 0;
    return { observed, probability: 1 / (1 + Math.exp(-logOdds)) };
  });
}

/** Inverse-variance fusion of two independent estimates given as [value, standard deviation]. */
export function fuseEstimates([first, firstSpread], [second, secondSpread]) {
  const [a, b] = [1 / firstSpread ** 2, 1 / secondSpread ** 2];
  return {
    mean: (first * a + second * b) / (a + b),
    spread: Math.sqrt(1 / (a + b)),
    surprise: Math.abs(second - first) / Math.hypot(firstSpread, secondSpread),
  };
}

export const normalDensity = (x, mean, spread) => Math.exp(-0.5 * ((x - mean) / spread) ** 2) / (spread * Math.sqrt(2 * Math.PI));

/** Sideways offset and depth in metres of a pixel column, for the course camera (500 px focal scale, centre 320). */
export const pixelOffset = (column, depth) => (column - 320) / 500 * depth;

/** Exact one-sided 95% upper bound on the failure chance after `runs` independent clean runs. */
export const cleanRunBound = runs => 1 - 0.05 ** (1 / runs);

/** Small bounds get more digits, because 298, 299 and 300 clean runs differ only in the third decimal. */
export const boundText = bound => `${(bound * 100).toFixed(bound < 0.02 ? 3 : 1)}%`;
