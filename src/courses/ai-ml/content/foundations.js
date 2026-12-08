export default {
  "id": "foundations",
  "title": "Foundations",
  "description": "Connect mathematical tools to supervised learning, validation, and optimization.",
  "units": [
    {
      "id": "math-framing",
      "title": "Mathematical & Statistical Framing",
      "lessons": [
        {
          "id": "foundations-math-vectors",
          "title": "Vector Spaces, Matrix Decompositions, and Automatic Differentiation",
          "summary": "Represent data as arrays, find which combinations carry distinct information, and show how a model computes derivatives.",
          "outcome": "Represent datasets and linear transformations as matrices, compute low-rank approximations via Singular Value Decomposition (SVD), and trace reverse-mode automatic differentiation (autograd) across computational graphs.",
          "markdown": true,
          "concepts": [
            {
              "title": "Data as Tensors and Inner Products",
              "text": "In machine learning, a single data observation with $d$ numerical features (e.g., temperature in $\\text{K}$, pressure in $\\text{Pa}$, vibration frequency in $\\text{Hz}$) is represented as a column vector $\\mathbf{x} \\in \\mathbb{R}^d$. A dataset of $n$ observations is stacked into a **design matrix** $\\mathbf{X} \\in \\mathbb{R}^{n \\times d}$, where row $i$ corresponds to observation $\\mathbf{x}_i^\\top$ and column $j$ corresponds to feature $j$ across all samples.\n\nThe fundamental geometric operation in ML is the **Euclidean inner product** (dot product) between two vectors $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^d$:\n\n$$\n\\langle \\mathbf{u}, \\mathbf{v} \\rangle = \\mathbf{u}^\\top \\mathbf{v} = \\sum_{j=1}^d u_j v_j = \\|\\mathbf{u}\\|_2 \\|\\mathbf{v}\\|_2 \\cos\\theta\n$$\n\nwhere $\\|\\mathbf{u}\\|_2 = \\sqrt{\\sum_{j=1}^d u_j^2}$ is the **$L_2$ (Euclidean) norm** (units match the underlying vector components, or dimensionless if standardized) and $\\theta \\in [0, \\pi]\\,\\text{rad}$ is the angle between the vectors. Dividing by the norms yields **cosine similarity**, $\\cos\\theta \\in [-1, 1]$, which measures directional alignment independent of magnitude."
            },
            {
              "title": "Matrix Decompositions and Rank",
              "text": "A linear layer or projection maps an input vector $\\mathbf{x} \\in \\mathbb{R}^d$ to $\\mathbf{y} = \\mathbf{W}\\mathbf{x} \\in \\mathbb{R}^m$ via a weight matrix $\\mathbf{W} \\in \\mathbb{R}^{m \\times d}$. The **rank** of $\\mathbf{W}$, denoted $\\text{rank}(\\mathbf{W}) \\le \\min(m, d)$, is the dimension of the column space (the span of its columns).\n\nEvery real matrix $\\mathbf{A} \\in \\mathbb{R}^{m \\times d}$ admits a **Singular Value Decomposition (SVD)**:\n\n$$\n\\mathbf{A} = \\mathbf{U} \\mathbf{\\Sigma} \\mathbf{V}^\\top\n$$\n\nwhere:\n* $\\mathbf{U} \\in \\mathbb{R}^{m \\times m}$ is an orthogonal matrix ($\\mathbf{U}^\\top \\mathbf{U} = \\mathbf{I}_m$) whose columns $\\mathbf{u}_k$ are the **left singular vectors**.\n* $\\mathbf{\\Sigma} \\in \\mathbb{R}^{m \\times d}$ is a rectangular diagonal matrix containing non-negative **singular values** $\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0$ on its main diagonal, where $r = \\text{rank}(\\mathbf{A})$.\n* $\\mathbf{V} \\in \\mathbb{R}^{d \\times d}$ is an orthogonal matrix ($\\mathbf{V}^\\top \\mathbf{V} = \\mathbf{I}_d$) whose columns $\\mathbf{v}_k$ are the **right singular vectors**.\n\nBy the **Eckart–Young–Mirsky theorem**, the optimal rank-$k$ approximation $\\mathbf{A}_k$ ($k < r$) that minimizes the Frobenius norm $\\|\\mathbf{A} - \\mathbf{A}_k\\|_F = \\sqrt{\\sum_{i,j} (A_{ij} - A_{k,ij})^2}$ is obtained by truncating the SVD to the top $k$ singular values:\n\n$$\n\\mathbf{A}_k = \\sum_{i=1}^k \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top\n$$\n\nThe approximation error is exact: $\\|\\mathbf{A} - \\mathbf{A}_k\\|_F = \\sqrt{\\sum_{i=k+1}^r \\sigma_i^2}$. This low-rank factorization underpins Principal Component Analysis ([Principal Component Analysis and Manifold Learning](#course/ai-ml/classical-unsup-dimred)) and Low-Rank Adaptation ([Parameter-Efficient Fine-Tuning: LoRA, QLoRA, and Instruction Tuning](#course/ai-ml/genai-aa-peft))."
            },
            {
              "title": "Matrix Calculus and Automatic Differentiation",
              "text": "Training ML models requires minimizing a scalar loss function $\\mathcal{L}(\\boldsymbol{\\theta}) \\in \\mathbb{R}$ with respect to a parameter vector $\\boldsymbol{\\theta} \\in \\mathbb{R}^p$. The **gradient** $\\nabla_{\\boldsymbol{\\theta}} \\mathcal{L} \\in \\mathbb{R}^p$ is the column vector of partial derivatives:\n\n$$\n\\nabla_{\\boldsymbol{\\theta}} \\mathcal{L} = \\begin{bmatrix} \\frac{\\partial \\mathcal{L}}{\\partial \\theta_1} & \\frac{\\partial \\mathcal{L}}{\\partial \\theta_2} & \\cdots & \\frac{\\partial \\mathcal{L}}{\\partial \\theta_p} \\end{bmatrix}^\\top\n$$\n\nFor a vector-valued function $\\mathbf{f}: \\mathbb{R}^d \\to \\mathbb{R}^m$, the **Jacobian matrix** $\\mathbf{J}_{\\mathbf{f}}(\\mathbf{x}) \\in \\mathbb{R}^{m \\times d}$ contains all first-order partial derivatives:\n\n$$\n\\left[\\mathbf{J}_{\\mathbf{f}}(\\mathbf{x})\\right]_{ij} = \\frac{\\partial f_i(\\mathbf{x})}{\\partial x_j}\n$$\n\n\nTo compute gradients of complex compositions $\\mathcal{L} = f_L(f_{L-1}(\\dots f_1(\\boldsymbol{\\theta})\\dots))$ without symbolic expression swell or numerical truncation error, ML frameworks use **reverse-mode automatic differentiation (autograd)**:\n1. **Forward Pass:** Evaluate intermediate variables $v_1, v_2, \\dots, v_K = \\mathcal{L}$ along a Directed Acyclic Graph (DAG), caching intermediate values needed for local derivatives.\n2. **Reverse Pass:** Initialize the adjoint $\\bar{v}_K = \\frac{\\partial \\mathcal{L}}{\\partial v_K} = 1$. Traverse the DAG in reverse topological order, accumulating adjoints $\\bar{v}_i = \\frac{\\partial \\mathcal{L}}{\\partial v_i}$ via the multivariate chain rule:\n\n$$\n\\bar{v}_i = \\sum_{j \\in \\text{parents}(i)} \\bar{v}_j \\frac{\\partial v_j}{\\partial v_i}\n$$\n\nwhere $\\text{parents}(i)$ denotes nodes $v_j$ that directly consume $v_i$ as an input.\n\n**Numerical Example:** Consider $f(\\theta_1, \\theta_2) = \\ln(\\theta_1 \\theta_2) + \\sin(\\theta_1)$ evaluated at $(\\theta_1, \\theta_2) = (2.0, 0.5)$.\n* *Forward pass:*\n  * $v_1 = \\theta_1 = 2.0$, $v_2 = \\theta_2 = 0.5$\n  * $v_3 = v_1 v_2 = 2.0 \\times 0.5 = 1.0$\n  * $v_4 = \\ln(v_3) = \\ln(1.0) = 0.0$\n  * $v_5 = \\sin(v_1) = \\sin(2.0) \\approx 0.9093$\n  * $v_6 = v_4 + v_5 = 0.9093$\n* *Reverse pass:*\n  * $\\bar{v}_6 = 1.0$\n  * $\\bar{v}_5 = \\bar{v}_6 \\frac{\\partial v_6}{\\partial v_5} = 1.0 \\times 1 = 1.0$\n  * $\\bar{v}_4 = \\bar{v}_6 \\frac{\\partial v_6}{\\partial v_4} = 1.0 \\times 1 = 1.0$\n  * $\\bar{v}_3 = \\bar{v}_4 \\frac{\\partial \\ln(v_3)}{\\partial v_3} = 1.0 \\times \\frac{1}{v_3} = \\frac{1}{1.0} = 1.0$\n  * $\\bar{v}_2 = \\bar{v}_3 \\frac{\\partial (v_1 v_2)}{\\partial v_2} = 1.0 \\times v_1 = 2.0 \\implies \\frac{\\partial f}{\\partial \\theta_2} = 2.0$\n  * $\\bar{v}_1 = \\bar{v}_3 \\frac{\\partial (v_1 v_2)}{\\partial v_1} + \\bar{v}_5 \\frac{\\partial \\sin(v_1)}{\\partial v_1} = (1.0 \\times 0.5) + (1.0 \\times \\cos(2.0)) = 0.5 - 0.4161 = 0.0839 \\implies \\frac{\\partial f}{\\partial \\theta_1} \\approx 0.0839$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Automatic differentiation is the same as finite-difference numerical differentiation ($\\frac{f(\\theta + \\epsilon) - f(\\theta)}{\\epsilon}$) or symbolic algebra.\n  * *Correction:* Finite differences suffer from catastrophic cancellation and floating-point truncation error ($O(\\epsilon)$ or $O(\\epsilon^2)$) and require $p+1$ forward passes for $p$ parameters. Symbolic differentiation can expand expressions substantially when intermediate results are repeated. Reverse-mode autograd computes exact derivatives (up to machine precision) for *all* $p$ parameters in a **single** forward and reverse pass—a $O(1)$ computational cost multiplier relative to the forward pass."
            }
          ],
          "lab": "lab-svd-compression",
          "labPrompt": "Adjust the truncation rank \\(k\\) of the SVD applied to a synthetic \\(16 \\times 16\\) structured sensor field matrix. Observe how rapidly the singular values decay and how the relative Frobenius reconstruction error drops as \\(k\\) increases from \\(1\\) to \\(16\\).",
          "questions": [
            {
              "prompt": "A 4 × 3 matrix M has singular values 12, 5 and 1. What is the exact Frobenius norm of the error when truncated SVD keeps only the first component?",
              "answer": "- The discarded components have singular values 5 and 1. Their squared values sum to 26.\n- Take the square root to get the Frobenius norm $\\sqrt{5^2+1^2}=\\sqrt{26}\\approx 5.0990$."
            },
            {
              "prompt": "A 4 × 3 matrix has singular values 12, 5 and 1. What percentage of its squared Frobenius energy remains after rank-1 truncated SVD?",
              "answer": "The retained energy is $12^2=144$. The original energy is $12^2+5^2+1^2=170$, so the retained share is $144/170 \\approx 84.71\\%$. Storing the two singular vectors and retained singular value uses eight scalars, compared with twelve matrix entries."
            },
            {
              "prompt": "For \\(z=wx+b\\), \\(r=z-y\\) and \\(\\mathcal{L}=r^2/2\\), use \\(w=1.5\\), \\(b=-0.5\\), \\(x=2.0\\) and \\(y=4.0\\). What loss does the forward pass produce?",
              "answer": "The prediction is $z=(1.5)(2.0)-0.5=2.5$, giving residual $r=2.5-4.0=-1.5$. The loss is $(-1.5)^2/2=1.125$."
            },
            {
              "prompt": "For \\(\\mathcal{L}=(wx+b-y)^2/2\\), the forward pass gives residual \\(r=-1.5\\) at \\(x=2.0\\). What derivative with respect to \\(w\\) does the reverse pass produce?",
              "answer": "The loss adjoint is 1. The residual adjoint is $r=-1.5$, and the prediction adjoint is also $-1.5$ because $dr/dz=1$. Multiplying by $dz/dw=x=2.0$ gives $\\partial\\mathcal{L}/\\partial w=-3.0$."
            },
            {
              "prompt": "For \\(\\mathcal{L}=(wx+b-y)^2/2\\), the forward pass gives residual \\(r=-1.5\\). What derivative with respect to \\(b\\) does the reverse pass produce?",
              "answer": "The prediction adjoint is $r=-1.5$. The local derivative of the prediction with respect to $b$ is 1, so $\\partial\\mathcal{L}/\\partial b=-1.5$. A gradient descent step therefore increases the bias, moving the prediction toward the target."
            },
            {
              "prompt": "Optional extension · A simulator has 50,000 design parameters and a scalar objective. How many objective evaluations does a full forward-finite-difference gradient require?",
              "answer": "There is one unperturbed evaluation and one perturbed evaluation per parameter, for 50,001 forward evaluations. The finite step size introduces truncation and roundoff error."
            },
            {
              "prompt": "Optional extension · A differentiable simulator has 50,000 design parameters and a scalar objective. How many forward-mode AD passes are needed if each pass propagates one coordinate direction?",
              "answer": "One pass per parameter direction gives 50,000 passes to obtain the full gradient."
            },
            {
              "prompt": "Optional extension · A differentiable simulator has 50,000 design parameters and one scalar objective. What passes does reverse-mode AD need to recover the full gradient?",
              "answer": "One forward pass records the operations and one reverse pass propagates the scalar objective's adjoint back to all parameters."
            },
            {
              "prompt": "Optional extension · A traceable differentiable simulator has 50,000 design parameters and one scalar objective. Which differentiation method should an engineer try first for full gradient steps?",
              "answer": "Reverse-mode AD is the best starting point because one reverse sweep after a forward pass recovers all parameter derivatives. Runtime also depends on memory and implementation. A simulator that exposes only input/output calls needs derivative support or a method such as finite differences."
            }
          ],
          "sources": [
            {
              "label": "Strang, G. (2019). Linear Algebra and Learning from Data. Wellesley-Cambridge Press, Chapter 1.8 (Singular Value Decomposition) & Chapter 7 (Learning from Data)."
            },
            {
              "label": "Baydin, A. G., Pearlmutter, B. A., Radul, A. A., & Siskind, J. M. (2018). Automatic Differentiation in Machine Learning: a Survey. Journal of Machine Learning Research, 18(153), 1–43.",
              "url": "https://www.jmlr.org/papers/v18/17-468.html"
            }
          ]
        },
        {
          "id": "foundations-math-prob",
          "title": "Probability Distributions, Information Theory, and Maximum Likelihood",
          "summary": "Use probabilities to describe uncertain outcomes. See why a learner can fit a model by rewarding it for assigning higher probability to what actually happened.",
          "outcome": "Formulate statistical estimation problems via Maximum Likelihood Estimation (MLE) and Maximum A Posteriori (MAP) estimation, and quantify distributional discrepancy using Shannon entropy, cross-entropy, and Kullback–Leibler (KL) divergence.",
          "markdown": true,
          "concepts": [
            {
              "title": "Probability Rules and Key Distributions",
              "text": "Let $X$ be a random variable taking values in a discrete alphabet $\\mathcal{X}$ with probability mass function (PMF) $P(X = x)$ or in $\\mathbb{R}^d$ with probability density function (PDF) $p(\\mathbf{x})$.\n* **Bayes' Theorem:** For parameters $\\boldsymbol{\\theta}$ and observed data $\\mathcal{D}$:\n  \n  $$\n  p(\\boldsymbol{\\theta} \\mid \\mathcal{D}) = \\frac{p(\\mathcal{D} \\mid \\boldsymbol{\\theta})\\, p(\\boldsymbol{\\theta})}{p(\\mathcal{D})} = \\frac{p(\\mathcal{D} \\mid \\boldsymbol{\\theta})\\, p(\\boldsymbol{\\theta})}{\\int p(\\mathcal{D} \\mid \\boldsymbol{\\theta}')\\, p(\\boldsymbol{\\theta}')\\, d\\boldsymbol{\\theta}'}\n  $$\n  \n  where $p(\\boldsymbol{\\theta})$ is the **prior**, $p(\\mathcal{D} \\mid \\boldsymbol{\\theta})$ is the **likelihood**, $p(\\boldsymbol{\\theta} \\mid \\mathcal{D})$ is the **posterior**, and $p(\\mathcal{D})$ is the **marginal likelihood (evidence)**.\n* **Bernoulli Distribution** ($X \\sim \\text{Bern}(\\mu)$, $\\mu \\in [0, 1]$): Models binary outcomes $x \\in \\{0, 1\\}$ (e.g., component failure vs. survival):\n  \n  $$\n  P(X = x \\mid \\mu) = \\mu^x (1 - \\mu)^{1 - x}, \\quad \\mathbb{E}[X] = \\mu, \\quad \\text{Var}(X) = \\mu(1 - \\mu)\n  $$\n  \n* **Categorical Distribution** ($X \\sim \\text{Cat}(\\boldsymbol{\\pi})$, $\\pi_k \\ge 0$, $\\sum_{k=1}^K \\pi_k = 1$): Generalizes Bernoulli to $K$ mutually exclusive classes:\n  \n  $$\n  P(X = k \\mid \\boldsymbol{\\pi}) = \\pi_k\n  $$\n  \n* **Multivariate Gaussian (Normal) Distribution** ($\\mathbf{x} \\sim \\mathcal{N}(\\boldsymbol{\\mu}, \\mathbf{\\Sigma})$): Parameterized by mean vector $\\boldsymbol{\\mu} \\in \\mathbb{R}^d$ and symmetric positive-definite covariance matrix $\\mathbf{\\Sigma} \\in \\mathbb{R}^{d \\times d}$:\n  \n  $$\n  p(\\mathbf{x} \\mid \\boldsymbol{\\mu}, \\mathbf{\\Sigma}) = \\frac{1}{(2\\pi)^{d/2} |\\mathbf{\\Sigma}|^{1/2}} \\exp\\left( -\\frac{1}{2} (\\mathbf{x} - \\boldsymbol{\\mu})^\\top \\mathbf{\\Sigma}^{-1} (\\mathbf{x} - \\boldsymbol{\\mu}) \\right)\n  $$"
            },
            {
              "title": "Information Theory: Entropy, Cross-Entropy, and KL Divergence",
              "text": "For a discrete distribution $P$ over $\\mathcal{X}$, **Shannon Entropy** $H(P)$ measures the average uncertainty (or minimum expected code length in nats, using natural logarithm $\\ln$, or bits, using $\\log_2$):\n\n$$\nH(P) = -\\sum_{x \\in \\mathcal{X}} P(x) \\ln P(x) = \\mathbb{E}_{x \\sim P}[-\\ln P(x)]\n$$\n\nwith the convention $0 \\ln 0 = 0$.\n\nWhen true data follows $P$ but we encode or predict using an approximate model distribution $Q$, the expected coding cost is the **Cross-Entropy** $H(P, Q)$:\n\n$$\nH(P, Q) = -\\sum_{x \\in \\mathcal{X}} P(x) \\ln Q(x)\n$$\n\nThe excess cost incurred by using $Q$ instead of the true distribution $P$ is the **Kullback–Leibler (KL) Divergence** (relative entropy):\n\n$$\nD_{\\text{KL}}(P \\,\\|\\, Q) = H(P, Q) - H(P) = \\sum_{x \\in \\mathcal{X}} P(x) \\ln \\frac{P(x)}{Q(x)}\n$$\n\nBy **Gibbs' inequality**, $D_{\\text{KL}}(P \\,\\|\\, Q) \\ge 0$ for all $P, Q$, with equality $D_{\\text{KL}}(P \\,\\|\\, Q) = 0$ if and only if $P = Q$ almost everywhere. Crucially, KL divergence is **asymmetric**: $D_{\\text{KL}}(P \\,\\|\\, Q) \\ne D_{\\text{KL}}(Q \\,\\|\\, P)$.\n* **Forward KL** $D_{\\text{KL}}(P \\,\\|\\, Q)$ penalizes $Q(x) \\to 0$ wherever $P(x) > 0$, forcing $Q$ to cover all modes of $P$ (*zero-avoiding / mass-covering*).\n* **Reverse KL** $D_{\\text{KL}}(Q \\,\\|\\, P)$ penalizes $Q(x) > 0$ wherever $P(x) \\approx 0$, causing $Q$ to lock onto a single mode of $P$ (*zero-forcing / mode-seeking*)."
            },
            {
              "title": "Maximum Likelihood Estimation (MLE) and Equivalence to Cross-Entropy",
              "text": "Given $n$ independent and identically distributed (i.i.d.) observations $\\mathcal{D} = \\{\\mathbf{x}_1, \\dots, \\mathbf{x}_n\\}$ drawn from an unknown true distribution $P_{\\text{data}}$, the **Maximum Likelihood Estimate** $\\hat{\\boldsymbol{\\theta}}_{\\text{MLE}}$ maximizes the joint log-likelihood:\n\n$$\n\\hat{\\boldsymbol{\\theta}}_{\\text{MLE}} = \\arg\\max_{\\boldsymbol{\\theta}} \\sum_{i=1}^n \\ln p(\\mathbf{x}_i \\mid \\boldsymbol{\\theta}) = \\arg\\min_{\\boldsymbol{\\theta}} \\left( -\\frac{1}{n} \\sum_{i=1}^n \\ln p(\\mathbf{x}_i \\mid \\boldsymbol{\\theta}) \\right)\n$$\n\nFor a discrete probability model, $-\\frac{1}{n} \\sum_{i=1}^n \\ln p(\\mathbf{x}_i \\mid \\boldsymbol{\\theta}) = H(\\hat{P}_{\\text{data}}, P_{\\boldsymbol{\\theta}})$, where $\\hat{P}_{\\text{data}}$ is the empirical distribution placing mass $1/n$ on each sampled occurrence. Since $H(\\hat{P}_{\\text{data}})$ does not depend on $\\boldsymbol{\\theta}$, **minimizing negative log-likelihood over this discrete model is equivalent to minimizing forward KL divergence** $D_{\\text{KL}}(\\hat{P}_{\\text{data}} \\,\\|\\, P_{\\boldsymbol{\\theta}})$.\n\nFor a continuous model, minimize the mean negative log density at the observations. The identity using point masses and discrete cross-entropy does not apply to a continuous density.\n\nIf we incorporate a prior $p(\\boldsymbol{\\theta})$, we obtain the **Maximum A Posteriori (MAP)** estimate:\n\n$$\n\\hat{\\boldsymbol{\\theta}}_{\\text{MAP}} = \\arg\\max_{\\boldsymbol{\\theta}} \\left[ \\sum_{i=1}^n \\ln p(\\mathbf{x}_i \\mid \\boldsymbol{\\theta}) + \\ln p(\\boldsymbol{\\theta}) \\right]\n$$\n\n\n**Numerical Example (Gaussian Noise $\\implies$ MSE):** Suppose $y_i = f_{\\boldsymbol{\\theta}}(\\mathbf{x}_i) + \\epsilon_i$ where $\\epsilon_i \\sim \\mathcal{N}(0, \\sigma^2)$ with known variance $\\sigma^2$. The likelihood of $y_i$ is:\n\n$$\np(y_i \\mid \\mathbf{x}_i, \\boldsymbol{\\theta}) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} \\exp\\left( -\\frac{(y_i - f_{\\boldsymbol{\\theta}}(\\mathbf{x}_i))^2}{2\\sigma^2} \\right)\n$$\n\nTaking the negative log-likelihood:\n\n$$\n-\\sum_{i=1}^n \\ln p(y_i \\mid \\mathbf{x}_i, \\boldsymbol{\\theta}) = \\frac{n}{2}\\ln(2\\pi\\sigma^2) + \\frac{1}{2\\sigma^2} \\sum_{i=1}^n (y_i - f_{\\boldsymbol{\\theta}}(\\mathbf{x}_i))^2\n$$\n\nDropping constants independent of $\\boldsymbol{\\theta}$, MLE under homoscedastic Gaussian noise reduces directly to minimizing **Mean Squared Error (MSE)**."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* KL divergence $D_{\\text{KL}}(P \\,\\|\\, Q)$ is a true distance metric between probability distributions.\n  * *Correction:* A mathematical metric must be symmetric ($d(P, Q) = d(Q, P)$) and satisfy the triangle inequality. KL divergence violates both. For a metric, use the square root of Jensen–Shannon divergence or a Wasserstein distance when defined."
            }
          ],
          "lab": "lab-kl-mle-explorer",
          "labPrompt": "Vary the mean and scale of the fitted Gaussian. At equal mixture weights, compare the broad fit near mean 0 and scale 2.10 with a narrow fit near one mode. Watch how the two KL directions prefer different compromises.",
          "questions": [
            {
              "prompt": "The empirical probabilities of normal, degraded and failed sensor states are P = [0.50, 0.40, 0.10]. What is the Shannon entropy of P in nats, to four decimal places?",
              "answer": "$H(P)=-[0.50\\ln(0.50)+0.40\\ln(0.40)+0.10\\ln(0.10)]\\approx 0.9433$ nats, the uncertainty of the true distribution."
            },
            {
              "prompt": "The empirical probabilities of normal, degraded and failed sensor states are P = [0.50, 0.40, 0.10]. A classifier predicts Q = [0.70, 0.20, 0.10]. What is the cross-entropy H(P, Q) in nats, to four decimal places?",
              "answer": "Weight the negative log predicted probabilities by the empirical frequencies. $H(P,Q)=-[0.50\\ln(0.70)+0.40\\ln(0.20)+0.10\\ln(0.10)]\\approx 1.0524$ nats."
            },
            {
              "prompt": "A sensor-state distribution P = [0.50, 0.40, 0.10] is scored by predictions Q = [0.70, 0.20, 0.10]. What is \\(D_{\\mathrm{KL}}(P\\|Q)\\), in nats to four decimal places?",
              "answer": "$D_{\\mathrm{KL}}(P\\|Q)=H(P,Q)-H(P)\\approx 1.05238-0.94335=0.1090$ nats. This is the excess average log loss for using Q when outcomes follow P."
            },
            {
              "prompt": "Optional extension · Linear observations have independent Gaussian errors of variance \\(\\sigma^2\\) and weights have an isotropic zero-mean Gaussian prior of variance \\(\\tau^2\\). What penalized least-squares objective gives the MAP weights?",
              "answer": "The negative log likelihood contributes $\\sum_i(y_i-\\mathbf w^\\top\\mathbf x_i)^2/(2\\sigma^2)$ and the negative log prior contributes $\\|\\mathbf w\\|_2^2/(2\\tau^2)$. Dropping additive constants and multiplying by $2\\sigma^2$ gives $\\sum_i(y_i-\\mathbf w^\\top\\mathbf x_i)^2+(\\sigma^2/\\tau^2)\\|\\mathbf w\\|_2^2$."
            },
            {
              "prompt": "Optional extension · For MAP linear regression with Gaussian measurement variance \\(\\sigma^2\\) and zero-mean isotropic Gaussian prior variance \\(\\tau^2\\), what coefficient multiplies the squared weight norm when the residual sum of squares has coefficient 1?",
              "answer": "The coefficient is $\\lambda=\\sigma^2/\\tau^2$. Greater measurement noise or a tighter prior increases shrinkage toward zero."
            }
          ],
          "sources": [
            {
              "label": "Murphy, K. P. (2022). Probabilistic Machine Learning: An Introduction. MIT Press, Chapter 2 (Probability), Chapter 4 (Statistics / MLE & MAP), and Chapter 6 (Information Theory).",
              "url": "https://probml.github.io/pml-book/book1.html"
            },
            {
              "label": "Cover, T. M., & Thomas, J. A. (2006). Elements of Information Theory (2nd ed.). Wiley-Interscience, Chapter 2 (Entropy, Relative Entropy, and Mutual Information), pp. 13–24."
            },
            {
              "label": "Endres and Schindelin (2003). A new metric for probability distributions. IEEE Transactions on Information Theory 49(7), 1858–1860.",
              "url": "https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/1591/Endres2003-IEEETransInfTheory49-NewMetric.pdf"
            }
          ]
        }
      ]
    },
    {
      "id": "classical-supervised",
      "title": "Classical Supervised Learning",
      "lessons": [
        {
          "id": "foundations-sup-erm",
          "intuition": "A pump’s vibration and load can both help predict its temperature. Fit a rule to examples where you already know the temperature. Then check whether two similar inputs let you tell which one contributed what.",
          "title": "Empirical Risk Minimization, Linear Regression, and Regularization",
          "summary": "Fit a line to labelled examples, check which features the data can distinguish, and use penalties to control the fit.",
          "outcome": "Formulate supervised learning as Empirical Risk Minimization (ERM), compute closed-form solutions for Ordinary Least Squares (OLS) and Ridge regression, and contrast the geometric sparsity properties of $L_1$ (Lasso) versus $L_2$ (Ridge) regularization.",
          "markdown": true,
          "concepts": [
            {
              "title": "The Empirical Risk Minimization (ERM) Framework",
              "text": "**Empirical risk minimization** means choosing the rule with the lowest average loss on the training examples. A loss is a score for how far a prediction misses its target. For a temperature estimate, a larger error raises the squared loss more sharply.\n\nGiven a training dataset $\\mathcal{D} = \\{(\\mathbf{x}_i, y_i)\\}_{i=1}^n$ drawn i.i.d. from an unknown joint distribution $P(\\mathbf{X}, Y)$, our goal is to select a hypothesis $h_{\\boldsymbol{\\theta}} \\in \\mathcal{H}$ that minimizes the **Expected Risk** (true generalization error):\n\n$$\nR(h_{\\boldsymbol{\\theta}}) = \\mathbb{E}_{(\\mathbf{x}, y) \\sim P} \\left[ \\ell(h_{\\boldsymbol{\\theta}}(\\mathbf{x}), y) \\right]\n$$\n\nwhere $\\ell(\\hat{y}, y) \\ge 0$ is a **loss function** measuring prediction error. Because $P(\\mathbf{X}, Y)$ is unknown, we approximate $R(h_{\\boldsymbol{\\theta}})$ with the **Empirical Risk** on the training sample:\n\n$$\n\\hat{R}_n(h_{\\boldsymbol{\\theta}}) = \\frac{1}{n} \\sum_{i=1}^n \\ell(h_{\\boldsymbol{\\theta}}(\\mathbf{x}_i), y_i)\n$$\n\nTo prevent $h_{\\boldsymbol{\\theta}}$ from memorizing noise in $\\mathcal{D}$ when $\\mathcal{H}$ is expressive, we add a complexity penalty $\\Omega(\\boldsymbol{\\theta})$ scaled by a regularization hyperparameter $\\lambda \\ge 0$ (**Structural Risk Minimization**):\n\n$$\n\\hat{\\boldsymbol{\\theta}} = \\arg\\min_{\\boldsymbol{\\theta}} \\left[ \\frac{1}{n} \\sum_{i=1}^n \\ell(h_{\\boldsymbol{\\theta}}(\\mathbf{x}_i), y_i) + \\lambda \\Omega(\\boldsymbol{\\theta}) \\right]\n$$"
            },
            {
              "title": "Ordinary Least Squares (OLS) and Normal Equations",
              "text": "Consider a linear model $h_{\\mathbf{w}}(\\mathbf{x}) = \\mathbf{w}^\\top \\mathbf{x}$ (where a constant $1$ is prepended to $\\mathbf{x} \\in \\mathbb{R}^{d+1}$ to absorb the intercept $w_0$). Stacking inputs into $\\mathbf{X} \\in \\mathbb{R}^{n \\times (d+1)}$ and targets into $\\mathbf{y} \\in \\mathbb{R}^n$, the squared error objective is:\n\n$$\n\\mathcal{L}_{\\text{OLS}}(\\mathbf{w}) = \\frac{1}{2n} \\|\\mathbf{X}\\mathbf{w} - \\mathbf{y}\\|_2^2 = \\frac{1}{2n} (\\mathbf{X}\\mathbf{w} - \\mathbf{y})^\\top (\\mathbf{X}\\mathbf{w} - \\mathbf{y})\n$$\n\nTaking the gradient with respect to $\\mathbf{w}$ and setting it to zero:\n\n$$\n\\nabla_{\\mathbf{w}} \\mathcal{L}_{\\text{OLS}}(\\mathbf{w}) = \\frac{1}{n} \\mathbf{X}^\\top (\\mathbf{X}\\mathbf{w} - \\mathbf{y}) = \\mathbf{0} \\implies \\mathbf{X}^\\top \\mathbf{X} \\mathbf{w} = \\mathbf{X}^\\top \\mathbf{y}\n$$\n\nWhen $\\mathbf{X}$ has full column rank ($\\text{rank}(\\mathbf{X}) = d + 1$), the Gram matrix $\\mathbf{X}^\\top \\mathbf{X}$ is symmetric positive definite and invertible, yielding the **closed-form OLS solution**:\n\n$$\n\\hat{\\mathbf{w}}_{\\text{OLS}} = (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{X}^\\top \\mathbf{y}\n$$\n\nGeometrically, $\\hat{\\mathbf{y}} = \\mathbf{X}\\hat{\\mathbf{w}}_{\\text{OLS}} = \\mathbf{P}_{\\mathbf{X}} \\mathbf{y}$ is the orthogonal projection of $\\mathbf{y}$ onto the column space of $\\mathbf{X}$, meaning the residual vector $\\mathbf{r} = \\mathbf{y} - \\hat{\\mathbf{y}}$ is orthogonal to every feature column ($\\mathbf{X}^\\top \\mathbf{r} = \\mathbf{0}$)."
            },
            {
              "title": "Ridge (\\(L_2\\)) vs. Lasso (\\(L_1\\)) Regularization",
              "text": "**Regularization** adds a cost for using large or numerous weights. Two useful costs are the sum of the squared weights and the sum of their absolute values. They change which fit has the best score.\n\nWhen features are strongly correlated (multicollinearity) or $d > n$, $\\mathbf{X}^\\top \\mathbf{X}$ is singular or ill-conditioned (its smallest singular value $\\sigma_{\\min}(\\mathbf{X}) \\approx 0$), causing $(\\mathbf{X}^\\top \\mathbf{X})^{-1}$ to amplify noise dramatically.\n\n1. **Ridge Regression ($L_2$ Penalty):** Adds $\\lambda \\|\\mathbf{w}\\|_2^2$ (excluding the intercept $w_0$ from penalization):\n   \n   $$\n   \\mathcal{L}_{\\text{Ridge}}(\\mathbf{w}) = \\frac{1}{2n} \\|\\mathbf{X}\\mathbf{w} - \\mathbf{y}\\|_2^2 + \\frac{\\lambda}{2} \\|\\mathbf{w}_{1:d}\\|_2^2\n   $$\n   \n   Setting the gradient to zero yields the closed-form solution:\n   \n   $$\n   \\hat{\\mathbf{w}}_{\\text{Ridge}} = (\\mathbf{X}^\\top \\mathbf{X} + n\\lambda \\tilde{\\mathbf{I}})^{-1} \\mathbf{X}^\\top \\mathbf{y}\n   $$\n   \n   where $\\tilde{\\mathbf{I}} = \\operatorname{diag}(0, 1, \\dots, 1)$. Adding $n\\lambda > 0$ shifts all eigenvalues of $\\mathbf{X}^\\top \\mathbf{X}$ upward by $n\\lambda$, guaranteeing invertibility and bounding the condition number.\n\n2. **Lasso Regression ($L_1$ Penalty):** Adds $\\lambda \\|\\mathbf{w}_{1:d}\\|_1 = \\lambda \\sum_{j=1}^d |w_j|$:\n   \n   $$\n   \\mathcal{L}_{\\text{Lasso}}(\\mathbf{w}) = \\frac{1}{2n} \\|\\mathbf{X}\\mathbf{w} - \\mathbf{y}\\|_2^2 + \\lambda \\|\\mathbf{w}_{1:d}\\|_1\n   $$\n   \n   Because $|w_j|$ is non-differentiable at $w_j = 0$ (having subgradient $[-1, 1]$), Lasso has no general closed-form matrix inverse solution and is solved via coordinate descent or proximal gradient methods. Crucially, the $L_1$ constraint ball $\\{\\mathbf{w} : \\|\\mathbf{w}\\|_1 \\le t\\}$ forms a cross-polytope (diamond in 2D) with sharp corners lying directly on the coordinate axes. Contours of the quadratic MSE loss are highly likely to intersect these corners, driving irrelevant feature weights **identically to zero** (automatic feature selection).\n\n**Numerical Example (Orthogonal Features Comparison):** Suppose $\\mathbf{X}^\\top \\mathbf{X} = n\\mathbf{I}_2$ (standardized orthogonal features) and the unregularized OLS estimate is $\\hat{\\mathbf{w}}_{\\text{OLS}} = [2.0, 0.3]^\\top$. With penalty parameter $\\lambda = 0.5$:\n* **Ridge ($L_2$):** $\\hat{w}_{\\text{Ridge}, j} = \\frac{\\hat{w}_{\\text{OLS}, j}}{1 + \\lambda} \\implies \\hat{w}_{\\text{Ridge}, 1} = \\frac{2.0}{1.5} \\approx 1.333$, $\\hat{w}_{\\text{Ridge}, 2} = \\frac{0.3}{1.5} = 0.200$. Both weights shrink proportionally; neither becomes zero.\n* **Lasso ($L_1$):** Soft-thresholding gives $\\hat{w}_{\\text{Lasso}, j} = \\operatorname{sign}(\\hat{w}_{\\text{OLS}, j}) \\max(0, |\\hat{w}_{\\text{OLS}, j}| - \\lambda) \\implies \\hat{w}_{\\text{Lasso}, 1} = 2.0 - 0.5 = 1.500$, $\\hat{w}_{\\text{Lasso}, 2} = \\max(0, 0.3 - 0.5) = 0.000$. The weak feature is eliminated completely."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Regularization penalties can be applied directly to raw features measured in different physical units (e.g., pressure in $\\text{Pa} \\sim 10^5$ vs. temperature in $^{\\circ}\\text{C} \\sim 10^1$).\n  * *Correction:* Because $L_1$ and $L_2$ penalties treat all $w_j$ equally, a feature measured in small units (requiring large $w_j$) is penalized far more heavily than an identical feature measured in large units. Always standardize features ($z_j = \\frac{x_j - \\mu_j}{\\sigma_j}$) using training-set statistics before applying regularized regression."
            }
          ],
          "lab": "lab-ridge-collinearity",
          "labPrompt": "Increase predictor correlation and compare the condition number and fitted coefficients. Add ridge regularization, then compare coefficient stability and test error with and without the penalty.",
          "questions": [
            {
              "prompt": "Fit the zero-intercept model \\(\\hat y=wx\\) to observations (1, 2), (2, 3) and (3, 7). What is the exact ordinary least-squares weight?",
              "answer": "The cross-product is $1(2)+2(3)+3(7)=29$ and the sum of squared inputs is $1^2+2^2+3^2=14$. The slope is $29/14\\approx 2.0714$."
            },
            {
              "prompt": "For observations (1, 2), (2, 3) and (3, 7), what is the exact zero-intercept ridge weight with \\(\\lambda=1\\) in the objective \\(\\sum_i(wx_i-y_i)^2/(2n)+\\lambda w^2/2\\)?",
              "answer": "The ridge normal equation gives $w=\\sum_i x_i y_i/(\\sum_i x_i^2+n\\lambda)=29/(14+3)=29/17\\approx 1.7059$. The penalty shrinks the weight toward zero."
            },
            {
              "prompt": "A design matrix contains 25 alloy samples and 120 spectral features. Why is the 120 × 120 Gram matrix singular when an engineer computes the ordinary least-squares solution by direct inversion?",
              "answer": "The design matrix has rank at most 25. The Gram matrix has the same rank, so at least 95 eigenvalues are zero and its inverse does not exist."
            },
            {
              "prompt": "How can ridge regression make the weight solution unique for a design matrix with 25 alloy samples and 120 spectral features?",
              "answer": "Add $n\\lambda\\mathbf I$ with $\\lambda>0$ to the Gram matrix. Every eigenvalue increases by $n\\lambda$, making the regularized matrix invertible."
            },
            {
              "prompt": "A design matrix has 25 alloy samples and 120 spectral features. What regularization approach encourages a model that uses only a sparse subset of the wavelengths?",
              "answer": "Lasso uses an $L_1$ penalty that can drive small weights to exactly zero. An elastic net retains this sparsity mechanism with an additional $L_2$ penalty."
            }
          ],
          "sources": [
            {
              "label": "Hastie, T., Tibshirani, R., & Friedman, J. (2009). The Elements of Statistical Learning: Data Mining, Inference, and Prediction (2nd ed.). Springer, Chapter 2.4 (Statistical Decision Theory) & Chapter 3.2–3.4 (Linear Regression, Ridge, and Lasso).",
              "url": "https://hastie.su.domains/ElemStatLearn/"
            },
            {
              "label": "Shalev-Shwartz, S., & Ben-David, S. (2014). Understanding Machine Learning: From Theory to Algorithms. Cambridge University Press, Chapter 2 (A Gentle Start / ERM) & Chapter 13 (Regularization and Stability)."
            }
          ]
        },
        {
          "id": "foundations-sup-class",
          "intuition": "Two models can rank machines in the same order and report different probabilities. If a model predicts an \\(80\\%\\) failure risk for several machines, compare that prediction with the actual failure rate. If about \\(80\\%\\) fail, the prediction is calibrated for this group.",
          "title": "Probabilistic Classification, Logistic Regression, and Calibration",
          "summary": "Turn model scores into class probabilities and check whether the reported chances match observed outcomes.",
          "outcome": "Derive binary and multiclass logistic regression from Bernoulli/Categorical likelihoods, compute Binary Cross-Entropy (BCE) gradients, and evaluate probability calibration using Expected Calibration Error (ECE).",
          "markdown": true,
          "concepts": [
            {
              "title": "From Linear Logits to Probabilities: Sigmoid and Softmax",
              "text": "A **logit** is the raw score a model gives a class. The **sigmoid** converts a binary logit into a number between zero and one. The **softmax** converts several scores into probabilities that sum to one. In the notation \\(P(Y = k \\mid \\mathbf{x})\\), the probability is for class \\(k\\) given inputs \\(\\mathbf{x}\\).\n\nIn binary classification ($y \\in \\{0, 1\\}$), a linear score (**logit**) $z = \\mathbf{w}^\\top \\mathbf{x} + b \\in (-\\infty, +\\infty)$ is mapped to a valid probability $\\hat{p} = P(Y = 1 \\mid \\mathbf{x}) \\in (0, 1)$ via the **logistic sigmoid function**:\n\n$$\n\\sigma(z) = \\frac{1}{1 + e^{-z}} = \\frac{e^z}{1 + e^z}\n$$\n\nInverting this relation reveals that the logit is the **log-odds**:\n\n$$\nz = \\ln \\left( \\frac{\\hat{p}}{1 - \\hat{p}} \\right)\n$$\n\nA key analytical property of $\\sigma(z)$ is its derivative:\n\n$$\n\\frac{d\\sigma(z)}{dz} = \\sigma(z)(1 - \\sigma(z))\n$$\n\n\nFor $K \\ge 2$ mutually exclusive classes ($y \\in \\{1, \\dots, K\\}$), a model computes a vector of $K$ logits $\\mathbf{z} = \\mathbf{W}\\mathbf{x} + \\mathbf{b} \\in \\mathbb{R}^K$ and maps them to a Categorical probability vector $\\hat{\\boldsymbol{\\pi}} \\in \\Delta^{K-1}$ via the **softmax function**:\n\n$$\n\\hat{\\pi}_k = \\operatorname{softmax}(\\mathbf{z})_k = \\frac{e^{z_k}}{\\sum_{j=1}^K e^{z_j}} = \\frac{e^{z_k - z_{\\max}}}{\\sum_{j=1}^K e^{z_j - z_{\\max}}}\n$$\n\nSubtracting $z_{\\max} = \\max_j z_j$ leaves the mathematical ratio unchanged while preventing floating-point overflow (`NaN`) when logits are large (the **log-sum-exp trick**)."
            },
            {
              "title": "Binary and Categorical Cross-Entropy Loss",
              "text": "Applying Maximum Likelihood Estimation to a Bernoulli target $y_i \\in \\{0, 1\\}$ with predicted probability $\\hat{p}_i = \\sigma(\\mathbf{w}^\\top \\mathbf{x}_i + b)$ yields the **Binary Cross-Entropy (BCE)** (log-loss) objective:\n\n$$\n\\mathcal{L}_{\\text{BCE}}(\\mathbf{w}, b) = -\\frac{1}{n} \\sum_{i=1}^n \\left[ y_i \\ln \\hat{p}_i + (1 - y_i) \\ln(1 - \\hat{p}_i) \\right]\n$$\n\nWhy not use MSE $\\frac{1}{n}\\sum (y_i - \\hat{p}_i)^2$ for classification? With MSE, the gradient includes $\\sigma'(z_i) = \\hat{p}_i(1 - \\hat{p}_i)$, which vanishes when $\\hat{p}_i \\to 0$ or $1$ even when the prediction is completely wrong! With BCE, the $\\hat{p}_i(1 - \\hat{p}_i)$ terms cancel out cleanly via the chain rule:\n\n$$\n\\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial z_i} = \\hat{p}_i - y_i \\implies \\nabla_{\\mathbf{w}} \\mathcal{L}_{\\text{BCE}} = \\frac{1}{n} \\sum_{i=1}^n (\\hat{p}_i - y_i)\\mathbf{x}_i\n$$\n\nThis loss is strictly convex in $(\\mathbf{w}, b)$ and produces a gradient directly proportional to the prediction residual $(\\hat{p}_i - y_i)$.\n\nFor multiclass targets encoded as one-hot vectors $\\mathbf{y}_i \\in \\{0, 1\\}^K$, **Categorical Cross-Entropy** is:\n\n$$\n\\mathcal{L}_{\\text{CCE}}(\\mathbf{W}, \\mathbf{b}) = -\\frac{1}{n} \\sum_{i=1}^n \\sum_{k=1}^K y_{i,k} \\ln \\hat{\\pi}_{i,k}, \\qquad \\frac{\\partial \\mathcal{L}_{\\text{CCE}}}{\\partial z_{i,k}} = \\hat{\\pi}_{i,k} - y_{i,k}\n$$"
            },
            {
              "title": "Decision Thresholds, Precision/Recall, and Calibration",
              "text": "**Calibration** asks whether events happen as often as the predicted chances say. Among cases with predicted risk near 0.8, look for a failure rate near 0.8. A decision threshold answers a different question: when should the team act on a risk?\n\nConverting predicted probabilities $\\hat{p}$ into discrete decisions $\\hat{y} = \\mathbb{I}[\\hat{p} \\ge \\tau]$ requires selecting a decision threshold $\\tau \\in (0, 1)$ based on asymmetric false-positive ($C_{\\text{FP}}$) vs. false-negative ($C_{\\text{FN}}$) costs, assuming correct decisions incur no incremental cost:\n\n$$\n\\tau^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + C_{\\text{FN}}}\n$$\n\n* **Precision** $= \\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$; **Recall (True Positive Rate)** $= \\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$; **False Positive Rate** $= \\frac{\\text{FP}}{\\text{FP} + \\text{TN}}$.\n* **AUROC** measures the probability that a randomly chosen positive instance receives a higher score than a randomly chosen negative instance, invariant to $\\tau$. However, on severely imbalanced datasets (e.g., $0.5\\%$ defect rate), **Precision-Recall AUC (AUPRC)** is far more informative than AUROC because AUROC can remain $>0.98$ even when precision is poor.\n\nA classifier is **well-calibrated** if among all samples assigned positive-class probability $\\hat{p} \\approx p$, the empirical fraction of true positives equals $p$: $\\mathbb{P}(Y = 1 \\mid \\hat{p} = p) = p$. Partitioning $n$ predictions into $M$ equal-width probability bins $B_1, \\dots, B_M$, **Expected Calibration Error (ECE)** is:\n\n$$\n\\text{ECE} = \\sum_{m=1}^M \\frac{|B_m|}{n} \\left| \\bar y(B_m)-\\bar p(B_m) \\right|\n$$\n\nwhere $\\bar y(B_m) = \\frac{1}{|B_m|}\\sum_{i\\in B_m} y_i$ is the observed fraction of positives and $\\bar p(B_m) = \\frac{1}{|B_m|}\\sum_{i\\in B_m} \\hat p_i$ is the mean predicted probability in the bin. Empty bins contribute zero. Top-label ECE instead compares the fraction of correct predictions with the mean predicted probability of the chosen class. Post-hoc **Temperature Scaling** calibrates overconfident models by dividing logits by a scalar temperature $T > 0$ fitted on a validation set: $\\hat{\\boldsymbol{\\pi}}_{\\text{cal}} = \\operatorname{softmax}(\\mathbf{z} / T)$.\n\n**Numerical Example:** Suppose a binary classifier outputs logit $z = 1.3863$ for a positive sample ($y = 1$).\n* Predicted probability: $\\hat{p} = \\frac{1}{1 + e^{-1.3863}} = \\frac{1}{1 + 0.2500} = 0.8000$.\n* Sample BCE loss: $\\ell = -\\ln(0.8000) \\approx 0.2231\\,\\text{nats}$.\n* Logit gradient: $\\frac{\\partial \\ell}{\\partial z} = \\hat{p} - y = 0.8000 - 1 = -0.2000$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* A model with $\\text{AUROC} = 0.99$ automatically outputs well-calibrated probabilities.\n  * *Correction:* AUROC depends *only* on the rank ordering of predictions. Multiplying all logits by $10$ leaves AUROC unchanged at $0.99$ while pushing all predicted probabilities toward $0.000$ or $0.999$, destroying calibration and inflating ECE."
            }
          ],
          "lab": "lab-threshold-calibration",
          "labPrompt": "Move the classification threshold and compare precision and recall in a synthetic cohort with four positive cases among ten. Then hold the threshold at \\(0.5\\) and vary logit temperature. Positive temperatures preserve the ranking and the labels at this threshold, while changing the predicted probabilities.",
          "questions": [
            {
              "prompt": "A three-class defect detector produces logits [2.0, 1.0, 0.0]. What probability vector does softmax return?",
              "answer": "Exponentiation gives approximately $[7.3891,2.7183,1.0000]$. Divide by their sum of 11.1074 to obtain $[0.6652,0.2447,0.0900]$."
            },
            {
              "prompt": "A defect detector gives the true class a softmax probability of 0.24472847. What is the categorical cross-entropy loss in nats?",
              "answer": "The loss is the negative log probability of the true class, $-\\ln(0.24472847)\\approx 1.4076$ nats."
            },
            {
              "prompt": "A three-class defect detector predicts softmax probabilities [0.6652, 0.2447, 0.0900] and the true label is Class 2. What is the gradient of categorical cross-entropy with respect to its logits?",
              "answer": "Subtract the one-hot target vector $[0,1,0]$ from the softmax probabilities. The gradient is approximately $[+0.6652,-0.7553,+0.0900]$. Gradient descent raises the true class logit and lowers the others."
            },
            {
              "prompt": "Decision-making · In automated wafer inspection, a missed defective wafer costs \\(C_{\\mathrm{FN}} = 4{,}500\\,\\mathrm{USD}\\) and a false alarm costs \\(C_{\\mathrm{FP}} = 500\\,\\mathrm{USD}\\). Correct decisions have zero incremental cost. For a calibrated defect probability \\(\\hat p\\), what threshold \\(\\tau^*\\) minimizes expected cost?",
              "answer": "* At threshold $\\tau^*$, the expected cost of predicting \"defective\" is $(1 - \\hat{p}) C_{\\text{FP}}$ and the expected cost of predicting \"good\" is $\\hat{p} C_{\\text{FN}}$. Equating the two costs at the decision boundary:\n\n  $$\n  \\tau^* C_{\\text{FN}} = (1 - \\tau^*) C_{\\text{FP}} \\implies \\tau^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + C_{\\text{FN}}}\n  $$\n\n* Substituting $C_{\\text{FP}} = 500$ and $C_{\\text{FN}} = 4500$:\n\n  $$\n  \\tau^* = \\frac{500}{500 + 4500} = \\frac{500}{5000} = 0.10\n  $$\n\n* *Interpretation:* Any wafer with a predicted defect probability $\\ge 10\\%$ should be routed to manual review. Using the default $\\tau = 0.50$ threshold would severely under-flag defects and incur unnecessary downstream waste."
            }
          ],
          "sources": [
            {
              "label": "Murphy, K. P. (2022). Probabilistic Machine Learning: An Introduction. MIT Press, Chapter 10 (Logistic Regression).",
              "url": "https://probml.github.io/pml-book/book1.html"
            },
            {
              "label": "Guo, C., Pleiss, G., Sun, Y., & Weinberger, K. Q. (2017). On Calibration of Modern Neural Networks. Proceedings of the 34th International Conference on Machine Learning (ICML), PMLR 70, 1321–1330.",
              "url": "https://proceedings.mlr.press/v70/guo17a.html"
            }
          ]
        },
        {
          "id": "foundations-sup-opt",
          "intuition": "A model misses a sensor reading. Changing one weight can reduce the error, but a large change can go too far. Imagine stepping downhill on a map whose height is the loss.",
          "title": "Convex and Non-Convex Optimization: SGD, Momentum, and Adam",
          "summary": "Improve a model in steps. Compare how gradient descent, momentum and Adam choose the direction and size of each change.",
          "outcome": "Analyze convergence behavior on ill-conditioned quadratic surfaces, distinguish batch gradient descent from mini-batch Stochastic Gradient Descent (SGD), and trace the update equations for Heavy-Ball Momentum and Adam.",
          "markdown": true,
          "concepts": [
            {
              "title": "Convexity, Conditioning, and Batch vs. Mini-Batch SGD",
              "text": "A **gradient** records how the loss rises when you change each parameter. A gradient step moves in the opposite direction. Stochastic gradient descent estimates that direction from a sample of the training examples.\n\nA twice-differentiable function $\\mathcal{L}(\\boldsymbol{\\theta})$ is **convex** if its Hessian matrix $\\mathbf{H}(\\boldsymbol{\\theta}) = \\nabla^2_{\\boldsymbol{\\theta}} \\mathcal{L}(\\boldsymbol{\\theta})$ is positive semi-definite ($\\mathbf{H} \\succeq 0$) everywhere, and **$\\mu$-strongly convex** with **$L$-smooth** (Lipschitz continuous) gradients if all eigenvalues $\\lambda_i$ of $\\mathbf{H}$ satisfy $0 < \\mu \\le \\lambda_i \\le L$. The ratio $\\kappa = L / \\mu \\ge 1$ is the **condition number** of the optimization landscape:\n* When $\\kappa \\approx 1$, level sets are nearly spherical and gradient descent points directly toward the minimum.\n* When $\\kappa \\gg 1$, level sets form narrow, elongated ravines. Standard gradient descent $\\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta \\nabla \\mathcal{L}(\\boldsymbol{\\theta}_t)$ requires learning rate $\\eta < 2 / L$ to prevent divergence along the steep direction, which forces painfully slow progress ($\\propto 1/\\kappa$) along the shallow valley floor.\n\nEvaluating the full-batch gradient $\\nabla \\mathcal{L}(\\boldsymbol{\\theta}) = \\frac{1}{n} \\sum_{i=1}^n \\nabla \\ell_i(\\boldsymbol{\\theta})$ scales linearly with dataset size $n$, making each step prohibitively slow when $n = 10^6\\text{--}10^{12}$. **Mini-batch Stochastic Gradient Descent (SGD)** samples a random subset $\\mathcal{B}_t \\subset \\{1, \\dots, n\\}$ of size $B \\ll n$ at step $t$:\n\n$$\n\\mathbf{g}_t = \\frac{1}{B} \\sum_{i \\in \\mathcal{B}_t} \\nabla_{\\boldsymbol{\\theta}} \\ell(h_{\\boldsymbol{\\theta}_t}(\\mathbf{x}_i), y_i), \\qquad \\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta_t \\mathbf{g}_t\n$$\n\n$\\mathbf{g}_t$ is an unbiased estimator of the full gradient ($\\mathbb{E}[\\mathbf{g}_t] = \\nabla \\mathcal{L}(\\boldsymbol{\\theta}_t)$) whose variance scales as $O(1/B)$. Because of this stochastic gradient noise, SGD converges to a neighborhood of radius $O(\\eta \\sigma^2)$ around a minimum unless the learning rate $\\eta_t$ decays over time (Robbins–Monro conditions: $\\sum_{t=1}^\\infty \\eta_t = \\infty$ and $\\sum_{t=1}^\\infty \\eta_t^2 < \\infty$, commonly approximated in practice by **cosine annealing**)."
            },
            {
              "title": "Momentum and Adaptive Moment Estimation (Adam / AdamW)",
              "text": "**Momentum** carries some of the recent update direction into the next step. **Adam** also tracks how large recent gradients have been, so different parameters can use different step sizes.\n\n1. **SGD with Momentum:** Accumulates an exponentially weighted moving average (velocity $\\mathbf{v}_t$) of past gradients with momentum coefficient $\\beta \\in [0, 1)$ (typically $\\beta = 0.9$):\n   \n   $$\n   \\mathbf{v}_t = \\beta \\mathbf{v}_{t-1} + \\mathbf{g}_t, \\qquad \\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta \\mathbf{v}_t\n   $$\n   \n   In narrow ravines, orthogonal oscillations cancel out across steps while consistent gradients along the valley floor reinforce, accelerating convergence on strongly convex quadratics from $O(\\kappa)$ to $O(\\sqrt{\\kappa})$ iterations per constant-factor error reduction when the heavy-ball parameters are tuned to the curvature bounds.\n\n2. **Adam (Adaptive Moment Estimation):** Maintains per-parameter estimates of both the first moment (mean $\\mathbf{m}_t$) and uncentered second moment (variance $\\mathbf{u}_t$) of gradients, using elementwise squaring $\\mathbf{g}_t^2 = \\mathbf{g}_t \\odot \\mathbf{g}_t$:\n   \n   $$\n   \\mathbf{m}_t = \\beta_1 \\mathbf{m}_{t-1} + (1 - \\beta_1)\\mathbf{g}_t\n   $$\n   \n   \n   $$\n   \\mathbf{u}_t = \\beta_2 \\mathbf{u}_{t-1} + (1 - \\beta_2)\\mathbf{g}_t^2\n   $$\n   \n   Because $\\mathbf{m}_0 = \\mathbf{u}_0 = \\mathbf{0}$, early estimates are biased toward zero. Adam applies **bias correction** at step $t \\ge 1$:\n   \n   $$\n   \\hat{\\mathbf{m}}_t = \\frac{\\mathbf{m}_t}{1 - \\beta_1^t}, \\qquad \\hat{\\mathbf{u}}_t = \\frac{\\mathbf{u}_t}{1 - \\beta_2^t}\n   $$\n   \n   and updates parameters elementwise:\n   \n   $$\n   \\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta \\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{u}}_t} + \\epsilon}\n   $$\n   \n   Standard defaults are $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\epsilon = 10^{-8}$. Dividing by $\\sqrt{\\hat{\\mathbf{u}}_t}$ normalizes step sizes across parameters with wildly different gradient magnitudes (essential for Transformers and sparse embeddings). In **AdamW**, weight decay $\\lambda \\boldsymbol{\\theta}_t$ is decoupled from the adaptive gradient scaling: $\\boldsymbol{\\theta}_{t+1} = (1 - \\eta\\lambda)\\boldsymbol{\\theta}_t - \\eta \\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{u}}_t} + \\epsilon}$.\n\n**Numerical Example (First Step of Adam):** Suppose at step $t = 1$, a scalar parameter $\\theta_0 = 2.0$ receives gradient $g_1 = 0.5$, with $\\eta = 0.1$, $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\epsilon = 10^{-8}$, and $m_0 = u_0 = 0$:\n* $m_1 = 0.9(0) + 0.1(0.5) = 0.05 \\implies \\hat{m}_1 = \\frac{0.05}{1 - 0.9^1} = 0.5$\n* $u_1 = 0.999(0) + 0.001(0.5^2) = 0.00025 \\implies \\hat{u}_1 = \\frac{0.00025}{1 - 0.999^1} = 0.25$\n* $\\theta_1 = 2.0 - 0.1 \\frac{0.5}{\\sqrt{0.25} + 10^{-8}} = 2.0 - 0.1(1.0) = 1.9$.\nNotice that on step $t=1$, Adam takes a step of exact magnitude $\\pm \\eta$ regardless of the scale of $g_1$!"
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Adding an $L_2$ penalty $\\frac{\\lambda}{2}\\|\\boldsymbol{\\theta}\\|_2^2$ directly to the loss function is identical to decoupled weight decay ($\\boldsymbol{\\theta}_{t+1} \\leftarrow (1 - \\eta\\lambda)\\boldsymbol{\\theta}_t - \\dots$) when using Adam.\n  * *Correction:* This equivalence holds for plain SGD, *not* for Adam. When $L_2$ regularization is added to the loss, the penalty gradient $\\lambda \\boldsymbol{\\theta}_t$ enters $\\mathbf{g}_t$ and gets divided by $\\sqrt{\\hat{\\mathbf{u}}_t}$, shrinking regularization on parameters with large historical gradients. Loshchilov & Hutter (2019) proved that decoupling weight decay (AdamW) substantially improves generalization."
            }
          ],
          "lab": "lab-optimizer-ravine",
          "labPrompt": "Experiment with learning rate \\(\\eta\\) and condition number \\(\\kappa\\) across three optimizers (Vanilla GD, Momentum, Adam) on a 2D quadratic surface. Find the stability threshold where Vanilla GD diverges and observe how Momentum and Adam behave at the same learning rate.",
          "questions": [
            {
              "prompt": "A quadratic loss has a diagonal Hessian with entries 4 and 25. What is its condition number?",
              "answer": "The Hessian eigenvalues are 4 and 25, so their ratio is $\\kappa=25/4=6.25$."
            },
            {
              "prompt": "A quadratic loss has a diagonal Hessian with entries 4 and 25. What open interval of constant learning rates makes batch gradient descent converge from every starting point?",
              "answer": "Each mode is multiplied by $1-\\eta\\lambda_i$, whose magnitude must be less than 1. The mode with $\\lambda_i=25$ sets the tightest bound, giving $0<\\eta<2/25=0.08$. At 0.08 that mode oscillates without decaying."
            },
            {
              "prompt": "During neural network training with batch size 32 and SGD learning rate 0.5, the loss drops for 200 steps, then spikes and becomes NaN. What optimizer instability could explain the trace?",
              "answer": "A steeper region can make the fixed learning rate overshoot. In a local quadratic approximation, the gradient descent stability bound is $2/L$, where $L$ is the largest local curvature. Repeated oversized steps can grow activations or gradients until arithmetic overflows."
            },
            {
              "prompt": "During mini-batch SGD with constant learning rate 0.5, the loss spikes and becomes NaN after 200 steps. What learning-rate change would you try to address overshoot?",
              "answer": "Reduce the peak SGD learning rate and check stability on a rerun. A decaying schedule such as cosine annealing can further reduce late step sizes."
            },
            {
              "prompt": "Mini-batch SGD occasionally receives an unusually large gradient. How can global norm clipping cap the step's size?",
              "answer": "Choose a limit $c$ and, when $\\|\\mathbf g\\|_2>c$, multiply the gradient by $c/\\|\\mathbf g\\|_2$. This retains its direction while capping its norm."
            }
          ],
          "sources": [
            {
              "label": "Bottou, L., Curtis, F. E., & Nocedal, J. (2018). Optimization Methods for Large-Scale Machine Learning. SIAM Review, 60(2), 223–311.",
              "url": "https://doi.org/10.1137/16M1080173"
            },
            {
              "label": "Kingma, D. P., & Ba, J. (2015). Adam: A Method for Stochastic Optimization. International Conference on Learning Representations (ICLR).",
              "url": "https://arxiv.org/abs/1412.6980"
            },
            {
              "label": "Loshchilov, I., & Hutter, F. (2019). Decoupled Weight Decay Regularization. International Conference on Learning Representations (ICLR).",
              "url": "https://arxiv.org/abs/1711.05101"
            }
          ]
        },
        {
          "id": "foundations-sup-gen",
          "intuition": "An inspection model memorizes the failures in last month’s log. It looks perfect in that log and then misses faults on new machines. Check how well its predictions carry over to evidence it never trained on.",
          "title": "Generalization, Bias-Variance Tradeoff, and Validation Protocols",
          "summary": "Explain why fitting the training examples closely can hurt future predictions. Use validation and test sets for separate decisions.",
          "outcome": "Decompose expected squared prediction error into irreducible noise, squared bias, and variance, diagnose underfitting vs. overfitting from learning curves, and design leakage-free validation splits for tabular, grouped, and time-series data.",
          "markdown": true,
          "concepts": [
            {
              "title": "The Bias-Variance Decomposition",
              "text": "**Bias** here is the systematic difference between the average fitted prediction and the true mean response. **Variance** is how much that prediction changes when you train on a different sample. A straight line may miss a curve consistently. A flexible fit may swing with individual noisy points.\n\nSuppose true targets arise from $Y = f(\\mathbf{x}) + \\epsilon$, where $f(\\mathbf{x}) = \\mathbb{E}[Y \\mid \\mathbf{X} = \\mathbf{x}]$ is the true regression function and $\\epsilon$ is zero-mean noise with variance $\\text{Var}(\\epsilon) = \\sigma_\\epsilon^2$. Let $\\hat{f}_{\\mathcal{D}}(\\mathbf{x})$ denote a model trained on a random training sample $\\mathcal{D}$ of size $n$. Taking expectation over both new test noise $\\epsilon$ and random training sets $\\mathcal{D}$, the expected squared prediction error at a test point $\\mathbf{x}$ decomposes into three non-negative terms:\n\n$$\n\\mathbb{E}_{\\mathcal{D}, \\epsilon} \\left[ \\left( Y - \\hat{f}_{\\mathcal{D}}(\\mathbf{x}) \\right)^2 \\right] = \\underbrace{\\sigma_\\epsilon^2}_{\\text{Irreducible Noise}} + \\underbrace{\\left( \\mathbb{E}_{\\mathcal{D}}[\\hat{f}_{\\mathcal{D}}(\\mathbf{x})] - f(\\mathbf{x}) \\right)^2}_{\\text{Bias}^2(\\hat{f}(\\mathbf{x}))} + \\underbrace{\\mathbb{E}_{\\mathcal{D}} \\left[ \\left( \\hat{f}_{\\mathcal{D}}(\\mathbf{x}) - \\mathbb{E}_{\\mathcal{D}}[\\hat{f}_{\\mathcal{D}}(\\mathbf{x})] \\right)^2 \\right]}_{\\text{Variance}(\\hat{f}(\\mathbf{x}))}\n$$\n\n\n* **Irreducible Noise ($\\sigma_\\epsilon^2$):** Fundamental measurement noise or unobserved variables; no model can reduce expected test MSE below $\\sigma_\\epsilon^2$.\n* **Bias$^2$:** Systematic error caused by overly restrictive model assumptions (e.g., fitting a straight line to a quadratic curve). High bias + high training error = **underfitting**.\n* **Variance:** Sensitivity of $\\hat{f}_{\\mathcal{D}}(\\mathbf{x})$ to fluctuations in the specific training sample $\\mathcal{D}$ (e.g., a degree-15 polynomial fitting every noisy point). Low training error + high test error = **overfitting**.\n\n*(Note on Modern Deep Learning: While classical models exhibit a U-shaped test error curve as capacity grows, heavily overparameterized neural networks can enter a \"double descent\" regime when smooth interpolation with implicit minimum-norm bias occurs; however, for tabular and moderate-parameter models, the classical bias-variance tradeoff governs model selection.)*"
            },
            {
              "title": "Validation Protocols and Data Leakage Prevention",
              "text": "**Data leakage** happens when information from evaluation cases or the future helps train or select a model. A final test set can estimate performance only if it stays separate from those choices.\n\nNever tune hyperparameters or select model architectures on the test set; doing so leaks test information into model selection and produces optimistically biased generalization estimates.\n1. **Three-Way Split (Train / Validation / Test):** Partition data into Training (model parameters $\\boldsymbol{\\theta}$), Validation (hyperparameters $\\lambda$, architecture, early stopping), and Test (evaluated **once** at the very end).\n2. **$K$-Fold Cross-Validation:** Partition training data into $K$ equal folds (typically $K = 5$ or $10$). Train $K$ models, each holding out one fold for validation and training on the remaining $K-1$ folds, averaging validation scores across all $K$ folds. Use **Stratified $K$-Fold** for imbalanced classification so every fold preserves class proportions.\n3. **Domain-Specific Splitting Rules (Preventing Leakage):**\n   * **Grouped / Entity Data** (e.g., multiple medical scans per patient, multiple test runs per turbine): Use **Group $K$-Fold** so all records from a given patient/unit appear exclusively in train or exclusively in validation.\n   * **Time-Series / Forecasting Data:** Random shuffling leaks future information into the past. Use **Expanding-Window (Forward-Chaining)** splits where training indices strictly precede validation indices ($t_{\\text{train}} < t_{\\text{val}}$).\n   * **Preprocessing Isolation:** Fit all scalers, imputers, PCA projections, and feature selectors **strictly inside each training fold**, then transform the validation fold using those fitted statistics.\n\n**Numerical Example:** At a fixed test point $x_0$, the true function is $f(x_0) = 10.0$ with noise variance $\\sigma_\\epsilon^2 = 1.5$. Across $1,000$ independent training datasets, Model A produces predictions with mean $\\mathbb{E}[\\hat{f}_A(x_0)] = 8.5$ and variance $0.25$; Model B produces mean $\\mathbb{E}[\\hat{f}_B(x_0)] = 9.8$ and variance $2.80$.\n* **Model A Expected MSE:** $1.5 + (8.5 - 10.0)^2 + 0.25 = 1.5 + 2.25 + 0.25 = 4.00$ (high bias, low variance).\n* **Model B Expected MSE:** $1.5 + (9.8 - 10.0)^2 + 2.80 = 1.5 + 0.04 + 2.80 = 4.34$ (low bias, high variance).\nDespite having almost zero bias, Model B has worse expected generalization error than Model A due to excessive variance."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Computing dataset-wide mean and standard deviation ($\\mu, \\sigma$) across all $n$ samples to standardize features *before* running $K$-fold cross-validation is harmless because it doesn't touch the target labels $y$.\n  * *Correction:* This is **feature distribution leakage**. Knowing the exact mean and variance of the validation fold can make validation error look lower than it is (especially with outlier-sensitive scaling or feature selection). All preprocessing transformations must be encapsulated inside a pipeline fitted solely on the training split."
            }
          ],
          "lab": "lab-polynomial-bias-variance",
          "labPrompt": "Compare a degree-1 model with a more flexible polynomial on the same noisy data. Raise the training sample size and inspect the gap between training and test error.",
          "questions": [
            {
              "prompt": "An estimator has squared bias 0.09 V², prediction variance 0.22 V² and irreducible sensor noise standard deviation 0.40 V. What test mean squared error does the bias–variance decomposition predict?",
              "answer": "The noise variance is $(0.40\\,\\mathrm V)^2=0.16\\,\\mathrm V^2$. Adding all three contributions gives $0.16+0.09+0.22=0.47\\,\\mathrm V^2$."
            },
            {
              "prompt": "An estimator has squared bias 0.09 V² and prediction variance 0.22 V². Which of these reducible error sources should an engineer prioritize?",
              "answer": "Variance contributes $0.22/(0.09+0.22)\\approx 71\\%$ of the reducible error. Consider options that reduce variance, such as regularization, a smaller model or more training samples."
            },
            {
              "prompt": "A bearing-failure model trains on 50 pumps with 1,000 hourly readings each. Random row-level cross-validation reports 99.4% accuracy but a new pump reaches 68%. How can pump identity inflate the validation score?",
              "answer": "Readings from the same pump appear on both sides of a row split. The model may recognize pump-specific baseline signals that are unavailable for a genuinely new pump."
            },
            {
              "prompt": "A bearing-failure model predicts events within 24 hours from hourly readings. How can a random row split make closely spaced examples an unreliable test?",
              "answer": "Successive readings from one pump are correlated and their prediction horizons can overlap. Placing neighboring rows in training and validation makes validation unlike a fresh set of pump histories."
            },
            {
              "prompt": "A bearing-failure model must generalize to unseen pumps. What cross-validation protocol should replace a random split of 50,000 hourly readings from 50 pumps?",
              "answer": "Use grouped five-fold validation by pump ID, with 40 training pumps and 10 unseen validation pumps per fold. Construct each feature window from data available at prediction time and fit preprocessing using only the training pumps."
            }
          ],
          "sources": [
            {
              "label": "Hastie, T., Tibshirani, R., & Friedman, J. (2009). The Elements of Statistical Learning (2nd ed.). Springer, Chapter 7.3 (The Bias-Variance Decomposition) & Chapter 7.10 (Cross-Validation).",
              "url": "https://hastie.su.domains/ElemStatLearn/"
            },
            {
              "label": "Kaufman, S., Rosset, S., Perlich, C., & Stitelman, O. (2012). Leakage in Data Mining: Formulation, Detection, and Avoidance. ACM Transactions on Knowledge Discovery from Data (TKDD), 6(4), Article 15, 1–21."
            }
          ]
        }
      ]
    }
  ]
};
