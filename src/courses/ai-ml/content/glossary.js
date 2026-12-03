export default [
  [
    [
      "Ablation",
      "ablations"
    ],
    "A comparison that removes or changes one component to estimate its contribution under the test conditions."
  ],
  [
    [
      "Activation Function",
      "Nonlinearity"
    ],
    "Elementwise nonlinear function applied after a linear transformation so multi-layer networks can represent curved decision boundaries."
  ],
  [
    [
      "Advantage Function"
    ],
    "Excess expected return of taking action \\(a\\) in state \\(s\\) compared to the policy's average value \\(V^\\pi(s)\\)."
  ],
  [
    [
      "Arithmetic Intensity",
      "Operational Intensity"
    ],
    "Ratio of floating-point operations executed per byte of memory transferred (\\(\\text{FLOPs/byte}\\)), determining compute vs. memory bottlenecks."
  ],
  [
    [
      "AUROC"
    ],
    "The area under the receiver operating characteristic. With ties weighted by one half, it is the chance a randomly chosen positive receives a higher score than a randomly chosen negative."
  ],
  [
    [
      "Automatic Differentiation",
      "Autodiff",
      "Autograd"
    ],
    "Exact programmatic computation of derivatives through a computational graph via the chain rule (reverse-mode for scalar losses)."
  ],
  [
    [
      "Backpropagation",
      "Backprop"
    ],
    "Reverse-mode automatic differentiation applied to layered neural networks to compute parameter gradients efficiently."
  ],
  [
    [
      "Bagging",
      "Bootstrap Aggregating"
    ],
    "Parallel ensemble method averaging models trained on random bootstrap resamples to reduce prediction variance."
  ],
  [
    [
      "Baseline",
      "dummy baseline"
    ],
    "A simple documented comparison for evaluating whether a more complex model adds value."
  ],
  [
    [
      "Batch Normalization",
      "BatchNorm",
      "BN"
    ],
    "Layer that normalizes feature activations across the mini-batch dimension to stabilize training dynamics."
  ],
  [
    [
      "Bellman Optimality Equation"
    ],
    "Recursive identity stating that the optimal value of a state-action pair equals expected immediate reward plus discounted maximum future value."
  ],
  [
    [
      "Benchmark Contamination"
    ],
    "Overlap between evaluation material and data seen during model training or tuning. It can make evaluation scores overstate generalization."
  ],
  [
    [
      "Bias-Variance Tradeoff"
    ],
    "Decomposition of expected squared error into irreducible noise, systematic underfitting bias, and sample-sensitivity variance."
  ],
  [
    [
      "Bradley–Terry Model",
      "BT Model"
    ],
    "Probabilistic pairwise ranking model expressing the likelihood that item \\(A\\) beats item \\(B\\) as a sigmoid of their latent score difference."
  ],
  [
    [
      "Byte-Pair Encoding",
      "BPE"
    ],
    "Iterative subword tokenization algorithm that merges frequent adjacent byte/character pairs into a fixed-size vocabulary."
  ],
  [
    [
      "Calibration",
      "Reliability"
    ],
    "Alignment between a model's predicted probabilities and true empirical outcome frequencies."
  ],
  [
    [
      "Canary rollout",
      "canary deployment"
    ],
    "Exposing a candidate system to a limited share of real use while monitoring predefined measures before broader release."
  ],
  [
    [
      "Causal Masking",
      "Look-Ahead Mask"
    ],
    "Upper-triangular \\(-\\infty\\) mask added to attention logits so autoregressive tokens cannot attend to future positions."
  ],
  [
    [
      "Chinchilla Scaling Laws",
      "Compute-Optimal Scaling"
    ],
    "Empirical relationships between model size, training tokens, and compute. The best allocation depends on the fitted loss model and training regime."
  ],
  [
    [
      "Concept Drift"
    ],
    "Distribution shift where the true conditional relationship \\(P(Y \\mid \\mathbf{X})\\) changes over time in production."
  ],
  [
    [
      "Condition Number"
    ],
    "Ratio of largest to smallest singular value (or eigenvalue), measuring numerical sensitivity and optimization ravine elongation."
  ],
  [
    [
      "Cosine similarity"
    ],
    "The dot product divided by both vector lengths. For nonzero vectors it measures agreement in direction from −1 to 1."
  ],
  [
    [
      "Covariate Shift"
    ],
    "Distribution shift where input density \\(P(\\mathbf{X})\\) changes between train and test while \\(P(Y \\mid \\mathbf{X})\\) stays unchanged."
  ],
  [
    [
      "Cross-Entropy",
      "Log-Loss"
    ],
    "Expected coding length (in nats or bits) when predicting events from true distribution \\(P\\) using model distribution \\(Q\\)."
  ],
  [
    [
      "Data Leakage",
      "Target / Feature Leakage",
      "Target leakage"
    ],
    "Inadvertent inclusion of validation/test or future information during training or preprocessing, inflating evaluation metrics."
  ],
  [
    [
      "Datasheet for Datasets"
    ],
    "Structured record of how a dataset was collected, processed, and maintained, including recommended uses and known limitations."
  ],
  [
    [
      "Denoising Diffusion Model",
      "DDPM"
    ],
    "Generative model that learns to invert a gradual Markov chain of Gaussian noise additions to synthesize continuous data."
  ],
  [
    [
      "Design matrix"
    ],
    "A table whose rows represent observations and whose columns represent numerical features."
  ],
  [
    [
      "Direct Preference Optimization",
      "DPO"
    ],
    "Offline LLM alignment loss that optimizes a policy directly on human preference pairs without training a separate reward model."
  ],
  [
    [
      "Discount factor"
    ],
    "The multiplier applied to rewards for each step into the future."
  ],
  [
    [
      "Dropout"
    ],
    "A training method that randomly masks some activations to reduce reliance on any one feature or unit."
  ],
  [
    [
      "Effective Receptive Field"
    ],
    "Distribution of input influence on an activation, often estimated with gradients. Contributions usually vary across the theoretical receptive field."
  ],
  [
    [
      "Empirical Risk Minimization",
      "ERM"
    ],
    "Principle of selecting model parameters that minimize average loss on a finite training sample."
  ],
  [
    [
      "Euclidean inner product",
      "dot product"
    ],
    "The sum of the products of corresponding vector components."
  ],
  [
    [
      "Evidence Lower Bound",
      "ELBO"
    ],
    "Tractable variational lower bound on log marginal likelihood \\(\\ln p(\\mathbf{x})\\) maximized during VAE training."
  ],
  [
    [
      "Expectation-Maximization",
      "EM Algorithm"
    ],
    "Iterative two-step algorithm alternating between inferring latent responsibilities (E-step) and maximizing expected log-likelihood (M-step)."
  ],
  [
    [
      "Expected calibration error",
      "ECE"
    ],
    "A summary of disagreement between empirical frequency and predicted confidence across probability bins. It depends on the binning scheme."
  ],
  [
    [
      "Frobenius norm"
    ],
    "The square root of the sum of the squares of all entries of a real matrix."
  ],
  [
    [
      "Gradient Boosted Decision Trees",
      "GBDT"
    ],
    "Sequential additive ensemble where each new shallow tree fits the negative gradient (pseudo-residuals) of the loss function."
  ],
  [
    [
      "Grouped-Query Attention",
      "GQA"
    ],
    "Transformer attention variant sharing Key and Value heads across groups of Query heads to shrink KV cache VRAM."
  ],
  [
    [
      "He Initialization",
      "Kaiming Initialization"
    ],
    "Weight initialization sampling from \\(\\mathcal{N}(0, 2/n_{\\text{in}})\\) to preserve activation variance across ReLU layers."
  ],
  [
    [
      "Jacobian matrix"
    ],
    "A matrix listing how each output of a vector-valued function changes with each input."
  ],
  [
    [
      "Kernel Trick"
    ],
    "Implicitly computing inner products in a high-dimensional feature space via a symmetric positive semi-definite kernel function."
  ],
  [
    [
      "Knowledge Distillation",
      "KD"
    ],
    "Compressing a large teacher model into a smaller student model trained to match the teacher's softened output logits."
  ],
  [
    [
      "Kullback–Leibler Divergence",
      "KL Divergence"
    ],
    "Asymmetric measure of information lost when approximating distribution \\(P\\) with \\(Q\\)."
  ],
  [
    [
      "KV Cache",
      "Key-Value Cache"
    ],
    "GPU memory buffer storing past token Key and Value tensors during autoregressive decoding to avoid redundant recomputation."
  ],
  [
    [
      "Label smoothing"
    ],
    "Replacing a hard target class distribution with a softer one during training."
  ],
  [
    [
      "Lasso Regression"
    ],
    "Linear regression penalized by the \\(L_1\\) norm \\(\\lambda \\|\\mathbf{w}\\|_1\\), inducing exact zero weights for feature selection."
  ],
  [
    [
      "Layer Normalization",
      "LayerNorm",
      "LN"
    ],
    "Layer that normalizes activations across all features independently within each individual sample/token."
  ],
  [
    [
      "LLM-as-a-judge"
    ],
    "Using a language model and a stated rubric to score or compare outputs, with its judgments checked against human labels."
  ],
  [
    [
      "Logit",
      "logits"
    ],
    "A score before sigmoid or softmax. In binary logistic regression it represents the predicted log-odds."
  ],
  [
    [
      "Low-Rank Adaptation",
      "LoRA"
    ],
    "PEFT method freezing pretrained weights \\(\\mathbf{W}_0\\) and learning a rank-\\(r\\) update \\(\\frac{\\alpha}{r}\\mathbf{B}\\mathbf{A}\\)."
  ],
  [
    [
      "Markov decision process",
      "MDP"
    ],
    "A model for sequential decisions in which the current state and action determine the distribution of the next state and reward."
  ],
  [
    [
      "Maximum Likelihood Estimation",
      "MLE"
    ],
    "Parameter estimation method maximizing the probability of observing the training data under the statistical model."
  ],
  [
    [
      "Model Card"
    ],
    "Documentation of a trained model’s intended use, evaluation results, limitations, and relevant risks."
  ],
  [
    [
      "Nested cross-validation"
    ],
    "An evaluation design that reserves outer folds for testing while choosing model settings on separate inner folds."
  ],
  [
    [
      "PagedAttention",
      "vLLM Paging"
    ],
    "Virtual-memory paging technique storing KV cache blocks non-contiguously in GPU HBM to eliminate memory fragmentation."
  ],
  [
    [
      "pass@k"
    ],
    "Probability that at least one of k generated candidates satisfies the stated verifier."
  ],
  [
    [
      "Perplexity",
      "PPL"
    ],
    "Exponential of token cross-entropy loss (\\(\\exp(\\mathcal{L}_{\\text{CLM}})\\)), measuring effective next-token branching uncertainty."
  ],
  [
    [
      "Population Stability Index",
      "PSI"
    ],
    "Symmetric divergence metric quantifying binned distribution shift between baseline and production feature populations."
  ],
  [
    [
      "Post-training quantization",
      "PTQ"
    ],
    "Converting weights or activations to a lower-precision representation after training, often using calibration data."
  ],
  [
    [
      "Prediction threshold"
    ],
    "A score or probability cutoff used to turn a prediction into an action or class label."
  ],
  [
    [
      "Principal Component Analysis",
      "PCA"
    ],
    "Orthogonal linear projection onto top covariance eigenvectors maximizing variance and minimizing reconstruction error."
  ],
  [
    [
      "Proximal Policy Optimization",
      "PPO"
    ],
    "On-policy actor-critic RL algorithm using a clipped probability ratio objective to prevent destructive policy updates."
  ],
  [
    [
      "Q-Learning"
    ],
    "Off-policy model-free RL algorithm updating action-values \\(Q(s, a)\\) toward bootstrapped one-step optimal targets."
  ],
  [
    [
      "Quantization"
    ],
    "Mapping high-precision floating-point weights/activations to low-bit integers to cut memory footprint and latency."
  ],
  [
    [
      "Random Forest",
      "RF"
    ],
    "Bagged ensemble of decision trees that subsamples random feature subsets at every split to decorrelate trees."
  ],
  [
    [
      "Receptive Field",
      "Theoretical Receptive Field"
    ],
    "Spatial region of the original input image that influences a given activation in a deeper convolutional layer."
  ],
  [
    [
      "Reciprocal Rank Fusion",
      "RRF"
    ],
    "Rank-based ensemble scoring rule \\(\\sum (k_{\\text{rrf}} + \\text{rank}_r)^{-1}\\) combining dense semantic and sparse keyword search."
  ],
  [
    [
      "Regularization"
    ],
    "A modeling choice that limits flexibility or encourages a useful structure to improve performance beyond the training data."
  ],
  [
    [
      "Reparameterization Trick"
    ],
    "Expressing a Gaussian sample \\(\\mathbf{z} = \\boldsymbol{\\mu} + \\boldsymbol{\\sigma} \\odot \\boldsymbol{\\epsilon}\\) so gradients backpropagate through \\((\\boldsymbol{\\mu}, \\boldsymbol{\\sigma})\\)."
  ],
  [
    [
      "Residual Connection",
      "Skip Connection"
    ],
    "Additive identity bypass \\(\\mathbf{x}_{l+1} = \\mathbf{x}_l + \\mathcal{F}(\\mathbf{x}_l)\\) preventing vanishing gradients in deep networks."
  ],
  [
    [
      "Retrieval-Augmented Generation",
      "RAG"
    ],
    "Grounding LLM outputs by dynamically retrieving relevant external document chunks into the prompt at inference time."
  ],
  [
    [
      "Ridge Regression"
    ],
    "Linear regression penalized by squared \\(L_2\\) norm \\(\\lambda \\|\\mathbf{w}\\|_2^2\\) to shrink weights and stabilize collinear systems."
  ],
  [
    [
      "Rotary Position Embedding",
      "RoPE"
    ],
    "Positional encoding rotating Query and Key 2D subspaces by position-proportional angles so dot products encode relative distance."
  ],
  [
    [
      "Scaled Dot-Product Attention"
    ],
    "Mechanism computing context-weighted value averages via \\(\\operatorname{softmax}(\\mathbf{Q}\\mathbf{K}^\\top / \\sqrt{d_k})\\mathbf{V}\\)."
  ],
  [
    [
      "Self-attention"
    ],
    "Attention in which queries, keys, and values come from the same sequence."
  ],
  [
    [
      "Shadow Deployment"
    ],
    "Runs a candidate model on mirrored production inputs while its predictions have no effect on live decisions."
  ],
  [
    [
      "Shadow mode",
      "shadow evaluation"
    ],
    "Running a candidate system alongside the active process to collect evidence without letting candidate outputs drive decisions."
  ],
  [
    [
      "Shannon entropy"
    ],
    "The expected surprise of observations under their own probability distribution."
  ],
  [
    [
      "Singular Value Decomposition",
      "SVD"
    ],
    "Factorization \\(\\mathbf{A} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top\\) decomposing any matrix into orthogonal rotations and non-negative singular values."
  ],
  [
    [
      "Split conformal prediction",
      "conformal prediction"
    ],
    "A method that uses untouched calibration data to set prediction regions with marginal coverage under exchangeability."
  ],
  [
    [
      "Support vector",
      "support vectors"
    ],
    "A training example with a nonzero coefficient in the dual representation of a support vector machine."
  ],
  [
    [
      "Support Vector Machine",
      "SVM"
    ],
    "Maximum-margin classifier relying solely on boundary support vectors and Mercer kernels for nonlinear separation."
  ],
  [
    [
      "Temperature Scaling",
      "Logit Temperature"
    ],
    "Post-hoc calibration dividing logits by scalar \\(T > 0\\) prior to softmax without altering accuracy or AUROC."
  ],
  [
    [
      "Transfer learning"
    ],
    "Adapting a model or representation trained on one task or dataset to a different target task."
  ],
  [
    [
      "Translation Equivariance"
    ],
    "Property of convolution where shifting an input spatial signal shifts the output feature map identically."
  ],
  [
    [
      "Universal Approximation Theorem",
      "UAT"
    ],
    "Theorem proving a single-hidden-layer MLP with continuous non-polynomial activation can approximate any continuous function on compact sets."
  ]
];
