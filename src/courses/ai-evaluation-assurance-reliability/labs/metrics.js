// Fixed teaching observations for a binary "needs review" task. Each row gives the reference positives and
// negatives with one review score, from 0.05 to 0.95 in steps of 0.05.
const counts = {
  routine: [[0, 3], [0, 7], [0, 9], [0, 9], [0, 6], [0, 3], [1, 2], [0, 1], [0, 1], [1, 0], [0, 1], [1, 0], [0, 1], [1, 0], [2, 1], [3, 0], [4, 0], [0, 0], [13, 0]],
  changed: [[0, 0], [0, 1], [0, 1], [0, 2], [1, 1], [0, 1], [1, 1], [0, 1], [1, 1], [0, 1], [1, 1], [0, 1], [1, 1], [1, 1], [1, 0], [1, 1], [1, 0], [0, 0], [5, 1]],
};

/** Reference positives and negatives at each score, from the lowest score to the highest. */
export function scoreGroups(slice) {
  const slices = slice === 'all' ? Object.values(counts) : [Object.hasOwn(counts, slice) ? counts[slice] : []];
  return counts.routine.map((_, index) => ({
    score: (index + 1) / 20,
    positive: slices.reduce((sum, rows) => sum + (rows[index]?.[0] ?? 0), 0),
    negative: slices.reduce((sum, rows) => sum + (rows[index]?.[1] ?? 0), 0),
  }));
}

export function fraction(numerator, denominator) {
  return denominator === 0 ? null : numerator / denominator;
}

export function classification(slice, threshold) {
  const matrix = { tp: 0, fp: 0, fn: 0, tn: 0 };
  for (const { score, positive, negative } of scoreGroups(slice)) {
    const predictsReview = score >= threshold;
    matrix[predictsReview ? 'tp' : 'fn'] += positive;
    matrix[predictsReview ? 'fp' : 'tn'] += negative;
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

const answersWith = (confidence, right) => Array.from({ length: 5 }, (_, index) => ({ confidence, correct: Number(index < right) }));

/** Ten scored answers. In the overconfident set the scores stay and fewer answers are right. */
export const calibrationSamples = {
  recorded: [...answersWith(0.4, 2), ...answersWith(0.8, 4)],
  overconfident: [...answersWith(0.4, 1), ...answersWith(0.8, 3)],
};

/** Gap between score and outcome for each recorded answer, grouped by score. The squares add up to `total`. */
export function squaredGaps() {
  return [0.4, 0.8].map(confidence => {
    const gaps = calibrationSamples.recorded.filter(row => row.confidence === confidence)
      .map(({ correct }) => ({ correct, gap: Math.abs(confidence - correct) }));
    return { confidence, gaps, total: gaps.reduce((sum, { gap }) => sum + gap ** 2, 0) };
  });
}

export function calibration(cutoff, samples = calibrationSamples.recorded) {
  const bins = [[0, 0.5], [0.5, 1]].map(([lower, upper]) => {
    const rows = samples.filter(({ confidence }) =>
      confidence >= lower && (confidence < upper || upper === 1));
    const meanConfidence = fraction(rows.reduce((sum, row) => sum + row.confidence, 0), rows.length);
    const correct = rows.filter(row => row.correct).length;
    const accuracy = fraction(correct, rows.length);
    return { lower, upper, support: rows.length, meanConfidence, correct, accuracy };
  });
  const answered = samples.filter(row => row.confidence >= cutoff);
  const errors = answered.filter(row => !row.correct).length;
  const brier = fraction(samples.reduce((sum, row) =>
    sum + (row.confidence - row.correct) ** 2, 0), samples.length);
  const binGap = fraction(bins.reduce((sum, bin) =>
    sum + bin.support * Math.abs(bin.meanConfidence - bin.accuracy), 0), samples.length);
  return {
    bins, brier, binGap, answered: answered.length, errors, support: samples.length,
    coverage: fraction(answered.length, samples.length),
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

// Nine shared approvals and one split. Both raters use almost only one category.
const oneSidedRows = Array.from({ length: 10 }, (_, index) => ({ raterA: true, raterB: index < 9, judge: true, reversed: true }));

export function reviewRatings(view) {
  const keys = ['humans', 'oneSided', 'unanimous'].includes(view) ? ['raterA', 'raterB'] : ['human', view];
  const subset = view === 'unanimous' ? agreementRows.slice(0, 3) : view === 'oneSided' ? oneSidedRows : agreementRows;
  const rows = subset.map((row, index) => ({
    id: 'Claim ' + (index + 1),
    left: row[keys[0]],
    right: row[keys[1]],
    judge: row.judge,
    reversed: row.reversed,
    flipped: row.judge !== row.reversed,
  }));
  return {
    rows,
    flips: rows.filter(row => row.flipped).length,
    ...agreement(rows.map(row => [row.left, row.right])),
  };
}
