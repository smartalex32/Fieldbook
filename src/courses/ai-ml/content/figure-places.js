// Where each drawing appears. `figureAfter` places the lesson's main figure and `conceptFigures` the others.
// Keys and values are concept titles exactly as written in the lesson.
export const figurePlaces = {
  'foundations-sup-framing': {
    figureAfter: 'Framing the Prediction Task and Operational Objective',
    conceptFigures: {
      'Data Pipelines, Missingness, and Feature Encoding': ['fit-then-apply', 'smoothed-rates'],
      'Baseline-First Engineering and Iterative Improvement': 'accuracy-trap',
    },
  },
  'foundations-math-vectors': {
    figureAfter: 'Matrix Decompositions and Rank',
    conceptFigures: {
      'Data as Tensors and Inner Products': ['table-times-weights', 'dot-product-shadow'],
      'Matrix Calculus and Automatic Differentiation': 'autodiff-path',
    },
  },
  'foundations-math-prob': {
    figureAfter: 'Maximum Likelihood Estimation (MLE) and Equivalence to Cross-Entropy',
    conceptFigures: {
      'Maximum Likelihood Estimation (MLE) and Equivalence to Cross-Entropy': 'prior-changes-winner',
      'Probability Rules and Key Distributions': ['conditional-counts', 'two-distributions'],
      'Information Theory: Entropy, Cross-Entropy, and KL Divergence': ['surprise-curve', 'loss-parts'],
    },
  },
  'foundations-sup-erm': {
    figureAfter: 'The Empirical Risk Minimization (ERM) Framework',
    conceptFigures: {
      'Ordinary Least Squares (OLS) and Normal Equations': ['loss-bowl', 'projection-right-angle'],
      'Ridge (\\(L_2\\)) vs. Lasso (\\(L_1\\)) Regularization': 'penalty-shapes',
    },
  },
  'foundations-sup-class': {
    figureAfter: 'Decision Thresholds, Precision/Recall, and Calibration',
    conceptFigures: {
      'From Linear Logits to Probabilities: Sigmoid and Softmax': ['sigmoid-curve', 'softmax-steps'],
      'Binary and Categorical Cross-Entropy Loss': 'pull-on-mistakes',
      'Decision Thresholds, Precision/Recall, and Calibration': ['threshold-from-costs', 'ranking-pairs', 'honest-chances'],
    },
  },
  'foundations-sup-opt': {
    figureAfter: 'Convexity, Conditioning, and Batch vs. Mini-Batch SGD',
    conceptFigures: {
      'Convexity, Conditioning, and Batch vs. Mini-Batch SGD': ['step-sizes', 'batch-directions'],
      'Momentum and Adaptive Moment Estimation (Adam / AdamW)': ['momentum-adds', 'adam-steps', 'clip-the-length'],
    },
  },
  'foundations-sup-gen': {
    figureAfter: 'The Bias-Variance Decomposition',
    conceptFigures: {
      'The Bias-Variance Decomposition': 'error-adds-up',
      'Validation Protocols and Data Leakage Prevention': ['fold-strips', 'grouped-folds', 'forward-folds'],
      'Common Misconceptions': 'scaler-leak',
    },
  },
  'foundations-sup-eval': {
    figureAfter: 'Subgroup Error Analysis and Fairness Trade-Offs',
    conceptFigures: {
      'Hyperparameter Search and Nested Cross-Validation': ['nested-folds', 'inner-outer-gap', 'grid-and-random'],
      'Statistical Uncertainty, Paired Comparison, and Conformal Prediction': ['bootstrap-spread', 'discordant-cases', 'conformal-width'],
      'Subgroup Error Analysis and Fairness Trade-Offs': 'pooled-recall',
    },
  },
  'classical-tk-trees': {
    figureAfter: 'Recursive Binary Partitioning (CART)',
    conceptFigures: {
      'Node Impurity Criteria': ['gini-split', 'impurity-curves'],
      'Overfitting and Minimal Cost-Complexity Pruning': 'prune-or-keep',
      'Common Misconceptions': 'diagonal-staircase',
    },
  },
  'classical-tk-ensembles': {
    figureAfter: 'Bootstrap Aggregation (Bagging) and Random Forests',
    conceptFigures: {
      'Bootstrap Aggregation (Bagging) and Random Forests': 'forest-variance',
      'Gradient Boosted Decision Trees (GBDT) and Second-Order Boosting': ['boosting-round', 'leaf-weight'],
    },
  },
  'classical-tk-kernels': {
    figureAfter: 'Maximum-Margin Hyperplane and Hard-Margin SVM',
    conceptFigures: {
      'Soft-Margin SVM and Hinge Loss': 'hinge-loss',
      'Dual Formulation and the Kernel Trick': ['kernel-lift', 'rbf-similarity'],
    },
  },
  'classical-unsup-cluster': {
    figureAfter: "\\(k\\)-Means Clustering and Lloyd's Algorithm",
    conceptFigures: {
      "\\(k\\)-Means Clustering and Lloyd's Algorithm": 'kmeans-start',
      'Gaussian Mixture Models (GMMs) and the EM Algorithm': 'soft-membership',
      'Common Misconceptions': 'bic-balance',
    },
  },
  'classical-unsup-dimred': {
    figureAfter: 'Principal Component Analysis (PCA)',
    conceptFigures: {
      'Principal Component Analysis (PCA)': ['project-and-rebuild', 'scree'],
      'Nonlinear Manifold Learning: t-SNE and UMAP': 'rolled-sheet',
      'Common Misconceptions': 'map-distortion',
    },
  },
  'dl-nn-mlp': {
    figureAfter: 'Vectorized Backpropagation Equations',
    conceptFigures: {
      'Architecture and Nonlinear Activation Functions': ['one-neuron', 'activations'],
      'Universal Approximation Theorem (UAT)': 'bends-make-shapes',
      'Vectorized Backpropagation Equations': 'backward-pass',
    },
  },
  'dl-nn-stability': {
    figureAfter: 'Residual Skip Connections (ResNets)',
    conceptFigures: {
      'Vanishing/Exploding Gradients and Variance-Preserving Initialization': ['repeated-scaling', 'relu-halves'],
      'Normalization Layers: BatchNorm, LayerNorm, and RMSNorm': ['normalisation-axes', 'layernorm-values'],
    },
  },
  'dl-ib-cnn': {
    figureAfter: '2D Convolution (Cross-Correlation) and Output Geometry',
    conceptFigures: {
      '2D Convolution (Cross-Correlation) and Output Geometry': ['patch-sum', 'padding-stride'],
      'Parameter Efficiency, Receptive Fields, and Equivariance': ['shared-weights', 'receptive-field', 'shift-together'],
      'Common Misconceptions': 'skipped-by-stride',
    },
  },
  'dl-ib-seq': {
    figureAfter: 'Scaled Dot-Product Attention',
    conceptFigures: {
      'Recurrent Neural Networks (RNNs) and BPTT Bottleneck': ['unrolled-network', 'fading-gradient'],
      'Long Short-Term Memory (LSTM) Gating': ['gated-memory', 'memory-lengths'],
      'Scaled Dot-Product Attention': ['direct-links', 'score-spread'],
      'Common Misconceptions': 'weights-not-reasons',
    },
  },
  'dl-ib-reg-transfer': {
    figureAfter: 'Stochastic Regularization: Inverted Dropout and Label Smoothing',
    conceptFigures: {
      'Stochastic Regularization: Inverted Dropout and Label Smoothing': 'smoothed-target',
      'Data Augmentation and Early Stopping': ['safe-changes', 'early-stop'],
      'Transfer Learning: Feature Extraction vs. Fine-Tuning': ['what-layers-learn', 'freeze-or-tune'],
      'Common Misconceptions': 'dropout-left-on',
    },
  },
  'genai-tf-arch': {
    figureAfter: 'Pre-Norm Decoder Block, SwiGLU, and KV Caching',
    conceptFigures: {
      'Multi-Head Self-Attention (MHSA) and Causal Masking': ['two-heads', 'causal-mask'],
      'Positional Encodings: Sinusoidal to RoPE': ['order-lost', 'turning-arrows', 'fast-and-slow-dials'],
      'Pre-Norm Decoder Block, SwiGLU, and KV Caching': ['swiglu-gate', 'cache-reuse', 'shared-heads'],
      'Common Misconceptions': 'split-width',
    },
  },
  'genai-tf-scaling': {
    figureAfter: 'Neural Scaling Laws (Kaplan vs. Chinchilla)',
    conceptFigures: {
      'Subword Tokenization: Byte-Pair Encoding (BPE)': 'pair-merges',
      'Self-Supervised Objectives and Perplexity': ['next-piece', 'one-side-or-both'],
      'Neural Scaling Laws (Kaplan vs. Chinchilla)': 'same-budget-shapes',
      'Common Misconceptions': 'tokeniser-trap',
    },
  },
  'genai-aa-peft': {
    figureAfter: 'Low-Rank Adaptation (LoRA)',
    conceptFigures: {
      'Supervised Fine-Tuning (SFT) and Loss Masking': 'answer-only-loss',
      'Low-Rank Adaptation (LoRA)': 'rank-one-product',
      'Memory Accounting & QLoRA': ['bytes-per-weight', 'four-bit-levels'],
      'Common Misconceptions': 'where-adapters-go',
    },
  },
  'genai-aa-rlhf': {
    figureAfter: 'Direct Preference Optimization (DPO)',
    conceptFigures: {
      'From one preference to a policy change': 'one-preference',
      'Bradley–Terry Preference Model and Reward Modeling': 'preference-curve',
      'KL-Constrained RLHF and Reward Hacking': ['reward-hacking', 'penalty-leash'],
      'Common Misconceptions': 'both-fall',
    },
  },
  'genai-aa-rag': {
    figureAfter: 'Dense Embeddings, Contrastive InfoNCE, and Hybrid Search',
    conceptFigures: {
      'Dense Embeddings, Contrastive InfoNCE, and Hybrid Search': ['small-finds-large', 'pull-together', 'small-world'],
      'Cross-Encoder Reranking and Retrieval Metrics': ['apart-or-together', 'first-hit'],
      'Common Misconceptions': 'lost-in-the-middle',
    },
  },
  'genai-aa-eval': {
    figureAfter: 'Verifiable Tasks and the Unbiased pass@k Estimator',
    conceptFigures: {
      'Multi-Dimensional Benchmarks and Contamination': ['overlap-trap', 'leaked-questions'],
      'LLM-as-a-Judge, Biases, and Human Calibration': ['swap-the-order', 'beyond-chance', 'judge-correction'],
    },
  },
  'genai-cg-diffusion': {
    figureAfter: 'Denoising Diffusion Probabilistic Models (DDPMs)',
    conceptFigures: {
      'Variational Autoencoders (VAEs) and the ELBO': ['squeeze-and-rebuild', 'code-clouds', 'unused-code', 'shift-and-stretch'],
      'Denoising Diffusion Probabilistic Models (DDPMs)': ['mix-picture-and-noise', 'guess-the-noise'],
      'Common Misconceptions': 'fewer-steps',
    },
  },
  'rlprod-rl-mdp': {
    figureAfter: 'Markov Decision Processes (MDPs) and Discounted Return',
    conceptFigures: {
      'Follow one decision into the next': 'discounted-run',
      'Markov Decision Processes (MDPs) and Discounted Return': 'discount-fade',
      'Value Functions and Bellman Equations': ['one-step-ahead', 'values-spread-back'],
      'Model-Free Temporal-Difference Control: Q-Learning': ['halfway-update', 'try-or-trust'],
      'Common Misconceptions': 'endless-sum',
    },
  },
  'rlprod-rl-pg': {
    figureAfter: 'Policy Gradient Theorem and REINFORCE',
    conceptFigures: {
      'Improve an action probability in small steps': 'nudge-up',
      'Policy Gradient Theorem and REINFORCE': 'subtract-baseline',
      'Actor-Critic and Generalized Advantage Estimation (GAE)': ['actor-and-critic', 'blend-of-surprises'],
      'Proximal Policy Optimization (PPO)': 'clipped-gain',
      'Common Misconceptions': 'fresh-runs',
    },
  },
  'rlprod-ops-deploy': {
    figureAfter: 'Roofline Analysis: Compute-Bound vs. Memory-Bandwidth-Bound',
    conceptFigures: {
      'Roofline Analysis: Compute-Bound vs. Memory-Bandwidth-Bound': 'waiting-for-data',
      'Post-Training Quantization (PTQ) and Knowledge Distillation': ['snap-to-grid', 'one-large-value', 'soft-targets'],
      'Serving Systems: Continuous Batching & PagedAttention': ['join-any-time', 'small-pages'],
      'Common Misconceptions': 'where-four-bits-help',
    },
  },
  'rlprod-ops-risk': {
    figureAfter: 'Taxonomy of Dataset Shift',
    conceptFigures: {
      'Taxonomy of Dataset Shift': 'count-some-more',
      'Quantitative Drift Detection: PSI and KS Test': ['widest-gap', 'psi-by-bin'],
      'NIST AI Risk Management Framework (NIST AI 100-1)': 'four-functions',
      'Common Misconceptions': 'tiny-shift',
    },
  },
  'rlprod-ops-capstone': {
    figureAfter: 'Safe Rollout: Shadow Mode, Canaries, A/B Testing, and Release Gates',
    conceptFigures: {
      'Reproducibility, Artifact Lineage, and Controlled Ablations': ['run-recipe', 'one-change'],
      'Worked End-to-End Case Study: Predictive Pump Fault Triage': ['whole-pumps', 'cost-of-waiting'],
      'Safe Rollout: Shadow Mode, Canaries, A/B Testing, and Release Gates': 'smaller-effect-more-people',
      'Common Misconceptions': 'looking-too-often',
    },
  },
};
