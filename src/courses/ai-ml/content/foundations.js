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
              "text": "In machine learning, a single data observation with $d$ numerical features (e.g., temperature in $\\text{K}$, pressure in $\\text{Pa}$, vibration frequency in $\\text{Hz}$) is represented as a column vector $\\mathbf{x} \\in \\mathbb{R}^d$. A dataset of $n$ observations is stacked into a **design matrix** $\\mathbf{X} \\in \\mathbb{R}^{n \\times d}$, where row $i$ corresponds to observation $\\mathbf{x}_i^\\top$ and column $j$ corresponds to feature $j$ across all samples.\n\nTo take the **dot product** (or Euclidean inner product) of two lists, multiply matching entries and add the results. For (3, 0) and (2, 1) that is 3 × 2 + 0 × 1 = 6. It also equals the two lengths multiplied together, times the cosine of the angle between the arrows. For two vectors $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^d$:\n\n$$\n\\langle \\mathbf{u}, \\mathbf{v} \\rangle = \\mathbf{u}^\\top \\mathbf{v} = \\sum_{j=1}^d u_j v_j = \\|\\mathbf{u}\\|_2 \\|\\mathbf{v}\\|_2 \\cos\\theta\n$$\n\nwhere $\\|\\mathbf{u}\\|_2 = \\sqrt{\\sum_{j=1}^d u_j^2}$ is the **$L_2$ (Euclidean) norm** (units match the underlying vector components, or dimensionless if standardized) and $\\theta \\in [0, \\pi]\\,\\text{rad}$ is the angle between the vectors. Dividing by the norms yields **cosine similarity**, $\\cos\\theta \\in [-1, 1]$, which measures directional alignment independent of magnitude."
            },
            {
              "title": "Matrix Decompositions and Rank",
              "text": "Multiplying by a table of weights turns one list of numbers into another. A linear layer or projection maps an input vector $\\mathbf{x} \\in \\mathbb{R}^d$ to $\\mathbf{y} = \\mathbf{W}\\mathbf{x} \\in \\mathbb{R}^m$ via a weight matrix $\\mathbf{W} \\in \\mathbb{R}^{m \\times d}$. The **rank** of $\\mathbf{W}$, denoted $\\text{rank}(\\mathbf{W}) \\le \\min(m, d)$, is the dimension of the column space (the span of its columns).\n\nEvery table of numbers can be split into three simple steps, read from right to left. Turn the input, stretch it along separate directions, then turn it again. This is the **singular value decomposition** (SVD) of a matrix $\\mathbf{A} \\in \\mathbb{R}^{m \\times d}$:\n\n$$\n\\mathbf{A} = \\mathbf{U} \\mathbf{\\Sigma} \\mathbf{V}^\\top\n$$\n\nwhere:\n* $\\mathbf{U} \\in \\mathbb{R}^{m \\times m}$ is an orthogonal matrix ($\\mathbf{U}^\\top \\mathbf{U} = \\mathbf{I}_m$) whose columns $\\mathbf{u}_k$ are the **left singular vectors**.\n* $\\mathbf{\\Sigma} \\in \\mathbb{R}^{m \\times d}$ is a rectangular diagonal matrix containing non-negative **singular values** $\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0$ on its main diagonal, where $r = \\text{rank}(\\mathbf{A})$.\n* $\\mathbf{V} \\in \\mathbb{R}^{d \\times d}$ is an orthogonal matrix ($\\mathbf{V}^\\top \\mathbf{V} = \\mathbf{I}_d$) whose columns $\\mathbf{v}_k$ are the **right singular vectors**.\n\nTo compress the table, keep the directions with the largest stretches and drop the rest. The **Eckart–Young–Mirsky theorem** says that no other table of the same rank does better. The optimal rank-$k$ approximation $\\mathbf{A}_k$ ($k < r$) that minimizes the Frobenius norm $\\|\\mathbf{A} - \\mathbf{A}_k\\|_F = \\sqrt{\\sum_{i,j} (A_{ij} - A_{k,ij})^2}$ is obtained by truncating the SVD to the top $k$ singular values:\n\n$$\n\\mathbf{A}_k = \\sum_{i=1}^k \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top\n$$\n\nThe error is the length of what was dropped. With stretches 3 and 1, dropping the second leaves an error of 1. In general, $\\|\\mathbf{A} - \\mathbf{A}_k\\|_F = \\sqrt{\\sum_{i=k+1}^r \\sigma_i^2}$. This low-rank factorization underpins Principal Component Analysis ([Principal Component Analysis and Manifold Learning](#course/ai-ml/classical-unsup-dimred)) and Low-Rank Adaptation ([Parameter-Efficient Fine-Tuning: LoRA, QLoRA, and Instruction Tuning](#course/ai-ml/genai-aa-peft))."
            },
            {
              "title": "Matrix Calculus and Automatic Differentiation",
              "text": "Training ML models requires minimizing a scalar loss function $\\mathcal{L}(\\boldsymbol{\\theta}) \\in \\mathbb{R}$ with respect to a parameter vector $\\boldsymbol{\\theta} \\in \\mathbb{R}^p$. The **gradient** $\\nabla_{\\boldsymbol{\\theta}} \\mathcal{L} \\in \\mathbb{R}^p$ is the column vector of partial derivatives:\n\n$$\n\\nabla_{\\boldsymbol{\\theta}} \\mathcal{L} = \\begin{bmatrix} \\frac{\\partial \\mathcal{L}}{\\partial \\theta_1} & \\frac{\\partial \\mathcal{L}}{\\partial \\theta_2} & \\cdots & \\frac{\\partial \\mathcal{L}}{\\partial \\theta_p} \\end{bmatrix}^\\top\n$$\n\nSome functions return several numbers. Their slopes form a table with one row per output and one column per input. With 2 outputs and 3 inputs it has 6 slopes. For a function $\\mathbf{f}: \\mathbb{R}^d \\to \\mathbb{R}^m$, the **Jacobian matrix** $\\mathbf{J}_{\\mathbf{f}}(\\mathbf{x}) \\in \\mathbb{R}^{m \\times d}$ contains all first-order partial derivatives:\n\n$$\n\\left[\\mathbf{J}_{\\mathbf{f}}(\\mathbf{x})\\right]_{ij} = \\frac{\\partial f_i(\\mathbf{x})}{\\partial x_j}\n$$\n\n\nTo compute gradients of complex compositions $\\mathcal{L} = f_L(f_{L-1}(\\dots f_1(\\boldsymbol{\\theta})\\dots))$ without symbolic expression swell or numerical truncation error, ML frameworks use **reverse-mode automatic differentiation (autograd)**:\n1. **Forward Pass:** Evaluate intermediate variables $v_1, v_2, \\dots, v_K = \\mathcal{L}$ along a Directed Acyclic Graph (DAG), caching intermediate values needed for local derivatives.\n2. **Reverse Pass:** Initialize the adjoint $\\bar{v}_K = \\frac{\\partial \\mathcal{L}}{\\partial v_K} = 1$. Traverse the DAG in reverse topological order, working out each adjoint $\\bar{v}_i = \\frac{\\partial \\mathcal{L}}{\\partial v_i}$, which is how much the loss changes when that value changes a little. When a value is used in several places, multiply along each path and add the paths:\n\n$$\n\\bar{v}_i = \\sum_{j \\in \\text{parents}(i)} \\bar{v}_j \\frac{\\partial v_j}{\\partial v_i}\n$$\n\nwhere $\\text{parents}(i)$ denotes nodes $v_j$ that directly consume $v_i$ as an input.\n\n**Numerical Example:** Consider $f(\\theta_1, \\theta_2) = \\ln(\\theta_1 \\theta_2) + \\sin(\\theta_1)$ evaluated at $(\\theta_1, \\theta_2) = (2.0, 0.5)$.\n* *Forward pass:*\n  * $v_1 = \\theta_1 = 2.0$, $v_2 = \\theta_2 = 0.5$\n  * $v_3 = v_1 v_2 = 2.0 \\times 0.5 = 1.0$\n  * $v_4 = \\ln(v_3) = \\ln(1.0) = 0.0$\n  * $v_5 = \\sin(v_1) = \\sin(2.0) \\approx 0.9093$\n  * $v_6 = v_4 + v_5 = 0.9093$\n* *Reverse pass:*\n  * $\\bar{v}_6 = 1.0$\n  * $\\bar{v}_5 = \\bar{v}_6 \\frac{\\partial v_6}{\\partial v_5} = 1.0 \\times 1 = 1.0$\n  * $\\bar{v}_4 = \\bar{v}_6 \\frac{\\partial v_6}{\\partial v_4} = 1.0 \\times 1 = 1.0$\n  * $\\bar{v}_3 = \\bar{v}_4 \\frac{\\partial \\ln(v_3)}{\\partial v_3} = 1.0 \\times \\frac{1}{v_3} = \\frac{1}{1.0} = 1.0$\n  * $\\bar{v}_2 = \\bar{v}_3 \\frac{\\partial (v_1 v_2)}{\\partial v_2} = 1.0 \\times v_1 = 2.0 \\implies \\frac{\\partial f}{\\partial \\theta_2} = 2.0$\n  * $\\bar{v}_1 = \\bar{v}_3 \\frac{\\partial (v_1 v_2)}{\\partial v_1} + \\bar{v}_5 \\frac{\\partial \\sin(v_1)}{\\partial v_1} = (1.0 \\times 0.5) + (1.0 \\times \\cos(2.0)) = 0.5 - 0.4161 = 0.0839 \\implies \\frac{\\partial f}{\\partial \\theta_1} \\approx 0.0839$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Automatic differentiation is the same as finite-difference numerical differentiation ($\\frac{f(\\theta + \\epsilon) - f(\\theta)}{\\epsilon}$) or symbolic algebra.\n  * *Correction:* Finite differences suffer from catastrophic cancellation and floating-point truncation error ($O(\\epsilon)$ or $O(\\epsilon^2)$) and require $p+1$ forward passes for $p$ parameters. Symbolic differentiation can expand expressions substantially when intermediate results are repeated. Reverse-mode autograd computes exact derivatives (up to machine precision) for *all* $p$ parameters in a **single** forward and reverse pass. The cost is a small fixed multiple of the forward pass, however many parameters there are."
            }
          ],
          "lab": "lab-svd-compression",
          "labPrompt": "Start with noise at zero and one pattern kept.",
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
              "text": "Let $X$ be a random variable taking values in a discrete alphabet $\\mathcal{X}$ with probability mass function (PMF) $P(X = x)$ or in $\\mathbb{R}^d$ with probability density function (PDF) $p(\\mathbf{x})$.\n* **Bayes' Theorem:** Start with a belief, multiply it by how well it explains the data, then rescale so the beliefs add up to one. For parameters $\\boldsymbol{\\theta}$ and observed data $\\mathcal{D}$:\n  \n  $$\n  p(\\boldsymbol{\\theta} \\mid \\mathcal{D}) = \\frac{p(\\mathcal{D} \\mid \\boldsymbol{\\theta})\\, p(\\boldsymbol{\\theta})}{p(\\mathcal{D})} = \\frac{p(\\mathcal{D} \\mid \\boldsymbol{\\theta})\\, p(\\boldsymbol{\\theta})}{\\int p(\\mathcal{D} \\mid \\boldsymbol{\\theta}')\\, p(\\boldsymbol{\\theta}')\\, d\\boldsymbol{\\theta}'}\n  $$\n  \n  where $p(\\boldsymbol{\\theta})$ is the **prior**, $p(\\mathcal{D} \\mid \\boldsymbol{\\theta})$ is the **likelihood**, $p(\\boldsymbol{\\theta} \\mid \\mathcal{D})$ is the **posterior**, and $p(\\mathcal{D})$ is the **marginal likelihood (evidence)**.\n* **Bernoulli Distribution** ($X \\sim \\text{Bern}(\\mu)$, $\\mu \\in [0, 1]$): Models binary outcomes $x \\in \\{0, 1\\}$ (e.g., component failure vs. survival). If a sensor trips with probability 0.75, the average outcome is 0.75 and the variance is 0.75 × 0.25 = 0.1875:\n  \n  $$\n  P(X = x \\mid \\mu) = \\mu^x (1 - \\mu)^{1 - x}, \\quad \\mathbb{E}[X] = \\mu, \\quad \\text{Var}(X) = \\mu(1 - \\mu)\n  $$\n  \n* **Categorical Distribution** ($X \\sim \\text{Cat}(\\boldsymbol{\\pi})$, $\\pi_k \\ge 0$, $\\sum_{k=1}^K \\pi_k = 1$): Generalizes Bernoulli to $K$ mutually exclusive classes:\n  \n  $$\n  P(X = k \\mid \\boldsymbol{\\pi}) = \\pi_k\n  $$\n  \n* **Multivariate Gaussian (Normal) Distribution** is the bell curve extended to several measurements at once. The mean sets its centre, and the covariance matrix sets its width and tilt ($\\mathbf{x} \\sim \\mathcal{N}(\\boldsymbol{\\mu}, \\mathbf{\\Sigma})$): Parameterized by mean vector $\\boldsymbol{\\mu} \\in \\mathbb{R}^d$ and symmetric positive-definite covariance matrix $\\mathbf{\\Sigma} \\in \\mathbb{R}^{d \\times d}$:\n  \n  $$\n  p(\\mathbf{x} \\mid \\boldsymbol{\\mu}, \\mathbf{\\Sigma}) = \\frac{1}{(2\\pi)^{d/2} |\\mathbf{\\Sigma}|^{1/2}} \\exp\\left( -\\frac{1}{2} (\\mathbf{x} - \\boldsymbol{\\mu})^\\top \\mathbf{\\Sigma}^{-1} (\\mathbf{x} - \\boldsymbol{\\mu}) \\right)\n  $$"
            },
            {
              "title": "Information Theory: Entropy, Cross-Entropy, and KL Divergence",
              "text": "For a discrete distribution $P$ over $\\mathcal{X}$, **Shannon Entropy** $H(P)$ measures the average uncertainty (or minimum expected code length in nats, using natural logarithm $\\ln$, or bits, using $\\log_2$):\n\n$$\nH(P) = -\\sum_{x \\in \\mathcal{X}} P(x) \\ln P(x) = \\mathbb{E}_{x \\sim P}[-\\ln P(x)]\n$$\n\nwith the convention $0 \\ln 0 = 0$.\n\nWhen true data follows $P$ but we encode or predict using an approximate model distribution $Q$, the expected coding cost is the **Cross-Entropy** $H(P, Q)$:\n\n$$\nH(P, Q) = -\\sum_{x \\in \\mathcal{X}} P(x) \\ln Q(x)\n$$\n\nThe excess cost incurred by using $Q$ instead of the true distribution $P$ is the **Kullback–Leibler (KL) Divergence** (relative entropy):\n\n$$\nD_{\\text{KL}}(P \\,\\|\\, Q) = H(P, Q) - H(P) = \\sum_{x \\in \\mathcal{X}} P(x) \\ln \\frac{P(x)}{Q(x)}\n$$\n\nBy **Gibbs' inequality**, $D_{\\text{KL}}(P \\,\\|\\, Q) \\ge 0$ for all $P, Q$, with equality $D_{\\text{KL}}(P \\,\\|\\, Q) = 0$ if and only if $P = Q$ almost everywhere. Crucially, KL divergence is **asymmetric**: $D_{\\text{KL}}(P \\,\\|\\, Q) \\ne D_{\\text{KL}}(Q \\,\\|\\, P)$.\nA **mode** is a peak of a distribution. The two directions treat a distribution with several peaks differently:\n* **Forward KL** $D_{\\text{KL}}(P \\,\\|\\, Q)$ penalizes $Q(x) \\to 0$ wherever $P(x) > 0$, forcing $Q$ to cover all modes of $P$ (*zero-avoiding / mass-covering*).\n* **Reverse KL** $D_{\\text{KL}}(Q \\,\\|\\, P)$ penalizes $Q(x) > 0$ wherever $P(x) \\approx 0$, causing $Q$ to lock onto a single mode of $P$ (*zero-forcing / mode-seeking*)."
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
          "labPrompt": "Start with the four trial runs. Move the forecast until the red part disappears, and compare that value with the share of trips. Then open Two peaks and try to fit one bell to them. Switch between averaging over the truth and over the model, and see which fit each one prefers.",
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
              "text": "**Empirical risk minimization** means choosing the rule with the lowest average loss on the training examples. A loss is a score for how far a prediction misses its target. For a temperature estimate, a larger error raises the squared loss more sharply.\n\nTake three readings with inputs 1, 2 and 3 and targets 2, 3 and 7. Try the rule “multiply the input by 2”. It predicts 2, 4 and 6, so it misses by 0, 1 and 1. The squared misses are 0, 1 and 1, and their average is 0.67. Now try “multiply by 1”. It misses by 1, 1 and 4, and the average squared miss rises to 6. On these readings the first rule is far better.\n\nWhat we really want is a rule that works on readings we have not seen yet. The average loss over every reading the world could produce is the **expected risk**. The formula below says exactly that. The symbol $\\mathbb{E}$ means “the average over”, $h_{\\boldsymbol{\\theta}}$ is the rule with settings $\\boldsymbol{\\theta}$, and $\\mathcal{H}$ is the collection of rules we are willing to consider. We assume the $n$ training examples $\\mathcal{D} = \\{(\\mathbf{x}_i, y_i)\\}_{i=1}^n$ are independent draws from one unchanging source $P(\\mathbf{X}, Y)$:\n\n$$\nR(h_{\\boldsymbol{\\theta}}) = \\mathbb{E}_{(\\mathbf{x}, y) \\sim P} \\left[ \\ell(h_{\\boldsymbol{\\theta}}(\\mathbf{x}), y) \\right]\n$$\n\nwhere $\\ell(\\hat{y}, y) \\ge 0$ is the **loss function**, the score for one miss.\n\nWe cannot measure every possible reading, so we use the average over the $n$ examples we have. This is the **empirical risk**, the same calculation that gave 0.67 and 6 above:\n\n$$\n\\hat{R}_n(h_{\\boldsymbol{\\theta}}) = \\frac{1}{n} \\sum_{i=1}^n \\ell(h_{\\boldsymbol{\\theta}}(\\mathbf{x}_i), y_i)\n$$\n\nA very flexible rule can score close to zero by memorising accidents in the training examples. To discourage that, add a charge $\\Omega(\\boldsymbol{\\theta})$ for complicated settings. The number $\\lambda \\ge 0$ sets how much the charge counts. With $\\lambda = 0$ it is ignored. The person training the model chooses $\\lambda$, so it is called a **hyperparameter**. Adding such a charge is known as **structural risk minimization**. In the formula, $\\arg\\min$ means “the settings that make this smallest”:\n\n$$\n\\hat{\\boldsymbol{\\theta}} = \\arg\\min_{\\boldsymbol{\\theta}} \\left[ \\frac{1}{n} \\sum_{i=1}^n \\ell(h_{\\boldsymbol{\\theta}}(\\mathbf{x}_i), y_i) + \\lambda \\Omega(\\boldsymbol{\\theta}) \\right]\n$$"
            },
            {
              "title": "Ordinary Least Squares (OLS) and Normal Equations",
              "text": "**Ordinary least squares** (OLS) picks the weights with the smallest total squared miss. Imagine plotting that total against the weight. The curve is a bowl, and its lowest point is where it is flat.\n\nWith one input and no starting offset, the lowest point has a short recipe. Multiply each input by its target and add up the results. Then divide by the sum of the squared inputs. For readings (1, 3) and (2, 5) that is (3 + 10) / (1 + 4) = 2.6. The rest of this section is the same recipe for many inputs at once.\n\nA linear model multiplies each input by a weight and adds the results, $h_{\\mathbf{w}}(\\mathbf{x}) = \\mathbf{w}^\\top \\mathbf{x}$. We put a constant $1$ at the front of $\\mathbf{x}$ so that the first weight $w_0$ can act as the starting offset, or **intercept**. Put the $n$ readings in the rows of a table $\\mathbf{X}$ with $d+1$ columns, and the targets in a list $\\mathbf{y}$. The quantity to make small is half the average squared miss. The half has no effect on the best weights and makes the next step tidier:\n\n$$\n\\mathcal{L}_{\\text{OLS}}(\\mathbf{w}) = \\frac{1}{2n} \\|\\mathbf{X}\\mathbf{w} - \\mathbf{y}\\|_2^2 = \\frac{1}{2n} (\\mathbf{X}\\mathbf{w} - \\mathbf{y})^\\top (\\mathbf{X}\\mathbf{w} - \\mathbf{y})\n$$\n\nThe **gradient** lists the slope for each weight. At the bottom of the bowl every slope is zero. Setting the gradient to zero gives the **normal equations** on the right:\n\n$$\n\\nabla_{\\mathbf{w}} \\mathcal{L}_{\\text{OLS}}(\\mathbf{w}) = \\frac{1}{n} \\mathbf{X}^\\top (\\mathbf{X}\\mathbf{w} - \\mathbf{y}) = \\mathbf{0} \\implies \\mathbf{X}^\\top \\mathbf{X} \\mathbf{w} = \\mathbf{X}^\\top \\mathbf{y}\n$$\n\nThe table $\\mathbf{X}^\\top \\mathbf{X}$ is called the **Gram matrix**. It holds the dot product of every pair of input columns, so it plays the part of “the sum of the squared inputs” in the recipe. $\\mathbf{X}^\\top \\mathbf{y}$ plays the part of “input times target, added up”.\n\nWe can divide by the Gram matrix, that is, use its inverse, only when no input column can be built from the others. This condition is called full column rank, $\\text{rank}(\\mathbf{X}) = d + 1$. It makes the Gram matrix symmetric, positive definite and invertible. The best weights then come from one direct calculation, called a **closed-form solution**:\n\n$$\n\\hat{\\mathbf{w}}_{\\text{OLS}} = (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{X}^\\top \\mathbf{y}\n$$\n\nThere is also a picture of this. The model can only reach predictions that are weighted sums of its input columns. The best prediction is the reachable point closest to the targets, so the leftover miss meets the reachable set at a right angle. In symbols, $\\hat{\\mathbf{y}} = \\mathbf{X}\\hat{\\mathbf{w}}_{\\text{OLS}} = \\mathbf{P}_{\\mathbf{X}} \\mathbf{y}$ is the orthogonal projection of $\\mathbf{y}$ onto the column space of $\\mathbf{X}$, meaning the residual vector $\\mathbf{r} = \\mathbf{y} - \\hat{\\mathbf{y}}$ is orthogonal to every feature column ($\\mathbf{X}^\\top \\mathbf{r} = \\mathbf{0}$)."
            },
            {
              "title": "Ridge (\\(L_2\\)) vs. Lasso (\\(L_1\\)) Regularization",
              "text": "**Regularization** adds a cost for using large or numerous weights. Two useful costs are the sum of the squared weights and the sum of their absolute values. They change which fit has the best score.\n\nSuppose the best weights without a penalty are 2.0 and 0.3. In the simple case where the two inputs are unrelated and equally scaled, a penalty of 0.5 does this:\n\n| Method | First weight | Second weight | What it did |\n| --- | --- | --- | --- |\n| No penalty | 2.0 | 0.3 | |\n| Ridge | 1.33 | 0.20 | Divided both by 1.5 |\n| Lasso | 1.5 | 0 | Took 0.5 off each, stopping at zero |\n\nRidge shrinks everything a little. Lasso can remove an input completely.\n\nA penalty helps most when two inputs carry nearly the same information, which is called **multicollinearity**. If vibration and load always rise together, many pairs of weights fit almost equally well, and a little noise can swing the answer from one pair to another. The same happens when there are more inputs than readings, $d > n$. In matrix terms, $\\mathbf{X}$ barely stretches some direction (its smallest singular value $\\sigma_{\\min}(\\mathbf{X})$ is close to zero), and dividing by that small number magnifies the noise.\n\n1. **Ridge Regression ($L_2$ Penalty):** Adds $\\lambda \\|\\mathbf{w}\\|_2^2$ (excluding the intercept $w_0$ from penalization):\n   \n   $$\n   \\mathcal{L}_{\\text{Ridge}}(\\mathbf{w}) = \\frac{1}{2n} \\|\\mathbf{X}\\mathbf{w} - \\mathbf{y}\\|_2^2 + \\frac{\\lambda}{2} \\|\\mathbf{w}_{1:d}\\|_2^2\n   $$\n   \n   Setting the gradient to zero yields the closed-form solution:\n   \n   $$\n   \\hat{\\mathbf{w}}_{\\text{Ridge}} = (\\mathbf{X}^\\top \\mathbf{X} + n\\lambda \\tilde{\\mathbf{I}})^{-1} \\mathbf{X}^\\top \\mathbf{y}\n   $$\n   \n   where $\\tilde{\\mathbf{I}} = \\operatorname{diag}(0, 1, \\dots, 1)$ leaves the intercept alone. In the one-input recipe this adds $n\\lambda$ to the bottom of the division. For readings (1, 3) and (2, 5) with $\\lambda = 1$, the weight becomes 13 / (5 + 2) = 1.86 instead of 2.6.\n\n   With many inputs, think of the **eigenvalues** of $\\mathbf{X}^\\top \\mathbf{X}$ as the amounts it stretches its own special directions. An amount near zero is the dangerous one. When the intercept is left out by centring the data first, ridge adds $n\\lambda$ to every eigenvalue, so none can be zero and the inverse always exists. It also lowers the **condition number**, the largest amount divided by the smallest.\n\n2. **Lasso Regression ($L_1$ Penalty):** Adds $\\lambda \\|\\mathbf{w}_{1:d}\\|_1 = \\lambda \\sum_{j=1}^d |w_j|$:\n   \n   $$\n   \\mathcal{L}_{\\text{Lasso}}(\\mathbf{w}) = \\frac{1}{2n} \\|\\mathbf{X}\\mathbf{w} - \\mathbf{y}\\|_2^2 + \\lambda \\|\\mathbf{w}_{1:d}\\|_1\n   $$\n   \n   The absolute value $|w_j|$ has a sharp corner at zero, where its slope can be anything from −1 to 1. That corner rules out a single matrix formula like the one for ridge, so Lasso is solved in small repeated steps (coordinate descent or proximal gradient methods).\n\n   The corner is also what makes Lasso useful. With two weights, all the pairs with the same $L_1$ penalty form a diamond, $\\{\\mathbf{w} : \\|\\mathbf{w}\\|_1 \\le t\\}$, and its corners lie on the axes. Rings of equal loss often touch the diamond first at a corner, where one weight is **exactly zero**. The model has then dropped that input by itself.\n\n**Check the table with the formulas:** Unrelated, equally scaled inputs mean $\\mathbf{X}^\\top \\mathbf{X} = n\\mathbf{I}_2$ , and the estimate without a penalty is $\\hat{\\mathbf{w}}_{\\text{OLS}} = [2.0, 0.3]^\\top$. With penalty parameter $\\lambda = 0.5$:\n* **Ridge ($L_2$):** $\\hat{w}_{\\text{Ridge}, j} = \\frac{\\hat{w}_{\\text{OLS}, j}}{1 + \\lambda} \\implies \\hat{w}_{\\text{Ridge}, 1} = \\frac{2.0}{1.5} \\approx 1.333$, $\\hat{w}_{\\text{Ridge}, 2} = \\frac{0.3}{1.5} = 0.200$. Both weights shrink proportionally; neither becomes zero.\n* **Lasso ($L_1$):** Soft-thresholding gives $\\hat{w}_{\\text{Lasso}, j} = \\operatorname{sign}(\\hat{w}_{\\text{OLS}, j}) \\max(0, |\\hat{w}_{\\text{OLS}, j}| - \\lambda) \\implies \\hat{w}_{\\text{Lasso}, 1} = 2.0 - 0.5 = 1.500$, $\\hat{w}_{\\text{Lasso}, 2} = \\max(0, 0.3 - 0.5) = 0.000$. The weak feature is eliminated completely."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Regularization penalties can be applied directly to raw features measured in different physical units (e.g., pressure in $\\text{Pa} \\sim 10^5$ vs. temperature in $^{\\circ}\\text{C} \\sim 10^1$).\n  * *Correction:* Because $L_1$ and $L_2$ penalties treat all $w_j$ equally, the units decide who pays. A length that needs a weight of 3 per metre needs only 0.003 per millimetre, so the same input is charged far more when it is recorded in metres. Always standardize features ($z_j = \\frac{x_j - \\mu_j}{\\sigma_j}$) using training-set statistics before applying regularized regression."
            }
          ],
          "lab": "lab-ridge-collinearity",
          "labPrompt": "The two inputs start almost identical, and the small violet dots are the same fit on new samples. Lower the correlation and watch the long valley of good fits close up. Put it back to 0.98, then add a small penalty. Which penalty gives the lowest held-out error, and how far have the weights moved from the true ones?",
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
              "text": "A **logit** is the raw score a model gives a class. The **sigmoid** converts a binary logit into a number between zero and one. The **softmax** converts several scores into probabilities that sum to one. In the notation \\(P(Y = k \\mid \\mathbf{x})\\), the probability is for class \\(k\\) given inputs \\(\\mathbf{x}\\).\n\nStart with two outcomes, healthy (0) and faulty (1). The model adds up its weighted inputs to get a score, $z = \\mathbf{w}^\\top \\mathbf{x} + b$, which can be any number. A score of 0 becomes a probability of 0.5. A score of 1.386 becomes 1 / (1 + 0.25) = 0.8, because $e^{-1.386}$ is 0.25. A score of −1.386 becomes 0.2. The formula for that squeeze is the **logistic sigmoid function**:\n\n$$\n\\sigma(z) = \\frac{1}{1 + e^{-z}} = \\frac{e^z}{1 + e^z}\n$$\n\nYou can also go backwards. A probability of 0.8 means odds of 0.8 to 0.2, or 4 to 1. The natural logarithm of 4 is 1.386, the score we started with. So the logit is the **log-odds**:\n\n$$\nz = \\ln \\left( \\frac{\\hat{p}}{1 - \\hat{p}} \\right)\n$$\n\nThe slope of the curve tells you how much the probability moves when the score moves a little. It is the probability times what is left over. At a probability of 0.5 the slope is 0.25, its steepest. At 0.8 it is 0.8 × 0.2 = 0.16. Near 0 or 1 it is almost flat:\n\n$$\n\\frac{d\\sigma(z)}{dz} = \\sigma(z)(1 - \\sigma(z))\n$$\n\n\nWith more than two classes, the model gives each class its own score, $\\mathbf{z} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$. **Softmax** raises $e$ to each score, which makes every value positive, and then divides by the total. For two scores of 1 and 0, the values are 2.718 and 1. Their total is 3.718, so the shares are 0.73 and 0.27. For $K$ classes, the share of class $k$ is:\n\n$$\n\\hat{\\pi}_k = \\operatorname{softmax}(\\mathbf{z})_k = \\frac{e^{z_k}}{\\sum_{j=1}^K e^{z_j}} = \\frac{e^{z_k - z_{\\max}}}{\\sum_{j=1}^K e^{z_j - z_{\\max}}}\n$$\n\nThe version on the right first subtracts the largest score, $z_{\\max} = \\max_j z_j$. The shares stay the same, since every value is divided by the same number. It matters in code, because raising $e$ to a large score can exceed what the computer can store. The same idea in a logarithm is called the **log-sum-exp trick**."
            },
            {
              "title": "Binary and Categorical Cross-Entropy Loss",
              "text": "**Cross-entropy**, also called log loss, charges a prediction according to the probability it gave to what really happened. Say a model gives a machine a 0.8 chance of a fault. If the machine fails, the loss is $-\\ln(0.8)$, or 0.22. If it stays healthy, the model gave that only 0.2, and the loss is $-\\ln(0.2)$, or 1.61. One of each averages to 0.92.\n\nIn the formula, the label $y_i$ is 1 for a fault and 0 for no fault. It works as a switch that keeps only the term for what happened. This is maximum likelihood from the probability lesson, applied to yes-or-no outcomes. It is called **binary cross-entropy** (BCE):\n\n$$\n\\mathcal{L}_{\\text{BCE}}(\\mathbf{w}, b) = -\\frac{1}{n} \\sum_{i=1}^n \\left[ y_i \\ln \\hat{p}_i + (1 - y_i) \\ln(1 - \\hat{p}_i) \\right]\n$$\n\nWhy not use mean squared error (MSE), $\\frac{1}{n}\\sum (y_i - \\hat{p}_i)^2$? Its slope includes the slope of the sigmoid, $\\hat{p}_i(1 - \\hat{p}_i)$, which is close to zero when the model is very sure. A model that is sure and wrong would then hardly learn. With log loss that factor cancels. What remains is the predicted probability minus the label. A prediction of 0.8 for a machine that failed gives 0.8 − 1 = −0.2, a gentle push upward. A prediction of 0.02 gives −0.98, a strong one:\n\n$$\n\\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial z_i} = \\hat{p}_i - y_i \\implies \\nabla_{\\mathbf{w}} \\mathcal{L}_{\\text{BCE}} = \\frac{1}{n} \\sum_{i=1}^n (\\hat{p}_i - y_i)\\mathbf{x}_i\n$$\n\nPlotted against the weights and the offset, this loss has a single valley, so downhill steps do not get stuck in a false low point. The word for that shape is **convex**.\n\nWith several classes, write the label as a **one-hot** list, with a 1 for the true class and 0 everywhere else. The loss is again minus the logarithm of the probability given to the true class, and the slope for each score is again its probability minus its label. This is **categorical cross-entropy**:\n\n$$\n\\mathcal{L}_{\\text{CCE}}(\\mathbf{W}, \\mathbf{b}) = -\\frac{1}{n} \\sum_{i=1}^n \\sum_{k=1}^K y_{i,k} \\ln \\hat{\\pi}_{i,k}, \\qquad \\frac{\\partial \\mathcal{L}_{\\text{CCE}}}{\\partial z_{i,k}} = \\hat{\\pi}_{i,k} - y_{i,k}\n$$"
            },
            {
              "title": "Decision Thresholds, Precision/Recall, and Calibration",
              "text": "**Calibration** asks whether events happen as often as the predicted chances say. Among cases with predicted risk near 0.8, look for a failure rate near 0.8. A decision threshold answers a different question: when should the team act on a risk?\n\nA **false positive** (FP) is a false alarm, and a **false negative** (FN) is a missed fault. Say a false alarm costs 1 and a missed fault costs 4. For a machine with a 0.2 chance of a fault, flagging costs 0.8 × 1 = 0.8 on average, and leaving it costs 0.2 × 4 = 0.8. The two balance, so 0.2 is the threshold $\\tau$. Flag anything above it. In general, when correct decisions cost nothing extra, divide the cost of a false alarm by the sum of the two costs:\n\n$$\n\\tau^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + C_{\\text{FN}}}\n$$\n\nNow count the results. In the drawing below, a cut at 0.5 flags five machines, and three of them are faulty. Of the four faulty machines, it finds three. **Precision** is the share of flags that were right, 3/5. **Recall** is the share of faults that were found, 3/4. The **false positive rate** is the share of healthy machines flagged by mistake, 2/6.\n\n* **Precision** $= \\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$; **Recall (True Positive Rate)** $= \\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$; **False Positive Rate** $= \\frac{\\text{FP}}{\\text{FP} + \\text{TN}}$.\n* **AUROC** is the area under the receiver operating characteristic curve. It has a simple meaning. Pick one faulty and one healthy machine at random. AUROC is the chance that the faulty one has the higher score, with a tie counting as half. It does not depend on the threshold.\n* **AUPRC** is the area under the precision-recall curve. It is often more informative when faults are rare. With a defect rate of $0.5\\%$, AUROC can stay above $0.98$ while most flags are false alarms.\n\nA classifier is **well calibrated** when the promised chance matches what happens: $\\mathbb{P}(Y = 1 \\mid \\hat{p} = p) = p$.\n\n**Expected calibration error** (ECE) turns the mismatch into one number. Put predictions with similar chances into the same bin. In each bin, find the gap between the average promise and the observed share. Then average the gaps, giving fuller bins more weight. Suppose five machines were promised 0.2 and one failed, so the gap is 0. Five more were promised 0.8 and three failed, so the gap is 0.2. Each bin holds half the machines, and the ECE is 0.5 × 0 + 0.5 × 0.2 = 0.1. For $n$ predictions in $M$ equal-width bins $B_1, \\dots, B_M$:\n\n$$\n\\text{ECE} = \\sum_{m=1}^M \\frac{|B_m|}{n} \\left| \\bar y(B_m)-\\bar p(B_m) \\right|\n$$\n\nwhere $\\bar y(B_m) = \\frac{1}{|B_m|}\\sum_{i\\in B_m} y_i$ is the observed fraction of positives and $\\bar p(B_m) = \\frac{1}{|B_m|}\\sum_{i\\in B_m} \\hat p_i$ is the mean predicted probability in the bin. Empty bins contribute zero. A variant called top-label ECE looks only at the class the model chose, and compares how often that choice was right with how sure the model was.\n\n**Temperature scaling** is a simple repair for a model that is too sure of itself. Divide every score by one number $T$, chosen on validation data. With $T = 2$, a score of 1.386 becomes 0.693, and the probability drops from 0.80 to 0.67. The order of the machines does not change: $\\hat{\\boldsymbol{\\pi}}_{\\text{cal}} = \\operatorname{softmax}(\\mathbf{z} / T)$.\n\n**Numerical Example:** Suppose a binary classifier outputs logit $z = 1.3863$ for a positive sample ($y = 1$).\n* Predicted probability: $\\hat{p} = \\frac{1}{1 + e^{-1.3863}} = \\frac{1}{1 + 0.2500} = 0.8000$.\n* Sample BCE loss: $\\ell = -\\ln(0.8000) \\approx 0.2231\\,\\text{nats}$.\n* Logit gradient: $\\frac{\\partial \\ell}{\\partial z} = \\hat{p} - y = 0.8000 - 1 = -0.2000$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* A model with $\\text{AUROC} = 0.99$ automatically outputs well-calibrated probabilities.\n  * *Correction:* AUROC depends *only* on the rank ordering of predictions. Multiplying all logits by $10$ leaves AUROC unchanged at $0.99$ while pushing all predicted probabilities toward $0.000$ or $0.999$, destroying calibration and inflating ECE."
            }
          ],
          "lab": "lab-threshold-calibration",
          "labPrompt": "Move the threshold to catch every faulty machine, and count the false alarms that come with it. Then return to 0.5 and raise the temperature. The machines slide towards the middle and keep their order. Watch which numbers change and which stay the same.",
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
              "text": "A **gradient** records how the loss rises when you change each parameter. A gradient step moves in the opposite direction. Stochastic gradient descent estimates that direction from a sample of the training examples.\n\nThe **learning rate** $\\eta$ sets how far each step goes. Suppose the weight is 4, the slope there is 8 and the learning rate is 0.1. The step is 0.1 × 8 = 0.8, so the new weight is 3.2. In symbols, $\\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta \\nabla \\mathcal{L}(\\boldsymbol{\\theta}_t)$.\n\nNow picture a long, narrow valley. Its sides are steep and its floor slopes gently. Say the sides curve 20 times as sharply as the floor, with curvatures 20 and 1. On each step, a learning rate of 0.08 multiplies the distance across the valley by 1 − 0.08 × 20 = −0.6. The minus sign means the step jumps to the other side. The distance along the floor is multiplied by 1 − 0.08 × 1 = 0.92, so progress there is slow. A learning rate above 2 / 20 = 0.1 would make each jump across larger than the last.\n\nThe formal words for this picture are:\n* The **Hessian** $\\mathbf{H}(\\boldsymbol{\\theta}) = \\nabla^2_{\\boldsymbol{\\theta}} \\mathcal{L}(\\boldsymbol{\\theta})$ is the table of curvatures. Its eigenvalues $\\lambda_i$ are the curvatures along the valley's own directions, 20 and 1 here.\n* A loss is **convex** if no direction ever curves downwards ($\\mathbf{H} \\succeq 0$ everywhere). Any low point is then a lowest point.\n* If every curvature lies between a smallest value $\\mu > 0$ and a largest value $L$, the loss is **$\\mu$-strongly convex** and **$L$-smooth**.\n* The **condition number** $\\kappa = L / \\mu$ compares the two, and here it is 20. When $\\kappa$ is close to 1 the valley is a round bowl and downhill points almost straight at the bottom. When it is large, the valley is long and narrow.\n* Gradient descent needs $\\eta < 2 / L$ to stay stable. The steepest direction sets this limit, and progress along the gentlest one then slows roughly in proportion to $1/\\kappa$.\n\nThere is a second cost. Evaluating the full-batch gradient $\\nabla \\mathcal{L}(\\boldsymbol{\\theta}) = \\frac{1}{n} \\sum_{i=1}^n \\nabla \\ell_i(\\boldsymbol{\\theta})$ means looking at every example before taking a single step. With a million examples that is slow. **Mini-batch stochastic gradient descent** (SGD) looks at a small random handful instead, perhaps 32, and uses their average slope. The direction is rougher, but each step is far cheaper. At step $t$, with a batch $\\mathcal{B}_t$ of $B$ examples:\n\n$$\n\\mathbf{g}_t = \\frac{1}{B} \\sum_{i \\in \\mathcal{B}_t} \\nabla_{\\boldsymbol{\\theta}} \\ell(h_{\\boldsymbol{\\theta}_t}(\\mathbf{x}_i), y_i), \\qquad \\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta_t \\mathbf{g}_t\n$$\n\nOn average the batch slope equals the full slope, $\\mathbb{E}[\\mathbf{g}_t] = \\nabla \\mathcal{L}(\\boldsymbol{\\theta}_t)$, so it is called **unbiased**. Its variance falls as $1/B$. Four times as many examples cut the typical error in half.\n\nThe remaining noise stops the weights from settling. With a fixed learning rate they keep jittering around the lowest point, and a smaller rate gives a smaller jitter. So the rate $\\eta_t$ is usually lowered during training. **Cosine annealing** lowers it along a smooth curve. The classical Robbins–Monro conditions say how: the steps must add up to an unlimited distance, $\\sum_{t=1}^\\infty \\eta_t = \\infty$, while their squares add up to a finite total, $\\sum_{t=1}^\\infty \\eta_t^2 < \\infty$."
            },
            {
              "title": "Momentum and Adaptive Moment Estimation (Adam / AdamW)",
              "text": "**Momentum** carries some of the recent update direction into the next step. **Adam** also tracks how large recent gradients have been, so different parameters can use different step sizes.\n\n1. **SGD with momentum:** Keep a running total called the velocity, $\\mathbf{v}_t$. At each step, multiply the old total by $\\beta$ (often 0.9) and add the new slope. If the slope is always 1, the total goes 1, 1.9, 2.71 and climbs towards 10, so steps grow. If the slope flips between 1 and −1, the total goes 1, −0.1, 0.91 and stays small:\n   \n   $$\n   \\mathbf{v}_t = \\beta \\mathbf{v}_{t-1} + \\mathbf{g}_t, \\qquad \\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta \\mathbf{v}_t\n   $$\n   \n   In the narrow valley, the bounces from side to side mostly cancel and the steady pull along the floor builds up. On a simple bowl-shaped loss with well-chosen settings, the number of steps needed grows with $\\sqrt{\\kappa}$ instead of $\\kappa$. For $\\kappa = 100$, that is roughly 10 against 100.\n\n2. **Adam (adaptive moment estimation):** Keep two running averages for every weight. One is the average slope, $\\mathbf{m}_t$. The other is the average squared slope, $\\mathbf{u}_t$, which records how large the slopes have been. The step is roughly the first divided by the square root of the second. A weight whose slopes are always 100 and a weight whose slopes are always 1 therefore take steps of the same size. The square $\\mathbf{g}_t^2$ is taken separately for each weight:\n   \n   $$\n   \\mathbf{m}_t = \\beta_1 \\mathbf{m}_{t-1} + (1 - \\beta_1)\\mathbf{g}_t\n   $$\n   \n   \n   $$\n   \\mathbf{u}_t = \\beta_2 \\mathbf{u}_{t-1} + (1 - \\beta_2)\\mathbf{g}_t^2\n   $$\n   \n   Both averages start at zero, so at first they are too small. If the first slope is 0.5, the average after one step is only 0.05. **Bias correction** divides by $1 - 0.9 = 0.1$ and recovers 0.5. The correction fades as $t$ grows:\n   \n   $$\n   \\hat{\\mathbf{m}}_t = \\frac{\\mathbf{m}_t}{1 - \\beta_1^t}, \\qquad \\hat{\\mathbf{u}}_t = \\frac{\\mathbf{u}_t}{1 - \\beta_2^t}\n   $$\n   \n   Then each weight takes its step. The tiny number $\\epsilon$ prevents division by zero:\n   \n   $$\n   \\boldsymbol{\\theta}_{t+1} = \\boldsymbol{\\theta}_t - \\eta \\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{u}}_t} + \\epsilon}\n   $$\n   \n   Standard defaults are $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\epsilon = 10^{-8}$. Dividing by $\\sqrt{\\hat{\\mathbf{u}}_t}$ evens out the steps when some slopes are much larger than others.\n\n   **Weight decay** pulls every weight a little towards zero on each step. **AdamW** applies that pull separately, so it is not divided by the slope size: $\\boldsymbol{\\theta}_{t+1} = (1 - \\eta\\lambda)\\boldsymbol{\\theta}_t - \\eta \\frac{\\hat{\\mathbf{m}}_t}{\\sqrt{\\hat{\\mathbf{u}}_t} + \\epsilon}$.\n\n**Numerical Example (First Step of Adam):** Suppose at step $t = 1$, a scalar parameter $\\theta_0 = 2.0$ receives gradient $g_1 = 0.5$, with $\\eta = 0.1$, $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\epsilon = 10^{-8}$, and $m_0 = u_0 = 0$:\n* $m_1 = 0.9(0) + 0.1(0.5) = 0.05 \\implies \\hat{m}_1 = \\frac{0.05}{1 - 0.9^1} = 0.5$\n* $u_1 = 0.999(0) + 0.001(0.5^2) = 0.00025 \\implies \\hat{u}_1 = \\frac{0.00025}{1 - 0.999^1} = 0.25$\n* $\\theta_1 = 2.0 - 0.1 \\frac{0.5}{\\sqrt{0.25} + 10^{-8}} = 2.0 - 0.1(1.0) = 1.9$.\nOn the first step Adam moves by almost exactly $\\eta$, however large or small $g_1$ is.\n\n**A limit for freak gradients.** One odd batch can give a gradient so large that a single step ruins the model. **Global norm clipping** sets a limit $c$ on the length (the norm) of the whole gradient, all weights together. A longer gradient is multiplied by $c$ divided by its length. With a limit of $5$, the gradient $[6, 8]$ has length $10$, so it is halved to $[3, 4]$. It still points the same way, and gradients within the limit are left alone."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Adding an $L_2$ penalty $\\frac{\\lambda}{2}\\|\\boldsymbol{\\theta}\\|_2^2$ directly to the loss function is identical to decoupled weight decay ($\\boldsymbol{\\theta}_{t+1} \\leftarrow (1 - \\eta\\lambda)\\boldsymbol{\\theta}_t - \\dots$) when using Adam.\n  * *Correction:* This equivalence holds for plain SGD, *not* for Adam. When $L_2$ regularization is added to the loss, the penalty gradient $\\lambda \\boldsymbol{\\theta}_t$ enters $\\mathbf{g}_t$ and gets divided by $\\sqrt{\\hat{\\mathbf{u}}_t}$, shrinking regularization on parameters with large historical gradients. Loshchilov & Hutter (2019) kept the two apart (AdamW) and reported better results on held-out data in their experiments."
            }
          ],
          "lab": "lab-optimizer-ravine",
          "labPrompt": "Press play and let all three run to step 50. Gradient descent stops bouncing early and then creeps along the valley, while momentum builds up speed. Which one ends with the lowest loss? Adam is still far behind, because each of its steps is only about as long as the learning rate. Now raise the rate to 0.3, well past the stability limit shown below the drawing. Which method still arrives?",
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
              "text": "**Bias** here is the systematic difference between the average fitted prediction and the true mean response. **Variance** is how much that prediction changes when you train on a different sample. A straight line may miss a curve consistently. A flexible fit may swing with individual noisy points.\n\nThink of throwing darts. Bias is how far the centre of your throws is from the bullseye. Variance is how widely the throws spread. Either one can cause a miss.\n\nHere is the same idea with numbers. The true answer at one point is 10. Train a stiff model many times, each time on a new sample, and its predictions average 8.5. It is off by 1.5 every time, so its squared bias is 1.5² = 2.25. Its predictions barely change between samples, with a variance of 0.25. The sensor adds noise with a variance of 1.5, which no model can remove. The expected squared error is the sum, 1.5 + 2.25 + 0.25 = 4.\n\nThe formula says the same thing. Each target is the true value plus noise, $Y = f(\\mathbf{x}) + \\epsilon$, where the noise has variance $\\sigma_\\epsilon^2$. $\\hat{f}_{\\mathcal{D}}$ is the model fitted to training sample $\\mathcal{D}$, and $\\mathbb{E}_{\\mathcal{D}}$ is the average over many such samples:\n\n$$\n\\mathbb{E}_{\\mathcal{D}, \\epsilon} \\left[ \\left( Y - \\hat{f}_{\\mathcal{D}}(\\mathbf{x}) \\right)^2 \\right] = \\underbrace{\\sigma_\\epsilon^2}_{\\text{Irreducible Noise}} + \\underbrace{\\left( \\mathbb{E}_{\\mathcal{D}}[\\hat{f}_{\\mathcal{D}}(\\mathbf{x})] - f(\\mathbf{x}) \\right)^2}_{\\text{Bias}^2(\\hat{f}(\\mathbf{x}))} + \\underbrace{\\mathbb{E}_{\\mathcal{D}} \\left[ \\left( \\hat{f}_{\\mathcal{D}}(\\mathbf{x}) - \\mathbb{E}_{\\mathcal{D}}[\\hat{f}_{\\mathcal{D}}(\\mathbf{x})] \\right)^2 \\right]}_{\\text{Variance}(\\hat{f}(\\mathbf{x}))}\n$$\n\n\n* **Irreducible Noise ($\\sigma_\\epsilon^2$):** Fundamental measurement noise or unobserved variables; no model can reduce expected test MSE below $\\sigma_\\epsilon^2$.\n* **Bias$^2$:** Systematic error caused by overly restrictive model assumptions (e.g., fitting a straight line to a quadratic curve). High bias + high training error = **underfitting**.\n* **Variance:** Sensitivity of $\\hat{f}_{\\mathcal{D}}(\\mathbf{x})$ to fluctuations in the specific training sample $\\mathcal{D}$ (e.g., a degree-15 polynomial fitting every noisy point). Low training error + high test error = **overfitting**.\n\n**Numerical Example:** At a fixed test point $x_0$, the true function is $f(x_0) = 10.0$ with noise variance $\\sigma_\\epsilon^2 = 1.5$. Across $1,000$ independent training datasets, Model A produces predictions with mean $\\mathbb{E}[\\hat{f}_A(x_0)] = 8.5$ and variance $0.25$; Model B produces mean $\\mathbb{E}[\\hat{f}_B(x_0)] = 9.8$ and variance $2.80$.\n* **Model A Expected MSE:** $1.5 + (8.5 - 10.0)^2 + 0.25 = 1.5 + 2.25 + 0.25 = 4.00$ (high bias, low variance).\n* **Model B Expected MSE:** $1.5 + (9.8 - 10.0)^2 + 2.80 = 1.5 + 0.04 + 2.80 = 4.34$ (low bias, high variance).\nDespite having almost zero bias, Model B has worse expected generalization error than Model A due to excessive variance.\n\nAs a model becomes more flexible, its bias usually falls and its variance rises, so the error on new data often traces a U shape. There is a known exception. In some models with far more weights than training examples, such as large neural networks, the error can fall again after its peak. This is called **double descent**. For ordinary tables of data and moderate model sizes, the U shape is a sensible guide."
            },
            {
              "title": "Validation Protocols and Data Leakage Prevention",
              "text": "**Data leakage** happens when information from evaluation cases or the future helps train or select a model. A final test set can estimate performance only if it stays separate from those choices.\n\nThink of the test set as a sealed exam paper. If you look at it while deciding what to study, the mark no longer shows what you know. In the same way, choosing settings by their test score makes that score look better than future results will be.\n1. **Three-Way Split (Train / Validation / Test):** Partition data into Training (model parameters $\\boldsymbol{\\theta}$), Validation (hyperparameters $\\lambda$, architecture, early stopping), and Test (evaluated **once** at the very end).\n2. **$K$-Fold Cross-Validation:** Cut the training data into $K$ equal blocks, called folds. Hold out one fold, train on the rest, and score the model on the held-out fold. Repeat until every fold has been held out once, then average the $K$ scores. With 100 rows and $K = 5$, each model trains on 80 rows and is scored on 20. Use **Stratified $K$-Fold** for imbalanced classification so every fold preserves class proportions.\n3. **Domain-Specific Splitting Rules (Preventing Leakage):**\n   * **Grouped / Entity Data** (e.g., multiple medical scans per patient, multiple test runs per turbine): Use **Group $K$-Fold** so all records from a given patient/unit appear exclusively in train or exclusively in validation.\n   * **Time-Series / Forecasting Data:** Random shuffling leaks future information into the past. Use **Expanding-Window (Forward-Chaining)** splits where training indices strictly precede validation indices ($t_{\\text{train}} < t_{\\text{val}}$).\n   * **Preprocessing Isolation:** Fit all scalers, imputers, feature selectors, and any method that combines columns (such as principal component analysis, PCA, in a later lesson) **strictly inside each training fold**, then transform the validation fold using those fitted statistics."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Computing dataset-wide mean and standard deviation ($\\mu, \\sigma$) across all $n$ samples to standardize features *before* running $K$-fold cross-validation is harmless because it doesn't touch the target labels $y$.\n  * *Correction:* This is **feature distribution leakage**. Knowing the exact mean and variance of the validation fold can make validation error look lower than it is (especially with outlier-sensitive scaling or feature selection). All preprocessing transformations must be encapsulated inside a pipeline fitted solely on the training split."
            }
          ],
          "lab": "lab-polynomial-bias-variance",
          "labPrompt": "Compare degree 1, 3 and 12 with 40 readings. For each one, decide whether the thin curves miss the truth together or disagree with each other. Then raise the number of readings and see which kind of error shrinks.",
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
