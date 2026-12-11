import {
  dot, exactTemperature, finiteDifference, heatSeed, referenceAlpha, seededUniform, sineMode, uniformGrid,
} from './heat-model.js';

export const operatorTime = 0.25;
const intervals = 20;
const grid = uniformGrid(intervals);
const modes = [1, 2].map(index => grid.map(x => sineMode(x, index)));
const random = seededUniform(heatSeed);
const training = Array.from({ length: 8 }, () => [2 * random() - 1, 2 * random() - 1]);

function project(values, mode) {
  return dot(values, mode) / dot(mode, mode);
}

const examples = training.map(mixing => ({
  input: grid.map(x => exactTemperature(x, 0, referenceAlpha, mixing)),
  output: grid.map(x => exactTemperature(x, operatorTime, referenceAlpha, mixing)),
}));
export const learnedGains = modes.map(mode => {
  const input = examples.map(example => project(example.input, mode));
  const output = examples.map(example => project(example.output, mode));
  return dot(input, output) / dot(input, input);
});

export function applyOperator(first, second, third) {
  const mixing = [first, second, third];
  const input = grid.map(x => exactTemperature(x, 0, referenceAlpha, mixing));
  const reference = grid.map(x => exactTemperature(x, operatorTime, referenceAlpha, mixing));
  const coefficients = modes.map((mode, index) => project(input, mode) * learnedGains[index]);
  const fitted = grid.map(x => coefficients[0] * sineMode(x) + coefficients[1] * sineMode(x, 2));
  const { values: numerical } = finiteDifference(operatorTime, referenceAlpha, intervals, mixing);
  return { x: grid, input, reference, fitted, numerical };
}
