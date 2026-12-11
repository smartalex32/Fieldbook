// These tables model fixed teaching observations for a binary "needs review" task.
const counts = {
  routine: [[13, 0], [10, 1], [2, 4], [1, 39]],
  changed: [[5, 1], [4, 2], [3, 6], [2, 7]],
};
// Columns are reference positives and negatives. Row order matches the scores below.
const scores = [0.95, 0.75, 0.55, 0.25];

export function fraction(numerator, denominator) {
  return denominator === 0 ? null : numerator / denominator;
}

export function classification(slice, threshold) {
  const slices = slice === 'all' ? Object.values(counts) : [Object.hasOwn(counts, slice) ? counts[slice] : []];
  const matrix = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const rows of slices) {
    rows.forEach(([positive, negative], index) => {
      const predictsReview = scores[index] >= threshold;
      matrix[predictsReview ? 'tp' : 'fn'] += positive;
      matrix[predictsReview ? 'fp' : 'tn'] += negative;
    });
  }
  const { tp, fp, fn, tn } = matrix;
  const support = tp + fp + fn + tn;
  return {
    ...matrix, support,
    precision: fraction(tp, tp + fp),
    recall: fraction(tp, tp + fn),
    f1: fraction(2 * tp, 2 * tp + fp + fn),
    accuracy: fraction(tp + tn, support),
  };
}

const calibrationSamples = [
  ...[1, 1, 0, 0, 0].map(correct => ({ confidence: 0.4, correct })),
  ...[1, 1, 1, 1, 0].map(correct => ({ confidence: 0.8, correct })),
];

export function calibration(cutoff) {
  const bins = [[0, 0.5], [0.5, 1]].map(([lower, upper]) => {
    const rows = calibrationSamples.filter(({ confidence }) =>
      confidence >= lower && (confidence < upper || upper === 1));
    const meanConfidence = fraction(rows.reduce((sum, row) => sum + row.confidence, 0), rows.length);
    const correct = rows.filter(row => row.correct).length;
    const accuracy = fraction(correct, rows.length);
    return { lower, upper, support: rows.length, meanConfidence, correct, accuracy };
  });
  const answered = calibrationSamples.filter(row => row.confidence >= cutoff);
  const errors = answered.filter(row => !row.correct).length;
  const brier = fraction(calibrationSamples.reduce((sum, row) =>
    sum + (row.confidence - row.correct) ** 2, 0), calibrationSamples.length);
  const binGap = fraction(bins.reduce((sum, bin) =>
    sum + bin.support * Math.abs(bin.meanConfidence - bin.accuracy), 0), calibrationSamples.length);
  return {
    bins, brier, binGap, answered: answered.length, errors, support: calibrationSamples.length,
    coverage: fraction(answered.length, calibrationSamples.length),
    answeredError: fraction(errors, answered.length),
  };
}

const agreementRows = [
  { raterA: true, raterB: true, human: true, judge: true, reversed: true },
  { raterA: true, raterB: true, human: true, judge: true, reversed: true },
  { raterA: true, raterB: true, human: true, judge: false, reversed: true },
  { raterA: true, raterB: false, human: false, judge: true, reversed: false },
  { raterA: false, raterB: true, human: true, judge: true, reversed: false },
  { raterA: false, raterB: true, human: null, judge: true, reversed: false },
  { raterA: false, raterB: false, human: false, judge: false, reversed: false },
  { raterA: false, raterB: false, human: false, judge: true, reversed: true },
  { raterA: false, raterB: false, human: false, judge: false, reversed: false },
  { raterA: false, raterB: false, human: false, judge: false, reversed: false },
];

export function agreement(pairs) {
  const matrix = { bothYes: 0, leftOnly: 0, rightOnly: 0, bothNo: 0 };
  for (const [left, right] of pairs) {
    if (typeof left !== 'boolean' || typeof right !== 'boolean') continue;
    const key = left ? (right ? 'bothYes' : 'leftOnly') : (right ? 'rightOnly' : 'bothNo');
    matrix[key] += 1;
  }
  const { bothYes, bothNo, leftOnly, rightOnly } = matrix;
  const support = bothYes + bothNo + leftOnly + rightOnly;
  const observed = fraction(bothYes + bothNo, support);
  const expected = fraction(
    (bothYes + leftOnly) * (bothYes + rightOnly) + (bothNo + rightOnly) * (bothNo + leftOnly),
    support ** 2,
  );
  const kappa = expected === null ? null : fraction(observed - expected, 1 - expected);
  return { ...matrix, support, observed, expected, kappa, excluded: pairs.length - support };
}

export function reviewRatings(view) {
  const keys = view === 'humans' || view === 'unanimous' ? ['raterA', 'raterB'] : ['human', view];
  const subset = view === 'unanimous' ? agreementRows.slice(0, 3) : agreementRows;
  const rows = subset.map((row, index) => ({
    id: 'Claim ' + (index + 1),
    left: row[keys[0]],
    right: row[keys[1]],
    flipped: row.judge !== row.reversed,
  }));
  return {
    rows,
    flips: rows.filter(row => row.flipped).length,
    ...agreement(rows.map(row => [row.left, row.right])),
  };
}
