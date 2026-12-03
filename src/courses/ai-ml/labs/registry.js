import { lazy } from 'react';

function register(load, titles) {
  return Object.fromEntries(Object.entries(titles).map(([id, title]) => [
    id,
    { title, Component: lazy(async () => ({ default: (await load()).default[id] })) },
  ]));
}

export default {
  ...register(() => import('./foundations/index.jsx'), {
    'lab-svd-compression': 'SVD compression',
    'lab-kl-mle-explorer': 'Explore forward and reverse KL',
    'lab-ridge-collinearity': 'Ridge regression and collinearity',
    'lab-threshold-calibration': 'Thresholds and probability calibration',
    'lab-optimizer-ravine': 'Optimizers in a narrow loss ravine',
    'lab-polynomial-bias-variance': 'Polynomial bias and variance',
    'lab-cart-depth-overfit': 'Tree depth and overfit',
    'lab-boosting-residuals': 'Boosting one residual at a time',
    'lab-rbf-svm-boundary': 'RBF support-vector decision boundary',
    'lab-gmm-em-stepper': 'Step through expectation-maximization',
    'lab-pca-projection': 'Project a point cloud',
  }),
  ...register(() => import('./advanced/index.jsx'), {
    'lab-mlp-function-approx': 'Approximate a signal with a neural network',
    'lab-deep-gradient-flow': 'Gradient flow through depth',
    'lab-conv2d-filter-workbench': 'Convolution filter workbench',
    'lab-attention-scaling': 'Attention scores and scaling',
    'lab-rope-kv-calculator': 'Rotary position and KV-cache memory',
    'lab-scaling-law-planner': 'Allocate a fixed pretraining budget',
    'lab-lora-rank-memory': 'LoRA rank and memory',
    'lab-dpo-beta-dynamics': 'Preference loss and beta',
    'lab-hybrid-rrf-retrieval': 'Fuse sparse and dense retrieval',
    'lab-diffusion-forward-reverse': 'Forward noise and reverse denoising',
    'lab-gridworld-qlearning': 'Q-learning in a grid world',
    'lab-policy-gradient-bandit': 'Policy gradients on a bandit',
    'lab-quantization-roofline': 'Quantization and the roofline',
    'lab-drift-psi-monitor': 'Distribution drift monitor',
  }),
  ...register(() => import('./evaluation.jsx'), {
    'lab-pass-at-k': 'Pass@k and attempt budget',
  }),
};
