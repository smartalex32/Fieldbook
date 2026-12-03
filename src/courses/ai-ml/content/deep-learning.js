export default {
  "id": "deep-learning",
  "title": "Deep Learning & Representation Learning",
  "description": "Train neural networks and model spatial and sequential structure.",
  "units": [
    {
      "id": "nn-foundations",
      "title": "Neural Network Foundations",
      "lessons": [
        {
          "id": "dl-nn-mlp",
          "title": "Multilayer Perceptrons, Universal Approximation, and Backpropagation",
          "summary": "Classical kernel methods rely on fixed hand-crafted similarity functions, whereas deep neural networks learn hierarchical representations directly from raw data. By composing affine transformations with elementwise nonlinearities, Multilayer Perceptrons approximate arbitrary continuous functions and train efficiently via matrix-level reverse-mode autodiff.",
          "outcome": "Architect a Multilayer Perceptron (MLP) with nonlinear activation functions, state the Universal Approximation Theorem and its practical depth-vs-width implications, and derive vectorized matrix backpropagation equations.",
          "markdown": true,
          "concepts": [
            {
              "title": "Architecture and Nonlinear Activation Functions",
              "text": "A feed-forward **Multilayer Perceptron (MLP)** of depth $L$ maps an input $\\mathbf{h}^{(0)} = \\mathbf{x} \\in \\mathbb{R}^{d_0}$ through $L - 1$ hidden layers to an output $\\hat{\\mathbf{y}} = \\mathbf{h}^{(L)} \\in \\mathbb{R}^{d_L}$:\n\n$$\n\\mathbf{z}^{(l)} = \\mathbf{W}^{(l)} \\mathbf{h}^{(l-1)} + \\mathbf{b}^{(l)}, \\qquad \\mathbf{h}^{(l)} = \\phi\\left(\\mathbf{z}^{(l)}\\right), \\qquad l = 1, \\dots, L-1\n$$\n\n\n$$\n\\mathbf{z}^{(L)} = \\mathbf{W}^{(L)} \\mathbf{h}^{(L-1)} + \\mathbf{b}^{(L)}\n$$\n\nwhere $\\mathbf{W}^{(l)} \\in \\mathbb{R}^{d_l \\times d_{l-1}}$ is the layer weight matrix, $\\mathbf{b}^{(l)} \\in \\mathbb{R}^{d_l}$ is the bias vector, $\\mathbf{z}^{(l)}$ are **pre-activations**, and $\\phi(\\cdot)$ is an elementwise **activation function**. Without a nonlinear $\\phi$, composing linear maps collapses into a single affine layer: $\\mathbf{W}^{(2)}(\\mathbf{W}^{(1)}\\mathbf{x}) = (\\mathbf{W}^{(2)}\\mathbf{W}^{(1)})\\mathbf{x}$.\n\nModern architectures rely on piecewise-linear or smooth gated activations rather than saturating sigmoids:\n* **ReLU (Rectified Linear Unit):** $\\phi(z) = \\max(0, z)$, with subderivative $\\phi'(z) = \\mathbb{I}[z > 0]$ (non-saturating for $z > 0$, sparse activations, but prone to \"dying ReLU\" if $z < 0$ for all inputs).\n* **GELU (Gaussian Error Linear Unit, Hendrycks & Gimpel, 2016):** Smoothly weights inputs by their standard Gaussian cumulative distribution $\\Phi(z)$:\n  \n  $$\n  \\operatorname{GELU}(z) = z \\Phi(z) \\approx 0.5 z \\left( 1 + \\tanh\\left[ \\sqrt{\\frac{2}{\\pi}}\\left(z + 0.044715 z^3\\right) \\right] \\right)\n  $$\n  \n* **SiLU / Swish:** $\\operatorname{SiLU}(z) = z \\sigma(z) = \\frac{z}{1 + e^{-z}}$ (used in SwiGLU layers of modern LLMs)."
            },
            {
              "title": "Universal Approximation Theorem (UAT)",
              "text": "Early universal approximation results include Cybenko’s sigmoid theorem (1989). Leshno et al. (1993) generalized the activation condition. In the continuous activation case, the **Universal Approximation Theorem** states that a feed-forward network with a **single hidden layer** containing a finite number of neurons and any continuous, non-polynomial activation function can approximate any continuous function $f: K \\to \\mathbb{R}^m$ on a compact subset $K \\subset \\mathbb{R}^d$ to arbitrary uniform accuracy $\\epsilon > 0$. However, UAT is an *existence* guarantee, not an efficiency guarantee: approximating certain compositional functions with a single shallow layer requires exponentially many neurons $O(\\epsilon^{-d})$, whereas deep networks achieve exponential parameter savings through hierarchical feature reuse."
            },
            {
              "title": "Vectorized Backpropagation Equations",
              "text": "Given a mini-batch of $B$ samples stacked as $\\mathbf{H}^{(l-1)} \\in \\mathbb{R}^{d_{l-1} \\times B}$ and scalar loss $\\mathcal{L}$, define the pre-activation error signal $\\boldsymbol{\\Delta}^{(l)} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{Z}^{(l)}} \\in \\mathbb{R}^{d_l \\times B}$. Starting from output gradient $\\boldsymbol{\\Delta}^{(L)} = \\nabla_{\\mathbf{Z}^{(L)}} \\mathcal{L}$ (e.g., $\\frac{1}{B}(\\hat{\\mathbf{Y}} - \\mathbf{Y})$ for MSE or Softmax-CCE), reverse-mode autodiff propagates backward for $l = L, L-1, \\dots, 1$:\n1. **Parameter Gradients:**\n   \n   $$\n   \\nabla_{\\mathbf{W}^{(l)}} \\mathcal{L} = \\boldsymbol{\\Delta}^{(l)} \\left(\\mathbf{H}^{(l-1)}\\right)^\\top, \\qquad \\nabla_{\\mathbf{b}^{(l)}} \\mathcal{L} = \\boldsymbol{\\Delta}^{(l)} \\mathbf{1}_B\n   $$\n   \n2. **Error Propagation to Layer $l - 1$:**\n   \n   $$\n   \\boldsymbol{\\Delta}^{(l-1)} = \\left( \\left(\\mathbf{W}^{(l)}\\right)^\\top \\boldsymbol{\\Delta}^{(l)} \\right) \\odot \\phi'\\left(\\mathbf{Z}^{(l-1)}\\right)\n   $$\n   \nwhere $\\odot$ denotes elementwise Hadamard multiplication.\n\n**Numerical Example (2-Layer ReLU MLP Forward & Backward Pass):** Let $x = [1.0, -2.0]^\\top$, target $y = 1.0$, $\\mathbf{W}^{(1)} = \\begin{bmatrix} 0.5 & -0.5 \\\\ 1.0 & 1.0 \\end{bmatrix}$, $\\mathbf{b}^{(1)} = \\begin{bmatrix} 0.0 \\\\ 0.5 \\end{bmatrix}$, $\\mathbf{W}^{(2)} = \\begin{bmatrix} 2.0 & -1.0 \\end{bmatrix}$, $b^{(2)} = 0.0$, $\\phi = \\text{ReLU}$, and loss $\\mathcal{L} = \\frac{1}{2}(\\hat{y} - y)^2$.\n* *Forward pass:*\n  * $\\mathbf{z}^{(1)} = \\begin{bmatrix} 0.5(1.0) + (-0.5)(-2.0) + 0 \\\\ 1.0(1.0) + 1.0(-2.0) + 0.5 \\end{bmatrix} = \\begin{bmatrix} 1.5 \\\\ -0.5 \\end{bmatrix}$\n  * $\\mathbf{h}^{(1)} = \\text{ReLU}(\\mathbf{z}^{(1)}) = \\begin{bmatrix} 1.5 \\\\ 0.0 \\end{bmatrix}$ (second unit is inactive!)\n  * $\\hat{y} = z^{(2)} = 2.0(1.5) + (-1.0)(0.0) + 0.0 = 3.0$\n  * $\\mathcal{L} = \\frac{1}{2}(3.0 - 1.0)^2 = 2.0$\n* *Backward pass:*\n  * $\\delta^{(2)} = \\hat{y} - y = 3.0 - 1.0 = 2.0$\n  * $\\nabla_{\\mathbf{W}^{(2)}} \\mathcal{L} = \\delta^{(2)} (\\mathbf{h}^{(1)})^\\top = 2.0 \\begin{bmatrix} 1.5 & 0.0 \\end{bmatrix} = \\begin{bmatrix} 3.0 & 0.0 \\end{bmatrix}$\n  * $\\boldsymbol{\\delta}^{(1)} = \\left((\\mathbf{W}^{(2)})^\\top \\delta^{(2)}\\right) \\odot \\mathbb{I}[\\mathbf{z}^{(1)} > 0] = \\begin{bmatrix} 4.0 \\\\ -2.0 \\end{bmatrix} \\odot \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 4.0 \\\\ 0.0 \\end{bmatrix}$\n  * $\\nabla_{\\mathbf{W}^{(1)}} \\mathcal{L} = \\boldsymbol{\\delta}^{(1)} \\mathbf{x}^\\top = \\begin{bmatrix} 4.0 \\\\ 0.0 \\end{bmatrix} \\begin{bmatrix} 1.0 & -2.0 \\end{bmatrix} = \\begin{bmatrix} 4.0 & -8.0 \\\\ 0.0 & 0.0 \\end{bmatrix}$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Initializing all weights in an MLP to zero ($\\mathbf{W}^{(l)} = \\mathbf{0}$) is a clean, unbiased starting point.\n  * *Correction:* Zero initialization causes **complete symmetry breaking failure**: every hidden neuron in layer $l$ computes the exact same activation and receives the exact same gradient $\\boldsymbol{\\Delta}^{(l)}$, meaning all neurons stay identical forever and the layer collapses to rank 1. Weights must be initialized randomly to break symmetry ([Training Dynamics: Normalization, Initialization, and Residual Connections](#course/ai-ml/dl-nn-stability))."
            }
          ],
          "lab": "lab-mlp-function-approx",
          "labPrompt": "Configure the hidden layer width \\(W\\), depth \\(L\\), and activation function (ReLU, GELU, Tanh) of a compact MLP trained to fit a multi-frequency target \\(f(x) = \\sin(2\\pi x) + 0.5\\cos(6\\pi x)\\) on \\([-1, 1]\\). Observe how piecewise-linear ReLU networks form polygonal linear splines (with at most \\(W + 1\\) linear segments for 1 hidden layer) while smooth GELU/Tanh form smooth curves.",
          "questions": [
            {
              "prompt": "Calculation (Parameter Count of a Deep MLP) · An MLP takes an input vector of dimension \\(d_0 = 64\\), passes through three hidden layers of widths \\(d_1 = 128\\), \\(d_2 = 64\\), and \\(d_3 = 32\\) (each with bias vectors), and outputs \\(d_4 = 10\\) class logits (with bias). Calculate the exact total number of trainable scalar parameters.",
              "answer": "* Layer $l$ has $d_l \\times d_{l-1}$ weights plus $d_l$ biases:\n  * Layer 1 ($64 \\to 128$): $(128 \\times 64) + 128 = 8,192 + 128 = 8,320$\n  * Layer 2 ($128 \\to 64$): $(64 \\times 128) + 64 = 8,192 + 64 = 8,256$\n  * Layer 3 ($64 \\to 32$): $(32 \\times 64) + 32 = 2,048 + 32 = 2,080$\n  * Layer 4 ($32 \\to 10$): $(10 \\times 32) + 10 = 320 + 10 = 330$\n* Total trainable parameters:\n\n  $$\n  P = 8,320 + 8,256 + 2,080 + 330 = 18,986 \\text{ parameters}\n  $$\n\n* *Interpretation:* Over $87\\%$ of the parameters reside in the first two layers ($64 \\to 128 \\to 64$)."
            },
            {
              "prompt": "Diagnosis (Dying ReLU Phenomenon) · During training of a 6-layer ReLU MLP with an overly large initial learning rate, \\(90\\%\\) of neurons in Layer 2 output \\(0.0\\) for every single training example in the dataset, and training loss stalls permanently. Explain mathematically why those neurons never recover.",
              "answer": "* *Diagnosis:* If a large negative gradient step pushes the bias $b_k^{(2)}$ and weights $\\mathbf{w}_k^{(2)}$ such that pre-activation $z_k^{(2)} = \\mathbf{w}_k^{(2)\\top} \\mathbf{h}^{(1)} + b_k^{(2)} < 0$ across the entire input distribution, then $h_k^{(2)} = \\text{ReLU}(z_k^{(2)}) = 0$.\n* Because $\\text{ReLU}'(z) = 0$ for all $z < 0$, the backward error signal $\\delta_k^{(2)} = \\frac{\\partial \\mathcal{L}}{\\partial h_k^{(2)}} \\cdot 0 = 0$. Consequently, $\\nabla_{\\mathbf{w}_k^{(2)}}\\mathcal{L} = \\mathbf{0}$ and $\\nabla_{b_k^{(2)}}\\mathcal{L} = 0$, permanently freezing the neuron's parameters.\n* *Remedies:* Lower the learning rate with warmup, apply He weight initialization, or replace ReLU with **Leaky ReLU** ($\\max(0.01z, z)$) or **GELU** so non-zero gradients flow for $z < 0$."
            }
          ],
          "sources": [
            {
              "label": "Rumelhart, D. E., Hinton, G. E., & Williams, R. J. (1986). Learning Representations by Back-Propagating Errors. Nature, 323, 533–536.",
              "url": "https://doi.org/10.1038/323533a0"
            },
            {
              "label": "Cybenko, G. (1989). Approximation by Superpositions of a Sigmoidal Function. Mathematics of Control, Signals and Systems, 2(4), 303–314."
            },
            {
              "label": "Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. MIT Press, Chapter 6 (Deep Feedforward Networks).",
              "url": "https://www.deeplearningbook.org/"
            },
            {
              "label": "Leshno, Lin, Pinkus, and Schocken (1993). Multilayer feedforward networks with a nonpolynomial activation function can approximate any function. Neural Networks 6(6), 861–867.",
              "url": "https://doi.org/10.1016/S0893-6080(05)80131-5"
            }
          ]
        },
        {
          "id": "dl-nn-stability",
          "title": "Training Dynamics: Normalization, Initialization, and Residual Connections",
          "summary": "Early attempts to train networks deeper than 5–10 layers failed because activation variances and backpropagated gradients either decayed exponentially to zero or exploded to infinity. Three architectural breakthroughs—variance-calibrated initialization, feature normalization, and residual identity pathways—enabled reliable training of networks hundreds of layers deep.",
          "outcome": "Derive variance-preserving Xavier and He weight initialization scales, contrast Batch Normalization against Layer Normalization and RMSNorm, and explain how residual skip connections prevent vanishing gradients in deep networks.",
          "markdown": true,
          "concepts": [
            {
              "title": "Vanishing/Exploding Gradients and Variance-Preserving Initialization",
              "text": "In an $L$-layer network, backpropagating gradients from layer $L$ to layer $1$ multiplies $L - 1$ Jacobian matrices:\n\n$$\n\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{h}^{(1)}} = \\left( \\prod_{l=2}^L \\mathbf{J}^{(l)} \\right)^\\top \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{h}^{(L)}}\n$$\n\nIn a simplified model where each layer Jacobian scales the propagated gradient direction by the same factor $\\alpha$, the norm after $m$ layers scales by $\\alpha^m$. Real layers can scale different directions differently. In the simplified model, if $\\alpha = 0.7$ over $30$ layers, $0.7^{30} \\approx 2.25 \\times 10^{-5}$ (**vanishing gradients**); if $\\alpha = 1.4$, $1.4^{30} \\approx 2.4 \\times 10^4$ (**exploding gradients**).\n\nTo keep activation variance $\\text{Var}(h^{(l)})$ and gradient variance constant across layers at initialization ($t = 0$), assume independent zero-mean weights $W_{ij}^{(l)}$ with variance $\\sigma_W^2$ and fan-in $n_{\\text{in}} = d_{l-1}$:\n* **Xavier / Glorot Initialization (Glorot & Bengio, 2010):** Derived for linear or symmetric $\\tanh$ activations ($\\phi'(0) = 1$), balancing forward and backward variance with fan-out $n_{\\text{out}} = d_l$:\n  \n  $$\n  \\text{Var}(W_{ij}) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}} \\quad (\\text{or } \\frac{1}{n_{\\text{in}}} \\text{ forward-only})\n  $$\n  \n* **He / Kaiming Initialization (He et al., 2015):** Because ReLU zeroes out half of a zero-mean symmetric pre-activation distribution, it cuts activation variance in half ($\\mathbb{E}[\\text{ReLU}(z)^2] = \\frac{1}{2}\\text{Var}(z)$). Compensating by a factor of $2$ yields:\n  \n  $$\n  \\text{Var}(W_{ij}) = \\frac{2}{n_{\\text{in}}} \\implies W_{ij} \\sim \\mathcal{N}\\left(0, \\frac{2}{n_{\\text{in}}}\\right)\n  $$"
            },
            {
              "title": "Normalization Layers: BatchNorm, LayerNorm, and RMSNorm",
              "text": "Normalization layers stabilize activation statistics throughout training and smooth the Hessian curvature of the loss landscape:\n1. **Batch Normalization (BatchNorm, Ioffe & Szegedy, 2015):** Normalizes each feature channel $j \\in \\{1, \\dots, d\\}$ across the **mini-batch** $\\mathcal{B}$ of size $B$ (and spatial locations in CNNs):\n   \n   $$\n   \\mu_{\\mathcal{B}, j} = \\frac{1}{B} \\sum_{i=1}^B z_{i,j}, \\quad \\sigma_{\\mathcal{B}, j}^2 = \\frac{1}{B} \\sum_{i=1}^B (z_{i,j} - \\mu_{\\mathcal{B}, j})^2, \\quad \\hat{z}_{i,j} = \\frac{z_{i,j} - \\mu_{\\mathcal{B}, j}}{\\sqrt{\\sigma_{\\mathcal{B}, j}^2 + \\epsilon}}\n   $$\n   \n   followed by learnable affine scale $\\gamma_j$ and shift $\\beta_j$: $y_{i,j} = \\gamma_j \\hat{z}_{i,j} + \\beta_j$. At inference time, BatchNorm substitutes exponential moving averages $(\\mu_{\\text{run}}, \\sigma^2_{\\text{run}})$ accumulated during training.\n2. **Layer Normalization (LayerNorm, Ba et al., 2016):** Normalizes across all $d$ features **within each individual sample $i$** independently of batch size $B$:\n   \n   $$\n   \\mu_i = \\frac{1}{d} \\sum_{j=1}^d z_{i,j}, \\quad \\sigma_i^2 = \\frac{1}{d} \\sum_{j=1}^d (z_{i,j} - \\mu_i)^2, \\quad y_{i,j} = \\gamma_j \\frac{z_{i,j} - \\mu_i}{\\sqrt{\\sigma_i^2 + \\epsilon}} + \\beta_j\n   $$\n   \n   Because LayerNorm requires no cross-batch communication or train/eval mode switching, it is the universal standard for sequence models and Transformers.\n3. **RMSNorm (Zhang & Sennrich, 2019):** Drops mean-centering and bias $\\beta_j$, normalizing strictly by Root Mean Square amplitude (used in Llama, Gemma, and Mistral LLMs for $\\sim 10\\text{--}15\\%$ faster execution):\n   \n   $$\n   \\operatorname{RMS}(\\mathbf{z}_i) = \\sqrt{\\frac{1}{d}\\sum_{j=1}^d z_{i,j}^2 + \\epsilon}, \\qquad y_{i,j} = \\gamma_j \\frac{z_{i,j}}{\\operatorname{RMS}(\\mathbf{z}_i)}\n   $$"
            },
            {
              "title": "Residual Skip Connections (ResNets)",
              "text": "He et al. (2016) replaced sequential mappings $\\mathbf{x}_{l+1} = \\mathcal{F}(\\mathbf{x}_l)$ with **residual blocks** featuring an identity skip connection:\n\n$$\n\\mathbf{x}_{l+1} = \\mathbf{x}_l + \\mathcal{F}(\\mathbf{x}_l; \\mathbf{W}_l)\n$$\n\nUnrolling recursively from layer $l$ to any deeper layer $L$:\n\n$$\n\\mathbf{x}_L = \\mathbf{x}_l + \\sum_{k=l}^{L-1} \\mathcal{F}(\\mathbf{x}_k; \\mathbf{W}_k)\n$$\n\nTaking the gradient with respect to $\\mathbf{x}_l$ reveals an uninterrupted additive **gradient highway**:\n\n$$\n\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_l} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_L} \\left( \\mathbf{I} + \\frac{\\partial}{\\partial \\mathbf{x}_l} \\sum_{k=l}^{L-1} \\mathcal{F}(\\mathbf{x}_k; \\mathbf{W}_k) \\right)\n$$\n\nEven if the residual branch derivatives vanish, the identity matrix $\\mathbf{I}$ routes $\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_L}$ directly back to shallow layers without attenuation.\n\n**Numerical Example (LayerNorm vs. RMSNorm):** For a 4D token vector $\\mathbf{z} = [2.0, 0.0, -2.0, 4.0]^\\top$ with $\\gamma_j = 1.0, \\beta_j = 0.0, \\epsilon = 0$:\n* **LayerNorm:** Mean $\\mu = \\frac{2 + 0 - 2 + 4}{4} = 1.0$. Variance $\\sigma^2 = \\frac{(2-1)^2 + (0-1)^2 + (-2-1)^2 + (4-1)^2}{4} = \\frac{1 + 1 + 9 + 9}{4} = 5.0$ ($\\sigma = \\sqrt{5} \\approx 2.2361$).\n  \n  $$\n  \\mathbf{y}_{\\text{LN}} = \\frac{1}{\\sqrt{5}} \\begin{bmatrix} 1.0 \\\\ -1.0 \\\\ -3.0 \\\\ 3.0 \\end{bmatrix} \\approx \\begin{bmatrix} 0.4472 \\\\ -0.4472 \\\\ -1.3416 \\\\ 1.3416 \\end{bmatrix}\n  $$\n  \n* **RMSNorm:** $\\operatorname{RMS}(\\mathbf{z}) = \\sqrt{\\frac{2^2 + 0^2 + (-2)^2 + 4^2}{4}} = \\sqrt{\\frac{4 + 0 + 4 + 16}{4}} = \\sqrt{6} \\approx 2.4495$.\n  \n  $$\n  \\mathbf{y}_{\\text{RMS}} = \\frac{1}{\\sqrt{6}} \\begin{bmatrix} 2.0 \\\\ 0.0 \\\\ -2.0 \\\\ 4.0 \\end{bmatrix} \\approx \\begin{bmatrix} 0.8165 \\\\ 0.0000 \\\\ -0.8165 \\\\ 1.6330 \\end{bmatrix}\n  $$"
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Batch Normalization works identically at any batch size, including $B = 1$ or $B = 2$ during distributed fine-tuning.\n  * *Correction:* When $B$ is very small ($B \\le 4$), mini-batch estimates $\\mu_{\\mathcal{B}}$ and $\\sigma_{\\mathcal{B}}^2$ become extremely noisy, degrading accuracy and creating a severe train/inference mismatch with running statistics. Use **GroupNorm** (for vision) or **LayerNorm / RMSNorm** (for sequences) whenever batch sizes per device are small."
            }
          ],
          "lab": "lab-deep-gradient-flow",
          "labPrompt": "Vary network depth, weight initialization, and residual skips. Compare activation spread and gradient magnitudes across the seeded stack.",
          "questions": [
            {
              "prompt": "Calculation (He Initialization Standard Deviation) · You are initializing a linear layer mapping \\(n_{\\text{in}} = 512\\) input features to \\(n_{\\text{out}} = 2048\\) hidden units followed by a ReLU activation. Calculate the exact weight initialization variance \\(\\sigma_W^2\\) and standard deviation \\(\\sigma_W\\) prescribed by He (Kaiming) normal initialization.",
              "answer": "* He initialization sets $\\sigma_W^2 = \\frac{2}{n_{\\text{in}}}$:\n\n  $$\n  \\sigma_W^2 = \\frac{2}{512} = \\frac{1}{256} \\approx 0.00390625\n  $$\n\n* Taking the square root gives the standard deviation:\n\n  $$\n  \\sigma_W = \\sqrt{\\frac{1}{256}} = \\frac{1}{16} = 0.0625\n  $$\n\n* *Interpretation:* Sampling weights from $\\mathcal{N}(0, 0.0625^2)$ helps preserve preactivation scale across layers under the initialization assumptions. For symmetric zero-mean preactivations, ReLU passes half the uncentered second moment."
            },
            {
              "prompt": "Calculation (BatchNorm Forward & Inference Behavior) · A single feature channel in a BatchNorm layer receives mini-batch pre-activations \\(\\mathbf{z} = [1.0, 3.0, 5.0, 7.0]^\\top\\) (\\(B = 4\\)) during training, with learnable scale \\(\\gamma = 2.0\\), shift \\(\\beta = -1.0\\), and \\(\\epsilon = 0\\). Compute the normalized vector \\(\\hat{\\mathbf{z}}\\) and the BatchNorm output vector \\(\\mathbf{y}\\).",
              "answer": "* *Mini-batch mean:*\n\n  $$\n  \\mu_{\\mathcal{B}} = \\frac{1.0 + 3.0 + 5.0 + 7.0}{4} = 4.0\n  $$\n\n* *Mini-batch variance (population variance over the batch):*\n\n  $$\n  \\sigma_{\\mathcal{B}}^2 = \\frac{(1-4)^2 + (3-4)^2 + (5-4)^2 + (7-4)^2}{4} = \\frac{9 + 1 + 1 + 9}{4} = 5.0 \\implies \\sigma_{\\mathcal{B}} = \\sqrt{5.0} \\approx 2.2361\n  $$\n\n* *Normalized activations $\\hat{\\mathbf{z}} = \\frac{\\mathbf{z} - 4.0}{\\sqrt{5.0}}$:*\n\n  $$\n  \\hat{\\mathbf{z}} = \\frac{1}{\\sqrt{5.0}} \\begin{bmatrix} -3.0 \\\\ -1.0 \\\\ +1.0 \\\\ +3.0 \\end{bmatrix} \\approx \\begin{bmatrix} -1.3416 \\\\ -0.4472 \\\\ +0.4472 \\\\ +1.3416 \\end{bmatrix}\n  $$\n\n* *Affine rescaling $\\mathbf{y} = 2.0\\,\\hat{\\mathbf{z}} - 1.0$:*\n\n  $$\n  \\mathbf{y} \\approx \\begin{bmatrix} -3.6833 \\\\ -1.8944 \\\\ -0.1056 \\\\ +1.6833 \\end{bmatrix}\n  $$\n\n* *Interpretation:* For the specified nonconstant batch and $\\epsilon=0$, the output mean is $\\beta=-1$ and the population standard deviation is $|\\gamma|=2$. With positive $\\epsilon$, that standard deviation becomes $|\\gamma|\\sqrt{\\sigma_{\\mathcal{B}}^2/(\\sigma_{\\mathcal{B}}^2+\\epsilon)}$. Inference uses stored statistics."
            }
          ],
          "sources": [
            {
              "label": "He, K., Zhang, X., Ren, S., & Sun, J. (2015). Delving Deep into Rectifiers: Surpassing Human-Level Performance on ImageNet Classification. IEEE International Conference on Computer Vision (ICCV), 1026–1034.",
              "url": "https://arxiv.org/abs/1502.01852"
            },
            {
              "label": "He, K., Zhang, X., Ren, S., & Sun, J. (2016). Deep Residual Learning for Image Recognition. IEEE Conference on Computer Vision and Pattern Recognition (CVPR), 770–778.",
              "url": "https://arxiv.org/abs/1512.03385"
            },
            {
              "label": "Ba, J. L., Kiros, J. R., & Hinton, G. E. (2016). Layer Normalization. arXiv:1607.06450.",
              "url": "https://arxiv.org/abs/1607.06450"
            }
          ]
        }
      ]
    },
    {
      "id": "inductive-biases",
      "title": "Inductive Biases for Structured Data",
      "lessons": [
        {
          "id": "dl-ib-cnn",
          "title": "Convolutional Neural Networks and Spatial Equivariance",
          "summary": "Flattening a \\(224 \\times 224 \\times 3\\) RGB image into a \\(150,528\\)-element vector for an MLP destroys 2D spatial neighborhood structure and requires tens of millions of parameters in the first layer alone. Convolutional Neural Networks (CNNs) embed local connectivity and spatial weight sharing directly into the architecture.",
          "outcome": "Compute 2D discrete cross-correlation feature maps, calculate spatial output dimensions, parameter counts, and effective receptive fields across stacked convolutional layers, and explain translation equivariance vs. invariance.",
          "markdown": true,
          "concepts": [
            {
              "title": "2D Convolution (Cross-Correlation) and Output Geometry",
              "text": "Consider a multi-channel input feature map $\\mathbf{X} \\in \\mathbb{R}^{C_{\\text{in}} \\times H_{\\text{in}} \\times W_{\\text{in}}}$ and a bank of $C_{\\text{out}}$ learnable filters (kernels) $\\mathbf{W} \\in \\mathbb{R}^{C_{\\text{out}} \\times C_{\\text{in}} \\times K_h \\times K_w}$ with biases $\\mathbf{b} \\in \\mathbb{R}^{C_{\\text{out}}}$. In deep learning frameworks, the \"convolution\" operator computes **2D discrete cross-correlation** (sliding the kernel without flipping spatial axes):\n\n$$\nY_{c_{\\text{out}}, i, j} = b_{c_{\\text{out}}} + \\sum_{c_{\\text{in}}=0}^{C_{\\text{in}}-1} \\sum_{u=0}^{K_h-1} \\sum_{v=0}^{K_w-1} W_{c_{\\text{out}}, c_{\\text{in}}, u, v}\\, X_{c_{\\text{in}},\\, s \\cdot i + u - p,\\, s \\cdot j + v - p}\n$$\n\nwhere $p \\ge 0$ is zero-padding around borders and $s \\ge 1$ is the stride. The spatial output height $H_{\\text{out}}$ (and analogously $W_{\\text{out}}$) is:\n\n$$\nH_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2p - d(K_h - 1) - 1}{s} \\right\\rfloor + 1\n$$\n\nwhere $d \\ge 1$ is the **dilation rate** ($d = 1$ for standard dense kernels). Setting $K = 3, s = 1, p = 1, d = 1$ preserves exact spatial resolution ($H_{\\text{out}} = H_{\\text{in}}$)."
            },
            {
              "title": "Parameter Efficiency, Receptive Fields, and Equivariance",
              "text": "* **Parameter Count:** A `Conv2d` layer has $C_{\\text{out}} \\times (C_{\\text{in}} \\cdot K_h \\cdot K_w + 1)$ parameters—completely **independent** of spatial image resolution $H_{\\text{in}} \\times W_{\\text{in}}$!\n* **Receptive Field Growth:** The **theoretical receptive field** measures the spatial region that can influence one activation. The recurrence describes its width $r_l$ at layer $l$ per spatial axis. Pixels inside this region can contribute unequally. The **effective receptive field** measures how strongly input positions influence the activation, often using gradients. With kernel size $K_l$ and cumulative stride $S_{l-1} = \\prod_{m=1}^{l-1} s_m$:\n  \n  $$\n  r_l = r_{l-1} + (K_l - 1) S_{l-1}, \\qquad r_0 = 1\n  $$\n  \n  Stacking two $3 \\times 3$ convolutions ($s=1$) yields $r_2 = 1 + 2(1) + 2(1) = 5$ per axis, giving a $5 \\times 5$ receptive field using only $2 \\times 9 C^2 = 18 C^2$ parameters—$28\\%$ fewer parameters than a single $5 \\times 5$ convolution ($25 C^2$) while adding an extra nonlinearity between layers (VGG design principle).\n* **Translation Equivariance vs. Invariance:** Because the same filter weights $\\mathbf{W}$ slide across all $(i, j)$, shifting the input image by $(\\Delta i, \\Delta j)$ shifts the output feature map by $(\\Delta i, \\Delta j)$: $f(T_{\\Delta}\\mathbf{X}) = T_{\\Delta}f(\\mathbf{X})$ (**translation equivariance**). Combining convolutional layers with spatial downsampling (`MaxPool2d`, strided convolutions, and **Global Average Pooling** $\\frac{1}{HW}\\sum_{i,j} Y_{c,i,j}$) produces **translation invariance** for image-level classification.\n\n**Numerical Example (1-Channel Edge Detection & Output Dimensions):** Input image $\\mathbf{X} \\in \\mathbb{R}^{1 \\times 5 \\times 5}$, vertical Sobel-like filter $\\mathbf{W} = \\begin{bmatrix} -1 & 0 & 1 \\\\ -2 & 0 & 2 \\\\ -1 & 0 & 1 \\end{bmatrix}$ ($K=3$), padding $p = 0$, stride $s = 1$, bias $b = 0$:\n* Output dimensions: $H_{\\text{out}} = W_{\\text{out}} = \\lfloor \\frac{5 + 0 - 3}{1} \\rfloor + 1 = 3 \\implies \\mathbf{Y} \\in \\mathbb{R}^{1 \\times 3 \\times 3}$.\n* Suppose the top-left $3 \\times 3$ patch of $\\mathbf{X}$ has uniform intensity $10$ on columns $0\\text{--}1$ and intensity $50$ on column $2$ (a sharp vertical step edge):\n  \n  $$\n  Y_{0,0} = (-1)(10) + 0(10) + 1(50) + (-2)(10) + 0(10) + 2(50) + (-1)(10) + 0(10) + 1(50) = 40 + 80 + 40 = +160\n  $$\n  \n* Where the image has constant intensity ($50$ everywhere), $Y_{i,j} = 0$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Modern CNNs are strictly invariant to arbitrary translations, rotations, and scale changes.\n  * *Correction:* Standard 2D convolutions are equivariant to *integer pixel translations* (up to boundary padding artifacts), **not** to rotations or scale changes! Moreover, strided pooling without anti-aliasing low-pass filtering (Zhang, 2019) breaks shift-equivariance by introducing aliasing when inputs shift by 1 pixel."
            }
          ],
          "lab": "lab-conv2d-filter-workbench",
          "labPrompt": "Select predefined physical image kernels (Vertical Edge, Horizontal Edge, Laplacian Sharpen, Gaussian Blur, or custom \\(3 \\times 3\\) weights) along with stride \\(s\\) and padding \\(p\\) on an \\(8 \\times 8\\) synthetic test image containing a bright square and diagonal bar. Observe the resulting feature map values and output tensor dimensions.",
          "questions": [
            {
              "prompt": "Calculation (Output Geometry, Parameters, and FLOPs) · A Conv2d layer receives an input tensor of shape \\((C_{\\text{in}} = 64, H_{\\text{in}} = 32, W_{\\text{in}} = 32)\\) and applies \\(C_{\\text{out}} = 128\\) filters of spatial size \\(K_h = K_w = 3\\) with stride \\(s = 2\\), zero-padding \\(p = 1\\), and bias terms enabled. Calculate: (a) The spatial output dimensions \\((H_{\\text{out}}, W_{\\text{out}})\\), (b) The total number of trainable parameters, and (c) The number of multiply-accumulate operations (MACs) required for one forward pass (excluding bias additions).",
              "answer": "* (a) Spatial output size:\n\n  $$\n  H_{\\text{out}} = W_{\\text{out}} = \\left\\lfloor \\frac{32 + 2(1) - 3}{2} \\right\\rfloor + 1 = \\left\\lfloor \\frac{31}{2} \\right\\rfloor + 1 = 15 + 1 = 16 \\implies (16, 16)\n  $$\n\n* (b) Trainable parameters:\n\n  $$\n  \\text{Params} = C_{\\text{out}} \\times (C_{\\text{in}} \\cdot K_h \\cdot K_w + 1) = 128 \\times (64 \\times 3 \\times 3 + 1) = 128 \\times (576 + 1) = 128 \\times 577 = 73,856\n  $$\n\n* (c) Multiply-accumulate operations (each of the $128 \\times 16 \\times 16$ output elements computes a $64 \\times 3 \\times 3 = 576$-element dot product):\n\n  $$\n  \\text{MACs} = (128 \\times 16 \\times 16) \\times 576 = 32,768 \\times 576 = 18,874,368 \\approx 18.87\\,\\text{MMACs}\n  $$\n\n* *Interpretation:* A single $3 \\times 3$ convolutional layer uses only $73.9\\text{k}$ parameters (compared to $(64\\cdot 32^2)(128\\cdot 16^2) \\approx 2.15 \\times 10^9$ parameters for an equivalent dense layer!)."
            },
            {
              "prompt": "Calculation (Theoretical Receptive Field) · A CNN backbone consists of three sequential \\(3 \\times 3\\) convolutional layers: Layer 1 (\\(K_1=3, s_1=1\\)), Layer 2 (\\(K_2=3, s_2=2\\)), and Layer 3 (\\(K_3=3, s_3=1\\)). Using \\(r_l = r_{l-1} + (K_l - 1)S_{l-1}\\) with \\(r_0 = 1, S_0 = 1\\), compute the theoretical receptive field \\(r_3\\) of an activation in Layer 3.",
              "answer": "* *Layer 1 ($K_1 = 3, s_1 = 1$):* $r_1 = 1 + (3 - 1)(1) = 3$; cumulative stride $S_1 = 1 \\times 1 = 1$.\n* *Layer 2 ($K_2 = 3, s_2 = 2$):* $r_2 = 3 + (3 - 1)(1) = 5$; cumulative stride $S_2 = 1 \\times 2 = 2$.\n* *Layer 3 ($K_3 = 3, s_3 = 1$):* $r_3 = 5 + (3 - 1)(2) = 5 + 4 = 9$.\n* *Interpretation:* Each pixel in Layer 3 integrates visual context from a $9 \\times 9$ patch of the original input image."
            }
          ],
          "sources": [
            {
              "label": "LeCun, Y., Bottou, L., Bengio, Y., & Haffner, P. (1998). Gradient-Based Learning Applied to Document Recognition. Proceedings of the IEEE, 86(11), 2278–2324.",
              "url": "https://doi.org/10.1109/5.726791"
            },
            {
              "label": "Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. MIT Press, Chapter 9 (Convolutional Networks), pp. 326–366.",
              "url": "https://www.deeplearningbook.org/"
            },
            {
              "label": "Luo et al. (2016). Understanding the Effective Receptive Field in Deep Convolutional Neural Networks.",
              "url": "https://arxiv.org/abs/1701.04128"
            }
          ]
        },
        {
          "id": "dl-ib-seq",
          "title": "Sequence Modeling: Recurrent Networks to Scaled Dot-Product Attention",
          "summary": "Time-series telemetry, DNA sequences, and natural language have variable length and long-range dependencies where events hundreds of steps apart interact. Recurrent networks process tokens sequentially through a compressed hidden state—creating a temporal bottleneck—whereas attention mechanisms allow every token to query every other token directly in \\(O(1)\\) path length.",
          "outcome": "Formulate Recurrent Neural Networks (RNNs) and Long Short-Term Memory (LSTM) gating, diagnose Backpropagation Through Time (BPTT) vanishing gradients, and derive Scaled Dot-Product Attention.",
          "markdown": true,
          "concepts": [
            {
              "title": "Recurrent Neural Networks (RNNs) and BPTT Bottleneck",
              "text": "Given a sequence of input vectors $(\\mathbf{x}_1, \\mathbf{x}_2, \\dots, \\mathbf{x}_T)$ with $\\mathbf{x}_t \\in \\mathbb{R}^{d_{\\text{in}}}$, an **Elman RNN** maintains a recurrent hidden state $\\mathbf{h}_t \\in \\mathbb{R}^{d_h}$ updated at each time step with shared weight matrices $\\mathbf{W}_{hh} \\in \\mathbb{R}^{d_h \\times d_h}$ and $\\mathbf{W}_{xh} \\in \\mathbb{R}^{d_h \\times d_{\\text{in}}}$:\n\n$$\n\\mathbf{h}_t = \\tanh\\left( \\mathbf{W}_{hh} \\mathbf{h}_{t-1} + \\mathbf{W}_{xh} \\mathbf{x}_t + \\mathbf{b}_h \\right)\n$$\n\nTraining via **Backpropagation Through Time (BPTT)** unrolls the recurrence across $T$ steps. Propagating error from step $T$ back to step $k$ ($T - k \\gg 1$) multiplies $\\mathbf{W}_{hh}^\\top$ repeatedly:\n\n$$\n\\frac{\\partial \\mathbf{h}_T}{\\partial \\mathbf{h}_k} = \\prod_{t=k+1}^T \\operatorname{diag}\\left(1 - \\mathbf{h}_t^2\\right) \\mathbf{W}_{hh}\n$$\n\nIf the largest singular value $\\sigma_{\\max}(\\mathbf{W}_{hh}) < 1$, gradients vanish exponentially over long horizons ($T - k = 100$), preventing the RNN from learning long-range dependencies."
            },
            {
              "title": "Long Short-Term Memory (LSTM) Gating",
              "text": "**LSTMs** (Hochreiter & Schmidhuber, 1997) mitigate vanishing gradients by adding a separate **cell state** $\\mathbf{c}_t \\in \\mathbb{R}^{d_h}$ updated via additive gating (**Constant Error Carousel**):\n\n$$\n\\mathbf{f}_t = \\sigma(\\mathbf{W}_f [\\mathbf{h}_{t-1}, \\mathbf{x}_t] + \\mathbf{b}_f) \\quad \\text{(Forget gate)}\n$$\n\n\n$$\n\\mathbf{i}_t = \\sigma(\\mathbf{W}_i [\\mathbf{h}_{t-1}, \\mathbf{x}_t] + \\mathbf{b}_i) \\quad \\text{(Input gate)}\n$$\n\n\n$$\n\\tilde{\\mathbf{c}}_t = \\tanh(\\mathbf{W}_c [\\mathbf{h}_{t-1}, \\mathbf{x}_t] + \\mathbf{b}_c) \\quad \\text{(Candidate memory)}\n$$\n\n\n$$\n\\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t \\quad \\text{(Additive cell update)}\n$$\n\n\n$$\n\\mathbf{o}_t = \\sigma(\\mathbf{W}_o [\\mathbf{h}_{t-1}, \\mathbf{x}_t] + \\mathbf{b}_o), \\qquad \\mathbf{h}_t = \\mathbf{o}_t \\odot \\tanh(\\mathbf{c}_t)\n$$\n\nWhen $\\mathbf{f}_t \\approx \\mathbf{1}$, $\\frac{\\partial \\mathbf{c}_t}{\\partial \\mathbf{c}_{t-1}} \\approx \\mathbf{I}$, preserving gradients over hundreds of steps. However, RNNs/LSTMs remain inherently **sequential** ($O(T)$ sequential steps, preventing GPU parallelization across time) and compress the entire history into a fixed-size vector $\\mathbf{h}_t$."
            },
            {
              "title": "Scaled Dot-Product Attention",
              "text": "Bahdanau et al. (2015) and Vaswani et al. (2017) eliminated the fixed-state bottleneck using content-based **attention**. Given $T$ token representations $\\mathbf{X} \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$, project them linearly into **Queries** $\\mathbf{Q} = \\mathbf{X}\\mathbf{W}_Q \\in \\mathbb{R}^{T \\times d_k}$, **Keys** $\\mathbf{K} = \\mathbf{X}\\mathbf{W}_K \\in \\mathbb{R}^{T \\times d_k}$, and **Values** $\\mathbf{V} = \\mathbf{X}\\mathbf{W}_V \\in \\mathbb{R}^{T \\times d_v}$. **Scaled Dot-Product Attention** computes:\n\n$$\n\\operatorname{Attention}(\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}) = \\operatorname{softmax}\\left( \\frac{\\mathbf{Q}\\mathbf{K}^\\top}{\\sqrt{d_k}} \\right) \\mathbf{V}\n$$\n\nwhere $\\operatorname{softmax}$ is applied row-wise, producing an attention weight matrix $\\mathbf{A} \\in \\mathbb{R}^{T \\times T}$ with $A_{ij} \\ge 0$ and $\\sum_{j=1}^T A_{ij} = 1$.\n* **Why divide by $\\sqrt{d_k}$?** If components of $\\mathbf{q}$ and $\\mathbf{k}$ are independent zero-mean unit-variance random variables, their dot product $\\mathbf{q}^\\top \\mathbf{k} = \\sum_{m=1}^{d_k} q_m k_m$ has variance $d_k$ (standard deviation $\\sqrt{d_k}$). For $d_k = 64$, dot products reach $\\pm 8\\text{--}16$, pushing softmax into flat saturation regions where gradients vanish. Dividing by $\\sqrt{d_k}$ restores unit variance ($\\text{Var}(\\frac{\\mathbf{q}^\\top \\mathbf{k}}{\\sqrt{d_k}}) = 1$).\n* **Complexity Trade-off:** Path length between any two tokens drops from $O(T)$ in an RNN to **$O(1)$**, and all $T$ positions compute in parallel—at the cost of $O(T^2 d_k)$ compute and $O(T^2)$ memory for the attention matrix $\\mathbf{A}$.\n\n**Numerical Example (Scaled Dot-Product Attention):** Suppose $T = 2$ tokens with $d_k = 4, d_v = 2$ ($\\sqrt{d_k} = 2.0$), $\\mathbf{Q} = \\begin{bmatrix} 2.0 & 0.0 & 2.0 & 0.0 \\\\ 0.0 & 2.0 & 0.0 & 2.0 \\end{bmatrix}$, $\\mathbf{K} = \\begin{bmatrix} 2.0 & 0.0 & 2.0 & 0.0 \\\\ 0.0 & 0.0 & 0.0 & 0.0 \\end{bmatrix}$, and $\\mathbf{V} = \\begin{bmatrix} 10.0 & 0.0 \\\\ 0.0 & 5.0 \\end{bmatrix}$:\n* Raw scores: $\\mathbf{Q}\\mathbf{K}^\\top = \\begin{bmatrix} 8.0 & 0.0 \\\\ 0.0 & 0.0 \\end{bmatrix}$.\n* Scaled scores: $\\frac{\\mathbf{Q}\\mathbf{K}^\\top}{\\sqrt{4}} = \\begin{bmatrix} 4.0 & 0.0 \\\\ 0.0 & 0.0 \\end{bmatrix}$.\n* Row-wise softmax weights $\\mathbf{A}$:\n  * Row 1: $\\left[\\frac{e^4}{e^4 + 1}, \\frac{1}{e^4 + 1}\\right] = \\left[\\frac{54.598}{55.598}, \\frac{1}{55.598}\\right] \\approx [0.9820, 0.0180]$.\n  * Row 2: $\\left[\\frac{1}{1 + 1}, \\frac{1}{1 + 1}\\right] = [0.5000, 0.5000]$.\n* Output $\\mathbf{A}\\mathbf{V} = \\begin{bmatrix} 0.9820 & 0.0180 \\\\ 0.5000 & 0.5000 \\end{bmatrix} \\begin{bmatrix} 10.0 & 0.0 \\\\ 0.0 & 5.0 \\end{bmatrix} = \\begin{bmatrix} 9.820 & 0.090 \\\\ 5.000 & 2.500 \\end{bmatrix}$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Attention weights $A_{ij}$ provide a faithful, causal explanation of which input token \"caused\" a model's prediction.\n  * *Correction:* Jain & Wallace (2019) demonstrated that attention distributions in multi-layer networks can often be substantially altered without changing model predictions, because value vectors $\\mathbf{V}$ already mix information across layers. Attention weights measure similarity routing in a single layer, not causal feature attribution."
            }
          ],
          "lab": "lab-attention-scaling",
          "labPrompt": "Increase the key dimension and compare attention with score scaling on and off. Use the weights, entropy, and softmax Jacobian to trace how the distribution changes in this seeded example.",
          "questions": [
            {
              "prompt": "Calculation (LSTM Parameter Count) · An LSTM layer accepts input vectors of dimension \\(d_{\\text{in}} = 32\\) and maintains a hidden and cell state of dimension \\(d_h = 64\\). Remembering that an LSTM has four gates/candidates (\\(\\mathbf{f}_t, \\mathbf{i}_t, \\tilde{\\mathbf{c}}_t, \\mathbf{o}_t\\)), each taking \\([\\mathbf{h}_{t-1}, \\mathbf{x}_t] \\in \\mathbb{R}^{d_h + d_{\\text{in}}}\\) and including a bias vector of size \\(d_h\\), calculate the exact number of trainable parameters in this single LSTM layer.",
              "answer": "* Each of the $4$ gate transformations maps $(d_h + d_{\\text{in}}) = 64 + 32 = 96$ inputs to $d_h = 64$ outputs, plus $64$ biases:\n\n  $$\n  \\text{Params per gate} = (64 \\times 96) + 64 = 6,144 + 64 = 6,208\n  $$\n\n* Multiplying across all $4$ gates:\n\n  $$\n  \\text{Total Params} = 4 \\times 6,208 = 24,832 \\text{ parameters}\n  $$\n\n* *Interpretation:* An LSTM uses exactly $4\\times$ the parameters of a vanilla Elman RNN of the same hidden size ($6,208$ parameters) to support gated memory retention."
            },
            {
              "prompt": "Calculation (Attention Memory & FLOP Scaling) · A single attention head processes a sequence of length \\(T = 4,096\\) tokens with key/value dimension \\(d_k = 64\\) in float16 (\\(2\\,\\text{bytes}\\) per scalar). Compute the memory (in Megabytes, \\(1\\,\\text{MB} = 10^6\\,\\text{bytes}\\)) required just to store the uncompressed \\(T \\times T\\) attention score matrix \\(\\mathbf{A}\\) for a batch size of \\(B = 8\\).",
              "answer": "* Total scalar entries across batch $B = 8$:\n\n  $$\n  N_{\\text{elements}} = B \\times T \\times T = 8 \\times 4,096 \\times 4,096 = 8 \\times 16,777,216 = 134,217,728\n  $$\n\n* At $2\\,\\text{bytes}$ per `float16` value:\n\n  $$\n  \\text{Memory} = 134,217,728 \\times 2\\,\\text{bytes} = 268,435,456\\,\\text{bytes} \\approx 268.44\\,\\text{MB}\n  $$\n\n* *Interpretation:* Because memory scales quadratically ($O(T^2)$), increasing context length $8\\times$ to $T = 32,768$ multiplies attention matrix memory by $64\\times$ (to $17.18\\,\\text{GB}$ for a single head!), motivating tiled IO-aware kernels like **FlashAttention** (Dao et al., 2022) that never materialize the full $T \\times T$ matrix in GPU HBM."
            }
          ],
          "sources": [
            {
              "label": "Hochreiter, S., & Schmidhuber, J. (1997). Long Short-Term Memory. Neural Computation, 9(8), 1735–1780.",
              "url": "https://doi.org/10.1162/neco.1997.9.8.1735"
            },
            {
              "label": "Bahdanau, D., Cho, K., & Bengio, Y. (2015). Neural Machine Translation by Jointly Learning to Align and Translate. International Conference on Learning Representations (ICLR).",
              "url": "https://arxiv.org/abs/1409.0473"
            },
            {
              "label": "Dao, T., Fu, D. Y., Ermon, S., Rudra, A., & Ré, C. (2022). FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness. Advances in Neural Information Processing Systems (NeurIPS), 35, 16344–16359."
            }
          ]
        }
      ]
    }
  ]
};
