const side = 4;
export const loopSteps = side * 4;

// Uneven share of the drift taken by each step. The mean is 1, so no correction can remove it exactly.
const share = [1.6, 0.3, 1.2, 0.5, 1.9, 0.6, 1.4, 0.2, 1.1, 1.7, 0.4, 0.9, 1.5, 0.8, 1.3, 0.6];
const turnedAt = index => Math.floor(index / side) * 90;
const heading = (bias, index) => turnedAt(index) + bias * share.slice(0, index + 1).reduce((sum, value) => sum + value, 0);

/** Joins 1 m steps with the given headings in degrees. */
function chain(headings) {
  const points = [[0, 0]];
  for (const angle of headings) {
    const [x, y] = points.at(-1);
    points.push([x + Math.cos(angle * Math.PI / 180), y + Math.sin(angle * Math.PI / 180)]);
  }
  return points;
}

/** Dead-reckoned positions round a 4 m square, with an average of `bias` degrees of unnoticed turn per 1 m step. */
export const walk = bias => chain(Array.from({ length: loopSteps }, (_, index) => heading(bias, index)));
export const trueLoop = () => walk(0);

/**
 * Positions after deciding that pose `match` is the start again, facing the same way. The heading error is
 * shared equally between the steps before it, and then the remaining position gap is shared too.
 */
export function closeLoop(bias, match) {
  if (!match) return walk(bias);
  const arrival = heading(bias, match - 1) + 90;
  const turn = ((arrival + 180) % 360 + 360) % 360 - 180;
  const points = chain(Array.from({ length: loopSteps }, (_, index) => heading(bias, index) - turn * Math.min(index + 1, match) / match));
  return points.map((point, index) => point.map((value, axis) => value - points[match][axis] * Math.min(index, match) / match));
}

export const largestError = points => {
  const real = trueLoop();
  return Math.max(...points.map(([x, y], index) => Math.hypot(x - real[index][0], y - real[index][1])));
};
