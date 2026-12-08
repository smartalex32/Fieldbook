export default [
  {
    unitId: 'classical-supervised',
    beforeLessonId: 'foundations-sup-erm',
    lesson: {
      id: 'foundations-sup-framing',
      title: 'Problem Framing, Data Pipelines, and Baselines',
      summary: 'Before fitting any regression or classification algorithm, engineers must decide whether machine learning is appropriate, translate an operational goal into a leakage-free prediction target, prepare messy tabular inputs safely, and measure simple baselines.',
      outcome: 'Formulate a real-world engineering problem as a well-scoped prediction task with an aligned evaluation metric, design a leakage-free preprocessing pipeline for missing and categorical data, and benchmark simple dummy and linear baselines before iterating on model complexity.',
      markdown: true,
      concepts: [
        {
          title: 'Framing the Prediction Task and Operational Objective',
          text: 'Most machine learning (ML) failures begin before training starts—when the mathematical objective optimized during training does not match the decision the system actually supports. Following Google\'s *Rules of Machine Learning* (Zinkevich, 2017) and Goodfellow et al. (2016, Ch. 11), rigorous framing answers four questions before choosing an algorithm:\n\n1. **Is ML warranted?** If a deterministic physical law, lookup table, or simple threshold rule already meets accuracy and maintainability targets, ship the rule first and log data for future modeling.\n2. **What is the unit of prediction and horizon?** Specify *what* entity is scored (e.g., a turbine hour, a patient discharge, a transaction), *when* the prediction is made ($t_{\\text{pred}}$), and *when* the ground-truth label is observed ($t_{\\text{outcome}} > t_{\\text{pred}}$). Any feature generated after $t_{\\text{pred}}$ is **post-outcome leakage** and will be unavailable at inference time.\n3. **What task family matches the action?** Regression predicts a continuous quantity ($y \\in \\mathbb{R}$); binary or multiclass classification estimates event probabilities ($P(Y = k \\mid \\mathbf{x})$); ranking orders a finite slate of candidates when inspection capacity is capped (e.g., top $50$ alerts per shift).\n4. **How does the offline loss align with operational value?** Training optimizes a differentiable **proxy loss** (such as cross-entropy or Mean Squared Error, MSE), whereas deployment is governed by asymmetric error costs, latency limits, and human review capacity. Define both a **single-number primary evaluation metric**—such as **Area Under the Precision-Recall Curve (AUPRC)** (summarizing the trade-off between **precision**, the fraction of flagged positives that are true positives, and **recall**, the fraction of true positives caught) or expected cost at capacity—and **guardrail constraints** (such as inference latency or calibration error) before running experiments.'
        },
        {
          title: 'Data Pipelines, Missingness, and Feature Encoding',
          text: 'Real-world datasets contain missing entries, mixed categorical codes, heavy-tailed physical quantities, and schema drift—never clean pre-normalized matrices. Every transformation must be encapsulated inside a deterministic **preprocessing pipeline** fitted strictly on the training split and applied unchanged at validation, test, and serving time (preventing **training-serving skew**).\n\n* **Handling Missing Values:** Missingness falls into three statistical regimes: *Missing Completely at Random* (MCAR, e.g., random packet drop), *Missing at Random* (MAR, missingness depends on other observed columns), and *Missing Not at Random* (MNAR, e.g., a sensor saturates or fails specifically during an anomaly). Simply dropping rows discards signal and introduces selection bias. Instead, impute continuous features using training-split median or mean values and add a binary **missingness indicator** $m_j = \\mathbb{I}[x_j \\text{ is missing}]$ so the model can learn whether absence itself is predictive.\n* **Encoding Categorical Features:**\n  * **One-Hot Encoding** maps a low-cardinality category $c \\in \\{1, \\dots, K\\}$ to a binary vector in $\\{0, 1\\}^K$, reserving an explicit `UNKNOWN` bucket for unseen production categories.\n  * **Smoothed Out-of-Fold Target Encoding** handles high-cardinality categories (e.g., thousands of part IDs or postal codes) without creating thousands of sparse columns. For category $c$ with $n_c$ training observations and empirical target mean $\\bar{y}_c$, empirical Bayes smoothing shrinks rare categories toward the training-fold global mean $\\bar{y}_{\\text{global}}$ using smoothing strength $m > 0$:\n\n$$\n\\hat{\\mu}_c = \\frac{n_c \\bar{y}_c + m \\bar{y}_{\\text{global}}}{n_c + m}\n$$\n\n  Computing $\\hat{\\mu}_c$ strictly out-of-fold inside the training split prevents target leakage.\n* **Scaling and Provenance:** Skewed positive quantities (such as revenue or vibration energy spanning orders of magnitude) benefit from $\\ln(1 + x)$ compression before standardization. Document dataset origin, sampling gaps, labeling rules, and intended exclusions in a **Datasheet for Datasets** (Gebru et al., 2021).'
        },
        {
          title: 'Baseline-First Engineering and Iterative Improvement',
          text: 'Complex architectures hide pipeline bugs, label errors, and weak features. A disciplined workflow establishes a **baseline ladder** on the exact same validation split before tuning expressive models:\n\n1. **Trivial Dummy Baseline:** Predicts the training-set mean $\\bar{y}$ (for regression), the constant training class prevalence $\\hat{p} = \\bar{y}$ (for probabilistic classification), or the last observed value $\\hat{y}_t = y_{t-1}$ (for forecasting). Any model that cannot beat the dummy baseline has a bug or no predictive signal.\n2. **Domain Heuristic Baseline:** Encodes existing engineering rules (e.g., flag a bearing if temperature exceeds $85^\\circ\\text{C}$), verifying whether ML adds measurable lift over current operations.\n3. **Simple Regularized Linear Baseline:** Fits a fast linear or logistic model with clean preprocessing. It verifies the end-to-end feature pipeline, provides an interpretable coefficient sanity check, and sets the quantitative floor that tree ensembles or neural networks must exceed to justify their maintenance cost.\n\n**Numerical Example (Why Baselines Catch the Accuracy Trap):** Suppose a manufacturing validation set has $n = 1{,}000$ assemblies with $50$ true defects ($5.0\\%$ prevalence) and $950$ non-defects.\n* A majority-class dummy classifier predicting $\\hat{y} = 0$ for every unit achieves **$95.0\\%$ accuracy** while catching **$0\\%$ of defects** ($\\text{Recall} = 0$, undefined precision).\n* A constant probability baseline predicting $\\hat{p} = 0.05$ for every unit achieves expected Binary Cross-Entropy (log-loss):\n\n$$\n\\mathcal{L}_{\\text{dummy}} = -\\left( 0.05 \\ln(0.05) + 0.95 \\ln(0.95) \\right) = -\\left( -0.1498 - 0.0487 \\right) = 0.1985\\,\\text{nats}\n$$\n\nand a baseline **AUPRC** equal to the positive base rate ($0.050$). If a first logistic baseline lowers validation log-loss to $0.132\\,\\text{nats}$ and raises AUPRC to $0.42$, you have verified real predictive signal; if log-loss stays near $0.198\\,\\text{nats}$, inspect features and labels before trying deeper models.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Raw classification accuracy of $95\\%$ is a strong result regardless of class balance.\n  * *Correction:* On a dataset with $5\\%$ positive prevalence, predicting the majority class for every input scores $95\\%$ accuracy with zero operational value. Always compare against a constant-prevalence dummy baseline using proper scoring rules (log-loss / Brier score) and task-aligned metrics (AUPRC, recall at fixed review capacity, or expected cost).\n* *Misconception:* Computing missing-value medians or target encodings once over the entire CSV file before splitting is just harmless data cleaning.\n  * *Correction:* Any statistic computed across validation or test rows leaks target or feature distribution information into training, creating inflated offline metrics and training-serving skew when live data arrives.'
        }
      ],
      questions: [
        {
          prompt: 'Optional extension · Of 2,000 inspected wind-turbine blades, 40 have structural cracks. What accuracy does a dummy classifier get if it predicts no crack for every blade?',
          answer: 'It correctly labels the 1,960 blades without cracks. Its accuracy is 1,960/2,000 = 98.0%.'
        },
        {
          prompt: 'Optional extension · Of 2,000 inspected wind-turbine blades, 40 have structural cracks. What recall does a dummy classifier get if it predicts no crack for every blade?',
          answer: 'It detects zero of the 40 actual cracks, so recall is 0%. Its high accuracy reflects the rarity of cracks.'
        },
        {
          prompt: 'Optional extension · Of 2,000 inspected wind-turbine blades, 40 have structural cracks. What is the binary cross-entropy loss in nats, to four decimal places, if the model assigns crack probability 0.02 to every blade?',
          answer: 'The positive fraction is 0.02 and the negative fraction is 0.98. The average loss is $-[0.02\\ln(0.02)+0.98\\ln(0.98)] = 0.0980$ nats. A candidate\'s held-out log loss can be compared against this prevalence-only baseline.'
        },
        {
          prompt: 'Optional extension · A defect-prediction training fold has a global defect rate of 0.05 and target-encoding smoothing weight m = 20. What is the smoothed encoding for a supplier seen in two samples, both defective?',
          answer: 'The weighted average is $[2(1.00)+20(0.05)]/(2+20) \\approx 0.1364$.'
        },
        {
          prompt: 'Optional extension · A defect-prediction training fold has a global defect rate of 0.05 and target-encoding smoothing weight m = 20. What is the smoothed encoding for a supplier seen in 200 samples, of which 30 are defective?',
          answer: 'The supplier\'s empirical defect rate is 30/200 = 0.15. The weighted average is $[200(0.15)+20(0.05)]/(200+20) \\approx 0.1409$.'
        },
        {
          prompt: 'Optional extension · A training fold has a global defect rate of 0.05. One supplier has two defects in two samples and another has 30 defects in 200 samples. Why does smoothing with weight m = 20 protect generalization?',
          answer: 'The rare supplier\'s raw rate of 1.00 rests on just two observations, so the global rate pulls its encoding strongly toward 0.05. The established supplier\'s larger sample gives its observed 0.15 more weight. Compute the encodings out of fold so each training row\'s own label cannot leak into its feature.'
        },
        {
          prompt: 'A model predicts 30-day emergency readmission at discharge. Its inputs include length of stay, number of discharge medications, whether a follow-up visit was booked before discharge and an embedding of the post-discharge emergency triage note. Which input leaks the outcome?',
          answer: 'The post-discharge triage note embedding. The note exists only after the patient has returned, while the model must make its prediction at discharge.'
        },
        {
          prompt: 'A readmission model looks excellent offline with a post-discharge emergency triage note embedding as a feature. Why would that apparent advantage disappear when the model runs at discharge?',
          answer: 'The offline model can infer readmission from the presence or content of the later note. The note is unavailable at discharge, so the model loses its apparent signal when deployed.'
        },
        {
          prompt: 'What feature-join condition prevents a readmission model from seeing a triage note created after the discharge prediction?',
          answer: 'Enforce point-in-time joins. A record can contribute a feature only if its availability timestamp is on or before the discharge prediction timestamp.'
        },
        {
          prompt: 'How can a pre-training audit flag a readmission feature that appears to encode the outcome by itself?',
          answer: 'Evaluate individual features on a held-out split. An unusually high single-feature AUROC prompts a provenance check against the dataset documentation to confirm the feature was genuinely available by discharge.'
        }
      ],
      sources: [
        {
          label: 'Zinkevich, M. (2017). Rules of Machine Learning: Best Practices for ML Engineering. Google for Developers.',
          url: 'https://developers.google.com/machine-learning/guides/rules-of-ml'
        },
        {
          label: 'Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. MIT Press, Chapter 11 (Practical Methodology).',
          url: 'https://www.deeplearningbook.org/'
        },
        {
          label: 'Gebru, T., Morgenstern, J., Vecchione, B., Vaughan, J. W., Wallach, H., Daumé III, H., & Crawford, K. (2021). Datasheets for Datasets. Communications of the ACM, 64(12), 86–92 (arXiv:1803.09010).',
          url: 'https://arxiv.org/abs/1803.09010'
        }
      ]
    }
  },
  {
    unitId: 'classical-supervised',
    lesson: {
      id: 'foundations-sup-eval',
      intuition: 'Two inspection models score 88.2% and 87.5% on the same test cases. See how often they differ on the same machines and whether either misses faults in a small but important group.',
      title: 'Model Selection, Uncertainty Quantification, and Subgroup Analysis',
      summary: 'Choose model settings using training data, measure how uncertain performance is, and check whether the model serves small groups as well as large ones.',
      outcome: 'Prevent hyperparameter selection bias via nested cross-validation and random search, quantify comparison and prediction uncertainty using paired statistical tests and split conformal prediction, and audit subgroup error and fairness trade-offs.',
      markdown: true,
      concepts: [
        {
          title: 'Hyperparameter Search and Nested Cross-Validation',
          text: '**Nested cross-validation** uses one set of splits to choose model settings and another to check how well the whole choice process works on new data. The evaluation cases remain outside the choice process.\n\nTuning regularization strength $\\lambda$, learning rate $\\eta$, or model depth across dozens of candidate configurations on a single $K$-fold cross-validation split creates **model-selection bias** (the *winner\'s curse*): choosing the maximum of many noisy validation scores overestimates true generalization performance (Cawley & Talbot, 2010).\n\n* **Nested Cross-Validation:** Separates performance estimation from hyperparameter selection using two loops:\n  * **Outer loop ($K_{\\text{out}}$ folds):** Holds out an untouched outer test fold to estimate the generalization error of the *entire tuning procedure*.\n  * **Inner loop ($K_{\\text{in}}$ folds):** Runs strictly inside each outer training split to pick the best hyperparameter vector $\\hat{\\boldsymbol{\\lambda}}$.\n* **Random Search vs. Grid Search:** When searching over $d$ hyperparameters, an evenly spaced grid wastes trials along dimensions that barely affect validation loss. Bergstra & Bengio (2012) proved that **random search** explores far more distinct values along the few influential dimensions. If the near-optimal region occupies fraction $q = 0.05$ (top $5\\%$) of the effective space, $N$ independent random trials hit it with probability:\n\n$$\nP(\\text{hit}) = 1 - (1 - q)^N\n$$\n\nWith just $N = 60$ random trials, $P(\\text{hit}) = 1 - 0.95^{60} \\approx 95.4\\%$, independent of how many irrelevant dimensions exist. For expensive training runs, **Bayesian optimization** and **successive halving (Hyperband)** further focus budget on promising configurations.'
        },
        {
          title: 'Statistical Uncertainty, Paired Comparison, and Conformal Prediction',
          text: 'Comparing Model A ($88.2\\%$ test accuracy) against Model B ($87.5\\%$) without uncertainty quantification cannot distinguish genuine improvement from finite-sample noise.\n\n1. **Bootstrap Confidence Intervals:** For any metric $M$ (harmonic precision-recall mean F1, Area Under the Precision-Recall Curve [AUPRC], Root Mean Squared Error [RMSE], or expected cost), resample the $n$ held-out test predictions *with replacement* $B = 1{,}000\\text{--}10{,}000$ times, recompute $M^{(b)}$ on each resample, and take the $[2.5\\%, 97.5\\%]$ percentiles for a $95\\%$ confidence interval (CI).\n2. **McNemar\'s Paired Test:** When comparing two classifiers evaluated on the **exact same test instances**, focus strictly on the discordant examples where the models disagree: let $b$ be the count where Model A is right and Model B is wrong, and $c$ be the count where Model B is right and Model A is wrong (Dietterich, 1998). Under the null hypothesis of equal error rates, the continuity-corrected statistic follows a $\\chi_1^2$ distribution:\n\n$$\n\\chi^2 = \\frac{(|b - c| - 1)^2}{b + c}\n$$\n\nwith critical value $3.841$ at $\\alpha = 0.05$ (applicable when $b + c \\ge 25$; use an exact binomial test for smaller $b + c$).\n3. **Split Conformal Prediction (Finite-Sample Coverage):** To wrap *any* regression model $\\hat{f}$ with a distribution-free prediction interval at target miscoverage rate $\\alpha \\in (0, 1)$, evaluate absolute residuals $s_i = |y_i - \\hat{f}(\\mathbf{x}_i)|$ on an untouched **calibration set** of size $n_{\\text{cal}}$. Let $\\hat{q}$ be the $k$-th smallest calibration score where $k = \\lceil (n_{\\text{cal}} + 1)(1 - \\alpha) \\rceil$. Assuming calibration and test points are **exchangeable** (a slightly weaker condition than i.i.d.), Angelopoulos & Bates (2023) show that the interval $\\mathcal{C}(\\mathbf{x}_{\\text{new}}) = [\\hat{f}(\\mathbf{x}_{\\text{new}}) - \\hat{q},\\; \\hat{f}(\\mathbf{x}_{\\text{new}}) + \\hat{q}]$ satisfies the exact finite-sample guarantee:\n\n$$\n\\mathbb{P}\\left( Y_{\\text{new}} \\in \\mathcal{C}(\\mathbf{X}_{\\text{new}}) \\right) \\ge 1 - \\alpha\n$$'
        },
        {
          title: 'Subgroup Error Analysis and Fairness Trade-Offs',
          text: 'Aggregate test metrics weight slices by their prevalence, so a model with $95\\%$ overall recall can silently fail on a critical $5\\%$ minority slice (such as nighttime camera scenes, older hardware revisions, or underrepresented demographic cohorts).\n\n* **Structured Error Analysis:** Sort validation failures by highest loss, inspect a random sample of $50\\text{--}100$ errors, and categorize root causes (label errors, missing features, out-of-distribution inputs, or subgroup underrepresentation) to prioritize the highest-leverage fix.\n* **Disaggregated Subgroup Metrics & Fairness Trade-Offs:** Across protected or operational groups $G \\in \\{A, B\\}$, three widely used statistical criteria are:\n  1. **Demographic Parity (Independence):** Equal positive prediction rates $P(\\hat{Y} = 1 \\mid G = A) = P(\\hat{Y} = 1 \\mid G = B)$.\n  2. **Equalized Odds (Separation):** Equal True Positive Rates (TPR) *and* False Positive Rates (FPR) across groups.\n  3. **Calibration within Groups (Sufficiency):** Equal outcome frequency at every predicted risk score $P(Y = 1 \\mid \\hat{p} = p, G = g) = p$.\n\nKleinberg, Mullainathan, & Raghavan (2017) proved an **impossibility trade-off**: except for a perfect classifier or identical base rates $P(Y = 1 \\mid G = A) = P(Y = 1 \\mid G = B)$, no risk score can simultaneously achieve calibration within groups and equal error rates (balance for both positive and negative classes). Choosing which disparity to constrain is therefore a documented governance decision, not a purely algebraic optimization.\n\n**Numerical Example (Why Base Rates Force a Fairness Trade-Off):** Consider two groups of $1{,}000$ individuals each with different base rates: Group A has $10\\%$ positives ($100$ positive, $900$ negative) and Group B has $30\\%$ positives ($300$ positive, $700$ negative). Suppose a classifier achieves identical recall $\\text{TPR} = 60\\%$ and identical positive predictive value $\\text{PPV} = 50\\%$ (calibrated threshold precision) in both groups:\n* In Group A: $\\text{TP}_A = 60 \\implies \\text{FP}_A = 60$ (so $\\text{PPV}_A = 60/120 = 50\\%$), giving $\\text{FPR}_A = \\frac{60}{900} = 6.67\\%$.\n* In Group B: $\\text{TP}_B = 180 \\implies \\text{FP}_B = 180$ (so $\\text{PPV}_B = 180/360 = 50\\%$), giving $\\text{FPR}_B = \\frac{180}{700} = 25.71\\%$.\nMaintaining identical PPV and TPR forces Group B\'s false positive rate to be nearly $4\\times$ higher than Group A\'s!'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Reporting the best validation score observed across $200$ hyperparameter trials gives an unbiased estimate of test performance.\n  * *Correction:* Selecting the winner over $200$ trials introduces upward selection bias; always evaluate the finalized configuration on an untouched outer/test split (or use nested cross-validation).\n* *Misconception:* Marginal $90\\%$ conformal coverage ($\\mathbb{P}(Y \\in \\mathcal{C}(X)) \\ge 0.90$) guarantees at least $90\\%$ coverage inside every individual subgroup.\n  * *Correction:* Standard split conformal prediction guarantees **marginal** coverage averaged across the test distribution—it can over-cover easy slices ($96\\%$) while under-covering difficult or rare slices ($72\\%$). Audit empirical coverage per slice or apply group-conditional conformal calibration when subgroup guarantees are required.'
        }
      ],
      questions: [
        {
          prompt: 'Two classifiers on the same 500 wafers agree on 470. A alone is correct on 24 wafers and B alone on 6. What is the continuity-corrected McNemar test statistic?',
          answer: 'The statistic uses the 30 discordant cases. $\\chi^2=(|24-6|-1)^2/(24+6)=289/30\\approx 9.6333$.'
        },
        {
          prompt: 'A continuity-corrected McNemar test comparing two wafer classifiers gives 9.6333. The 5% critical value is 3.841, and A wins 24 discordant cases to B\'s 6. What is the statistical conclusion?',
          answer: 'Reject the equal-error-rate null because 9.6333 exceeds 3.841. The discordant counts favor A on this paired evaluation.'
        },
        {
          prompt: 'A split-conformal tensile-strength model has 19 calibration residuals. What sorted residual rank gives the finite-sample radius for 90% target coverage?',
          answer: 'The rank is $k=\\lceil(19+1)(1-0.10)\\rceil=18$.'
        },
        {
          prompt: 'A split-conformal tensile-strength model needs the 18th sorted absolute residual. Positions 17, 18 and 19 are 1.40, 1.85 and 2.60 MPa respectively. What radius should it use?',
          answer: 'The 18th residual gives a radius of 1.85 MPa.'
        },
        {
          prompt: 'A tensile-strength model predicts 42.50 MPa with a 90% split-conformal radius of 1.85 MPa. What interval should it report?',
          answer: 'Add and subtract the radius to obtain $[40.65,44.35]\\,\\mathrm{MPa}$. The 90% marginal coverage result assumes exchangeability with the calibration examples.'
        },
        {
          prompt: 'A clinical triage classifier catches 81 of 90 positives in Cohort A and 4 of 10 in Cohort B. What is its pooled recall?',
          answer: 'Across both cohorts, it catches 85 of 100 positives, giving 85% overall recall.'
        },
        {
          prompt: 'A clinical triage classifier catches 81 of 90 true positives in Cohort A. What is Cohort A\'s recall?',
          answer: 'The classifier detects $81/90=90\\%$ of Cohort A\'s positives.'
        },
        {
          prompt: 'A clinical triage classifier catches 4 of 10 true positives in Cohort B. What is Cohort B\'s recall?',
          answer: 'The classifier detects $4/10=40\\%$ of Cohort B\'s positives.'
        },
        {
          prompt: 'A triage classifier has 90% recall in Cohort A and 40% in Cohort B. What is the recall gap?',
          answer: 'The gap is 50 percentage points. A small cohort with low recall can have little influence on a pooled metric.'
        },
        {
          prompt: 'A triage classifier misses 6 out of 10 positive validation cases from Cohort B. What evidence should the review gather to investigate the miss rate?',
          answer: 'Audit the missed cases for coverage, feature and calibration differences. A larger representative Cohort B validation sample helps estimate the miss rate and its uncertainty.'
        },
        {
          prompt: 'A triage classifier has 85% pooled recall but Cohort B\'s recall is below the release safety floor. What deployment boundary should the review recommend?',
          answer: 'Keep release within the validated intended population and use the established alternate workflow for Cohort B. Record the restriction and the evidence required before extending scope.'
        }
      ],
      sources: [
        {
          label: 'Cawley, G. C., & Talbot, N. L. C. (2010). On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation. Journal of Machine Learning Research, 11, 2079–2107.',
          url: 'https://www.jmlr.org/papers/v11/cawley10a.html'
        },
        {
          label: 'Bergstra, J., & Bengio, Y. (2012). Random Search for Hyper-Parameter Optimization. Journal of Machine Learning Research, 13, 281–305.',
          url: 'https://www.jmlr.org/papers/v13/bergstra12a.html'
        },
        {
          label: 'Dietterich, T. G. (1998). Approximate Statistical Tests for Comparing Supervised Classification Learning Algorithms. Neural Computation, 10(7), 1895–1923.',
          url: 'https://doi.org/10.1162/089976698300017197'
        },
        {
          label: 'Angelopoulos, A. N., & Bates, S. (2023). Conformal Prediction: A Gentle Introduction. Foundations and Trends in Machine Learning, 16(4), 494–591 (arXiv:2107.07511).',
          url: 'https://arxiv.org/abs/2107.07511'
        },
        {
          label: 'Kleinberg, J., Mullainathan, S., & Raghavan, M. (2017). Inherent Trade-Offs in the Fair Determination of Risk Scores. ITCS 2017 (arXiv:1609.05807).',
          url: 'https://arxiv.org/abs/1609.05807'
        }
      ]
    }
  },
  {
    unitId: 'inductive-biases',
    lesson: {
      id: 'dl-ib-reg-transfer',
      intuition: 'A vision model learns to spot scratches in a small set of workshop photos. Decide which changes to those photos preserve what counts as a scratch.',
      title: 'Regularization, Data Augmentation, and Transfer Learning',
      summary: 'Use training choices that help a model handle new examples and adapt a model that has already learned useful features.',
      outcome: 'Compute inverted dropout scaling and label-smoothed cross-entropy targets, design label-preserving data augmentation and early-stopping protocols, and select between frozen linear probing and fine-tuning when transferring pretrained deep representations.',
      markdown: true,
      concepts: [
        {
          title: 'Stochastic Regularization: Inverted Dropout and Label Smoothing',
          text: '**Dropout** randomly hides some activations during training, so the model learns to rely on different subsets. **Label smoothing** moves a little probability away from an all-or-nothing target.\n\nBeyond decoupled weight decay ($L_2$ shrinkage in AdamW), deep networks rely on stochastic and target-level regularizers to curb overfitting and overconfidence (Goodfellow et al., 2016, Ch. 7):\n\n1. **Dropout (Srivastava et al., 2014):** During each training step, independently zero out each hidden activation $h_j$ with drop probability $p \\in (0, 1)$ via a Bernoulli mask $m_j \\sim \\text{Bern}(1 - p)$. Randomly removing units prevents brittle **co-adaptation** among neurons and approximates averaging an exponential ensemble of shared-weight sub-networks. Production frameworks implement **inverted dropout**, rescaling surviving activations during training by $\\frac{1}{1 - p}$ so inference requires no scaling:\n\n$$\n\\tilde{\\mathbf{h}} = \\frac{\\mathbf{m} \\odot \\mathbf{h}}{1 - p}, \\qquad \\mathbb{E}[\\tilde{\\mathbf{h}}] = \\mathbf{h}, \\qquad \\text{Var}(\\tilde{h}_j) = h_j^2 \\frac{p}{1 - p}\n$$\n\n2. **Label Smoothing (Szegedy et al., 2016):** Hard one-hot targets ($y_c = 1, y_{k \\ne c} = 0$) push cross-entropy logits toward $\\pm\\infty$, encouraging overconfident, poorly calibrated predictions. Label smoothing blends the one-hot vector with a uniform distribution over all $K$ classes using smoothing factor $\\varepsilon \\in (0, 1)$ (typically $\\varepsilon = 0.1$):\n\n$$\ny_k^{\\text{LS}} = (1 - \\varepsilon) y_k + \\frac{\\varepsilon}{K}\n$$\n\nThis bounds the optimal logit margin between the true class and other classes and improves both generalization and calibration.'
        },
        {
          title: 'Data Augmentation and Early Stopping',
          text: 'Two of the most effective regularizers modify the *training data* or *optimization horizon* rather than adding explicit penalty terms:\n\n* **Data Augmentation:** Synthesizes additional training samples by applying transformations $T(\\mathbf{x})$ known to preserve the true label $y$—explicitly encoding domain invariances that the architecture does not enforce automatically:\n  * *Vision:* Random resized crops, small brightness/contrast jitter, random horizontal flips (for natural scenes), and mixing schemes such as **Mixup** ($\\tilde{\\mathbf{x}} = \\lambda \\mathbf{x}_i + (1 - \\lambda)\\mathbf{x}_j$, $\\tilde{\\mathbf{y}} = \\lambda \\mathbf{y}_i + (1 - \\lambda)\\mathbf{y}_j$).\n  * *Time-Series & Spectrograms:* Time/frequency masking (**SpecAugment**), small sensor gain perturbations, and realistic noise injection.\n  * *Critical Constraint:* Every augmentation must be **label-preserving**. Horizontally flipping chest X-rays with situs/laterality labels or rotating handwritten digits `6` and `9` corrupts ground truth.\n* **Early Stopping:** Monitoring validation loss at each epoch and restoring the checkpoint with lowest validation loss acts as an **implicit $L_2$ regularizer**. For a quadratic objective trained by gradient descent with step size $\\eta$ from $\\boldsymbol{\\theta}_0 = \\mathbf{0}$, stopping after $t$ steps restricts parameter norm along low-curvature directions roughly equivalent to $L_2$ weight decay with effective strength $\\lambda_{\\text{eff}} \\propto \\frac{1}{\\eta t}$ (Goodfellow et al., §7.8). Always keep a separate test set untouched by the early-stopping trigger.'
        },
        {
          title: 'Transfer Learning: Feature Extraction vs. Fine-Tuning',
          text: 'Training a $25\\text{M}$-parameter Convolutional Neural Network (CNN) or sequence encoder from random initialization on $n = 500$ domain-specific samples can overfit. **Transfer learning** initializes the network from weights pretrained on a massive source corpus (e.g., millions of natural images or billions of tokens) and adapts them to the target task.\n\nYosinski et al. (2014) demonstrated a clear **generality-to-specificity hierarchy** across depth: early layers learn universal low-level detectors (edges, frequency filters, local motifs) that transfer broadly across domains, whereas upper layers specialize to source-task classes. Practical adaptation follows two main regimes:\n1. **Linear Probing (Frozen Backbone):** Freeze all pretrained backbone weights and train only a newly initialized linear classification/regression head. Best when the target dataset is very small ($n < 1{,}000$) and visually/structurally similar to the source domain, preventing catastrophic distortion of pretrained features.\n2. **Fine-Tuning (Unfrozen Backbone):** Initialize with a warm-started head (or linear probe first so random head gradients do not scramble backbone features), then unfreeze upper blocks or the entire backbone using a **$5\\text{--}10\\times$ smaller learning rate** on pretrained layers than on the new head (and keeping Batch Normalization running statistics frozen when batch sizes are small). This bridges directly into large-scale foundation model adaptation via Low-Rank Adaptation, LoRA ([Parameter-Efficient Fine-Tuning: LoRA, QLoRA, and Instruction Tuning](#course/ai-ml/genai-aa-peft)).\n\n**Numerical Example (Label Smoothing Target & Minimum Loss Floor):** For a $K = 5$ defect classifier with smoothing $\\varepsilon = 0.10$ and true class $1$:\n* Smoothed target vector: $y_1^{\\text{LS}} = 0.90 + \\frac{0.10}{5} = 0.92$, and $y_k^{\\text{LS}} = 0.02$ for $k \\in \\{2, 3, 4, 5\\}$.\n* The lowest possible cross-entropy loss occurs when $\\hat{\\boldsymbol{\\pi}} = \\mathbf{y}^{\\text{LS}}$, which equals the target entropy:\n\n$$\nH(\\mathbf{y}^{\\text{LS}}) = -\\left( 0.92 \\ln(0.92) + 4 \\times 0.02 \\ln(0.02) \\right) = 0.0767 + 0.3130 = 0.3897\\,\\text{nats}\n$$\n\nBecause the loss minimum is $0.3897\\,\\text{nats}$ rather than $0$, the optimizer stops driving logits to $\\pm\\infty$.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Leaving Dropout active during validation and inference has minimal effect because inverted dropout preserves the expected value $\\mathbb{E}[\\tilde{\\mathbf{h}}] = \\mathbf{h}$.\n  * *Correction:* Even though the expectation matches, leaving Dropout enabled injects random variance into every forward pass and makes single-pass predictions noisy and non-deterministic (always switch to evaluation mode unless deliberately running multi-pass Monte Carlo Dropout for uncertainty estimation).\n* *Misconception:* Transfer learning only works when the source and target domains contain the exact same object categories.\n  * *Correction:* Yosinski et al. (2014) showed that initializing from pretrained representations—even from a distant visual task—consistently outperforms random initialization after fine-tuning because early-layer filters capture reusable geometric and statistical primitives.'
        }
      ],
      questions: [
        {
          prompt: 'A layer emits [2.0, 4.0, 6.0, 8.0] and uses inverted dropout with keep probability 0.75. What vector is passed on for mask [1, 0, 1, 1]?',
          answer: 'Zero the masked second activation and divide each retained activation by 0.75. The result is approximately $[2.667,0,8.000,10.667]$.'
        },
        {
          prompt: 'An activation h is retained with probability 0.75 and divided by 0.75 when retained under inverted dropout. What is the expected activation passed to the next layer?',
          answer: 'The expected value is $0.75(h/0.75)+0.25(0)=h$. Scaling preserves the mean.'
        },
        {
          prompt: 'An activation of 6.0 is subject to inverted dropout with keep probability 0.75. What is the variance of the resulting output?',
          answer: 'The output is 8 with probability 0.75 and 0 otherwise. Its second moment is $0.75(8^2)=48$ and its mean is 6, so the variance is $48-6^2=12$.'
        },
        {
          prompt: 'A four-class classifier uses label smoothing epsilon 0.12, mixing a one-hot label with a uniform distribution. What is the target vector if Class 1 is correct?',
          answer: 'The correct class retains 0.88 from the original label and every class gains $0.12/4=0.03$. The result is $[0.91,0.03,0.03,0.03]$.'
        },
        {
          prompt: 'What is the Shannon entropy in nats, to four decimal places, of the smoothed target vector [0.91, 0.03, 0.03, 0.03]?',
          answer: '$H=-[0.91\\ln(0.91)+3(0.03\\ln(0.03))]\\approx 0.4014$ nats.'
        },
        {
          prompt: 'Why can training cross-entropy never be smaller than the Shannon entropy of a smoothed target vector?',
          answer: 'Cross-entropy is target entropy plus the KL divergence from target to prediction in the objective $H(P)+D_{\\mathrm{KL}}(P\\|Q)$. The divergence is nonnegative and equals zero when the predictions equal the target.'
        },
        {
          prompt: 'A project has 400 labelled scanning-electron-microscope defect images and an ImageNet-pretrained ResNet. Which strategy should the team start with?',
          answer: 'Train a linear classification head on a frozen backbone. If validation supports adapting the representation, unfreeze only the top residual stage and use a smaller learning rate, regularization and early stopping.'
        },
        {
          prompt: 'When is rotating or flipping scanning-electron-microscope defect images suitable as training augmentation?',
          answer: 'Use only transformations whose labels remain valid. Check whether orientation affects defect identity before using rotations or flips. Mild contrast jitter can also be tested if it preserves the relevant structure.'
        },
        {
          prompt: 'A project has 200,000 labelled six-channel Doppler spectrograms with range and velocity axes. Which training strategy fits this domain shift from ImageNet?',
          answer: 'Train a domain-appropriate model from scratch, or start with self-supervised pretraining on unlabeled sweeps from this domain. The dataset\'s size and six physical channels support learning an appropriate representation.'
        },
        {
          prompt: 'What data augmentation constraint matters for Doppler spectrograms whose axes encode range and signed velocity?',
          answer: 'Use only transformations that preserve the physical interpretation and labels. Arbitrary rotations or vertical flips can swap physical directions, while controlled noise or time-frequency masking can be evaluated as candidates.'
        }
      ],
      sources: [
        {
          label: 'Srivastava, N., Hinton, G., Krizhevsky, A., Sutskever, I., & Salakhutdinov, R. (2014). Dropout: A Simple Way to Prevent Neural Networks from Overfitting. Journal of Machine Learning Research, 15(56), 1929–1958.',
          url: 'https://jmlr.org/papers/v15/srivastava14a.html'
        },
        {
          label: 'Szegedy, C., Vanhoucke, V., Ioffe, S., Shlens, J., & Wojna, Z. (2016). Rethinking the Inception Architecture for Computer Vision. IEEE CVPR, 2818–2826 (arXiv:1512.00567).',
          url: 'https://arxiv.org/abs/1512.00567'
        },
        {
          label: 'Yosinski, J., Clune, J., Bengio, Y., & Lipson, H. (2014). How Transferable Are Features in Deep Neural Networks? Advances in Neural Information Processing Systems (NeurIPS), 27 (arXiv:1411.1792).',
          url: 'https://arxiv.org/abs/1411.1792'
        },
        {
          label: 'Goodfellow, I., Bengio, Y., & Courville, A. (2016). Deep Learning. MIT Press, Chapter 7 (Regularization for Deep Learning).',
          url: 'https://www.deeplearningbook.org/'
        }
      ]
    }
  },
  {
    unitId: 'adaptation-alignment',
    lesson: {
      id: 'genai-aa-eval',
      intuition: 'A response can sound fluent while giving the wrong maintenance limit. Test whether the limit matches the document and use other checks for qualities an exact comparison cannot capture.',
      lab: 'lab-pass-at-k',
      labPrompt: 'Start with eight candidates and two successes. Compare two attempts with four, then vary the number of successes and compare the two estimators.',
      title: 'Evaluating Generative Models and LLM Systems',
      summary: 'Test whether a generated answer does the job, using checked tasks, source evidence and human judgement where each applies.',
      outcome: 'Design multi-dimensional generative evaluation suites resistant to benchmark contamination, compute the unbiased pass@k estimator for verifiable generation tasks, and calibrate LLM-as-a-judge evaluations using inter-annotator agreement and sensitivity/specificity bias correction.',
      markdown: true,
      concepts: [
        {
          title: 'Multi-Dimensional Benchmarks and Contamination',
          text: 'Evaluating a foundation model on a single accuracy leaderboard obscures critical operational failure modes. The **Holistic Evaluation of Language Models (HELM)** framework (Liang et al., 2023) established that generative systems should be assessed across **multiple scenarios and seven simultaneous dimensions**: *accuracy, calibration, robustness, fairness, bias, toxicity, and efficiency* (latency and cost).\n\n* **Why Lexical Overlap Fails:** Classical Natural Language Processing (NLP) metrics such as **BLEU** (Bilingual Evaluation Understudy) and **ROUGE** (Recall-Oriented Understudy for Gisting Evaluation) count surface $n$-gram overlap against a reference text. They severely penalize factually correct paraphrases while assigning high scores to fluent outputs that flip a negation (`"safe"` vs. `"not safe"`) or fabricate a numerical dosage.\n* **Benchmark Contamination:** Because pretraining corpora scrape vast portions of the public web, public benchmark questions and answers routinely leak into training sets. A contaminated model scores artificially high by memorizing test strings rather than generalizing. Reliable engineering teams mitigate contamination by: (1) maintaining **private, held-out application evaluation sets** built from real production queries, (2) using **dynamic or versioned benchmarks** refreshed after model cutoff dates, and (3) embedding unique **canary strings** into evaluation files so future web crawlers exclude them.'
        },
        {
          title: 'Verifiable Tasks and the Unbiased pass@k Estimator',
          text: '**Pass at k** asks whether at least one of k attempted outputs works. Choose a task with a clear success test before counting attempts.\n\nWhenever outputs can be checked programmatically—such as unit tests for generated code, symbolic equivalence checks for mathematics, or strict JSON schema and tool-call assertions—**functional verification** provides an objective, scalable ground truth.\n\nFor stochastic generation at temperature $T > 0$, practitioners measure **`pass@k`**: the probability that at least one of $k$ independent completions passes all verifier checks. Estimating `pass@k` by drawing only $k$ samples has high variance, while plugging the empirical single-sample pass rate $\\hat{p} = c/n$ into $1 - (1 - \\hat{p})^k$ is systematically biased for finite $n$. Chen et al. (2021) introduced the **unbiased estimator**: generate $n \\ge k$ completions per problem, count how many pass ($c$), and compute the exact probability that a random subset of size $k$ chosen without replacement contains at least one passing completion:\n\n$$\n\\widehat{\\text{pass@}k} = 1 - \\frac{\\binom{n - c}{k}}{\\binom{n}{k}} = 1 - \\prod_{i=0}^{k-1} \\frac{n - c - i}{n - i}\n$$\n\n(with $\\widehat{\\text{pass@}k} = 1$ whenever $n - c < k$). Averaging $\\widehat{\\text{pass@}k}$ across all benchmark problems yields a low-variance, unbiased metric.\n\n**Numerical Example (Unbiased `pass@3` vs. Plug-In Estimate):** Suppose an LLM generates $n = 10$ code completions for a problem and $c = 2$ pass all unit tests.\n* Unbiased $\\widehat{\\text{pass@}3}$:\n\n$$\n\\widehat{\\text{pass@}3} = 1 - \\frac{\\binom{8}{3}}{\\binom{10}{3}} = 1 - \\frac{56}{120} = \\frac{64}{120} \\approx 0.5333 \\quad (53.3\\%)\n$$\n\n* Biased plug-in estimate using $\\hat{p} = 2/10 = 0.20$: $1 - (1 - 0.20)^3 = 1 - 0.512 = 0.4880$ ($48.8\\%$), underestimating true `pass@3` by $4.5$ percentage points.'
        },
        {
          title: 'LLM-as-a-Judge, Biases, and Human Calibration',
          text: 'For open-ended tasks without deterministic verifiers (technical summarization, multi-turn instruction following, RAG faithfulness), **LLM-as-a-Judge** (Zheng et al., 2023) uses a strong model prompted with an explicit rubric—either for **pairwise comparison** (Model A vs. Model B, aggregated via Bradley–Terry / Elo ratings as in Chatbot Arena) or **single-answer rubric grading** (binary pass/fail criteria or reference-guided scoring).\n\nHowever, automated judges exhibit well-documented systematic biases (Zheng et al., 2023):\n* **Position Bias:** Favoring whichever candidate appears first in a pairwise prompt (mitigated by evaluating both `(A, B)` and `(B, A)` orders and treating inconsistent flips as ties).\n* **Verbosity Bias:** Preferring longer, heavily formatted responses even when they contain filler or subtle errors.\n* **Self-Enhancement Bias:** Assigning higher scores to completions generated by the judge\'s own model family.\n\nTherefore, an LLM judge must be **audited and calibrated against a human-labeled gold subset** ($n \\ge 100\\text{--}200$ items):\n1. **Inter-Annotator Agreement (Cohen\'s $\\kappa$):** Measures agreement beyond chance between judge and human labels ($p_o$ = observed agreement, $p_e$ = expected chance agreement from marginal rates):\n\n$$\n\\kappa = \\frac{p_o - p_e}{1 - p_e}\n$$\n\n2. **Bias-Corrected Pass Rate (Rogan–Gladen Estimator):** Let the judge\'s human-audited sensitivity (True Positive Rate) be $q_1 = P(\\text{Judge Pass} \\mid \\text{Human Pass})$ and specificity (True Negative Rate) be $q_0 = P(\\text{Judge Fail} \\mid \\text{Human Fail})$. Because a raw judge pass rate $\\hat{p}_{\\text{judge}}$ satisfies $p_{\\text{judge}} = \\theta q_1 + (1 - \\theta)(1 - q_0)$, estimating the true pass rate $\\hat{\\theta}$ yields (when $q_1 + q_0 > 1$):\n\n$$\n\\hat{\\theta} = \\frac{\\hat{p}_{\\text{judge}} + q_0 - 1}{q_1 + q_0 - 1}\n$$\n\nUse an audit sample representative of the deployment batch and report uncertainty in both error rates. The correction becomes unstable when the denominator is near zero.\n\nAlongside capability evals, the **NIST AI 600-1 Generative AI Profile (2024)** recommends targeted stress-testing for **confabulation (hallucination)**, **prompt-injection resilience**, and **refusal calibration** (avoiding both unsafe compliance and unnecessary false refusals on benign technical queries).'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Raw LLM-as-a-judge pass rates can be reported directly as system accuracy because frontier judges agree with humans over $80\\%$ of the time.\n  * *Correction:* Even an $80\\%$-accurate judge can skew pass rates substantially if its errors are asymmetric (e.g., high false-pass rate on plausible-sounding hallucinations). Always measure $(q_1, q_0)$ on a human gold set and apply bias correction (or inspect discrepancies directly).\n* *Misconception:* High public leaderboard scores (such as MMLU) guarantee strong reliability on an internal engineering workflow.\n  * *Correction:* Public leaderboards can suffer from pretraining contamination and rarely mirror domain-specific schemas, private RAG corpora, or operational error costs. Treat public benchmarks as coarse screening filters, and make deployment decisions on uncontaminated, domain-specific evaluation suites.'
        }
      ],
      questions: [
        {
          prompt: 'A code model samples eight functions per problem and two pass all tests. What is the unbiased pass@2 estimate, to four decimal places?',
          answer: 'The chance that a two-sample subset contains no pass is $\\binom{6}{2}/\\binom{8}{2}=15/28$. The complement is $13/28\\approx 0.4643$.'
        },
        {
          prompt: 'A code model samples eight functions per problem and two pass all tests. What is the unbiased pass@4 estimate, to four decimal places?',
          answer: 'The estimate is $1-\\binom{6}{4}/\\binom{8}{4}=1-15/70=11/14\\approx 0.7857$.'
        },
        {
          prompt: 'With two successes in eight code samples, how does the plug-in formula \\(1-(1-c/n)^2\\) compare with the unbiased pass@2 estimate of 0.4643?',
          answer: 'The plug-in estimate is $1-(1-2/8)^2=0.4375$, smaller than 0.4643. The unbiased estimator accounts for drawing a pair without replacement.'
        },
        {
          prompt: 'On 200 human-audited answers, a judge produces 110 true passes, 50 true fails, 30 false passes and 10 false fails. What is the observed agreement?',
          answer: 'There are $110+50=160$ agreements, so observed agreement is $160/200=0.8000$.'
        },
        {
          prompt: 'For 200 audited answers, an LLM judge marks 140 as passes and the humans mark 120 as passes. What chance agreement does Cohen\'s kappa use?',
          answer: 'Multiply the two pass proportions and add the product of the two fail proportions: $0.70(0.60)+0.30(0.40)=0.5400$.'
        },
        {
          prompt: 'An LLM judge\'s observed agreement with humans is 0.8000 and estimated chance agreement is 0.5400. What is Cohen\'s kappa?',
          answer: '$\\kappa=(0.8000-0.5400)/(1-0.5400)\\approx 0.5652$.'
        },
        {
          prompt: 'Among 120 human-identified passes, a judge marks 110 as passes. What is its sensitivity?',
          answer: 'Sensitivity is $110/120\\approx 0.9167$.'
        },
        {
          prompt: 'Among 80 human-identified fails, a judge marks 50 as fails. What is its specificity?',
          answer: 'Specificity is $50/80=0.6250$. The judge misses 37.5% of the human-identified failures.'
        },
        {
          prompt: 'An LLM judge reports a raw pass rate of 0.72 on 5,000 new queries. A representative audit estimated sensitivity as 110/120 and specificity as 50/80. What true pass rate does the Rogan–Gladen correction estimate?',
          answer: 'The correction is $(0.72+0.625-1)/(110/120+0.625-1)\\approx 0.6369$, about 63.7%. This assumes judge error rates transfer from the audit to the deployment sample.'
        },
        {
          prompt: 'A team compares candidate model X against production model Y using X as the judge of its own answers. What single change helps control self-preference bias?',
          answer: 'Use a judge independent of both systems, or a panel from distinct model families. Calibrate it against human judgements on a representative sample.'
        },
        {
          prompt: 'A team always presents model X\'s answer before model Y\'s answer to a pairwise evaluator. How can the evaluation control position bias?',
          answer: 'Compare each pair in both orders and track preference flips, or randomize the order across the evaluation. Treat order-dependent choices according to a rule fixed before scoring.'
        },
        {
          prompt: 'A team asks an LLM judge to score engineering answers without providing source documentation. What evidence should the evaluation add to detect fluent fabrications?',
          answer: 'Give the judge the verified reference material and an explicit rubric for factual grounding. Audit a stratified sample with domain experts to verify that the reference-based ratings agree with human judgments.'
        }
      ],
      sources: [
        {
          label: 'Liang, P., Bommasani, R., Lee, T., et al. (2023). Holistic Evaluation of Language Models (HELM). Transactions on Machine Learning Research (TMLR) (arXiv:2211.09110).',
          url: 'https://arxiv.org/abs/2211.09110'
        },
        {
          label: 'Chen, M., Tworek, J., Jun, H., et al. (2021). Evaluating Large Language Models Trained on Code. arXiv:2107.03374.',
          url: 'https://arxiv.org/abs/2107.03374'
        },
        {
          label: 'Zheng, L., Chiang, W.-L., Sheng, Y., et al. (2023). Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. Advances in Neural Information Processing Systems (NeurIPS), 36 (arXiv:2306.05685).',
          url: 'https://arxiv.org/abs/2306.05685'
        },
        {
          label: 'Rogan, W. J., & Gladen, B. (1978). Estimating prevalence from the results of a screening test. American Journal of Epidemiology, 107(1), 71–76.',
          url: 'https://doi.org/10.1093/oxfordjournals.aje.a112510'
        },
        {
          label: 'National Institute of Standards and Technology (NIST). (2024). Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile (NIST AI 600-1).',
          url: 'https://doi.org/10.6028/NIST.AI.600-1'
        }
      ]
    }
  },
  {
    unitId: 'mlops-governance',
    lesson: {
      id: 'rlprod-ops-capstone',
      intuition: 'A facility can inspect only a few pumps each shift. Compare a simple ranking with a trained model, then document what would justify changing the way the crew chooses pumps.',
      title: 'End-to-End Applied ML Capstone and Reproducible Engineering',
      summary: 'Carry one pump-inspection task from a prediction question through a repeatable evaluation and a measured release decision.',
      outcome: 'Execute a reproducible end-to-end ML project with controlled ablations, verify operational cost, subgroup recall, and serving latency budgets, and design a staged shadow-to-canary rollout with online A/B testing, rollback gates, and Model Card documentation.',
      markdown: true,
      concepts: [
        {
          title: 'Reproducibility, Artifact Lineage, and Controlled Ablations',
          text: '**Reproducibility** means someone can use the saved data, code and settings to get the same result. An **ablation** changes one part of a system to measure what that part contributes.\n\nAn offline model that cannot be reproduced two months later during an audit or incident is a liability. Reproducible ML engineering treats **data, code, environment, and configuration** as a single versioned tuple:\n\n1. **Immutable Lineage:** Record cryptographic content hashes (SHA-256) of raw datasets, explicit train/validation/test split manifests (e.g., exact entity IDs and timestamp cutoffs), pinned dependency lockfiles, Git commit hashes, and random seeds across data shuffling, initialization, and subsampling. Note that GPU floating-point reductions can remain mildly non-deterministic unless deterministic kernels are enabled; therefore report mean and spread across multiple seeds for critical decisions.\n2. **Controlled Ablation Studies:** Change **one component at a time** against a frozen baseline (e.g., adding a feature family, swapping model class, or applying post-hoc temperature scaling) while holding the split, preprocessing pipeline, and evaluation script strictly constant. Every accepted change must justify its added complexity in primary metric lift, uncertainty bounds, or operational cost.'
        },
        {
          title: 'Worked End-to-End Case Study: Predictive Pump Fault Triage',
          text: 'Consider a manufacturing plant operating $80$ industrial centrifugal pumps ($40{,}000$ hourly telemetry windows; $2.5\\%$ prevalence of bearing failure within the next $24\\,\\text{hours}$). Unplanned failure costs $C_{\\text{FN}} = 9{,}600\\,\\text{USD}$ in downtime, whereas routing a healthy pump for preventive inspection costs $C_{\\text{FP}} = 400\\,\\text{USD}$ (net incremental costs, $C_{\\text{TP}} = C_{\\text{TN}} = 0$). Edge hardware enforces a strict $p99$ inference latency Service-Level Agreement (SLA) ceiling of $15\\,\\text{ms}$.\n\n* **Step 1 — Framing & Leakage-Free Split:** Predict $Y_t = \\mathbb{I}[\\text{failure in } (t, t+24\\,\\text{h}]]$ using strictly historical rolling sensor statistics ($\\le t$) plus missingness indicators. Partition by **pump entity and time**: $50$ pumps for training, $15$ unseen pumps for validation/calibration, and $15$ unseen pumps held out for final test.\n* **Step 2 — Cost-Optimal Threshold:** With calibrated probabilities, expected operational cost is minimized at:\n\n$$\n\\tau^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + C_{\\text{FN}}} = \\frac{400}{400 + 9{,}600} = \\frac{400}{10{,}000} = 0.040\n$$\n\n* **Step 3 — Baseline Ladder & Controlled Ablation (Validation Split, per $1{,}000$ windows, $25$ failures; comparing Area Under the Precision-Recall Curve [AUPRC], Log-Loss, Expected Calibration Error [ECE], and Gradient Boosted Decision Trees [GBDT]):**\n\n| Model Stage | AUPRC | Log-Loss (nats) | ECE | Expected Cost / 1k (USD) | p99 Latency (ms) |\n| :--- | :---: | :---: | :---: | :---: | :---: |\n| Dummy Constant ($\\hat{p}=0.025$) | $0.025$ | $0.1169$ | $0.000$ | $240{,}000$ | $0.05$ |\n| Standardized $L_2$ Logistic | $0.41$ | $0.078$ | $0.011$ | $93{,}200$ | $0.3$ |\n| Tuned GBDT (raw logits) | $0.68$ | $0.061$ | $0.039$ | $54{,}400$ | $3.8$ |\n| Tuned GBDT + Temp. Scaling | $0.68$ | $0.055$ | $0.009$ | $46{,}800$ | $3.9$ |\n\n* **Step 4 — Subgroup & Uncertainty Audit:** Temperature scaling leaves AUPRC unchanged ($0.68$) while slashing ECE ($0.039 \\to 0.009$), which aligns the $\\tau^* = 0.040$ boundary and saves an additional $7{,}600\\,\\text{USD}$ per $1{,}000$ windows. Disaggregating by hardware revision confirms recall exceeds $85\\%$ on both Gen-1 and Gen-2 pumps, and p99 latency ($3.9\\,\\text{ms}$) sits well within the $15\\,\\text{ms}$ budget.'
        },
        {
          title: 'Safe Rollout: Shadow Mode, Canaries, A/B Testing, and Release Gates',
          text: 'Offline validation never guarantees production safety because of training-serving skew, feedback loops, and shifting user or physical behavior. Production teams promote models through staged **release gates** aligned with the **ML Test Score** (Breck et al., 2017) and **NIST AI RMF 1.0**:\n\n1. **Shadow Deployment:** Mirror live production inputs to the candidate model without exposing predictions to users or actuators. Verify zero schema errors, identical feature distributions between offline logs and live serving, and p99 latency under real traffic bursts.\n2. **Canary Rollout & Automated Rollback:** Route $1\\% \\to 5\\% \\to 25\\% \\to 100\\%$ of traffic progressively, wired to automated circuit breakers that roll back immediately if p99 latency breaches SLA, prediction error rate spikes, or input **Population Stability Index** reaches $\\text{PSI} \\ge 0.25$.\n3. **Online Controlled Experiments (A/B Tests):** When user or operational outcomes are observable online, randomize units cleanly between control and treatment (Kohavi, Tang, & Xu, 2020), tracking both a pre-registered **Overall Evaluation Criterion (OEC)** and **guardrail metrics** (latency, alert fatigue, error rate). For a binary metric with baseline rate $p_0$ and minimum detectable absolute lift $\\delta$, the standard two-sided $\\alpha = 0.05$, $80\\%$ power sample-size rule per variant is:\n\n$$\nn_{\\text{per variant}} \\approx \\frac{16\\, p_0(1 - p_0)}{\\delta^2}\n$$\n\n4. **Release Documentation:** Ship every production checkpoint with a **Model Card** (Mitchell et al., 2019) recording intended use, out-of-scope populations, disaggregated metrics, calibration plots, and known caveats, paired with its training **Datasheet** and incident escalation owner.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* If a new model improves offline AUPRC by $+3\\%$, it is safe to deploy straight to $100\\%$ of production traffic.\n  * *Correction:* Offline gains frequently vanish or reverse online due to training-serving feature skew, latency timeouts, or feedback loops. Always gate promotion through shadow validation, canary traffic ramps, and automated rollback triggers.\n* *Misconception:* Checking an online A/B test every hour and stopping as soon as $p < 0.05$ saves time without hurting statistical validity.\n  * *Correction:* Repeatedly peeking at a fixed-horizon $p$-value inflates the false-positive rate. Commit to the planned sample size $n_{\\text{per variant}}$ upfront—or use valid sequential testing boundaries (e.g., alpha-spending or always-valid confidence sequences).'
        }
      ],
      questions: [
        {
          prompt: 'On 1,000 held-out pump windows, a logistic baseline has 18 true alerts and 65 false alerts. A tuned GBDT has 22 true alerts and 45 false alerts. How does alert precision change?',
          answer: 'Precision rises from $18/(18+65)\\approx 21.7\\%$ to $22/(22+45)\\approx 32.8\\%$.'
        },
        {
          prompt: 'Of 25 actual pump failures in a holdout, a logistic baseline catches 18 and a tuned GBDT catches 22. How does recall change?',
          answer: 'Recall rises from $18/25=72.0\\%$ to $22/25=88.0\\%$.'
        },
        {
          prompt: 'In 1,000 held-out pump windows, a logistic baseline makes 7 false negatives and 65 false positives. False negatives cost 9,600 USD each and false positives cost 400 USD each, with correct decisions adding zero cost. What is the baseline cost?',
          answer: '$7(9{,}600)+65(400)=93{,}200$ USD per 1,000 windows.'
        },
        {
          prompt: 'In 1,000 held-out pump windows, a tuned GBDT makes 3 false negatives and 45 false positives. False negatives cost 9,600 USD each and false positives cost 400 USD each, with correct decisions adding zero cost. What is the GBDT cost?',
          answer: '$3(9{,}600)+45(400)=46{,}800$ USD per 1,000 windows.'
        },
        {
          prompt: 'A logistic baseline costs 93,200 USD per 1,000 pump windows and the tuned GBDT costs 46,800 USD on the same basis. What is the estimated saving?',
          answer: '$93{,}200-46{,}800=46{,}400$ USD per 1,000 windows, about 49.8% of the baseline cost.'
        },
        {
          prompt: 'An online A/B test has baseline click rate 0.10 and must detect an absolute lift of 0.005 with 80% power at two-sided alpha 0.05. Under the lesson\'s \\(16p_0(1-p_0)/\\delta^2\\) approximation, how many sessions does each variant need?',
          answer: '$16(0.10)(0.90)/(0.005)^2=57{,}600$ sessions per variant.'
        },
        {
          prompt: 'An experiment needs 57,600 sessions per variant. The service gets 24,000 eligible sessions a day and splits them evenly. What is the mathematical minimum duration?',
          answer: 'Each variant gets 12,000 sessions per day, so it takes $57{,}600/12{,}000=4.8$ days. A longer plan can cover a full weekly traffic cycle.'
        },
        {
          prompt: 'A payments team reports a 1.8% offline AUPRC gain from a fraud-scoring model on a random 80/20 row split. What evidence should its pre-release gate require?',
          answer: 'Repeat on a held-out later period with user grouping appropriate to deployment. Report uncertainty, calibration and subgroup results, and preserve versioned model, data and training provenance.'
        },
        {
          prompt: 'A new fraud-scoring model has passed its offline review. What should shadow deployment establish before affecting checkout decisions?',
          answer: 'Mirror production requests without changing transaction outcomes. Verify feature parity, tail latency against the service objective and score distributions against offline expectations.'
        },
        {
          prompt: 'A fraud-scoring model has passed shadow testing. What rollout plan limits exposure if a live guardrail fails?',
          answer: 'Start with a small canary and expand at predefined gates. Roll back automatically when latency, false declines or system errors cross the agreed thresholds.'
        },
        {
          prompt: 'Which post-launch monitoring plan can detect that a fraud-scoring model\'s validation results no longer reflect live behavior?',
          answer: 'Track input and score distributions with predefined drift thresholds. Use delayed chargeback outcomes to reassess error, calibration and affected groups, and schedule governance review as evidence accumulates.'
        }
      ],
      sources: [
        {
          label: 'Breck, E., Cai, S., Nielsen, E., Salib, M., & Sculley, D. (2017). The ML Test Score: A Rubric for ML Production Readiness and Technical Debt Reduction. IEEE International Conference on Big Data, 1123–1132.',
          url: 'https://doi.org/10.1109/BigData.2017.8258038'
        },
        {
          label: 'Mitchell, M., Wu, S., Zaldivar, A., et al. (2019). Model Cards for Model Reporting. Proceedings of the Conference on Fairness, Accountability, and Transparency (FAT* \'19), 220–229 (arXiv:1810.03993).',
          url: 'https://arxiv.org/abs/1810.03993'
        },
        {
          label: 'Kohavi, R., Tang, D., & Xu, Y. (2020). Trustworthy Online Controlled Experiments: A Practical Guide to A/B Testing. Cambridge University Press.',
          url: 'https://doi.org/10.1017/9781108653985'
        },
        {
          label: 'National Institute of Standards and Technology (NIST). (2023). Artificial Intelligence Risk Management Framework (AI RMF 1.0), NIST AI 100-1.',
          url: 'https://doi.org/10.6028/NIST.AI.100-1'
        }
      ]
    }
  }
];
