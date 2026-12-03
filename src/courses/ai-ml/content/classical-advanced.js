export default {
  "id": "classical-advanced",
  "title": "Classical Non-Parametric & Unsupervised Methods",
  "description": "Build tree ensembles and kernel models, and find structure in unlabeled data.",
  "units": [
    {
      "id": "trees-kernels",
      "title": "Trees, Ensembles, and Kernel Machines",
      "lessons": [
        {
          "id": "classical-tk-trees",
          "title": "Decision Trees, Information Gain, and CART",
          "summary": "Unlike linear models that fit a single global hyperplane across feature space, decision trees partition the input domain \\(\\mathbb{R}^d\\) into hyper-rectangles using hierarchical if-then rules. They naturally capture non-linear feature interactions, require no feature scaling, and serve as the foundational building blocks for tabular gradient-boosted ensembles.",
          "outcome": "Construct axis-aligned recursive binary partitions using Gini impurity, Shannon entropy, and variance reduction, and apply cost-complexity pruning to control tree depth and variance.",
          "markdown": true,
          "concepts": [
            {
              "title": "Recursive Binary Partitioning (CART)",
              "text": "Classification and Regression Trees (**CART**, Breiman et al., 1984) partition the feature space $\\mathcal{X} \\subseteq \\mathbb{R}^d$ into $M$ disjoint terminal regions (leaves) $R_1, R_2, \\dots, R_M$ and assign a constant prediction $c_m$ to every observation $\\mathbf{x} \\in R_m$:\n\n$$\nh(\\mathbf{x}) = \\sum_{m=1}^M c_m \\mathbb{I}[\\mathbf{x} \\in R_m]\n$$\n\nBecause finding the globally optimal binary tree is NP-complete, CART uses a greedy top-down recursive splitting algorithm. At an internal node representing region $R$ with $N_R$ samples, we search over all features $j \\in \\{1, \\dots, d\\}$ and candidate split thresholds $s \\in \\mathbb{R}$ to partition $R$ into left and right child regions:\n\n$$\nR_L(j, s) = \\{ \\mathbf{x} \\in R \\mid x_j \\le s \\}, \\qquad R_R(j, s) = \\{ \\mathbf{x} \\in R \\mid x_j > s \\}\n$$\n\nWe choose $(j^*, s^*)$ to maximize the **impurity reduction** (or Information Gain) $\\Delta I(j, s)$:\n\n$$\n\\Delta I(j, s) = I(R) - \\left( \\frac{N_L}{N_R} I(R_L) + \\frac{N_R^{\\text{right}}}{N_R} I(R_R) \\right)\n$$\n\nwhere $N_L = |R_L|$ and $N_R^{\\text{right}} = |R_R|$."
            },
            {
              "title": "Node Impurity Criteria",
              "text": "1. **Regression (Variance / MSE Reduction):** Each leaf predicts the sample mean $\\hat{c}_m = \\frac{1}{N_m} \\sum_{\\mathbf{x}_i \\in R_m} y_i$, and node impurity is the within-node variance:\n   \n   $$\n   I_{\\text{MSE}}(R) = \\frac{1}{N_R} \\sum_{\\mathbf{x}_i \\in R} (y_i - \\bar{y}_R)^2\n   $$\n   \n2. **Classification (Gini Impurity & Shannon Entropy):** Let $\\hat{p}_{R, k} = \\frac{1}{N_R} \\sum_{\\mathbf{x}_i \\in R} \\mathbb{I}[y_i = k]$ be the empirical proportion of class $k \\in \\{1, \\dots, K\\}$ in node $R$. Each leaf predicts the majority class $\\arg\\max_k \\hat{p}_{R, k}$.\n   * **Gini Impurity** (expected misclassification rate under random class assignment):\n     \n     $$\n     I_{\\text{Gini}}(R) = \\sum_{k=1}^K \\hat{p}_{R, k}(1 - \\hat{p}_{R, k}) = 1 - \\sum_{k=1}^K \\hat{p}_{R, k}^2\n     $$\n     \n   * **Shannon Entropy** (measured in bits using $\\log_2$ or nats using $\\ln$):\n     \n     $$\n     I_{\\text{Entropy}}(R) = -\\sum_{k=1}^K \\hat{p}_{R, k} \\log_2 \\hat{p}_{R, k}\n     $$"
            },
            {
              "title": "Overfitting and Minimal Cost-Complexity Pruning",
              "text": "An unpruned tree grown until every leaf is pure ($I(R_m) = 0$) memorizes training noise (high variance). Beyond pre-pruning constraints (`max_depth`, `min_samples_leaf`), CART uses **minimal cost-complexity pruning** (weakest-link pruning). For any subtree $T \\subset T_0$ with $|T|$ terminal leaves, define the penalized objective:\n\n$$\nR_\\alpha(T) = \\sum_{m=1}^{|T|} N_m I(R_m) + \\alpha |T|\n$$\n\nwhere $\\alpha \\ge 0$ is the complexity parameter (tuned via cross-validation). Increasing $\\alpha$ progressively collapses internal nodes whose impurity reduction per removed leaf falls below $\\alpha$.\n\n**Numerical Example (Gini Impurity Split Calculation):** A parent node $R$ contains $N_R = 10$ samples: $6$ Class 0 and $4$ Class 1 ($\\hat{p}_0 = 0.6, \\hat{p}_1 = 0.4$).\n* Parent Gini impurity: $I_{\\text{Gini}}(R) = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48$.\n* Candidate split $x_1 \\le 2.5$ routes $N_L = 5$ samples to $R_L$ ($5$ Class 0, $0$ Class 1) and $N_R^{\\text{right}} = 5$ samples to $R_R$ ($1$ Class 0, $4$ Class 1).\n* Child impurities:\n  \n  $$\n  I_{\\text{Gini}}(R_L) = 1 - (1.0^2 + 0.0^2) = 0.00\n  $$\n  \n  \n  $$\n  I_{\\text{Gini}}(R_R) = 1 - (0.2^2 + 0.8^2) = 1 - (0.04 + 0.64) = 0.32\n  $$\n  \n* Weighted impurity gain:\n  \n  $$\n  \\Delta I_{\\text{Gini}} = 0.48 - \\left( \\frac{5}{10}(0.00) + \\frac{5}{10}(0.32) \\right) = 0.48 - 0.16 = 0.32\n  $$"
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Decision trees are invariant to all feature transformations, including rotations of the coordinate system.\n  * *Correction:* Decision trees are invariant to *strictly monotonic transformations of individual features* (e.g., $\\ln(x_j)$ or $100 x_j$ preserves exact split rankings), which is why standardization is unnecessary. However, because splits are strictly **axis-aligned** ($x_j \\le s$), rotating features by $45^\\circ$ forces a tree to approximate a diagonal boundary using an inefficient staircase of many splits."
            }
          ],
          "lab": "lab-cart-depth-overfit",
          "labPrompt": "Vary max_depth and min_samples_leaf of a CART classifier trained on a noisy 2D circular decision boundary (r = 1.0). Observe how an axis-aligned tree approximates a curved boundary via step functions and how excessive depth memorizes isolated noise points.",
          "questions": [
            {
              "prompt": "Calculation (Gini Impurity vs. Information Gain) · A binary classification node contains \\(20\\) instances: \\(10\\) positive (\\(y=1\\)) and \\(10\\) negative (\\(y=0\\)). A candidate split sends \\(12\\) instances (\\(9\\) positive, \\(3\\) negative) to the left child and \\(8\\) instances (\\(1\\) positive, \\(7\\) negative) to the right child. Compute the Information Gain using Gini impurity (\\(\\Delta I_{\\text{Gini}}\\)).",
              "answer": "* *Parent impurity:* $\\hat{p}_1 = 10/20 = 0.5$, $\\hat{p}_0 = 0.5$:\n\n  $$\n  I_{\\text{Gini}}(R) = 1 - (0.5^2 + 0.5^2) = 1 - 0.50 = 0.5000\n  $$\n\n* *Left child impurity ($N_L = 12$):* $\\hat{p}_{L,1} = 9/12 = 0.75$, $\\hat{p}_{L,0} = 3/12 = 0.25$:\n\n  $$\n  I_{\\text{Gini}}(R_L) = 1 - (0.75^2 + 0.25^2) = 1 - (0.5625 + 0.0625) = 0.3750\n  $$\n\n* *Right child impurity ($N_R^{\\text{right}} = 8$):* $\\hat{p}_{R,1} = 1/8 = 0.125$, $\\hat{p}_{R,0} = 7/8 = 0.875$:\n\n  $$\n  I_{\\text{Gini}}(R_R) = 1 - (0.125^2 + 0.875^2) = 1 - (0.015625 + 0.765625) = 0.21875\n  $$\n\n* *Weighted Gini gain:*\n\n  $$\n  \\Delta I_{\\text{Gini}} = 0.5000 - \\left( \\frac{12}{20}(0.3750) + \\frac{8}{20}(0.21875) \\right) = 0.5000 - (0.2250 + 0.0875) = 0.1875\n  $$\n\n* *Interpretation:* The split reduces weighted node impurity by $0.1875$ (a $37.5\\%$ relative reduction in impurity)."
            },
            {
              "prompt": "Comparison (Gini vs. Entropy Split Preferences) · Why do Gini impurity and Shannon entropy produce identical splits roughly \\(98\\%\\) of the time in practice, and how do they differ computationally and structurally when one class is very pure?",
              "answer": "* *Mathematical similarity:* Plotting $I_{\\text{Gini}}(p) = 2p(1-p)$ alongside scaled entropy $\\frac{1}{2}H(p) = -\\frac{1}{2}[p\\log_2 p + (1-p)\\log_2(1-p)]$ shows both are strictly concave functions peaking at $p = 0.5$ and vanishing at $p \\in \\{0, 1\\}$.\n* *Computational difference:* Gini impurity requires only multiplications and additions, avoiding transcendental $\\log_2$ evaluations across millions of candidate thresholds.\n* *Structural difference:* Entropy penalizes impure tails slightly more strongly (infinite slope at $p \\to 0^+$), occasionally favoring balanced splits over isolating a single pure minority-class leaf."
            }
          ],
          "sources": [
            {
              "label": "Breiman, L., Friedman, J., Stone, C. J., & Olshen, R. A. (1984). Classification and Regression Trees. CRC Press, Chapters 2–3."
            },
            {
              "label": "Hastie, T., Tibshirani, R., & Friedman, J. (2009). The Elements of Statistical Learning (2nd ed.). Springer, Chapter 9.2 (Tree-Based Methods), pp. 305–317.",
              "url": "https://hastie.su.domains/ElemStatLearn/"
            }
          ]
        },
        {
          "id": "classical-tk-ensembles",
          "title": "Bagging, Random Forests, and Gradient Boosted Decision Trees",
          "summary": "Decision tree ensembles are strong baselines for many structured tabular datasets. Compare candidates on representative validation data for the task at hand. By combining hundreds of base trees either in parallel via bootstrap decorrelation or sequentially via functional gradient descent, ensembles conquer the bias-variance trade-off.",
          "outcome": "Contrast variance-reducing parallel ensembles (Bagging and Random Forests) against bias-reducing sequential ensembles (Gradient Boosted Decision Trees), and derive second-order Newton leaf weights used in XGBoost/LightGBM.",
          "markdown": true,
          "concepts": [
            {
              "title": "Bootstrap Aggregation (Bagging) and Random Forests",
              "text": "Suppose we average $B$ identically distributed base estimators $\\hat{f}_1(\\mathbf{x}), \\dots, \\hat{f}_B(\\mathbf{x})$, each with marginal variance $\\sigma^2$ and pairwise correlation $\\rho \\in [0, 1]$. The variance of the ensemble average $\\bar{f}(\\mathbf{x}) = \\frac{1}{B} \\sum_{b=1}^B \\hat{f}_b(\\mathbf{x})$ is:\n\n$$\n\\text{Var}\\left( \\frac{1}{B} \\sum_{b=1}^B \\hat{f}_b(\\mathbf{x}) \\right) = \\rho \\sigma^2 + \\frac{1 - \\rho}{B} \\sigma^2\n$$\n\nAs $B \\to \\infty$, the second term vanishes, leaving $\\rho \\sigma^2$.\n* **Bagging (Bootstrap Aggregating):** Draws $B$ bootstrap datasets of size $n$ by sampling uniformly *with replacement* from $\\mathcal{D}$ (each bootstrap sample leaves out $\\approx (1 - 1/n)^n \\to e^{-1} \\approx 36.8\\%$ of observations, providing a free **Out-of-Bag (OOB)** validation estimate). However, if one feature is very strong, all bagged trees split on it first, keeping pairwise correlation $\\rho$ high.\n* **Random Forests (Breiman, 2001):** At *every single node split* of every tree, restricts candidate split features to a random subset of size $m \\le d$ (typically $m = \\lfloor \\sqrt{d} \\rfloor$ for classification and $m = \\lfloor d/3 \\rfloor$ for regression). Feature subsampling slashes $\\rho$ without significantly increasing individual tree bias, dramatically lowering ensemble variance."
            },
            {
              "title": "Gradient Boosted Decision Trees (GBDT) and Second-Order Boosting",
              "text": "Instead of averaging deep, low-bias trees in parallel, **Gradient Boosting** builds an additive sequence of $M$ shallow, high-bias trees (**weak learners**, typically depth $3\\text{--}8$):\n\n$$\nF_M(\\mathbf{x}) = F_0(\\mathbf{x}) + \\eta \\sum_{m=1}^M f_m(\\mathbf{x})\n$$\n\nwhere $\\eta \\in (0, 1]$ is the **shrinkage (learning rate)**. At stage $m$, we fit tree $h_m$ to approximate the negative gradient of the loss with respect to current predictions (**pseudo-residuals**):\n\n$$\nr_{im} = -\\left[ \\frac{\\partial \\ell(y_i, F(\\mathbf{x}_i))}{\\partial F(\\mathbf{x}_i)} \\right]_{F = F_{m-1}}\n$$\n\nFor squared error $\\ell(y, F) = \\frac{1}{2}(y - F)^2$, $r_{im} = y_i - F_{m-1}(\\mathbf{x}_i)$ is literally the residual error.\n\nModern implementations (**XGBoost**, **LightGBM**, **CatBoost**) accelerate convergence by taking a **second-order Taylor expansion** of the loss around $F_{m-1}(\\mathbf{x}_i)$ with $L_2$ leaf weight regularization $\\frac{\\lambda}{2} \\sum_{j=1}^T w_j^2$:\n\n$$\n\\tilde{\\mathcal{L}}^{(m)} \\approx \\sum_{i=1}^n \\left[ g_i f_m(\\mathbf{x}_i) + \\frac{1}{2} h_i f_m(\\mathbf{x}_i)^2 \\right] + \\gamma T + \\frac{\\lambda}{2} \\sum_{j=1}^T w_j^2\n$$\n\nwhere $g_i = \\partial_{F_{m-1}} \\ell(y_i, F_{m-1}(\\mathbf{x}_i))$ is the first derivative, $h_i = \\partial^2_{F_{m-1}} \\ell(y_i, F_{m-1}(\\mathbf{x}_i))$ is the second derivative (Hessian), and $I_j = \\{i \\mid \\mathbf{x}_i \\in R_j\\}$ is the set of samples in leaf $j$. Setting $\\partial \\tilde{\\mathcal{L}}^{(m)} / \\partial w_j = 0$ yields the exact optimal leaf weight $w_j^*$ and structure score:\n\n$$\nw_j^* = -\\frac{\\sum_{i \\in I_j} g_i}{\\sum_{i \\in I_j} h_i + \\lambda}, \\qquad \\tilde{\\mathcal{L}}^{(m)*}(q) = -\\frac{1}{2} \\sum_{j=1}^T \\frac{\\left(\\sum_{i \\in I_j} g_i\\right)^2}{\\sum_{i \\in I_j} h_i + \\lambda} + \\gamma T\n$$\n\n\n**Numerical Example (XGBoost Leaf Weight Calculation):** Suppose at stage $m$, a leaf $j$ contains $3$ samples in a binary classification problem ($\\ell = \\text{BCE}$), where $g_i = \\hat{p}_i - y_i$ and $h_i = \\hat{p}_i(1 - \\hat{p}_i)$. Suppose $\\sum_{i \\in I_j} g_i = -1.20$, $\\sum_{i \\in I_j} h_i = 0.60$, and regularization $\\lambda = 1.0$.\n* Optimal leaf output:\n  \n  $$\n  w_j^* = -\\frac{-1.20}{0.60 + 1.0} = \\frac{1.20}{1.60} = +0.75\\,\\text{logits}\n  $$\n  \n* If learning rate $\\eta = 0.1$, every sample in leaf $j$ has its predicted log-odds updated by $\\Delta F = 0.1 \\times 0.75 = +0.075$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Increasing the number of trees $B$ in a Random Forest causes overfitting just like increasing the number of boosting rounds $M$ in Gradient Boosting.\n  * *Correction:* Because Random Forests average independent/decorrelated bootstrap trees, test error converges monotonically to $\\rho \\sigma^2$ as $B \\to \\infty$ without overfitting. Conversely, in Gradient Boosting, each new tree explicitly fits the remaining training residuals; setting $M$ too large without early stopping *will* overfit training noise."
            }
          ],
          "lab": "lab-boosting-residuals",
          "labPrompt": "Step through boosting rounds \\(M \\in [1, 100]\\) and adjust the learning rate \\(\\eta\\) and tree max_depth on a noisy 1D step-and-sine target. Observe how successive trees incrementally carve away the residual error \\(r_{im} = y_i - F_{m-1}(x_i)\\) and how high \\(\\eta\\) or excessive depth leads to overfitting.",
          "questions": [
            {
              "prompt": "Calculation (Ensemble Variance Reduction) · A single unpruned decision tree trained on a noisy regression task has test prediction variance \\(\\sigma^2 = 0.64\\). You build a Random Forest of \\(B = 100\\) trees where feature subsampling reduces the pairwise prediction correlation between any two trees to \\(\\rho = 0.15\\). Calculate the variance of the Random Forest ensemble prediction and determine the theoretical asymptotic variance floor as \\(B \\to \\infty\\).",
              "answer": "* Using the correlated ensemble variance formula:\n\n  $$\n  \\text{Var}(\\bar{f}_{100}) = \\rho \\sigma^2 + \\frac{1 - \\rho}{B} \\sigma^2 = (0.15)(0.64) + \\frac{1 - 0.15}{100}(0.64)\n  $$\n\n\n  $$\n  \\text{Var}(\\bar{f}_{100}) = 0.0960 + (0.0085)(0.64) = 0.0960 + 0.00544 = 0.10144\n  $$\n\n* As $B \\to \\infty$, the second term vanishes, leaving the asymptotic floor:\n\n  $$\n  \\lim_{B \\to \\infty} \\text{Var}(\\bar{f}_B) = \\rho \\sigma^2 = 0.0960\n  $$\n\n* *Interpretation:* Using $100$ trees eliminates $84.2\\%$ of the single-tree variance ($0.64 \\to 0.10144$), and increasing $B$ beyond $100$ can at most shave off the remaining $0.00544$ unless $\\rho$ itself is lowered further by reducing `max_features` ($m$)."
            },
            {
              "prompt": "Calculation (Second-Order XGBoost Split Gain) · In an XGBoost regression model (\\(\\ell(y, F) = \\frac{1}{2}(y - F)^2\\), so \\(g_i = F_{m-1}(\\mathbf{x}_i) - y_i\\) and \\(h_i = 1\\)), a parent node contains \\(4\\) samples with gradients \\(g = [-2.0, -1.0, +1.5, +1.5]\\). A proposed split places the first two samples in the left child and the last two in the right child. With \\(L_2\\) leaf penalty \\(\\lambda = 1.0\\) and split complexity cost \\(\\gamma = 0.5\\), compute the net XGBoost split gain \\(\\mathcal{G}\\) and determine whether the split should be accepted (\\(\\mathcal{G} > 0\\)).",
              "answer": "* Define the leaf quality score $S(I) = \\frac{\\left(\\sum_{i \\in I} g_i\\right)^2}{\\sum_{i \\in I} h_i + \\lambda}$.\n* *Parent score ($N=4$):* $\\sum g_i = -2.0 - 1.0 + 1.5 + 1.5 = 0.0$, $\\sum h_i = 4$:\n\n  $$\n  S_{\\text{parent}} = \\frac{0.0^2}{4 + 1.0} = 0.0\n  $$\n\n* *Left child score ($N_L=2$):* $\\sum g_i = -3.0$, $\\sum h_i = 2$:\n\n  $$\n  S_L = \\frac{(-3.0)^2}{2 + 1.0} = \\frac{9.0}{3.0} = 3.0\n  $$\n\n* *Right child score ($N_R=2$):* $\\sum g_i = +3.0$, $\\sum h_i = 2$:\n\n  $$\n  S_R = \\frac{(+3.0)^2}{2 + 1.0} = \\frac{9.0}{3.0} = 3.0\n  $$\n\n* *Net split gain:*\n\n  $$\n  \\mathcal{G} = \\frac{1}{2}\\left( S_L + S_R - S_{\\text{parent}} \\right) - \\gamma = \\frac{1}{2}(3.0 + 3.0 - 0.0) - 0.5 = 3.0 - 0.5 = +2.5\n  $$\n\n* *Interpretation:* Since $\\mathcal{G} = +2.5 > 0$, the loss reduction outweighs the complexity penalty $\\gamma = 0.5$, so XGBoost accepts the split."
            }
          ],
          "sources": [
            {
              "label": "Breiman, L. (2001). Random Forests. Machine Learning, 45(1), 5–32.",
              "url": "https://doi.org/10.1023/A:1010933404324"
            },
            {
              "label": "Chen, T., & Guestrin, C. (2016). XGBoost: A Scalable Tree Boosting System. Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, 785–794.",
              "url": "https://arxiv.org/abs/1603.02754"
            },
            {
              "label": "Grinsztajn, Oyallon, and Varoquaux (2022). Why do tree-based models still outperform deep learning on typical tabular data? NeurIPS benchmark, §4.",
              "url": "https://proceedings.nips.cc/paper_files/paper/2022/hash/0378c7692da36807bdec87ab043cdadc-Abstract-Datasets_and_Benchmarks.html"
            }
          ]
        },
        {
          "id": "classical-tk-kernels",
          "title": "Support Vector Machines and Kernel Methods",
          "summary": "When classes are not linearly separable in their original coordinates, lifting data into a high- or infinite-dimensional feature space often restores linear separability. Kernel methods perform this lifting implicitly through inner products, while Support Vector Machines guarantee maximum geometric margin and sparse dependence on boundary support vectors.",
          "outcome": "Derive the maximum-margin hyperplane for Support Vector Machines (SVMs), formulate soft-margin slack penalties, and apply the kernel trick via Radial Basis Function (RBF) and polynomial Mercer kernels.",
          "markdown": true,
          "concepts": [
            {
              "title": "Maximum-Margin Hyperplane and Hard-Margin SVM",
              "text": "Consider a linearly separable binary dataset $\\{(\\mathbf{x}_i, y_i)\\}_{i=1}^n$ with labels $y_i \\in \\{-1, +1\\}$ and separating hyperplane $\\mathbf{w}^\\top \\mathbf{x} + b = 0$. The signed Euclidean distance from point $\\mathbf{x}_i$ to the hyperplane is $\\frac{y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b)}{\\|\\mathbf{w}\\|_2}$. Enforcing canonical scaling so the closest points satisfy $y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) = 1$, the geometric **margin** between the two classes is $\\gamma = \\frac{1}{\\|\\mathbf{w}\\|_2}$ (total street width $\\frac{2}{\\|\\mathbf{w}\\|_2}$). Maximizing margin $\\frac{1}{\\|\\mathbf{w}\\|_2}$ is equivalent to minimizing $\\frac{1}{2}\\|\\mathbf{w}\\|_2^2$:\n\n$$\n\\min_{\\mathbf{w}, b} \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 \\quad \\text{subject to} \\quad y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) \\ge 1, \\quad \\forall i = 1, \\dots, n\n$$"
            },
            {
              "title": "Soft-Margin SVM and Hinge Loss",
              "text": "For overlapping classes, we introduce non-negative **slack variables** $\\xi_i \\ge 0$ allowing margin violations, weighted by cost parameter $C > 0$:\n\n$$\n\\min_{\\mathbf{w}, b, \\boldsymbol{\\xi}} \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C \\sum_{i=1}^n \\xi_i \\quad \\text{subject to} \\quad y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) \\ge 1 - \\xi_i, \\quad \\xi_i \\ge 0\n$$\n\nEliminating $\\xi_i = \\max(0, 1 - y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b))$ reveals that Soft-Margin SVM is unconstrained ERM with **Hinge Loss** plus $L_2$ regularization:\n\n$$\n\\mathcal{L}_{\\text{SVM}}(\\mathbf{w}, b) = \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C \\sum_{i=1}^n \\max\\left(0, 1 - y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b)\\right)\n$$\n\n* Small $C$: prioritizes a wide margin even if some training points violate the margin (high bias, low variance).\n* Large $C$: heavily penalizes misclassifications, shrinking the margin to fit boundary points tightly (low bias, high variance)."
            },
            {
              "title": "Dual Formulation and the Kernel Trick",
              "text": "Introducing Lagrange multipliers $\\alpha_i \\ge 0$, the Lagrangian dual problem depends **only on pairwise inner products** $\\mathbf{x}_i^\\top \\mathbf{x}_j$:\n\n$$\n\\max_{\\boldsymbol{\\alpha}} \\sum_{i=1}^n \\alpha_i - \\frac{1}{2} \\sum_{i=1}^n \\sum_{j=1}^n \\alpha_i \\alpha_j y_i y_j (\\mathbf{x}_i^\\top \\mathbf{x}_j) \\quad \\text{s.t.} \\quad 0 \\le \\alpha_i \\le C, \\quad \\sum_{i=1}^n \\alpha_i y_i = 0\n$$\n\nBy Karush–Kuhn–Tucker (KKT) complementary slackness, $\\alpha_i = 0$ for all points strictly outside the margin ($y_i f(\\mathbf{x}_i) > 1$). Only points lying on or inside the margin boundary have $\\alpha_i > 0$; these are the **Support Vectors** ($\\mathcal{S}$).\n\nIf we map inputs via a nonlinear feature map $\\phi: \\mathbb{R}^d \\to \\mathcal{H}$ into a Reproducing Kernel Hilbert Space (RKHS), we never need to compute $\\phi(\\mathbf{x})$ explicitly if we have a **Mercer kernel** $K(\\mathbf{x}, \\mathbf{z}) = \\langle \\phi(\\mathbf{x}), \\phi(\\mathbf{z}) \\rangle_{\\mathcal{H}}$ (any symmetric positive semi-definite kernel function):\n\n$$\nf(\\mathbf{x}) = \\sum_{i \\in \\mathcal{S}} \\alpha_i y_i K(\\mathbf{x}_i, \\mathbf{x}) + b\n$$\n\nCommon kernels include:\n* **Polynomial Kernel (degree $p$):** $K(\\mathbf{x}, \\mathbf{z}) = (\\mathbf{x}^\\top \\mathbf{z} + c)^p$\n* **Radial Basis Function (RBF / Gaussian) Kernel:** $K(\\mathbf{x}, \\mathbf{z}) = \\exp\\left( -\\gamma \\|\\mathbf{x} - \\mathbf{z}\\|_2^2 \\right)$, where $\\gamma = \\frac{1}{2\\sigma^2} > 0$ controls influence radius (corresponding to an infinite-dimensional Taylor feature space).\n\n**Numerical Example (Explicit 2D Polynomial Kernel):** Let $\\mathbf{x} = [x_1, x_2]^\\top$ and $\\mathbf{z} = [z_1, z_2]^\\top$. Consider the homogeneous quadratic kernel $K(\\mathbf{x}, \\mathbf{z}) = (\\mathbf{x}^\\top \\mathbf{z})^2$:\n\n$$\n(\\mathbf{x}^\\top \\mathbf{z})^2 = (x_1 z_1 + x_2 z_2)^2 = x_1^2 z_1^2 + 2 x_1 x_2 z_1 z_2 + x_2^2 z_2^2 = \\langle \\phi(\\mathbf{x}), \\phi(\\mathbf{z}) \\rangle\n$$\n\nwhere $\\phi(\\mathbf{x}) = [x_1^2, \\sqrt{2}\\, x_1 x_2, x_2^2]^\\top \\in \\mathbb{R}^3$. Computing $K(\\mathbf{x}, \\mathbf{z})$ requires $O(d)$ operations instead of $O(d^2)$ in explicit $\\phi$-space."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* SVMs scale gracefully to datasets with millions of rows ($n > 10^6$).\n  * *Correction:* Exact kernel SVMs require forming or caching the $n \\times n$ Gram matrix $\\mathbf{K}_{ij} = K(\\mathbf{x}_i, \\mathbf{x}_j)$, incurring $O(n^2)$ memory and $O(n^2\\text{--}n^3)$ training time. For $n > 50,000$, use linear SVMs (`LinearSVC`), Random Fourier Features (Rahimi & Recht), or GBDTs/neural networks."
            }
          ],
          "lab": "lab-rbf-svm-boundary",
          "labPrompt": "Adjust the soft-margin penalty \\(C\\) and RBF kernel bandwidth \\(\\gamma\\) on a 2D two-moons classification dataset. Observe how the number of support vectors changes and how extreme \\((\\gamma, C)\\) values cause underfitting or tight island overfitting around individual points.",
          "questions": [
            {
              "prompt": "Calculation (Margin Width and Support Vector Identification) · A linear hard-margin SVM in \\(\\mathbb{R}^2\\) has weight vector \\(\\mathbf{w} = [3, -4]^\\top\\) and bias \\(b = -5\\). (a) Calculate the total geometric width of the margin street (\\(\\frac{2}{\\|\\mathbf{w}\\|_2}\\)). (b) Determine whether the positive point \\(\\mathbf{x}_1 = [4, 0.5]^\\top\\) (\\(y_1 = +1\\)) lies strictly outside the margin, directly on the margin boundary, or violates the margin.",
              "answer": "* (a) Compute the $L_2$ norm of $\\mathbf{w}$:\n\n  $$\n  \\|\\mathbf{w}\\|_2 = \\sqrt{3^2 + (-4)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5.0\n  $$\n\n  Total margin width:\n\n  $$\n  \\text{Width} = \\frac{2}{\\|\\mathbf{w}\\|_2} = \\frac{2}{5.0} = 0.40\n  $$\n\n* (b) Evaluate the functional margin $y_1(\\mathbf{w}^\\top \\mathbf{x}_1 + b)$:\n\n  $$\n  \\mathbf{w}^\\top \\mathbf{x}_1 + b = (3)(4) + (-4)(0.5) - 5 = 12 - 2 - 5 = +5.0\n  $$\n\n\n  $$\n  y_1(\\mathbf{w}^\\top \\mathbf{x}_1 + b) = (+1)(5.0) = 5.0 > 1\n  $$\n\n* *Interpretation:* Because the functional margin is $5.0 > 1$, $\\mathbf{x}_1$ lies strictly outside the margin on the correct side (at geometric distance $5.0 / 5.0 = 1.0$ from the hyperplane, vs. margin half-width $0.20$), so its Lagrange multiplier is $\\alpha_1 = 0$ (not a support vector)."
            },
            {
              "prompt": "Calculation (RBF Kernel Evaluation) · Evaluate the RBF kernel \\(K(\\mathbf{x}, \\mathbf{z}) = \\exp(-\\gamma \\|\\mathbf{x} - \\mathbf{z}\\|_2^2)\\) with \\(\\gamma = 0.5\\) between \\(\\mathbf{x} = [1.0, 2.0, -1.0]^\\top\\) and \\(\\mathbf{z} = [3.0, 1.0, -1.0]^\\top\\).",
              "answer": "* Compute squared Euclidean distance:\n\n  $$\n  \\|\\mathbf{x} - \\mathbf{z}\\|_2^2 = (1.0 - 3.0)^2 + (2.0 - 1.0)^2 + (-1.0 - (-1.0))^2 = (-2.0)^2 + (1.0)^2 + 0^2 = 4.0 + 1.0 = 5.0\n  $$\n\n* Apply the RBF kernel with $\\gamma = 0.5$:\n\n  $$\n  K(\\mathbf{x}, \\mathbf{z}) = \\exp(-0.5 \\times 5.0) = e^{-2.5} \\approx 0.0821\n  $$\n\n* *Interpretation:* Because the two vectors are separated by Euclidean distance $\\sqrt{5} \\approx 2.236$, their similarity score decays to $0.0821$ (compared to $K(\\mathbf{x}, \\mathbf{x}) = 1.0$)."
            }
          ],
          "sources": [
            {
              "label": "Cortes, C., & Vapnik, V. (1995). Support-Vector Networks. Machine Learning, 20(3), 273–297.",
              "url": "https://doi.org/10.1007/BF00994018"
            },
            {
              "label": "Schölkopf, B., & Smola, A. J. (2002). Learning with Kernels: Support Vector Machines, Regularization, Optimization, and Beyond. MIT Press, Chapter 2 (Kernels) & Chapter 7 (Support Vector Machines)."
            }
          ]
        }
      ]
    },
    {
      "id": "unsupervised",
      "title": "Unsupervised Learning & Dimensionality Reduction",
      "lessons": [
        {
          "id": "classical-unsup-cluster",
          "title": "Clustering: k-Means, Gaussian Mixture Models, and EM",
          "summary": "When labeled targets \\(y_i\\) are unavailable, clustering discovers latent group structure in unlabeled data \\(\\mathcal{D} = \\{\\mathbf{x}_1, \\dots, \\mathbf{x}_n\\}\\). Moving from hard spherical distance assignments (\\(k\\)-means) to soft probabilistic ellipsoids (GMMs via EM) introduces principled uncertainty quantification and anomaly detection via marginal log-likelihood.",
          "outcome": "Execute Lloyd's algorithm with $k$-means++ initialization, formulate Gaussian Mixture Models (GMMs) as latent-variable density estimators, and derive the Expectation-Maximization (EM) E-step and M-step updates.",
          "markdown": true,
          "concepts": [
            {
              "title": "\\(k\\)-Means Clustering and Lloyd's Algorithm",
              "text": "Given $n$ vectors $\\{\\mathbf{x}_1, \\dots, \\mathbf{x}_n\\} \\subset \\mathbb{R}^d$ and a target cluster count $K$, **$k$-means** partitions observations into $K$ disjoint sets $C_1, \\dots, C_K$ with centroids $\\boldsymbol{\\mu}_1, \\dots, \\boldsymbol{\\mu}_K \\in \\mathbb{R}^d$ to minimize the **Within-Cluster Sum of Squares (WCSS / inertia)**:\n\n$$\nJ(\\{C_k\\}, \\{\\boldsymbol{\\mu}_k\\}) = \\sum_{k=1}^K \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2\n$$\n\n**Lloyd's Algorithm** alternates two coordinate-descent steps until assignments stabilize:\n1. **Assignment Step:** Assign each point to its nearest centroid: $c_i = \\arg\\min_{k \\in \\{1, \\dots, K\\}} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2$.\n2. **Update Step:** Recompute each centroid as the arithmetic mean of assigned points: $\\boldsymbol{\\mu}_k = \\frac{1}{|C_k|} \\sum_{\\mathbf{x}_i \\in C_k} \\mathbf{x}_i$.\n\nBecause $J$ is non-convex, poor random initialization can trap Lloyd's algorithm in suboptimal local minima. **$k$-means++** (Arthur & Vassilvitskii, 2007) chooses the first centroid uniformly at random and samples each subsequent centroid $\\boldsymbol{\\mu}_k$ with probability proportional to its squared distance $D(\\mathbf{x}_i)^2 = \\min_{j < k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_j\\|_2^2$ from existing centroids, guaranteeing $O(\\ln K)$-competitive initialization."
            },
            {
              "title": "Gaussian Mixture Models (GMMs) and the EM Algorithm",
              "text": "$k$-means makes hard binary assignments and assumes isotropic spherical clusters of equal radius. A **Gaussian Mixture Model (GMM)** models the data density as a convex combination of $K$ multivariate Gaussians:\n\n$$\np(\\mathbf{x} \\mid \\boldsymbol{\\theta}) = \\sum_{k=1}^K \\pi_k\\, \\mathcal{N}(\\mathbf{x} \\mid \\boldsymbol{\\mu}_k, \\mathbf{\\Sigma}_k)\n$$\n\nwhere $\\pi_k \\ge 0$ ($\\sum_{k=1}^K \\pi_k = 1$) are mixing weights, $\\boldsymbol{\\mu}_k \\in \\mathbb{R}^d$ are component means, and $\\mathbf{\\Sigma}_k \\in \\mathbb{R}^{d \\times d}$ are full covariance matrices.\n\nMaximizing the log-likelihood $\\ln p(\\mathbf{X} \\mid \\boldsymbol{\\theta}) = \\sum_{i=1}^n \\ln \\left( \\sum_{k=1}^K \\pi_k \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_k, \\mathbf{\\Sigma}_k) \\right)$ directly has no closed form because the sum sits inside the logarithm. Introducing discrete latent cluster indicators $z_i \\in \\{1, \\dots, K\\}$, the **Expectation-Maximization (EM)** algorithm (Dempster et al., 1977) monotonically increases $\\ln p(\\mathbf{X} \\mid \\boldsymbol{\\theta})$ at every iteration:\n1. **E-Step (Responsibilities):** Compute the posterior probability $\\gamma_{ik} = P(z_i = k \\mid \\mathbf{x}_i, \\boldsymbol{\\theta}^{(t)})$ that component $k$ generated point $\\mathbf{x}_i$:\n   \n   $$\n   \\gamma_{ik} = \\frac{\\pi_k^{(t)} \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_k^{(t)}, \\mathbf{\\Sigma}_k^{(t)})}{\\sum_{j=1}^K \\pi_j^{(t)} \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_j^{(t)}, \\mathbf{\\Sigma}_j^{(t)})}\n   $$\n   \n2. **M-Step (Parameter Updates):** Define effective cluster count $N_k = \\sum_{i=1}^n \\gamma_{ik}$ and update parameters via responsibility-weighted MLE:\n   \n   $$\n   \\pi_k^{(t+1)} = \\frac{N_k}{n}, \\qquad \\boldsymbol{\\mu}_k^{(t+1)} = \\frac{1}{N_k} \\sum_{i=1}^n \\gamma_{ik} \\mathbf{x}_i, \\qquad \\mathbf{\\Sigma}_k^{(t+1)} = \\frac{1}{N_k} \\sum_{i=1}^n \\gamma_{ik} (\\mathbf{x}_i - \\boldsymbol{\\mu}_k^{(t+1)})(\\mathbf{x}_i - \\boldsymbol{\\mu}_k^{(t+1)})^\\top\n   $$\n   \n\nNotice that $k$-means is the deterministic limit of EM on a GMM when $\\mathbf{\\Sigma}_k = \\epsilon \\mathbf{I}_d$ and $\\epsilon \\to 0^+$ (causing $\\gamma_{ik} \\to \\{0, 1\\}$).\n\n**Numerical Example (1D GMM E-Step Responsibility):** Consider a 2-component 1D GMM with $\\pi_1 = 0.6$, $\\mu_1 = 0.0$, $\\sigma_1^2 = 1.0$ and $\\pi_2 = 0.4$, $\\mu_2 = 3.0$, $\\sigma_2^2 = 1.0$. For an observation $x = 1.5$:\n* $\\mathcal{N}(1.5 \\mid 0, 1) = \\frac{1}{\\sqrt{2\\pi}} e^{-1.5^2 / 2} = \\frac{1}{\\sqrt{2\\pi}} e^{-1.125} \\approx 0.39894 \\times 0.32465 = 0.12952$.\n* $\\mathcal{N}(1.5 \\mid 3, 1) = \\frac{1}{\\sqrt{2\\pi}} e^{-(1.5-3)^2 / 2} = 0.12952$ (equidistant from both means).\n* Weighted likelihoods: $\\pi_1 \\mathcal{N}_1 = 0.6 \\times 0.12952 = 0.07771$; $\\pi_2 \\mathcal{N}_2 = 0.4 \\times 0.12952 = 0.05181$.\n* Posterior responsibility for Cluster 1:\n  \n  $$\n  \\gamma_{1} = \\frac{0.07771}{0.07771 + 0.05181} = \\frac{0.07771}{0.12952} = 0.6000, \\qquad \\gamma_{2} = 0.4000\n  $$\n  \nEven though $x = 1.5$ is equidistant from both means, the larger prior weight $\\pi_1 = 0.6$ assigns $60\\%$ posterior responsibility to Cluster 1."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* One can select the optimal cluster count $K$ in a GMM simply by picking the $K$ that maximizes training log-likelihood $\\ln p(\\mathbf{X} \\mid \\boldsymbol{\\theta}_K)$.\n  * *Correction:* Adding more Gaussian components always increases or maintains training log-likelihood (until $K = n$, where a single Gaussian can collapse onto a single data point with $\\sigma_k \\to 0$ and infinite likelihood!). Always add a small diagonal regularizer ($\\mathbf{\\Sigma}_k + 10^{-6}\\mathbf{I}$) to prevent covariance singularity, and select $K$ by minimizing the **Bayesian Information Criterion (BIC)**: $\\text{BIC}(K) = p_K \\ln n - 2\\ln p(\\mathbf{X} \\mid \\hat{\\boldsymbol{\\theta}}_K)$, where $p_K$ is the total count of free parameters."
            }
          ],
          "lab": "lab-gmm-em-stepper",
          "labPrompt": "Step manually through EM iterations (\\(t = 0 \\to 20\\)) on a 2D synthetic mixture of three overlapping Gaussian clusters, and toggle covariance constraints between spherical (\\(\\sigma_k^2 \\mathbf{I}\\), mimicking soft \\(k\\)-means) and full (\\(\\mathbf{\\Sigma}_k\\)). Observe log-likelihood monotonicity and BIC model selection across \\(K \\in [1, 6]\\).",
          "questions": [
            {
              "prompt": "Calculation (\\(k\\)-Means Centroid Update and WCSS Inertia) · In 1D, four points are located at \\(x_1 = 1.0\\), \\(x_2 = 2.0\\), \\(x_3 = 8.0\\), and \\(x_4 = 10.0\\). Current centroids for \\(K = 2\\) are \\(\\mu_1^{(0)} = 3.0\\) and \\(\\mu_2^{(0)} = 7.0\\). Perform one full iteration of Lloyd's algorithm (cluster assignment, centroid update, and resulting WCSS inertia \\(J\\)).",
              "answer": "* *Assignment Step:*\n  * $x_1 = 1.0$: $|1 - 3|^2 = 4 < |1 - 7|^2 = 36 \\implies C_1$\n  * $x_2 = 2.0$: $|2 - 3|^2 = 1 < |2 - 7|^2 = 25 \\implies C_1$\n  * $x_3 = 8.0$: $|8 - 3|^2 = 25 > |8 - 7|^2 = 1 \\implies C_2$\n  * $x_4 = 10.0$: $|10 - 3|^2 = 49 > |10 - 7|^2 = 9 \\implies C_2$\n  Thus $C_1 = \\{1.0, 2.0\\}$ and $C_2 = \\{8.0, 10.0\\}$.\n* *Update Step:*\n\n  $$\n  \\mu_1^{(1)} = \\frac{1.0 + 2.0}{2} = 1.5, \\qquad \\mu_2^{(1)} = \\frac{8.0 + 10.0}{2} = 9.0\n  $$\n\n* *WCSS Inertia $J$:*\n\n  $$\n  J = (1.0 - 1.5)^2 + (2.0 - 1.5)^2 + (8.0 - 9.0)^2 + (10.0 - 9.0)^2 = 0.25 + 0.25 + 1.00 + 1.00 = 2.50\n  $$\n\n* *Interpretation:* A subsequent assignment step leaves $C_1$ and $C_2$ unchanged, so Lloyd's algorithm has converged in 1 iteration to global minimum inertia $J = 2.50$."
            },
            {
              "prompt": "Calculation (BIC Model Selection for GMMs) · On a dataset of \\(n = 200\\) observations in \\(d = 4\\) dimensions, a 2-component full-covariance GMM achieves log-likelihood \\(\\mathcal{L}_2 = -810.0\\), while a 3-component full-covariance GMM achieves \\(\\mathcal{L}_3 = -795.0\\). Compute the number of free parameters \\(p_K\\) and the BIC score for both models (using \\(\\ln(200) \\approx 5.2983\\)), and determine which model BIC selects.",
              "answer": "* Each $d$-dimensional Gaussian has $d$ mean parameters and $\\frac{d(d+1)}{2}$ unique covariance parameters, plus $K - 1$ independent mixing weights:\n\n  $$\n  p_K = K \\left( d + \\frac{d(d+1)}{2} \\right) + (K - 1)\n  $$\n\n* For $d = 4$: $4 + \\frac{4(5)}{2} = 4 + 10 = 14$ parameters per component.\n* *For $K = 2$:*\n\n  $$\n  p_2 = 2(14) + 1 = 29 \\text{ free parameters}\n  $$\n\n\n  $$\n  \\text{BIC}(2) = 29 \\ln(200) - 2(-810.0) = 29(5.2983) + 1620.0 = 153.65 + 1620.0 = 1773.65\n  $$\n\n* *For $K = 3$:*\n\n  $$\n  p_3 = 3(14) + 2 = 44 \\text{ free parameters}\n  $$\n\n\n  $$\n  \\text{BIC}(3) = 44 \\ln(200) - 2(-795.0) = 44(5.2983) + 1590.0 = 233.13 + 1590.0 = 1823.13\n  $$\n\n* *Interpretation:* Because $\\text{BIC}(2) = 1773.65 < \\text{BIC}(3) = 1823.13$, BIC selects the **$K = 2$** model; the $15.0$-nat gain in log-likelihood does not justify adding $15$ extra covariance/mean parameters."
            }
          ],
          "sources": [
            {
              "label": "Dempster, A. P., Laird, N. M., & Rubin, D. B. (1977). Maximum Likelihood from Incomplete Data via the EM Algorithm. Journal of the Royal Statistical Society: Series B, 39(1), 1–38."
            },
            {
              "label": "Bishop, C. M. (2006). Pattern Recognition and Machine Learning. Springer, Chapter 9 (Mixture Models and EM), pp. 423–455."
            }
          ]
        },
        {
          "id": "classical-unsup-dimred",
          "title": "Principal Component Analysis and Manifold Learning",
          "summary": "High-dimensional sensor arrays, genomic assays, and neural activations frequently reside near lower-dimensional subspaces or curved manifolds. Dimensionality reduction compresses noisy correlated features into compact representations for visualization, denoising, and downstream modeling.",
          "outcome": "Derive Principal Component Analysis (PCA) from both maximum projected variance and minimum reconstruction error, compute explained variance ratios via eigendecomposition/SVD, and contrast linear PCA with nonlinear UMAP embeddings.",
          "markdown": true,
          "concepts": [
            {
              "title": "Principal Component Analysis (PCA)",
              "text": "Given a mean-centered design matrix $\\tilde{\\mathbf{X}} \\in \\mathbb{R}^{n \\times d}$ (where each column has zero sample mean: $\\frac{1}{n}\\sum_{i=1}^n \\tilde{X}_{ij} = 0$), the sample covariance matrix is $\\mathbf{S} = \\frac{1}{n - 1} \\tilde{\\mathbf{X}}^\\top \\tilde{\\mathbf{X}} \\in \\mathbb{R}^{d \\times d}$.\n\n**PCA** finds an orthonormal basis of $k \\le d$ **principal components** (loadings) $\\mathbf{W}_k = [\\mathbf{w}_1, \\dots, \\mathbf{w}_k] \\in \\mathbb{R}^{d \\times k}$ ($\\mathbf{W}_k^\\top \\mathbf{W}_k = \\mathbf{I}_k$) via two mathematically equivalent criteria:\n1. **Maximum Variance Formulation:** The first principal direction $\\mathbf{w}_1$ maximizes the variance of projected scores $\\mathbf{z}_1 = \\tilde{\\mathbf{X}}\\mathbf{w}_1$:\n   \n   $$\n   \\max_{\\|\\mathbf{w}_1\\|_2 = 1} \\mathbf{w}_1^\\top \\mathbf{S} \\mathbf{w}_1\n   $$\n   \n   Using a Lagrange multiplier $\\lambda_1$, setting $\\nabla_{\\mathbf{w}_1}(\\mathbf{w}_1^\\top \\mathbf{S} \\mathbf{w}_1 - \\lambda_1(\\mathbf{w}_1^\\top \\mathbf{w}_1 - 1)) = \\mathbf{0}$ yields the eigenvalue equation:\n   \n   $$\n   \\mathbf{S} \\mathbf{w}_1 = \\lambda_1 \\mathbf{w}_1\n   $$\n   \n   Thus, $\\mathbf{w}_1, \\dots, \\mathbf{w}_k$ are the **top $k$ eigenvectors** of $\\mathbf{S}$ ordered by descending eigenvalues $\\lambda_1 \\ge \\lambda_2 \\ge \\dots \\ge \\lambda_d \\ge 0$, and the projected variance along component $j$ equals $\\lambda_j$.\n2. **Minimum Reconstruction Error Formulation:** Projecting $\\tilde{\\mathbf{x}}_i$ onto $\\mathbf{z}_i = \\mathbf{W}_k^\\top \\tilde{\\mathbf{x}}_i \\in \\mathbb{R}^k$ and reconstructing $\\hat{\\mathbf{x}}_i = \\mathbf{W}_k \\mathbf{z}_i = \\mathbf{W}_k \\mathbf{W}_k^\\top \\tilde{\\mathbf{x}}_i$ minimizes mean squared reconstruction error $\\frac{1}{n}\\sum_{i=1}^n \\|\\tilde{\\mathbf{x}}_i - \\hat{\\mathbf{x}}_i\\|_2^2 = \\sum_{j=k+1}^d \\lambda_j$.\n\nIn numerical software, PCA is computed directly via SVD of $\\tilde{\\mathbf{X}} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top$ (avoiding squaring the condition number in $\\tilde{\\mathbf{X}}^\\top \\tilde{\\mathbf{X}}$), where $\\mathbf{W}_k = \\mathbf{V}_{:, 1:k}$ and $\\lambda_j = \\frac{\\sigma_j^2}{n - 1}$. The **Explained Variance Ratio (EVR)** of the top $k$ components is:\n\n$$\n\\text{EVR}(k) = \\frac{\\sum_{j=1}^k \\lambda_j}{\\sum_{j=1}^d \\lambda_j}\n$$"
            },
            {
              "title": "Nonlinear Manifold Learning: t-SNE and UMAP",
              "text": "Because PCA is strictly linear, it fails when high-dimensional data lies on a curved nonlinear manifold (e.g., a 3D \"Swiss roll\" sheet). Neighbor-graph methods preserve local geodesic topology in 2D/3D visualizations:\n* **t-SNE (van der Maaten & Hinton, 2008):** Converts pairwise Euclidean distances in $\\mathbb{R}^d$ into conditional Gaussian similarities $p_{j|i}$ and minimizes $D_{\\text{KL}}(P \\,\\|\\, Q)$ against heavy-tailed Student-$t$ similarities $q_{ij} \\propto (1 + \\|\\mathbf{y}_i - \\mathbf{y}_j\\|_2^2)^{-1}$ in 2D to prevent the \"crowding problem.\"\n* **UMAP (McInnes et al., 2018):** Models data as a fuzzy simplicial complex on a $k$-nearest-neighbor graph and optimizes a cross-entropy layout loss using negative sampling. UMAP runs substantially faster than t-SNE on large datasets and preserves more global inter-cluster structure.\n\n**Numerical Example (2D PCA Eigendecomposition):** Suppose centered data in $\\mathbb{R}^2$ has sample covariance matrix $\\mathbf{S} = \\begin{bmatrix} 5 & 2 \\\\ 2 & 2 \\end{bmatrix}$.\n* Characteristic polynomial: $\\det(\\mathbf{S} - \\lambda \\mathbf{I}) = (5 - \\lambda)(2 - \\lambda) - 4 = \\lambda^2 - 7\\lambda + 6 = (\\lambda - 6)(\\lambda - 1) = 0$.\n* Eigenvalues: $\\lambda_1 = 6$, $\\lambda_2 = 1$.\n* First eigenvector ($\\lambda_1 = 6$): $(\\mathbf{S} - 6\\mathbf{I})\\mathbf{w}_1 = \\begin{bmatrix} -1 & 2 \\\\ 2 & -4 \\end{bmatrix}\\mathbf{w}_1 = \\mathbf{0} \\implies \\mathbf{w}_1 = \\frac{1}{\\sqrt{5}} \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} \\approx \\begin{bmatrix} 0.8944 \\\\ 0.4472 \\end{bmatrix}$.\n* Explained Variance Ratio of PC1: $\\text{EVR}(1) = \\frac{6}{6 + 1} = \\frac{6}{7} \\approx 85.71\\%$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* In a UMAP or t-SNE 2D scatter plot, the visual diameter of a cluster or the exact Euclidean distance between two distant clusters reflects true metric density and distance in $\\mathbb{R}^d$.\n  * *Correction:* Both t-SNE and UMAP adapt local bandwidths per point to equalize $k$-nearest-neighbor density. Consequently, dense clusters expand and sparse clusters contract in 2D; **never run $k$-means clustering on t-SNE/UMAP coordinates** to infer cluster sizes or metric distances—cluster in the original (or PCA-whitened) space instead."
            }
          ],
          "lab": "lab-pca-projection",
          "labPrompt": "Rotate the 1D projection angle \\(\\theta \\in [0^\\circ, 180^\\circ]\\) on a correlated 2D sensor dataset and observe the projected variance \\(\\text{Var}(z)\\) and orthogonal reconstruction error \\(\\text{MSE}_{\\text{recon}}\\). Compare your manual angle against the analytical first principal component \\(\\mathbf{w}_1\\).",
          "questions": [
            {
              "prompt": "Calculation (Explained Variance Ratio and Dimensionality Selection) · A \\(6\\)-sensor industrial telemetry array produces a covariance matrix \\(\\mathbf{S} \\in \\mathbb{R}^{6 \\times 6}\\) with eigenvalues \\(\\lambda = [14.0, 4.0, 1.2, 0.5, 0.2, 0.1]\\). What is the minimum number of principal components \\(k\\) required to retain at least \\(90\\%\\) of the total variance, and what will be the exact mean squared reconstruction error per sample when projecting onto those \\(k\\) components?",
              "answer": "* Total variance equals the trace (sum of all eigenvalues):\n\n  $$\n  \\sum_{j=1}^6 \\lambda_j = 14.0 + 4.0 + 1.2 + 0.5 + 0.2 + 0.1 = 20.0\n  $$\n\n* Cumulative explained variance ratios:\n  * $k = 1$: $\\frac{14.0}{20.0} = 70.0\\%$\n  * $k = 2$: $\\frac{14.0 + 4.0}{20.0} = \\frac{18.0}{20.0} = 90.0\\%$\n* Thus **$k = 2$** components retain exactly $90.0\\%$ of the total variance.\n* The mean squared reconstruction error equals the sum of the discarded eigenvalues ($j = 3 \\dots 6$):\n\n  $$\n  \\text{MSE}_{\\text{recon}} = \\sum_{j=3}^6 \\lambda_j = 1.2 + 0.5 + 0.2 + 0.1 = 2.0\n  $$\n\n* *Interpretation:* Compressing from $6$ sensors to $2$ latent coordinates reduces dimensionality by $66.7\\%$ while preserving $90.0\\%$ of signal variance."
            },
            {
              "prompt": "Diagnosis (Unstandardized Features in PCA) · An environmental engineer runs PCA on a dataset containing two features: ambient temperature in Kelvin (\\(T \\in [280, 310]\\,\\text{K}\\), standard deviation \\(\\sigma_T = 8\\,\\text{K}\\)) and atmospheric pressure in Pascals (\\(P \\in [99000, 103000]\\,\\text{Pa}\\), standard deviation \\(\\sigma_P = 1100\\,\\text{Pa}\\)). They discover that \\(\\text{PC}_1\\) explains \\(99.995\\%\\) of total variance and aligns completely with Pressure (\\([0.0001, 1.0000]^\\top\\)). Explain why this happened and how to fix it.",
              "answer": "* *Diagnosis:* PCA maximizes unnormalized Euclidean variance, which is scale-dependent. Because Pressure has variance $\\sigma_P^2 = 1.21 \\times 10^6\\,\\text{Pa}^2$ while Temperature has variance $\\sigma_T^2 = 64\\,\\text{K}^2$, Pressure accounts for $\\frac{1.21 \\times 10^6}{1.21 \\times 10^6 + 64} = 99.9947\\%$ of total variance purely due to arbitrary unit choice ($\\text{Pa}$ vs. $\\text{kPa}$ or $\\text{atm}$).\n* *Fix:* Standardize every feature to zero mean and unit variance ($z_{ij} = \\frac{x_{ij} - \\mu_j}{\\sigma_j}$) using training-set statistics prior to PCA (equivalent to performing eigendecomposition on the **correlation matrix** rather than the raw covariance matrix)."
            }
          ],
          "sources": [
            {
              "label": "Bishop, C. M. (2006). Pattern Recognition and Machine Learning. Springer, Chapter 12.1 (Principal Component Analysis), pp. 559–570."
            },
            {
              "label": "McInnes, L., Healy, J., & Melville, J. (2018). UMAP: Uniform Manifold Approximation and Projection for Dimension Reduction. arXiv:1802.03426.",
              "url": "https://arxiv.org/abs/1802.03426"
            }
          ]
        }
      ]
    }
  ]
};
