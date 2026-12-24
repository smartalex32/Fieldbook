import { grid, normal, randomSource } from './numerics.js';

export const trend = x => 0.5 + 0.35 * Math.sin(2 * Math.PI * x);
const centres = grid(0, 1, 24);
const bumps = x => centres.map(centre => Math.exp(-((x - centre) ** 2) / (2 * 0.06 ** 2)));

function readings(count, seed) {
  const random = randomSource(seed);
  return grid(0.02, 0.98, count).map(x => [x, trend(x) + 0.25 * normal(random)]);
}
export const trainingReadings = readings(14, 9);
export const validationReadings = readings(40, 907);

/**
 * Trains the output weights of 24 fixed units by gradient descent and saves them after each count
 * in `checkpoints`. `dropout` is the chance that a unit is switched off for one step. `copies` adds
 * that many shifted copies of every reading, spread within 0.06 on either side.
 */
export function trainWithRegularisers({ dropout, copies, checkpoints }) {
  const shifts = copies ? grid(-0.06, 0.06, copies) : [];
  const examples = trainingReadings.flatMap(([x, y]) => [[x, y], ...shifts.map(shift => [x + shift, y])]).map(([x, y]) => [bumps(x), y]);
  const random = randomSource(77);
  const weights = centres.map(() => 0);
  const saved = [];
  for (let step = 0; step <= checkpoints.at(-1); step++) {
    if (checkpoints.includes(step)) saved.push([...weights]);
    const mask = centres.map(() => dropout && random() < dropout ? 0 : 1 / (1 - dropout));
    const gradient = centres.map(() => 0);
    for (const [units, y] of examples) {
      const miss = units.reduce((sum, unit, index) => sum + unit * mask[index] * weights[index], 0) - y;
      units.forEach((unit, index) => { gradient[index] += 2 * miss * unit * mask[index] / examples.length; });
    }
    gradient.forEach((slope, index) => { weights[index] -= 0.1 * slope; });
  }
  const predict = (setting, x) => bumps(x).reduce((sum, unit, index) => sum + unit * setting[index], 0);
  const loss = (setting, rows) => rows.reduce((sum, [x, y]) => sum + (predict(setting, x) - y) ** 2, 0) / rows.length;
  return saved.map((setting, index) => ({
    step: checkpoints[index],
    training: loss(setting, trainingReadings),
    validation: loss(setting, validationReadings),
    predict: x => predict(setting, x),
  }));
}
