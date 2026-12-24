export const reference = [0, 10, 23, 56, 98, 72, 31, 17, 40, 89, 48, 25, 9, 0];
export const blockStart = 5;
export const blockLength = 5;

function prediction(shift) {
  return reference.slice(blockStart - shift, blockStart - shift + blockLength);
}

export function motionEstimate(sceneShift, candidateShift, occluded) {
  const target = prediction(sceneShift);
  if (occluded) target[2] = 110;
  const candidate = prediction(candidateShift);
  const residuals = target.map((value, i) => value - candidate[i]);
  const absoluteSum = values => values.reduce((sum, value) => sum + Math.abs(value), 0);
  const scores = Array.from({ length: 9 }, (_, i) => {
    const shift = i - 4;
    const predicted = prediction(shift);
    return { shift, score: absoluteSum(target.map((value, j) => value - predicted[j])) };
  });
  const best = scores.reduce((bestCandidate, current) => current.score < bestCandidate.score ? current : bestCandidate);
  return { target, candidate, residuals, scores, best, candidateScore: absoluteSum(residuals) };
}

const temperatureTenths = [206, 208, 212, 214, 215, 216, 218, 219, 215, 211, 209, 206];
const sum = values => values.reduce((total, value) => total + value, 0);

export function measurementAudit(stepTenths, thresholdTenths) {
  const reconstructed = temperatureTenths.map(value => Math.round(value / stepTenths) * stepTenths);
  const errors = reconstructed.map((value, i) => value - temperatureTenths[i]);
  const decisions = values => values.map(value => value >= thresholdTenths);
  const actualFlags = decisions(temperatureTenths);
  const decodedFlags = decisions(reconstructed);
  // The synthetic record has one sample per second. The integer representation avoids rounding ambiguity at the alarm boundary.
  const maxSlopeChange = Math.max(...errors.slice(1).map((error, i) => Math.abs(error - errors[i]))) / 10;
  return {
    original: temperatureTenths.map(value => value / 10), reconstructed: reconstructed.map(value => value / 10),
    actualFlags, decodedFlags, threshold: thresholdTenths / 10,
    changedFlags: actualFlags.filter((flag, i) => flag !== decodedFlags[i]).length,
    maxError: Math.max(...errors.map(Math.abs)) / 10,
    maxSlopeChange,
    rmse: Math.sqrt(sum(errors.map(error => error ** 2)) / errors.length) / 10,
  };
}
