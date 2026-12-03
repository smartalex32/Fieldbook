import { scalingLoss } from '../labs/advanced/generative-models.js';
import { passAtK, plugInPass } from '../labs/evaluation-model.js';

function curve(sample, [min, max] = [0, 1], intervals = 80) {
  return Array.from({ length: intervals + 1 }, (_, i) => {
    const x = min + (max - min) * i / intervals;
    return [x, sample(x)];
  });
}

function gaussian(x, mean, scale) {
  return Math.exp(-0.5 * ((x - mean) / scale) ** 2) / (scale * Math.sqrt(2 * Math.PI));
}

const densityDomain = [-6, 6];
const scalingDomain = [8.5, 11];
const scalingCurves = [1.2e21, 3e22].map(compute => curve(
  x => scalingLoss(10 ** x, compute).loss,
  scalingDomain,
));
const fittedLosses = scalingCurves.flatMap(points => points.map(([, y]) => y));

export default {
  'foundations-math-prob': {
    title: 'Two approximations to a bimodal density',
    x: 'Value', y: 'Probability density',
    xRange: densityDomain, yRange: [0, 0.8], tickDigits: 1,
    caption: 'The equal Gaussian mixture has modes near −2 and +2. A Gaussian matched to its mean and variance covers both regions. A single-component fit concentrates around one mode.',
    series: [
      ['Bimodal density', curve(x => 0.5 * (gaussian(x, -2, 0.6) + gaussian(x, 2, 0.6)), densityDomain)],
      ['Broad fit', curve(x => gaussian(x, 0, Math.sqrt(4.36)), densityDomain)],
      ['Single-mode fit', curve(x => gaussian(x, 2, 0.6), densityDomain)],
    ],
  },
  'foundations-sup-class': {
    title: 'Reading a reliability diagram',
    x: 'Predicted probability', y: 'Observed frequency', tickDigits: 1,
    caption: 'A calibrated model lies near the diagonal. The illustrative red curve falls below it at high confidence, meaning the event occurs less often than the model predicts.',
    series: [['Perfect calibration', [[0, 0], [1, 1]]], ['Example model', [[0.1, 0.1], [0.3, 0.28], [0.5, 0.44], [0.7, 0.53], [0.9, 0.66]]]],
  },
  'foundations-sup-gen': {
    title: 'Training error and estimated held-out error',
    x: 'Model complexity', y: 'Relative error',
    caption: 'Schematic curves. Giving the model more capacity often lowers training error. Held-out error can begin to rise as the model follows noise in the training set.',
    series: [
      ['Held-out error', curve(x => 0.26 + 1.55 * (x - 0.47) ** 2)],
      ['Training error', curve(x => 0.6 * Math.exp(-4 * x) + 0.04)],
    ],
  },
  'genai-tf-scaling': {
    title: 'Fixed compute can favor a balanced allocation',
    x: 'Log₁₀ parameter count', y: 'Fitted loss (nats)',
    xRange: scalingDomain, yRange: [2, Math.ceil(Math.max(...fittedLosses) * 10) / 10], tickDigits: 1,
    caption: 'Each compute budget gives a separate loss curve using the same fit as the lab. Allocating more parameters leaves fewer tokens. The best modeled allocation moves as the compute budget changes.',
    series: [
      ['1.2 × 10²¹ FLOPs', scalingCurves[0]],
      ['3.0 × 10²² FLOPs', scalingCurves[1]],
    ],
  },
  'genai-aa-eval': {
    title: 'How attempt budget changes pass@k',
    x: 'Attempt budget k', y: 'Probability of a pass',
    xRange: [0, 8], yRange: [0, 1], tickDigits: 1,
    caption: 'With two successes among eight sampled candidates, the subset estimator and the plug-in estimate agree for one attempt. Their difference grows as more attempts are selected.',
    series: [
      ['Subset estimator', Array.from({ length: 9 }, (_, k) => [k, passAtK(8, 2, k)])],
      ['Plug-in estimate', Array.from({ length: 9 }, (_, k) => [k, plugInPass(8, 2, k)])],
    ],
  },
  'rlprod-rl-pg': {
    title: 'PPO clipping at a ratio of 0.8 and 1.2',
    x: 'New-to-old probability ratio', y: 'Surrogate objective',
    xRange: [0.5, 1.5], yRange: [-1.55, 1.55], tickDigits: 1,
    caption: 'For advantage +1, clipping caps further reward above 1.2. For advantage −1, the objective is flat below 0.8. The other side of each curve remains sloped.',
    series: [
      ['Advantage +1', [[0.5, 0.5], [1.2, 1.2], [1.5, 1.2]]],
      ['Advantage −1', [[0.5, -0.8], [0.8, -0.8], [1.5, -1.5]]],
    ],
  },
  'rlprod-ops-deploy': {
    title: 'Bandwidth and compute ceilings',
    x: 'Arithmetic intensity', y: 'Compute throughput',
    caption: 'The rising section is the bandwidth limit and the flat section is the compute limit. The toy roofline indicates the bottleneck without predicting measured application latency.',
    series: [
      ['Roofline', [[0, 0], [0.54, 0.82], [1, 0.82]]],
      ['Compute ceiling', [[0, 0.82], [1, 0.82]]],
    ],
  },
};
