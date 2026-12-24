import { lazy } from 'react';

const lab = (title, load) => ({ title, Component: lazy(load) });

export default {
  // Lessons 1 to 8
  'lab-inspection-list': lab('Fill the inspection list', () => import('./foundations/InspectionLab.jsx')),
  'lab-svd-compression': lab('Rebuild a table from a few patterns', () => import('./foundations/CompressionLab.jsx')),
  'lab-kl-mle-explorer': lab('Count the cost of a wrong probability', () => import('./foundations/SurpriseLab.jsx')),
  'lab-ridge-collinearity': lab('Steady the weights with a penalty', () => import('./foundations/RidgeLab.jsx')),
  'lab-threshold-calibration': lab('Move the cut and check the chances', () => import('./foundations/ThresholdLab.jsx')),
  'lab-optimizer-ravine': lab('Race three optimisers down a narrow valley', () => import('./foundations/OptimizerLab.jsx')),
  'lab-polynomial-bias-variance': lab('Fit the same curve again and again', () => import('./foundations/PolynomialLab.jsx')),
  'lab-winners-curse': lab('Pick the best of equal models', () => import('./foundations/WinnerLab.jsx')),
  // Lessons 9 to 13
  'lab-cart-depth-overfit': lab('Grow a tree and its rectangles', () => import('./classical/TreeLab.jsx')),
  'lab-boosting-residuals': lab('Boosting one tree at a time', () => import('./classical/BoostingLab.jsx')),
  'lab-rbf-svm-boundary': lab('See which readings shape a boundary', () => import('./classical/KernelLab.jsx')),
  'lab-gmm-em-stepper': lab('Share out readings, then move the groups', () => import('./classical/MixtureLab.jsx')),
  'lab-pca-projection': lab('Turn a line to keep the most spread', () => import('./classical/ProjectionLab.jsx')),
  // Lessons 14 and 15
  'lab-mlp-function-approx': lab('Build a curve from bends', () => import('./neural/NetworkLab.jsx')),
  'lab-deep-gradient-flow': lab('Send a signal through many layers', () => import('./neural/SignalLab.jsx')),
  // Lessons 16 to 18
  'lab-conv2d-filter-workbench': lab('Slide a filter over a picture', () => import('./advanced/FilterLab.jsx')),
  'lab-attention-scaling': lab('Turn scores into shares of attention', () => import('./advanced/ScoreLab.jsx')),
  'lab-early-stopping': lab('Stop before the model memorises', () => import('./advanced/StoppingLab.jsx')),
  // Lessons 19 to 25
  'lab-rope-kv-calculator': lab('Turn arrows and fill the cache', () => import('./advanced/PositionLab.jsx')),
  'lab-scaling-law-planner': lab('Split a training budget', () => import('./advanced/BudgetLab.jsx')),
  'lab-lora-rank-memory': lab('Train two thin matrices', () => import('./advanced/AdapterLab.jsx')),
  'lab-dpo-beta-dynamics': lab('Push two answers apart', () => import('./advanced/PreferenceLab.jsx')),
  'lab-hybrid-rrf-retrieval': lab('Blend two ranked lists', () => import('./advanced/FusionLab.jsx')),
  'lab-pass-at-k': lab('Give the model more attempts', () => import('./advanced/AttemptsLab.jsx')),
  'lab-diffusion-forward-reverse': lab('Add noise, then take it away', () => import('./advanced/DiffusionLab.jsx')),
  // Lessons 26 to 30
  'lab-gridworld-qlearning': lab('Learn a route by trying', () => import('./advanced/GridLab.jsx')),
  'lab-policy-gradient-bandit': lab('Shift the chances after each reward', () => import('./advanced/BanditLab.jsx')),
  'lab-quantization-roofline': lab('Find what holds the model back', () => import('./advanced/RooflineLab.jsx')),
  'lab-drift-psi-monitor': lab('Measure how far the readings moved', () => import('./advanced/DriftLab.jsx')),
  'lab-release-gate': lab('Shadow, canary, roll back', () => import('./advanced/ReleaseLab.jsx')),
};
