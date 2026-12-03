export default {
  'foundations-sup-framing': {
    title: 'Prediction time sets the boundary for usable data',
    caption: 'Build features from what the system could know when it makes the prediction. Use later outcomes as labels during evaluation. Compare the first model with a documented baseline on the same split.',
    rows: [
      { label: 'Before the prediction', nodes: ['Available signals', 'Fit on training data', 'Save feature pipeline'] },
      { label: 'After the prediction', nodes: ['Observe outcome', 'Assign target label', 'Compare with baseline'] },
    ],
  },
  'foundations-sup-eval': {
    title: 'The inner and outer roles in nested validation',
    caption: 'Use the inner folds to choose settings. Refit with the chosen settings inside the outer training partition. Score the untouched outer fold to estimate performance of the selection procedure.',
    rows: [
      { label: 'Inner loop', nodes: ['Outer training data', 'Tune on inner folds', 'Choose settings'] },
      { label: 'Outer loop', nodes: ['Refit with fixed settings', 'Score outer holdout', 'Combine held-out results'] },
    ],
  },
  'dl-ib-reg-transfer': {
    title: 'Two ways to adapt a pretrained model',
    caption: 'Feature extraction trains the new head with the backbone frozen. Fine-tuning also updates selected backbone layers. Compare both on held-out data from the target task.',
    rows: [
      { label: 'Feature extraction', nodes: ['Target examples', 'Frozen backbone', 'Train new head'] },
      { label: 'Fine-tuning', nodes: ['Target examples', 'Update selected layers', 'Train new head'] },
    ],
  },
  'rlprod-ops-capstone': {
    title: 'From a baseline to a monitored release',
    caption: 'Record the data, model, and decision threshold so each comparison can be reproduced. Use shadow evaluation and a controlled rollout to collect evidence before broad deployment.',
    rows: [
      { label: 'Build evidence', nodes: ['Version the split', 'Fit a baseline', 'Compare candidates', 'Record limitations'] },
      { label: 'Release carefully', nodes: ['Run in shadow', 'Deploy a canary', 'Check guardrails', 'Expand or roll back'] },
    ],
  },
  'classical-tk-ensembles': {
    title: 'Parallel versus sequential ensembles',
    caption: 'Bagging fits independent trees and combines their votes. Boosting adds a tree to correct errors left by the current ensemble.',
    rows: [
      { label: 'Random forest', nodes: ['Bootstrap samples', 'Independent trees', 'Average or vote'] },
      { label: 'Gradient boosting', nodes: ['Initial prediction', 'Fit residual signal', 'Add a small step', 'Repeat'] },
    ],
  },
  'dl-nn-mlp': {
    title: 'Values and gradients through a neural layer',
    caption: 'The forward pass computes a weighted sum and applies the activation. The backward pass uses the activation derivative and the weights to pass gradients toward the input.',
    rows: [
      { label: 'Forward pass', nodes: ['Input vector x', 'Weights and bias', 'Activation φ', 'Output vector h'] },
      { label: 'Backward pass', nodes: ['Output gradient', 'Local derivative', 'Weight gradient', 'Input gradient'] },
    ],
  },
  'dl-nn-stability': {
    title: 'A residual block and its identity path',
    caption: 'Pre-normalization acts inside the learned branch. The direct copy of the input bypasses that branch and contributes an identity term to the gradient.',
    rows: [
      { label: 'Learned path', nodes: ['Input x', 'Normalize x', 'Transform F', 'Add to input'] },
      { label: 'Identity path', nodes: ['Input x', 'Copy directly', 'Add to output'] },
    ],
  },
  'dl-ib-seq': {
    title: 'Recurrent state versus direct attention',
    caption: 'A recurrent model passes information through successive states. A query in an attention layer can read any permitted key directly.',
    rows: [
      { label: 'Recurrent state', nodes: ['State at step 1', 'State at step 2', 'State at step 3', 'State at step 4'] },
      { label: 'One attention layer', nodes: ['Permitted keys', 'Query–key scores', 'Softmax weights', 'Weighted values'] },
    ],
  },
  'genai-tf-arch': {
    title: 'Prefill and decoding with a KV cache',
    caption: 'Prefill processes the prompt and stores the keys and values. During decoding each new query reads the cached entries and the model appends the new key and value.',
    rows: [
      { label: 'Prefill', nodes: ['Prompt tokens', 'Causal attention', 'Store keys and values'] },
      { label: 'Decode', nodes: ['One new token', 'Read existing cache', 'Append new entry', 'Predict next token'] },
    ],
  },
  'genai-aa-peft': {
    title: 'Low-rank adaptation in parallel with frozen weights',
    caption: 'The input travels through the frozen base projection and a smaller trainable path. Add the base output to the scaled adapter output.',
    rows: [
      { label: 'Frozen base', nodes: ['Input x', 'Full-width W₀', 'Base output'] },
      { label: 'Trainable adapter', nodes: ['Same input x', 'Project down A', 'Project back B', 'Scale and add'] },
    ],
  },
  'genai-aa-rlhf': {
    title: 'Two training paths from preference pairs',
    caption: 'A reward-model pipeline fits a preference scorer before optimizing the policy. DPO directly trains the policy on paired completions with a frozen reference.',
    rows: [
      { label: 'Reward-model route', nodes: ['Preference pairs', 'Fit reward model', 'Generate rollouts', 'Optimize policy'] },
      { label: 'DPO route', nodes: ['Preference pairs', 'Compare to reference', 'Optimize pair loss'] },
    ],
  },
  'genai-aa-rag': {
    title: 'Offline indexing and online retrieval',
    caption: 'Index documents before serving queries. At request time retrieve candidates with sparse and dense search, merge ranks, and rerank the selected evidence before generation.',
    rows: [
      { label: 'Offline', nodes: ['Documents', 'Split into chunks', 'Build sparse index', 'Store embeddings'] },
      { label: 'Online', nodes: ['Retrieve both ways', 'Fuse rankings', 'Rerank candidates', 'Use cited evidence'] },
    ],
  },
  'genai-cg-diffusion': {
    title: 'Latent decoding versus iterative denoising',
    caption: 'A VAE decodes a sampled latent in one forward pass. A diffusion sampler starts from noise and applies a sequence of learned denoising updates.',
    rows: [
      { label: 'Variational autoencoder', nodes: ['Sample latent', 'One decoder pass', 'Generated sample'] },
      { label: 'Diffusion sampler', nodes: ['Noise at step T', 'Denoise step', 'Repeat schedule', 'Generated sample'] },
    ],
  },
  'rlprod-rl-mdp': {
    title: 'Interaction and a Bellman backup',
    caption: 'An action changes the environment state and produces a reward. A Bellman backup combines that reward with the discounted value of what comes next.',
    rows: [
      { label: 'Agent interaction', nodes: ['Observe state', 'Choose an action', 'Receive reward and next state'] },
      { label: 'Value update', nodes: ['Immediate reward', 'Discount future value', 'Update action estimate'] },
    ],
  },
  'rlprod-ops-risk': {
    title: 'Distribution shift and the monitoring loop',
    caption: 'Input shift changes the feature distribution. Concept drift changes how those features relate to outcomes. Governance connects what is measured to who decides and responds.',
    rows: [
      { label: 'Statistical diagnosis', nodes: ['Inputs change', 'Check label mix', 'Check outcome relation'] },
      { label: 'Risk management', nodes: ['Govern', 'Map', 'Measure', 'Manage and revisit'] },
    ],
  },
};
