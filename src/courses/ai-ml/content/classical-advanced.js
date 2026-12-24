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
          "intuition": "A machine whose temperature passes one threshold may need inspection only when vibration also passes a second threshold. A tree can ask those questions in order and make a different prediction at each endpoint.",
          "title": "Decision Trees, Information Gain, and CART",
          "summary": "Use a sequence of if–then splits to make a prediction. See how a tree chooses its questions and how pruning controls its size.",
          "outcome": "Construct axis-aligned recursive binary partitions using Gini impurity, Shannon entropy, and variance reduction, and apply cost-complexity pruning to control tree depth and variance.",
          "markdown": true,
          "concepts": [
            {
              "title": "Recursive Binary Partitioning (CART)",
              "text": "A **decision tree** guides each observation through a set of questions until it reaches a leaf, where the tree makes a prediction. A point in \\(\\mathbb{R}^d\\) has \\(d\\) feature values. A split can check just one of them, such as sending readings above a temperature threshold down one branch and the rest down another.\n\nFollow one machine through two questions. Is its temperature above 70 °C? If not, the tree answers “healthy”. If so, is its vibration above 4 mm/s? If yes the answer is “faulty”, and if no it is “healthy”. On a chart of temperature against vibration, those two questions cut the page into three rectangles, one for each leaf.\n\nThe method described here is called **CART**, for classification and regression trees (Breiman et al., 1984). It cuts the space of inputs into $M$ separate regions $R_1, \\dots, R_M$, and every observation in a region gets the same answer $c_m$. In the formula, $\\mathbb{I}[\\,\\cdot\\,]$ is 1 when the statement inside is true and 0 otherwise. Only one region contains $\\mathbf{x}$, so the sum simply picks out its answer:\n\n$$\nh(\\mathbf{x}) = \\sum_{m=1}^M c_m \\mathbb{I}[\\mathbf{x} \\in R_m]\n$$\n\nChecking every possible tree would take far too long. No fast method is known for finding the best one, a type of problem called NP-complete. So CART is **greedy**. It picks the best single question for the current group, splits, and then repeats inside each half. For a group $R$ of $N_R$ examples, it tries every input $j$ and every useful cut point $s$:\n\n$$\nR_L(j, s) = \\{ \\mathbf{x} \\in R \\mid x_j \\le s \\}, \\qquad R_R(j, s) = \\{ \\mathbf{x} \\in R \\mid x_j > s \\}\n$$\n\nThe best question is the one that leaves the two halves least mixed. Suppose a group has a mixedness score of 0.48. A split gives two equal halves with scores 0 and 0.32. Their average is 0.16, so the question removed 0.48 − 0.16 = 0.32. This saving is the **impurity reduction**, also called information gain. When the halves differ in size, the average gives the larger half more weight:\n\n$$\n\\Delta I(j, s) = I(R) - \\left( \\frac{N_L}{N_R} I(R_L) + \\frac{N_R^{\\text{right}}}{N_R} I(R_R) \\right)\n$$\n\nwhere $N_L = |R_L|$ and $N_R^{\\text{right}} = |R_R|$."
            },
            {
              "title": "Node Impurity Criteria",
              "text": "**Impurity** scores how mixed the observations in one part of the tree are. For classification, a part containing only one class is pure. A candidate split is useful when its children are less mixed overall.\n\n1. **Regression:** When the target is a number, mixed means spread out. A leaf holding temperatures 60, 62 and 70 predicts their mean, 64. The squared distances from 64 are 16, 4 and 36, and their average, 18.7, is the impurity. Each leaf predicts the sample mean $\\hat{c}_m = \\frac{1}{N_m} \\sum_{\\mathbf{x}_i \\in R_m} y_i$, and node impurity is the within-node variance:\n   \n   $$\n   I_{\\text{MSE}}(R) = \\frac{1}{N_R} \\sum_{\\mathbf{x}_i \\in R} (y_i - \\bar{y}_R)^2\n   $$\n   \n2. **Classification (Gini Impurity & Shannon Entropy):** Let $\\hat{p}_{R, k} = \\frac{1}{N_R} \\sum_{\\mathbf{x}_i \\in R} \\mathbb{I}[y_i = k]$ be the empirical proportion of class $k \\in \\{1, \\dots, K\\}$ in node $R$. Each leaf predicts the majority class $\\arg\\max_k \\hat{p}_{R, k}$.\n   * **Gini impurity:** Draw one example from the group, then guess its class by drawing a second one at random. Gini is the chance that the guess is wrong. With 6 healthy and 4 faulty machines it is 0.6 × 0.4 + 0.4 × 0.6 = 0.48. A pure group scores 0:\n     \n     $$\n     I_{\\text{Gini}}(R) = \\sum_{k=1}^K \\hat{p}_{R, k}(1 - \\hat{p}_{R, k}) = 1 - \\sum_{k=1}^K \\hat{p}_{R, k}^2\n     $$\n     \n   * **Shannon entropy:** This is the average surprise from the probability lesson. The same 6 and 4 give 0.97 bits. An even mix of two classes gives 1 bit and a pure group gives 0. Using $\\ln$ instead of $\\log_2$ gives the answer in nats:\n     \n     $$\n     I_{\\text{Entropy}}(R) = -\\sum_{k=1}^K \\hat{p}_{R, k} \\log_2 \\hat{p}_{R, k}\n     $$\n\n**Numerical Example (Gini Impurity Split Calculation):** A parent node $R$ contains $N_R = 10$ samples: $6$ Class 0 and $4$ Class 1 ($\\hat{p}_0 = 0.6, \\hat{p}_1 = 0.4$).\n* Parent Gini impurity: $I_{\\text{Gini}}(R) = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48$.\n* Candidate split $x_1 \\le 2.5$ routes $N_L = 5$ samples to $R_L$ ($5$ Class 0, $0$ Class 1) and $N_R^{\\text{right}} = 5$ samples to $R_R$ ($1$ Class 0, $4$ Class 1).\n* Child impurities:\n  \n  $$\n  I_{\\text{Gini}}(R_L) = 1 - (1.0^2 + 0.0^2) = 0.00\n  $$\n  \n  \n  $$\n  I_{\\text{Gini}}(R_R) = 1 - (0.2^2 + 0.8^2) = 1 - (0.04 + 0.64) = 0.32\n  $$\n  \n* Weighted impurity gain:\n  \n  $$\n  \\Delta I_{\\text{Gini}} = 0.48 - \\left( \\frac{5}{10}(0.00) + \\frac{5}{10}(0.32) \\right) = 0.48 - 0.16 = 0.32\n  $$"
            },
            {
              "title": "Overfitting and Minimal Cost-Complexity Pruning",
              "text": "**Pruning** removes branches whose extra detail does not improve the fit enough to justify the added complexity.\n\nA tree that keeps splitting until every leaf is pure can end up with a leaf for each odd reading. It has memorised the training data. One remedy is to stop early with limits on depth or leaf size (`max_depth`, `min_samples_leaf`). Another is to grow a large tree and then charge rent for each leaf.\n\nTake the group of 10 machines above. Its total impurity is 10 × 0.48 = 4.8. After the split the total is 5 × 0 + 5 × 0.32 = 1.6, a saving of 3.2 for one extra leaf. If a leaf costs 1, the split is worth keeping. If a leaf costs 4, it is not.\n\nThis is **minimal cost-complexity pruning**. For a tree $T$ with $|T|$ leaves, add up the impurity in the leaves and the rent:\n\n$$\nR_\\alpha(T) = \\sum_{m=1}^{|T|} N_m I(R_m) + \\alpha |T|\n$$\n\nwhere $\\alpha \\ge 0$ is the rent per leaf, usually chosen by cross-validation. As $\\alpha$ rises, the branches that save the least per leaf are removed first."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Decision trees are invariant to all feature transformations, including rotations of the coordinate system.\n  * *Correction:* Decision trees are invariant to *strictly monotonic transformations of individual features* (e.g., $\\ln(x_j)$ or $100 x_j$ preserves exact split rankings), which is why standardization is unnecessary. However, because splits are strictly **axis-aligned** ($x_j \\le s$), rotating features by $45^\\circ$ forces a tree to approximate a diagonal boundary using an inefficient staircase of many splits."
            }
          ],
          "lab": "lab-cart-depth-overfit",
          "labPrompt": "Follow reading A through the questions and find its rectangle. Then add one level at a time and compare the two accuracies. Finally, set the depth to 12 and the leaf minimum to 1. Look for tiny rectangles drawn around a single odd reading.",
          "questions": [
            {
              "prompt": "Calculation (Gini Impurity vs. Information Gain) · A binary classification node contains \\(20\\) instances: \\(10\\) positive (\\(y=1\\)) and \\(10\\) negative (\\(y=0\\)). A candidate split sends \\(12\\) instances (\\(9\\) positive, \\(3\\) negative) to the left child and \\(8\\) instances (\\(1\\) positive, \\(7\\) negative) to the right child. Compute the Information Gain using Gini impurity (\\(\\Delta I_{\\text{Gini}}\\)).",
              "answer": "* *Parent impurity:* $\\hat{p}_1 = 10/20 = 0.5$, $\\hat{p}_0 = 0.5$:\n\n  $$\n  I_{\\text{Gini}}(R) = 1 - (0.5^2 + 0.5^2) = 1 - 0.50 = 0.5000\n  $$\n\n* *Left child impurity ($N_L = 12$):* $\\hat{p}_{L,1} = 9/12 = 0.75$, $\\hat{p}_{L,0} = 3/12 = 0.25$:\n\n  $$\n  I_{\\text{Gini}}(R_L) = 1 - (0.75^2 + 0.25^2) = 1 - (0.5625 + 0.0625) = 0.3750\n  $$\n\n* *Right child impurity ($N_R^{\\text{right}} = 8$):* $\\hat{p}_{R,1} = 1/8 = 0.125$, $\\hat{p}_{R,0} = 7/8 = 0.875$:\n\n  $$\n  I_{\\text{Gini}}(R_R) = 1 - (0.125^2 + 0.875^2) = 1 - (0.015625 + 0.765625) = 0.21875\n  $$\n\n* *Weighted Gini gain:*\n\n  $$\n  \\Delta I_{\\text{Gini}} = 0.5000 - \\left( \\frac{12}{20}(0.3750) + \\frac{8}{20}(0.21875) \\right) = 0.5000 - (0.2250 + 0.0875) = 0.1875\n  $$\n\n* *Interpretation:* The split reduces weighted node impurity by $0.1875$ (a $37.5\\%$ relative reduction in impurity)."
            },
            {
              "prompt": "Why do Gini impurity and Shannon entropy tend to rank binary tree splits similarly?",
              "answer": "Both impurity functions are concave and symmetric around a class proportion of 0.5. They peak at equal class proportions and reach zero at purity, rewarding similar reductions in impurity."
            },
            {
              "prompt": "Why is Gini impurity cheaper to compute than Shannon entropy for candidate binary tree splits?",
              "answer": "Gini uses additions and multiplications of class proportions, while entropy also evaluates logarithms."
            },
            {
              "prompt": "How does binary entropy respond near a pure split compared with Gini impurity?",
              "answer": "Entropy's slope grows without bound as the minority proportion approaches zero from above. Gini's slope stays finite, so the two criteria can rank splits differently near purity."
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
          "intuition": "One inspection tree may change its decision when just one training example changes. Averaging several trees can make that prediction steadier. Another approach fits a new tree after seeing where the current prediction misses.",
          "title": "Bagging, Random Forests, and Gradient Boosted Decision Trees",
          "summary": "Combine trees to improve predictions. Compare trees trained separately and averaged with trees added in sequence to reduce the remaining errors.",
          "outcome": "Contrast variance-reducing parallel ensembles (Bagging and Random Forests) against bias-reducing sequential ensembles (Gradient Boosted Decision Trees), and derive second-order Newton leaf weights used in XGBoost/LightGBM.",
          "markdown": true,
          "concepts": [
            {
              "title": "Bootstrap Aggregation (Bagging) and Random Forests",
              "text": "**Bagging** trains separate models on resampled training data and combines their predictions. A **random forest** adds randomness to the feature choices that individual trees consider, making the trees less likely to repeat the same mistakes.\n\nAveraging works because separate mistakes partly cancel. Ask ten people to guess a weight, and the average is usually steadier than one guess. If all ten copied the same neighbour, averaging would not help. Trees behave in the same way.\n\nSay one tree's prediction has a variance of 1, and any two trees have a correlation of 0.5. The shared half cannot be averaged away and stays at 0.5. The other half is divided by the number of trees. With 10 trees the total is 0.5 + 0.5 / 10 = 0.55.\n\nFor $B$ trees with variance $\\sigma^2$ and correlation $\\rho$ between each pair, the variance of their average is:\n\n$$\n\\text{Var}\\left( \\frac{1}{B} \\sum_{b=1}^B \\hat{f}_b(\\mathbf{x}) \\right) = \\rho \\sigma^2 + \\frac{1 - \\rho}{B} \\sigma^2\n$$\n\nWith more and more trees the second part shrinks to nothing, and $\\rho \\sigma^2$ remains. To do better, the trees must become less alike. There are two ways to arrange that:\n\n* **Bagging (bootstrap aggregating):** Give each tree its own training set by drawing $n$ rows from the data and putting each row back after drawing it. Some rows appear twice and others are missed. In a large data set each tree misses about 37% of the rows, because $(1 - 1/n)^n$ approaches $e^{-1} \\approx 0.368$. Those unused rows give a free test of the tree, called the **out-of-bag** (OOB) estimate. One weakness remains. If one input is very strong, most trees split on it first and stay alike.\n* **Random forests (Breiman, 2001):** At every split, let the tree choose from only a few inputs picked at random. With 16 inputs, a common choice for classification is 4 ($m = \\lfloor \\sqrt{d} \\rfloor$), and for regression about a third of them ($m = \\lfloor d/3 \\rfloor$). Trees that cannot all start with the same input disagree more. That lowers $\\rho$, usually at the price of slightly weaker single trees."
            },
            {
              "title": "Gradient Boosted Decision Trees (GBDT) and Second-Order Boosting",
              "text": "**Boosting** adds models one after another. Each new model improves the current combined prediction using information from its remaining errors.\n\nSuppose a reading's true value is 8 and the starting guess is the average, 5. The miss is 3. A small tree fitted to all the misses predicts 2.5 for this reading. Add half of that, and the guess becomes 6.25. The miss is now 1.75, and the next tree works on what is left.\n\n**Gradient boosting** repeats this with many small trees, called **weak learners** because each is a poor model alone. They are often 3 to 8 levels deep. The final prediction is the starting guess $F_0$ plus a fraction $\\eta$ of every tree's answer:\n\n$$\nF_M(\\mathbf{x}) = F_0(\\mathbf{x}) + \\eta \\sum_{m=1}^M f_m(\\mathbf{x})\n$$\n\nwhere $\\eta$ is the **learning rate**, 0.5 in the example. A small rate needs more trees and usually fits less noise.\n\nFor losses other than squared error, “the miss” becomes “the direction that lowers the loss fastest”. That is the negative slope of the loss with respect to the current prediction, and it is called the **pseudo-residual**. Tree $f_m$ is fitted to these values:\n\n$$\nr_{im} = -\\left[ \\frac{\\partial \\ell(y_i, F(\\mathbf{x}_i))}{\\partial F(\\mathbf{x}_i)} \\right]_{F = F_{m-1}}\n$$\n\nFor squared error $\\ell(y, F) = \\frac{1}{2}(y - F)^2$, $r_{im} = y_i - F_{m-1}(\\mathbf{x}_i)$ is the ordinary miss, such as 8 − 5 = 3.\n\nLibraries such as **XGBoost**, **LightGBM** and **CatBoost** also use the curvature of the loss. Near the current prediction, they replace the loss with a parabola that has the same slope and the same bend. This is a **second-order Taylor expansion**. A parabola has one lowest point, so the best output for each leaf can be calculated directly.\n\nThe formula adds two charges. Each of the $T$ leaves costs $\\gamma$, and large leaf outputs $w_j$ cost $\\frac{\\lambda}{2} \\sum_{j=1}^T w_j^2$:\n\n$$\n\\tilde{\\mathcal{L}}^{(m)} \\approx \\sum_{i=1}^n \\left[ g_i f_m(\\mathbf{x}_i) + \\frac{1}{2} h_i f_m(\\mathbf{x}_i)^2 \\right] + \\gamma T + \\frac{\\lambda}{2} \\sum_{j=1}^T w_j^2\n$$\n\nwhere $g_i = \\partial_{F_{m-1}} \\ell(y_i, F_{m-1}(\\mathbf{x}_i))$ is the first derivative, $h_i = \\partial^2_{F_{m-1}} \\ell(y_i, F_{m-1}(\\mathbf{x}_i))$ is the second derivative, which measures the bend, and $I_j = \\{i \\mid \\mathbf{x}_i \\in R_j\\}$ is the set of samples in leaf $j$. Setting $\\partial \\tilde{\\mathcal{L}}^{(m)} / \\partial w_j = 0$ gives the lowest point. The best output $w_j^*$ for a leaf is minus the total slope divided by the total bend plus $\\lambda$. The second formula scores the whole tree when every leaf uses its best output:\n\n$$\nw_j^* = -\\frac{\\sum_{i \\in I_j} g_i}{\\sum_{i \\in I_j} h_i + \\lambda}, \\qquad \\tilde{\\mathcal{L}}^{(m)*}(q) = -\\frac{1}{2} \\sum_{j=1}^T \\frac{\\left(\\sum_{i \\in I_j} g_i\\right)^2}{\\sum_{i \\in I_j} h_i + \\lambda} + \\gamma T\n$$\n\n\n**Numerical Example (XGBoost Leaf Weight Calculation):** Suppose at stage $m$, a leaf $j$ contains $3$ samples in a binary classification problem, where the loss $\\ell$ is binary cross-entropy (BCE), where $g_i = \\hat{p}_i - y_i$ and $h_i = \\hat{p}_i(1 - \\hat{p}_i)$. Suppose $\\sum_{i \\in I_j} g_i = -1.20$, $\\sum_{i \\in I_j} h_i = 0.60$, and regularization $\\lambda = 1.0$.\n* Optimal leaf output:\n  \n  $$\n  w_j^* = -\\frac{-1.20}{0.60 + 1.0} = \\frac{1.20}{1.60} = +0.75\\,\\text{logits}\n  $$\n  \n* If learning rate $\\eta = 0.1$, every sample in leaf $j$ has its predicted log-odds updated by $\\Delta F = 0.1 \\times 0.75 = +0.075$.\n\n**Is a split worth it?** Give each group a score, its total slope squared divided by its total bend plus $\\lambda$. The gain is half of (left score + right score − parent score), minus the cost $\\gamma$ of an extra leaf. Suppose the left group has slope −2 and bend 1, the right has slope 2 and bend 1, and $\\lambda = 1$. Each side scores 4 / 2 = 2. The parent's slopes cancel, so it scores 0. The gain is 2 minus $\\gamma$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Increasing the number of trees $B$ in a Random Forest causes overfitting just like increasing the number of boosting rounds $M$ in Gradient Boosting.\n  * *Correction:* A random forest averages its trees. Adding more makes the average steadier, and its variance falls towards $\\rho \\sigma^2$. The extra trees do not chase leftover errors, although a forest of very deep trees can still fit noise. In gradient boosting each new tree fits what is left, and late in training much of that is noise. Watch the error on held-out data and stop when it no longer falls."
            }
          ],
          "lab": "lab-boosting-residuals",
          "labPrompt": "Press Next tree a few times. The tree on the right is fitted to the red misses, then part of it is added on the left. Try a learning rate of 1, then a depth of 4. Find the point where the error on new readings stops falling.",
          "questions": [
            {
              "prompt": "A 100-tree random forest has per-tree prediction variance 0.64 and equal pairwise prediction correlation 0.15. What is the variance of the averaged prediction?",
              "answer": "The shared contribution is $0.15(0.64)=0.0960$ and the term that averages down is $(1-0.15)(0.64)/100=0.00544$. Their sum is 0.10144."
            },
            {
              "prompt": "Each tree has prediction variance 0.64 and pairwise prediction correlation 0.15. What variance does their average approach as the tree count tends to infinity?",
              "answer": "The independent contribution vanishes, leaving the shared variance floor $0.15(0.64)=0.0960$. More trees alone cannot remove this floor."
            },
            {
              "prompt": "An XGBoost node has gradients [−2.0, −1.0, +1.5, +1.5] and unit Hessians. A candidate split separates the first two samples from the last two. What is the net gain with leaf penalty 1.0 and split cost 0.5?",
              "answer": "The parent gradient sum is zero. Each child has squared gradient sum 9 and penalized Hessian sum 3, giving child scores of 3 each. The gain is $(3+3-0)/2-0.5=2.5$."
            },
            {
              "prompt": "An XGBoost candidate split has net gain +2.5 after its split cost. Should the gain criterion accept it?",
              "answer": "Yes. Its positive net gain shows that the estimated loss reduction exceeds the split cost."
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
          "intuition": "Plot pump readings as dots marked healthy or faulty. Several lines may separate the groups. Choose one with room for new readings near the closest examples.",
          "title": "Support Vector Machines and Kernel Methods",
          "summary": "Find a boundary with space between it and the nearest classes. Use a kernel when a straight boundary in the original measurements is too simple.",
          "outcome": "Derive the maximum-margin hyperplane for Support Vector Machines (SVMs), formulate soft-margin slack penalties, and apply the kernel trick via Radial Basis Function (RBF) and polynomial Mercer kernels.",
          "markdown": true,
          "concepts": [
            {
              "title": "Maximum-Margin Hyperplane and Hard-Margin SVM",
              "text": "A **margin** measures the gap between the decision boundary and the closest training examples. The **support vectors** are the examples that hold that boundary in place.\n\nPicture the boundary as the centre line of a street with no readings on it. A **support vector machine** (SVM) looks for the widest street that keeps the two groups apart. First suppose a straight line can separate them completely.\n\nThe boundary is the set of points where the score $\\mathbf{w}^\\top \\mathbf{x} + b$ is zero. With two inputs it is a line, and with more it is called a **hyperplane**. Label the groups $y = +1$ and $y = -1$. A point is on its correct side when label times score is positive. To turn a score into a distance, divide by the length of the weight vector, $\\|\\mathbf{w}\\|_2$.\n\nFor example, take weights (0.6, 0.8) and $b = -1$. The weight vector has length 1. The point (3, 1.5) scores 1.8 + 1.2 − 1 = 2, so it lies a distance of 2 from the boundary.\n\nWe may multiply the weights and $b$ by any positive number without moving the line. Use that freedom to make the closest points score exactly 1 or −1. The distance from the centre line to each edge is then $\\frac{1}{\\|\\mathbf{w}\\|_2}$, and the whole street is $\\frac{2}{\\|\\mathbf{w}\\|_2}$ wide. A wide street needs a short weight vector. So make the weights small, and require every point to stay out of the street:\n\n$$\n\\min_{\\mathbf{w}, b} \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 \\quad \\text{subject to} \\quad y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) \\ge 1, \\quad \\forall i = 1, \\dots, n\n$$"
            },
            {
              "title": "Soft-Margin SVM and Hinge Loss",
              "text": "A **soft margin** lets some observations cross the margin or the boundary for a cost. That gives a useful trade-off when a few noisy measurements would otherwise force a narrow boundary.\n\nWhen the groups overlap, no empty street exists. Give each point an allowance, called **slack** $\\xi_i$ (the Greek letter xi), that says how far it falls short of a score of 1. A point that scores 1.4 on its correct side needs no slack. One that scores 0.3 needs 0.7. One on the wrong side at −0.5 needs 1.5. Together they need 2.2. The setting $C$ is the price per unit of slack:\n\n$$\n\\min_{\\mathbf{w}, b, \\boldsymbol{\\xi}} \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C \\sum_{i=1}^n \\xi_i \\quad \\text{subject to} \\quad y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) \\ge 1 - \\xi_i, \\quad \\xi_i \\ge 0\n$$\n\nThe slack each point needs is $\\max(0, 1 - y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b))$. This is the **hinge loss**, named after its shape. It is flat at zero and then rises in a straight line. Putting it into the formula shows that the soft-margin SVM is a familiar recipe, a loss on the training examples plus a penalty on large weights:\n\n$$\n\\mathcal{L}_{\\text{SVM}}(\\mathbf{w}, b) = \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C \\sum_{i=1}^n \\max\\left(0, 1 - y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b)\\right)\n$$\n\n* **Small $C$:** Slack is cheap. The street stays wide even if some points end up inside it. This usually means more bias and less variance.\n* **Large $C$:** Slack is expensive. The street narrows to fit the training points closely. This usually means less bias and more variance."
            },
            {
              "title": "Dual Formulation and the Kernel Trick",
              "text": "A **kernel** calculates how two inputs compare in a feature space. It can let a linear separator in that space produce a curved boundary in the original coordinates without building the extra coordinates explicitly.\n\nImagine readings on one line, with the faulty ones at both ends and the healthy ones in the middle. No single cut separates them. Now give each reading a second coordinate, its square. The outer readings rise above the middle ones, and one level line separates the groups. The trick below gets this effect without ever writing down the extra coordinates.\n\nFirst rewrite the problem. Give each training point its own number $\\alpha_i \\ge 0$, called a **Lagrange multiplier**, which measures how hard that point pushes on the boundary. The rewritten version is called the **dual** problem. In it, the inputs appear **only inside dot products** $\\mathbf{x}_i^\\top \\mathbf{x}_j$, which compare two points at a time:\n\n$$\n\\max_{\\boldsymbol{\\alpha}} \\sum_{i=1}^n \\alpha_i - \\frac{1}{2} \\sum_{i=1}^n \\sum_{j=1}^n \\alpha_i \\alpha_j y_i y_j (\\mathbf{x}_i^\\top \\mathbf{x}_j) \\quad \\text{s.t.} \\quad 0 \\le \\alpha_i \\le C, \\quad \\sum_{i=1}^n \\alpha_i y_i = 0\n$$\n\nAt the best solution, any point safely outside the street ($y_i f(\\mathbf{x}_i) > 1$) has $\\alpha_i = 0$ and does not push at all. This follows from the Karush–Kuhn–Tucker (KKT) conditions, the rules a constrained optimum must satisfy. Only points on the edge, inside the street or on the wrong side can have $\\alpha_i > 0$. These are the **support vectors**, the set $\\mathcal{S}$.\n\nLet $\\phi(\\mathbf{x})$ be the list of extra coordinates. Because only dot products matter, we just need the dot product of two such lists. A **kernel** $K(\\mathbf{x}, \\mathbf{z}) = \\langle \\phi(\\mathbf{x}), \\phi(\\mathbf{z}) \\rangle_{\\mathcal{H}}$ gives that number directly from the original inputs.\n\nFor example, take (1, 2) and (3, 1). Their dot product is 5, and squaring it gives 25. The long way first builds the coordinates $(x_1^2, \\sqrt{2}\\,x_1 x_2, x_2^2)$ for both points. That gives (1, 2.83, 4) and (9, 4.24, 1), and their dot product is 9 + 12 + 4 = 25. Both ways agree, and the kernel skips the extra list.\n\nNot every formula is a kernel. It must be symmetric and positive semi-definite, which guarantees that a matching space of coordinates $\\mathcal{H}$ exists. The usual names are **Mercer kernel** for the function and reproducing kernel Hilbert space (RKHS) for the space. To score a new point, compare it with each support vector and add up their pushes:\n\n$$\nf(\\mathbf{x}) = \\sum_{i \\in \\mathcal{S}} \\alpha_i y_i K(\\mathbf{x}_i, \\mathbf{x}) + b\n$$\n\nCommon kernels include:\n* **Polynomial Kernel (degree $p$):** $K(\\mathbf{x}, \\mathbf{z}) = (\\mathbf{x}^\\top \\mathbf{z} + c)^p$\n* **Radial Basis Function (RBF / Gaussian) Kernel:** $K(\\mathbf{x}, \\mathbf{z}) = \\exp\\left( -\\gamma \\|\\mathbf{x} - \\mathbf{z}\\|_2^2 \\right)$, where $\\gamma = \\frac{1}{2\\sigma^2} > 0$ sets how quickly similarity fades with distance. With $\\gamma = 0.5$, points 1 apart have similarity 0.61 and points 2 apart have 0.14. A larger $\\gamma$ means each support vector affects only its close neighbours. The matching list of extra coordinates would be infinitely long, so the shortcut is essential here.\n\n**Why the shortcut is exact:** Let $\\mathbf{x} = [x_1, x_2]^\\top$ and $\\mathbf{z} = [z_1, z_2]^\\top$. Consider the homogeneous quadratic kernel $K(\\mathbf{x}, \\mathbf{z}) = (\\mathbf{x}^\\top \\mathbf{z})^2$:\n\n$$\n(\\mathbf{x}^\\top \\mathbf{z})^2 = (x_1 z_1 + x_2 z_2)^2 = x_1^2 z_1^2 + 2 x_1 x_2 z_1 z_2 + x_2^2 z_2^2 = \\langle \\phi(\\mathbf{x}), \\phi(\\mathbf{z}) \\rangle\n$$\n\nwhere $\\phi(\\mathbf{x}) = [x_1^2, \\sqrt{2}\\, x_1 x_2, x_2^2]^\\top \\in \\mathbb{R}^3$. Computing $K(\\mathbf{x}, \\mathbf{z})$ requires $O(d)$ operations instead of $O(d^2)$ in explicit $\\phi$-space."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* SVMs scale gracefully to datasets with millions of rows ($n > 10^6$).\n  * *Correction:* Exact kernel SVMs compare training points in pairs. The full table of comparisons, $\\mathbf{K}_{ij} = K(\\mathbf{x}_i, \\mathbf{x}_j)$, has $n^2$ entries. For 100,000 rows that is ten billion numbers. Training time grows faster still, between $n^2$ and $n^3$. For $n > 50,000$, use linear SVMs (`LinearSVC`), Random Fourier Features (Rahimi & Recht), gradient-boosted decision trees (GBDTs), or neural networks, which learn their own features in layers and have their own lessons later."
            }
          ],
          "lab": "lab-rbf-svm-boundary",
          "labPrompt": "Move the reading marked ? and watch which support vectors pull on it. Raise γ to 20 and the pull reaches only close neighbours. Lower it to 0.1 and almost everything pulls at once. Then change C and see how many support vectors remain.",
          "questions": [
            {
              "prompt": "A linear hard-margin SVM has weights (3, −4) and bias −5. What is the total distance between its canonical margin boundaries?",
              "answer": "The weight norm is $\\sqrt{3^2+(-4)^2}=5$. The total margin width is $2/5=0.4$."
            },
            {
              "prompt": "A hard-margin SVM has weights (3, −4) and bias −5. How does the positive point (4, 0.5) lie relative to its margin?",
              "answer": "Its signed functional margin is $(+1)[3(4)-4(0.5)-5]=5$. This exceeds 1, so the point lies strictly outside the margin on the correct side."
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
          "intuition": "Some readings in a vibration log cluster around two operating conditions, while others sit between them. Decide how to describe both clear and uncertain memberships.",
          "title": "Clustering: k-Means, Gaussian Mixture Models, and EM",
          "summary": "Group observations without labels. Compare assigning each point to its nearest centre with estimating how likely it is to belong to each group.",
          "outcome": "Execute Lloyd's algorithm with $k$-means++ initialization, formulate Gaussian Mixture Models (GMMs) as latent-variable density estimators, and derive the Expectation-Maximization (EM) E-step and M-step updates.",
          "markdown": true,
          "concepts": [
            {
              "title": "\\(k\\)-Means Clustering and Lloyd's Algorithm",
              "text": "Start with a dataset of feature vectors \\(\\mathcal{D} = \\{\\mathbf{x}_1, \\dots, \\mathbf{x}_n\\}\\). For a vibration log, each vector could contain a reading's average vibration and its peak vibration. The operating-condition labels \\(y_i\\) are unavailable. **k-means** keeps a set of centres. Each round assigns the readings to their nearest centre, then moves each centre to the average of the readings assigned to it.\n\nTry it with four readings on a line, 2, 3, 9 and 10, and starting centres at 4 and 8. The readings 2 and 3 are nearest to 4, and 9 and 10 are nearest to 8. The average of 2 and 3 is 2.5, and the average of 9 and 10 is 9.5, so the centres move there. The next round changes nothing, and the method stops.\n\nTo judge a grouping, square each reading's distance to its centre and add the results. Before the move the total was 4 + 1 + 1 + 4 = 10. After it, the total is 4 × 0.25 = 1. This total is the **within-cluster sum of squares** (WCSS), also called inertia. For $K$ groups $C_1, \\dots, C_K$ with centres, or **centroids**, $\\boldsymbol{\\mu}_1, \\dots, \\boldsymbol{\\mu}_K$:\n\n$$\nJ(\\{C_k\\}, \\{\\boldsymbol{\\mu}_k\\}) = \\sum_{k=1}^K \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2\n$$\n\nThe two repeated steps are known as **Lloyd's algorithm**:\n1. **Assignment Step:** Assign each point to its nearest centroid: $c_i = \\arg\\min_{k \\in \\{1, \\dots, K\\}} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2$.\n2. **Update Step:** Recompute each centroid as the arithmetic mean of assigned points: $\\boldsymbol{\\mu}_k = \\frac{1}{|C_k|} \\sum_{\\mathbf{x}_i \\in C_k} \\mathbf{x}_i$.\n\nNeither step can raise the total, so the method always settles. It may settle on a poor grouping, though, because the result depends on where the centres start. Running it several times and keeping the lowest total helps.\n\n**$k$-means++** (Arthur & Vassilvitskii, 2007) spreads out the starting centres. It picks the first one at random from the readings. Each later one is more likely to be a reading far from the centres already chosen, with a chance proportional to its squared distance $D(\\mathbf{x}_i)^2 = \\min_{j < k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_j\\|_2^2$. On average, the starting total is then within a factor of order $\\ln K$ of the best possible."
            },
            {
              "title": "Gaussian Mixture Models (GMMs) and the EM Algorithm",
              "text": "A **mixture model** describes the readings as coming from overlapping distributions. A point between centres can have some probability of belonging to each group.\n$k$-means puts every reading in exactly one group, and it works best when the groups are round and similar in size. A reading halfway between two groups deserves a more careful answer, such as “60% group 1 and 40% group 2”.\n\nA **Gaussian mixture model** (GMM) gives that kind of answer. It describes the data as several bell curves added together. Each bell has a centre, a width and a share of the readings. Suppose group 1 holds 60% of readings and is centred at 0, and group 2 holds 40% and is centred at 3, with equal widths. A reading at 1.5 is equally far from both centres, so its shares match the group sizes, 60% and 40%.\n\nThe height of the combined curve at $\\mathbf{x}$ is each bell's height times its share, added up:\n\n$$\np(\\mathbf{x} \\mid \\boldsymbol{\\theta}) = \\sum_{k=1}^K \\pi_k\\, \\mathcal{N}(\\mathbf{x} \\mid \\boldsymbol{\\mu}_k, \\mathbf{\\Sigma}_k)\n$$\n\nwhere $\\pi_k \\ge 0$ ($\\sum_{k=1}^K \\pi_k = 1$) are mixing weights, $\\boldsymbol{\\mu}_k \\in \\mathbb{R}^d$ are component means, and $\\mathbf{\\Sigma}_k \\in \\mathbb{R}^{d \\times d}$ are full covariance matrices.\n\nHow do we find the bells when nobody has labelled the readings? If we knew the shares, we could work out each bell. If we knew the bells, we could work out the shares. The **expectation-maximization** (EM) algorithm starts with a guess and alternates between the two.\n\nThe score it improves is the log-likelihood, the logarithm of how probable the readings are under the current bells. Maximizing $\\ln p(\\mathbf{X} \\mid \\boldsymbol{\\theta}) = \\sum_{i=1}^n \\ln \\left( \\sum_{k=1}^K \\pi_k \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_k, \\mathbf{\\Sigma}_k) \\right)$ directly has no single formula, because of the sum inside the logarithm. Write $z_i$ for the unseen group of reading $i$, called a **latent** variable because we never observe it. Each round of EM (Dempster et al., 1977) raises the log-likelihood or leaves it unchanged:\n1. **E-step (find the shares):** For each reading, multiply each bell's height there by that group's size. Then divide by the total so the shares add up to one. The share $\\gamma_{ik} = P(z_i = k \\mid \\mathbf{x}_i, \\boldsymbol{\\theta}^{(t)})$ is called the **responsibility** of group $k$ for reading $i$:\n   \n   $$\n   \\gamma_{ik} = \\frac{\\pi_k^{(t)} \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_k^{(t)}, \\mathbf{\\Sigma}_k^{(t)})}{\\sum_{j=1}^K \\pi_j^{(t)} \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_j^{(t)}, \\mathbf{\\Sigma}_j^{(t)})}\n   $$\n   \n2. **M-step (move the bells):** Recalculate each bell from its readings, counting each reading by its share. If readings 0, 1 and 3 belong to a group with shares 0.9, 0.6 and 0.1, the group holds 1.6 readings in total. Its new centre is (0 × 0.9 + 1 × 0.6 + 3 × 0.1) / 1.6 = 0.56. With $N_k = \\sum_{i=1}^n \\gamma_{ik}$ for the total share, the new size, centre and spread are:\n   \n   $$\n   \\pi_k^{(t+1)} = \\frac{N_k}{n}, \\qquad \\boldsymbol{\\mu}_k^{(t+1)} = \\frac{1}{N_k} \\sum_{i=1}^n \\gamma_{ik} \\mathbf{x}_i, \\qquad \\mathbf{\\Sigma}_k^{(t+1)} = \\frac{1}{N_k} \\sum_{i=1}^n \\gamma_{ik} (\\mathbf{x}_i - \\boldsymbol{\\mu}_k^{(t+1)})(\\mathbf{x}_i - \\boldsymbol{\\mu}_k^{(t+1)})^\\top\n   $$\n   \n\nIf every bell is round and its width shrinks towards zero ($\\mathbf{\\Sigma}_k = \\epsilon \\mathbf{I}_d$ with $\\epsilon \\to 0^+$), each share becomes 0 or 1. EM then does the same as $k$-means.\n\n**Numerical Example (1D GMM E-Step Responsibility):** Consider a 2-component 1D GMM with $\\pi_1 = 0.6$, $\\mu_1 = 0.0$, $\\sigma_1^2 = 1.0$ and $\\pi_2 = 0.4$, $\\mu_2 = 3.0$, $\\sigma_2^2 = 1.0$. For an observation $x = 1.5$:\n* $\\mathcal{N}(1.5 \\mid 0, 1) = \\frac{1}{\\sqrt{2\\pi}} e^{-1.5^2 / 2} = \\frac{1}{\\sqrt{2\\pi}} e^{-1.125} \\approx 0.39894 \\times 0.32465 = 0.12952$.\n* $\\mathcal{N}(1.5 \\mid 3, 1) = \\frac{1}{\\sqrt{2\\pi}} e^{-(1.5-3)^2 / 2} = 0.12952$ (equidistant from both means).\n* Weighted likelihoods: $\\pi_1 \\mathcal{N}_1 = 0.6 \\times 0.12952 = 0.07771$; $\\pi_2 \\mathcal{N}_2 = 0.4 \\times 0.12952 = 0.05181$.\n* Posterior responsibility for Cluster 1:\n  \n  $$\n  \\gamma_{1} = \\frac{0.07771}{0.07771 + 0.05181} = \\frac{0.07771}{0.12952} = 0.6000, \\qquad \\gamma_{2} = 0.4000\n  $$\n  \nEven though $x = 1.5$ is equidistant from both means, the larger prior weight $\\pi_1 = 0.6$ assigns $60\\%$ posterior responsibility to Cluster 1."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* One can select the optimal cluster count $K$ in a GMM simply by picking the $K$ that maximizes training log-likelihood $\\ln p(\\mathbf{X} \\mid \\boldsymbol{\\theta}_K)$.\n  * *Correction:* More bells can always fit the training data at least as well, so this rule would keep adding them. In the extreme, one bell can shrink onto a single reading and its height grows without limit. Adding a small amount to each width ($\\mathbf{\\Sigma}_k + 10^{-6}\\mathbf{I}$) prevents that. To choose $K$, charge for every extra setting. The **Bayesian information criterion** (BIC) adds a charge for each setting to a measure of misfit, and the lowest total wins: $\\text{BIC}(K) = p_K \\ln n - 2\\ln p(\\mathbf{X} \\mid \\hat{\\boldsymbol{\\theta}}_K)$, where $p_K$ is the number of values the model has to fit."
            }
          ],
          "lab": "lab-gmm-em-stepper",
          "labPrompt": "Press Next half-step. The first kind of step recolours the readings, and the second moves the outlines. Keep going until the message says the groups have settled. Then compare the BIC for two, three and four groups, letting each one settle first.",
          "questions": [
            {
              "prompt": "A one-dimensional k-means problem has data [1, 2, 8, 10] and centroids at 3 and 7. What cluster assignment does the first Lloyd step produce?",
              "answer": "The midpoint is 5. Points 1 and 2 are nearer 3 and points 8 and 10 are nearer 7, yielding clusters [1, 2] and [8, 10]."
            },
            {
              "prompt": "A Lloyd assignment step produces clusters [1, 2] and [8, 10]. What updated centroid vector follows?",
              "answer": "The cluster means are $(1+2)/2=1.5$ and $(8+10)/2=9.0$, giving centroids [1.5, 9.0]."
            },
            {
              "prompt": "Two one-dimensional clusters are [1, 2] around centroid 1.5 and [8, 10] around centroid 9. What is their total within-cluster sum of squares?",
              "answer": "Sum the squared residuals: $(1-1.5)^2+(2-1.5)^2+(8-9)^2+(10-9)^2=2.5$."
            },
            {
              "prompt": "How many free parameters does a two-component, full-covariance Gaussian mixture in four dimensions have?",
              "answer": "Each component has four means and $4(4+1)/2=10$ covariance entries. One of the two weights is free, so the total is $2(14)+1=29$."
            },
            {
              "prompt": "How many free parameters does a three-component, full-covariance Gaussian mixture in four dimensions have?",
              "answer": "Each component has four means and ten covariance entries. Two weights are free because all three sum to 1, so the total is $3(14)+2=44$."
            },
            {
              "prompt": "A full-covariance Gaussian mixture fits 200 observations. The two-component model has log likelihood −810 and 29 free parameters. What is its BIC?",
              "answer": "$\\mathrm{BIC}=-2(-810)+29\\ln(200)\\approx 1773.65$."
            },
            {
              "prompt": "A full-covariance Gaussian mixture fits 200 observations. The three-component model has log likelihood −795 and 44 free parameters. What is its BIC?",
              "answer": "$\\mathrm{BIC}=-2(-795)+44\\ln(200)\\approx 1823.13$."
            },
            {
              "prompt": "The two-component mixture has BIC 1773.65 and the three-component mixture has BIC 1823.13. Which does BIC select?",
              "answer": "BIC selects the two-component mixture because its score is lower. The additional component's likelihood gain does not offset its parameter penalty."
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
          "intuition": "A pump log has many sensors that tend to move together. A lower-dimensional view can reveal the main patterns while losing some detail. Check what the picture retains before interpreting it.",
          "title": "Principal Component Analysis and Manifold Learning",
          "summary": "Summarize a large set of measurements with fewer coordinates. Compare keeping the directions with the most variation with methods that try to retain local neighbours.",
          "outcome": "Derive Principal Component Analysis (PCA) from both maximum projected variance and minimum reconstruction error, compute explained variance ratios via eigendecomposition/SVD, and contrast linear PCA with nonlinear maps such as UMAP (uniform manifold approximation and projection).",
          "markdown": true,
          "concepts": [
            {
              "title": "Principal Component Analysis (PCA)",
              "text": "**Principal component analysis** (PCA) finds the straight directions along which centred data varies most. Picture a long, tilted cloud of dots. Its first component follows the length of the cloud.\n\nImagine two sensors that nearly always rise together. Instead of storing both readings, store one number that says how far along their shared line a reading lies. You lose only the small distance from the line.\n\nFirst **centre** the data by subtracting each column's average, so the cloud sits around zero. Then summarise its shape in the **covariance matrix** $\\mathbf{S}$. Its diagonal holds each input's variance, and the other entries say how strongly two inputs rise and fall together. For centred data $\\tilde{\\mathbf{X}}$ with $n$ rows, $\\mathbf{S} = \\frac{1}{n - 1} \\tilde{\\mathbf{X}}^\\top \\tilde{\\mathbf{X}}$.\n\nPCA then finds $k$ directions $\\mathbf{w}_1, \\dots, \\mathbf{w}_k$, the **principal components**. Each has length 1 and is at right angles to the others. Together they form the columns of $\\mathbf{W}_k$. There are two ways to say which directions are best, and they give the same answer:\n1. **Keep the most spread:** Drop every reading straight onto a line, and measure how spread out the landing points are. The first component is the line with the greatest spread. The landing positions $\\mathbf{z}_1 = \\tilde{\\mathbf{X}}\\mathbf{w}_1$ are called **scores**:\n   \n   $$\n   \\max_{\\|\\mathbf{w}_1\\|_2 = 1} \\mathbf{w}_1^\\top \\mathbf{S} \\mathbf{w}_1\n   $$\n   \n   The solution is a direction that $\\mathbf{S}$ only stretches and does not turn. Such a direction is an **eigenvector**, and the amount of stretch is its **eigenvalue**. To see why, use a Lagrange multiplier $\\lambda_1$ to hold the length at 1. Setting $\\nabla_{\\mathbf{w}_1}(\\mathbf{w}_1^\\top \\mathbf{S} \\mathbf{w}_1 - \\lambda_1(\\mathbf{w}_1^\\top \\mathbf{w}_1 - 1)) = \\mathbf{0}$ gives:\n   \n   $$\n   \\mathbf{S} \\mathbf{w}_1 = \\lambda_1 \\mathbf{w}_1\n   $$\n   \n   Thus, $\\mathbf{w}_1, \\dots, \\mathbf{w}_k$ are the **top $k$ eigenvectors** of $\\mathbf{S}$ ordered by descending eigenvalues $\\lambda_1 \\ge \\lambda_2 \\ge \\dots \\ge \\lambda_d \\ge 0$, and the projected variance along component $j$ equals $\\lambda_j$.\n2. **Lose the least detail:** Rebuild each reading from its scores and measure how far the copy is from the original. PCA makes the total squared gap as small as possible, and that gap is the variance in the directions you dropped. If the variances are 6 and 1 and you keep the first, you lose 1. In symbols, projecting $\\tilde{\\mathbf{x}}_i$ onto $\\mathbf{z}_i = \\mathbf{W}_k^\\top \\tilde{\\mathbf{x}}_i \\in \\mathbb{R}^k$ and reconstructing $\\hat{\\mathbf{x}}_i = \\mathbf{W}_k \\mathbf{z}_i = \\mathbf{W}_k \\mathbf{W}_k^\\top \\tilde{\\mathbf{x}}_i$ gives the smallest possible squared error $\\frac{1}{n-1}\\sum_{i=1}^n \\|\\tilde{\\mathbf{x}}_i - \\hat{\\mathbf{x}}_i\\|_2^2 = \\sum_{j=k+1}^d \\lambda_j$.\n\nSoftware usually applies the singular value decomposition (SVD) from the vectors lesson straight to the data, $\\tilde{\\mathbf{X}} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top$. Skipping the covariance matrix loses less precision to rounding. Here $\\mathbf{W}_k = \\mathbf{V}_{:, 1:k}$ and $\\lambda_j = \\frac{\\sigma_j^2}{n - 1}$. \n\nHow many components are enough? Compare the variance you kept with the total. With variances 6 and 1, the first component keeps 6 out of 7, about 86%. This share is the **explained variance ratio** (EVR):\n\n$$\n\\text{EVR}(k) = \\frac{\\sum_{j=1}^k \\lambda_j}{\\sum_{j=1}^d \\lambda_j}\n$$\n\n**Numerical Example (2D PCA Eigendecomposition):** Suppose centered data in $\\mathbb{R}^2$ has sample covariance matrix $\\mathbf{S} = \\begin{bmatrix} 5 & 2 \\\\ 2 & 2 \\end{bmatrix}$.\n* Characteristic polynomial: $\\det(\\mathbf{S} - \\lambda \\mathbf{I}) = (5 - \\lambda)(2 - \\lambda) - 4 = \\lambda^2 - 7\\lambda + 6 = (\\lambda - 6)(\\lambda - 1) = 0$.\n* Eigenvalues: $\\lambda_1 = 6$, $\\lambda_2 = 1$.\n* First eigenvector ($\\lambda_1 = 6$): $(\\mathbf{S} - 6\\mathbf{I})\\mathbf{w}_1 = \\begin{bmatrix} -1 & 2 \\\\ 2 & -4 \\end{bmatrix}\\mathbf{w}_1 = \\mathbf{0} \\implies \\mathbf{w}_1 = \\frac{1}{\\sqrt{5}} \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} \\approx \\begin{bmatrix} 0.8944 \\\\ 0.4472 \\end{bmatrix}$.\n* Explained Variance Ratio of PC1: $\\text{EVR}(1) = \\frac{6}{6 + 1} = \\frac{6}{7} \\approx 85.71\\%$."
            },
            {
              "title": "Nonlinear Manifold Learning: t-SNE and UMAP",
              "text": "**Manifold learning** looks for lower-dimensional structure that may curve through the original space. Think of points on a rolled sheet. Two points on adjacent turns may be close through the air and far apart along the sheet.\n\nPCA can only use straight directions, so it presses the layers of the roll on top of each other. Other methods start from a simpler question, which readings are close neighbours? They then arrange points on a flat map so that neighbours stay near each other:\n* **t-SNE (t-distributed stochastic neighbour embedding; van der Maaten & Hinton, 2008):** Turns distances between readings into similarities, $p_{j|i}$, which are high for close neighbours and almost zero for distant ones. It does the same on the map, giving $q_{ij} \\propto (1 + \\|\\mathbf{y}_i - \\mathbf{y}_j\\|_2^2)^{-1}$. Then it moves the map points until the two sets of similarities agree, measured by the KL divergence $D_{\\text{KL}}(P \\,\\|\\, Q)$ from the probability lesson. On the map, similarity fades slowly. Two map points 1 apart have a raw similarity of 1 / (1 + 1) = 0.5, and 3 apart 1 / (1 + 9) = 0.1. This leaves room to spread out readings that would otherwise crowd together.\n* **UMAP (uniform manifold approximation and projection; McInnes et al., 2018):** Joins each reading to its $k$ nearest neighbours, with stronger links to closer ones. It then arranges the map so that linked points attract each other and a random sample of unlinked points push apart. In the paper this weighted network is called a fuzzy simplicial complex, and the layout is scored with a cross-entropy loss. UMAP is often faster than t-SNE on large datasets. How well either one keeps the large-scale layout depends on the settings and the starting positions."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* In a UMAP or t-SNE 2D scatter plot, the size of a group, or the distance between two far-apart groups, shows their real size or distance in the original data.\n  * *Correction:* Both methods judge “close” separately for each point, using the distance to its own neighbours. Tight groups therefore spread out on the map and loose groups shrink; **never run $k$-means clustering on t-SNE/UMAP coordinates** to infer cluster sizes or distances. Cluster in the original space instead, or after PCA."
            }
          ],
          "lab": "lab-pca-projection",
          "labPrompt": "Turn the line until the red sticks are as short as you can make them. Read off the angle and the share kept. Then turn it a further 90 degrees and see what happens to the scores.",
          "questions": [
            {
              "prompt": "A six-sensor telemetry covariance matrix has eigenvalues [14.0, 4.0, 1.2, 0.5, 0.2, 0.1]. What is the minimum number of principal components that retain at least 90% of total variance?",
              "answer": "The total is 20.0. The first component retains 14.0/20.0 = 70%, while the first two retain 18.0/20.0 = 90%. The minimum is two components."
            },
            {
              "prompt": "Keeping the two largest principal components leaves discarded covariance eigenvalues [1.2, 0.5, 0.2, 0.1]. What total squared reconstruction error per sample does this omitted variance represent under the lesson's population normalization?",
              "answer": "The reconstruction error is the sum of the discarded eigenvalues, $1.2+0.5+0.2+0.1=2.0$."
            },
            {
              "prompt": "PCA on unscaled temperature and pressure features aligns its first component almost entirely with pressure. The standard deviations are 8 K and 1,100 Pa. Why?",
              "answer": "PCA maximizes variance in the supplied coordinates. Pressure's large numeric variance in pascals dominates temperature's numeric variance in kelvin, so the leading direction is nearly the pressure axis."
            },
            {
              "prompt": "A PCA analysis should give temperature and pressure comparable starting scales. What preprocessing addresses the mismatch between kelvin and pascal variability?",
              "answer": "Centre each feature and divide it by its own standard deviation before fitting PCA. Fit these transformations on training data if the PCA will be evaluated on a holdout."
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
