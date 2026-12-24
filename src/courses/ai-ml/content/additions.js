export default [
  {
    unitId: 'classical-supervised',
    beforeLessonId: 'foundations-sup-erm',
    lesson: {
      id: 'foundations-sup-framing',
      lab: 'lab-inspection-list',
      labPrompt: 'You have three inspections before 09:00. Compare the vibration list with the model score, then see how both change with more slots. Finally, rank by repair code. Why should you not trust that perfect list?',
      title: 'Problem Framing, Data Pipelines, and Baselines',
      summary: 'Before fitting any regression or classification algorithm, engineers must decide whether machine learning is appropriate, translate an operational goal into a leakage-free prediction target, prepare messy tabular inputs safely, and measure simple baselines.',
      outcome: 'Formulate a real-world engineering problem as a well-scoped prediction task with an aligned evaluation metric, design a leakage-free preprocessing pipeline for missing and categorical data, and benchmark simple dummy and linear baselines before iterating on model complexity.',
      markdown: true,
      concepts: [
        {
          title: 'Framing the Prediction Task and Operational Objective',
          text: 'Most machine learning (ML) failures begin before training starts, when the mathematical objective optimized during training does not match the decision the system actually supports. Following Google\'s *Rules of Machine Learning* (Zinkevich, 2017) and Goodfellow et al. (2016, Ch. 11), rigorous framing answers four questions before choosing an algorithm:\n\n1. **Is ML warranted?** If a deterministic physical law, lookup table, or simple threshold rule already meets accuracy and maintainability targets, ship the rule first and log data for future modeling.\n2. **What is the unit of prediction and horizon?** Specify *what* entity is scored (e.g., a turbine hour, a patient discharge, a transaction), *when* the prediction is made ($t_{\\text{pred}}$), and *when* the ground-truth label is observed ($t_{\\text{outcome}} > t_{\\text{pred}}$). Any feature generated after $t_{\\text{pred}}$ is **post-outcome leakage** and will be unavailable at inference time.\n3. **What task family matches the action?** Regression predicts a continuous quantity ($y \\in \\mathbb{R}$); binary or multiclass classification estimates event probabilities ($P(Y = k \\mid \\mathbf{x})$); ranking orders a finite slate of candidates when inspection capacity is capped (e.g., top $50$ alerts per shift).\n4. **How does the offline loss align with operational value?** Training lowers a **proxy loss**, a score with a usable slope such as cross-entropy or mean squared error (MSE), whereas deployment is governed by asymmetric error costs, latency limits, and human review capacity. Define both a **single-number primary evaluation metric**—such as **Area Under the Precision-Recall Curve (AUPRC)** (summarizing the trade-off between **precision**, the fraction of flagged positives that are true positives, and **recall**, the fraction of true positives caught) or expected cost at capacity—and **guardrail constraints** (such as inference latency or calibration error) before running experiments.'
        },
        {
          title: 'Data Pipelines, Missingness, and Feature Encoding',
          text: 'Real-world datasets contain missing entries, mixed categorical codes, heavy-tailed physical quantities, and changing column definitions. They rarely arrive as clean, scaled tables. Every transformation must be encapsulated inside a deterministic **preprocessing pipeline** fitted strictly on the training split and applied unchanged at validation, test, and serving time (preventing **training-serving skew**).\n\n* **Handling Missing Values:** Missingness falls into three statistical regimes: *Missing Completely at Random* (MCAR, e.g., random packet drop), *Missing at Random* (MAR, missingness depends on other observed columns), and *Missing Not at Random* (MNAR, e.g., a sensor saturates or fails specifically during an anomaly). Simply dropping rows discards signal and introduces selection bias. Instead, impute continuous features using training-split median or mean values and add a binary **missingness indicator** $m_j = \\mathbb{I}[x_j \\text{ is missing}]$ so the model can learn whether absence itself is predictive.\n* **Encoding Categorical Features:**\n  * **One-Hot Encoding** maps a low-cardinality category $c \\in \\{1, \\dots, K\\}$ to a binary vector in $\\{0, 1\\}^K$, reserving an explicit `UNKNOWN` bucket for unseen production categories.\n  * **Smoothed Out-of-Fold Target Encoding** handles high-cardinality categories (e.g., thousands of part IDs or postal codes) without creating thousands of sparse columns. For category $c$ with $n_c$ training observations and empirical target mean $\\bar{y}_c$, smoothing pulls rare categories toward the overall training mean $\\bar{y}_{\\text{global}}$. It acts as if you had seen $m$ extra parts at the overall rate, like the 20 imaginary parts above:\n\n$$\n\\hat{\\mu}_c = \\frac{n_c \\bar{y}_c + m \\bar{y}_{\\text{global}}}{n_c + m}\n$$\n\n  Computing $\\hat{\\mu}_c$ strictly out-of-fold inside the training split prevents target leakage.\n* **Scaling and Provenance:** Skewed positive quantities (such as revenue or vibration energy spanning orders of magnitude) benefit from $\\ln(1 + x)$ compression before standardization. Document dataset origin, sampling gaps, labeling rules, and intended exclusions in a **Datasheet for Datasets** (Gebru et al., 2021).'
        },
        {
          title: 'Baseline-First Engineering and Iterative Improvement',
          text: 'Complex architectures hide pipeline bugs, label errors, and weak features. A disciplined workflow establishes a **baseline ladder** on the exact same validation split before tuning expressive models:\n\n1. **Trivial Dummy Baseline:** Predicts the training-set mean $\\bar{y}$ (for regression), the constant training class prevalence $\\hat{p} = \\bar{y}$ (for probabilistic classification), or the last observed value $\\hat{y}_t = y_{t-1}$ (for forecasting). Any model that cannot beat the dummy baseline has a bug or no predictive signal.\n2. **Domain Heuristic Baseline:** Encodes existing engineering rules (e.g., flag a bearing if temperature exceeds $85^\\circ\\text{C}$), verifying whether ML adds measurable lift over current operations.\n3. **Simple Regularized Linear Baseline:** Fits a fast linear or logistic model with clean preprocessing. It verifies the end-to-end feature pipeline, provides an interpretable coefficient sanity check, and sets the quantitative floor that tree ensembles or neural networks must exceed to justify their maintenance cost.\n\n**Numerical Example (Why Baselines Catch the Accuracy Trap):** Suppose a manufacturing validation set has $n = 1{,}000$ assemblies with $50$ true defects ($5.0\\%$ prevalence) and $950$ non-defects.\n* A majority-class dummy classifier predicting $\\hat{y} = 0$ for every unit achieves **$95.0\\%$ accuracy** while catching **$0\\%$ of defects** ($\\text{Recall} = 0$, undefined precision).\n* A constant probability baseline predicting $\\hat{p} = 0.05$ for every unit has the following expected log loss. Log loss is the average of minus the logarithm of the probability given to what happened, and its units with natural logarithms are called nats:\n\n$$\n\\mathcal{L}_{\\text{dummy}} = -\\left( 0.05 \\ln(0.05) + 0.95 \\ln(0.95) \\right) = -\\left( -0.1498 - 0.0487 \\right) = 0.1985\\,\\text{nats}\n$$\n\nand a baseline **AUPRC** equal to the positive base rate ($0.050$). If a first logistic baseline lowers validation log-loss to $0.132\\,\\text{nats}$ and raises AUPRC to $0.42$, you have verified real predictive signal; if log-loss stays near $0.198\\,\\text{nats}$, inspect features and labels before trying deeper models.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Raw classification accuracy of $95\\%$ is a strong result regardless of class balance.\n  * *Correction:* On a dataset with $5\\%$ positive prevalence, predicting the majority class for every input scores $95\\%$ accuracy with zero operational value. Always compare against a constant-prevalence dummy baseline using proper scoring rules (log-loss / Brier score) and task-aligned metrics (the area under the precision–recall curve, AUPRC, recall at fixed review capacity, or expected cost).\n* *Misconception:* Computing missing-value medians or target encodings once over the entire CSV file before splitting is just harmless data cleaning.\n  * *Correction:* Any statistic computed across validation or test rows leaks target or feature distribution information into training, creating inflated offline metrics and training-serving skew when live data arrives.'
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
      lab: 'lab-winners-curse',
      labPrompt: 'All the models here are equally good. Raise the number you try and watch the winning score climb above 80%. Score the winner on new cases to see what it is worth. Then use more validation cases and repeat.',
      intuition: 'Two inspection models score 88.2% and 87.5% on the same test cases. See how often they differ on the same machines and whether either misses faults in a small but important group.',
      title: 'Model Selection, Uncertainty Quantification, and Subgroup Analysis',
      summary: 'Choose model settings using training data, measure how uncertain performance is, and check whether the model serves small groups as well as large ones.',
      outcome: 'Prevent hyperparameter selection bias via nested cross-validation and random search, quantify comparison and prediction uncertainty using paired statistical tests and split conformal prediction, and audit subgroup error and fairness trade-offs.',
      markdown: true,
      concepts: [
        {
          title: 'Hyperparameter Search and Nested Cross-Validation',
          text: '**Nested cross-validation** uses one set of splits to choose model settings and another to check how well the whole choice process works on new data. The evaluation cases remain outside the choice process.\n\nImagine twenty people each guessing ten coin flips. The best guesser may get eight right, and still has no special skill. The same happens when you try many model settings and keep the best score. Part of that score is luck. This is the **winner\'s curse**, or **model-selection bias** (Cawley & Talbot, 2010).\n\nThe settings might be a penalty strength $\\lambda$, a learning rate $\\eta$ or the depth of a tree. Values like these, chosen before training, are called **hyperparameters**.\n\n* **Nested Cross-Validation:** Separates performance estimation from hyperparameter selection using two loops:\n  * **Outer loop ($K_{\\text{out}}$ folds):** Holds out an untouched outer test fold to estimate the generalization error of the *entire tuning procedure*.\n  * **Inner loop ($K_{\\text{in}}$ folds):** Runs strictly inside each outer training split to pick the best hyperparameter vector $\\hat{\\boldsymbol{\\lambda}}$.\n  * **The cost:** With 5 outer folds, 3 inner folds and 10 settings, the search trains 5 × 3 × 10 = 150 models. Refitting the chosen setting once per outer fold adds 5 more.\n* **Random Search vs. Grid Search:** When searching over $d$ hyperparameters, an evenly spaced grid wastes trials along dimensions that barely affect validation loss. Bergstra & Bengio (2012) showed that **random search** tries many more distinct values of the few settings that matter. Say 5% of the possible settings are good enough. One random try misses them with a chance of 0.95. Two tries both miss with a chance of 0.95 × 0.95 = 0.90, so the chance of at least one hit is about 0.10. For a good share $q$ and $N$ independent tries:\n\n$$\nP(\\text{hit}) = 1 - (1 - q)^N\n$$\n\nWith just $N = 60$ random trials, $P(\\text{hit}) = 1 - 0.95^{60} \\approx 95.4\\%$, independent of how many irrelevant dimensions exist. For expensive training runs, **Bayesian optimization** and **successive halving (Hyperband)** further focus budget on promising configurations.'
        },
        {
          title: 'Statistical Uncertainty, Paired Comparison, and Conformal Prediction',
          text: 'Model A scores $88.2\\%$ on the test cases and Model B scores $87.5\\%$. A different set of test cases might reverse the order. Before trusting the gap, ask how much each score could move by chance. Three tools help.\n\n1. **Bootstrap Confidence Intervals:** For any metric $M$ (harmonic precision-recall mean F1, Area Under the Precision-Recall Curve [AUPRC], Root Mean Squared Error [RMSE], or expected cost), draw a new test set of the same size $n$ from the held-out predictions, putting each one back after drawing it, so some appear twice and others not at all. This is sampling *with replacement*. Repeat it $B = 1{,}000\\text{--}10{,}000$ times, recompute $M^{(b)}$ on each resample, and take the $[2.5\\%, 97.5\\%]$ percentiles for a $95\\%$ confidence interval (CI).\n2. **McNemar\'s Paired Test:** When comparing two classifiers evaluated on the **exact same test instances**, look only at the cases where one is right and the other is wrong. Suppose A alone is right 42 times and B alone 18 times. If the models were equally good, those 60 cases should split roughly 30 to 30. The formula gives (24 − 1)² / 60 = 8.8, well above the 5% limit of 3.84, so chance alone is a poor explanation. Let $b$ be the count where Model A is right and Model B is wrong, and $c$ be the count where Model B is right and Model A is wrong (Dietterich, 1998). If the error rates are equal, this statistic approximately follows a chi-squared distribution with one degree of freedom, $\\chi_1^2$. The 1 taken off is a small correction for using whole-number counts:\n\n$$\n\\chi^2 = \\frac{(|b - c| - 1)^2}{b + c}\n$$\n\nwith critical value $3.841$ at $\\alpha = 0.05$ (applicable when $b + c \\ge 25$; use an exact binomial test for smaller $b + c$).\n3. **Split Conformal Prediction (Finite-Sample Coverage):** This turns one predicted number into a range. Take cases the model did not train on and sort its misses by size. With nine misses and a target of 80% coverage, use the 8th smallest, because (9 + 1) × 0.8 = 8. If that miss is 1.2 and the new prediction is 30, report 28.8 to 31.2.\n\nThe method works for *any* regression model $\\hat{f}$ and makes no assumption about the shape of the errors. For a target miss rate $\\alpha$, which is 0.2 for 80% coverage, evaluate absolute residuals $s_i = |y_i - \\hat{f}(\\mathbf{x}_i)|$ on an untouched **calibration set** of size $n_{\\text{cal}}$. Let $\\hat{q}$ be the $k$-th smallest calibration score where $k = \\lceil (n_{\\text{cal}} + 1)(1 - \\alpha) \\rceil$. This needs the calibration and test points to be **exchangeable**, meaning that shuffling their order would change nothing about how likely they are. Independent draws from one source satisfy this. Then Angelopoulos & Bates (2023) show that the interval $\\mathcal{C}(\\mathbf{x}_{\\text{new}}) = [\\hat{f}(\\mathbf{x}_{\\text{new}}) - \\hat{q},\\; \\hat{f}(\\mathbf{x}_{\\text{new}}) + \\hat{q}]$ contains the true value at least a share $1 - \\alpha$ of the time, averaged over new cases:\n\n$$\n\\mathbb{P}\\left( Y_{\\text{new}} \\in \\mathcal{C}(\\mathbf{X}_{\\text{new}}) \\right) \\ge 1 - \\alpha\n$$'
        },
        {
          title: 'Subgroup Error Analysis and Fairness Trade-Offs',
          text: 'A good total can hide a bad result for a small group. Suppose a model catches 92 of 95 faults on the day shift and 1 of 5 on the night shift. Together that is 93 of 100, which looks fine. The night shift still loses four faults out of five. The same can happen with older machines, dark images or small groups of people, so report each group separately.\n\n* **Structured Error Analysis:** Sort validation failures by highest loss, inspect a random sample of $50\\text{--}100$ errors, and categorize root causes (label errors, missing features, out-of-distribution inputs, or subgroup underrepresentation) to prioritize the highest-leverage fix.\n* **Disaggregated Subgroup Metrics & Fairness Trade-Offs:** Fairness can mean several things. Below, $Y$ is what really happened, $\\hat{Y}$ is the model\'s decision and $G$ is the group. Three widely used criteria for groups $G \\in \\{A, B\\}$ are:\n  1. **Demographic Parity (Independence):** The same share of each group is flagged, $P(\\hat{Y} = 1 \\mid G = A) = P(\\hat{Y} = 1 \\mid G = B)$.\n  2. **Equalized Odds (Separation):** Faulty cases are caught at the same rate in each group, and healthy cases are flagged by mistake at the same rate. These are the true positive rate (TPR) and false positive rate (FPR).\n  3. **Calibration within Groups (Sufficiency):** A score of 0.8 means 8 in 10 in every group, $P(Y = 1 \\mid \\hat{p} = p, G = g) = p$.\n\nKleinberg, Mullainathan, & Raghavan (2017) proved that these goals can conflict. The **base rate** is the share of a group that is truly positive, $P(Y = 1 \\mid G)$. When base rates differ and prediction is not perfect, no score can be calibrated in both groups and also have equal average scores for the truly positive and the truly negative people in each group. Choosing which disparity to constrain is therefore a documented governance decision, not a purely algebraic optimization.\n\n**Numerical Example (Why Base Rates Force a Fairness Trade-Off):** Consider two groups of $1{,}000$ individuals each with different base rates: Group A has $10\\%$ positives ($100$ positive, $900$ negative) and Group B has $30\\%$ positives ($300$ positive, $700$ negative). Suppose a classifier achieves identical recall $\\text{TPR} = 60\\%$ and identical positive predictive value $\\text{PPV} = 50\\%$ (calibrated threshold precision) in both groups:\n* In Group A: $\\text{TP}_A = 60 \\implies \\text{FP}_A = 60$ (so $\\text{PPV}_A = 60/120 = 50\\%$), giving $\\text{FPR}_A = \\frac{60}{900} = 6.67\\%$.\n* In Group B: $\\text{TP}_B = 180 \\implies \\text{FP}_B = 180$ (so $\\text{PPV}_B = 180/360 = 50\\%$), giving $\\text{FPR}_B = \\frac{180}{700} = 25.71\\%$.\nMaintaining identical PPV and TPR forces Group B\'s false positive rate to be nearly four times Group A\'s.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Reporting the best validation score observed across $200$ hyperparameter trials gives an unbiased estimate of test performance.\n  * *Correction:* Selecting the winner over $200$ trials introduces upward selection bias; always evaluate the finalized configuration on an untouched outer/test split (or use nested cross-validation).\n* *Misconception:* Marginal $90\\%$ conformal coverage ($\\mathbb{P}(Y \\in \\mathcal{C}(X)) \\ge 0.90$) guarantees at least $90\\%$ coverage inside every individual subgroup.\n  * *Correction:* Standard split conformal prediction guarantees **marginal** coverage averaged across all new cases. It can over-cover easy slices ($96\\%$) while under-covering difficult or rare slices ($72\\%$). Audit empirical coverage per slice or apply group-conditional conformal calibration when subgroup guarantees are required.'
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
      lab: 'lab-early-stopping',
      labPrompt: 'The lab opens after 1,000 training steps. Compare the curve with the dashed rule, then find the step where the validation error is lowest. Go back to 1,000 steps and try dropout and shifted copies. Which one brings the validation error closer to its best value?',
      intuition: 'A vision model learns to spot scratches in a small set of workshop photos. Decide which changes to those photos preserve what counts as a scratch.',
      title: 'Regularization, Data Augmentation, and Transfer Learning',
      summary: 'Use training choices that help a model cope with new examples, and reuse a model that has already learned useful features.',
      outcome: 'Calculate what dropout and label smoothing do to activations and targets, choose data changes that keep the label true, decide when to stop training, and choose which layers of a trained model to keep fixed.',
      markdown: true,
      concepts: [
        {
          title: 'Stochastic Regularization: Inverted Dropout and Label Smoothing',
          text: 'A team that always relies on one expert is in trouble when that person is away. Training with random people missing makes everyone learn a bit more. **Dropout** does this to a network. In each training step it switches off a random set of units, so the others cannot depend on them.\n\nMethods that help a model do well on new data, rather than memorise its training data, are called **regularisation**. The weight penalties from earlier lessons are one kind. Dropout and label smoothing are two more.\n\n**Dropout in numbers.** Four units have the values $1, 3, 2, 4$ and each is dropped with probability $0.5$. In one step the first and last survive. To keep the average right, survivors are divided by the chance of surviving, which here doubles them. The layer passes on $2, 0, 0, 8$. Another step may give $0, 6, 4, 0$. In normal use nothing is dropped and nothing is scaled.\n\nThis version is called **inverted dropout**, because the scaling happens during training. With drop probability $p$ and a random mask $\\mathbf{m}$ of zeros and ones:\n\n$$\n\\tilde{\\mathbf{h}} = \\frac{\\mathbf{m} \\odot \\mathbf{h}}{1 - p}, \\qquad \\mathbb{E}[\\tilde{\\mathbf{h}}] = \\mathbf{h}, \\qquad \\text{Var}(\\tilde{h}_j) = h_j^2 \\frac{p}{1 - p}\n$$\n\nIn words, the average stays the same, but each pass adds random variation. The variation grows as $p$ grows. Dropout can also be seen as training many smaller networks that share weights and roughly averaging them (Srivastava et al., 2014).\n\n**Label smoothing in numbers.** A classifier has $K = 5$ defect types and type 1 is correct. The usual target is $1$ for type 1 and $0$ for the rest. To reach it exactly, the model’s raw scores would have to become infinitely far apart. **Label smoothing** asks for a little less certainty (Szegedy et al., 2016). With $\\varepsilon = 0.10$, the correct type gets $0.90 + \\frac{0.10}{5} = 0.92$ and each other type gets $0.02$:\n\n$$\ny_k^{\\text{LS}} = (1 - \\varepsilon) y_k + \\frac{\\varepsilon}{K}\n$$\n\nThe best possible loss is no longer zero. It is reached when the prediction equals the smoothed target, and its value is the **entropy** of that target:\n\n$$\nH(\\mathbf{y}^{\\text{LS}}) = -\\left( 0.92 \\ln(0.92) + 4 \\times 0.02 \\ln(0.02) \\right) = 0.0767 + 0.3130 = 0.3897\\,\\text{nats}\n$$\n\nOnce the model reaches this point, pushing the scores further apart makes the loss worse. This limits overconfidence. It often improves accuracy on new data and calibration, but check both on validation data.'
        },
        {
          title: 'Data Augmentation and Early Stopping',
          text: '**Data augmentation** makes extra training examples by changing the ones you have. A scratch is still a scratch when the photo is flipped, moved or a little darker. Showing these copies teaches the model to ignore such changes.\n\nCommon choices are:\n\n* **Photos:** crops, small changes in brightness or contrast, and flips where direction does not matter.\n* **Sensor traces and sound:** hiding short stretches of time or frequency (**SpecAugment**), small changes in gain and realistic noise.\n* **Mixtures:** **Mixup** blends two examples and blends their labels by the same amount. For $\\lambda = 0.7$ the new input is $70\\%$ of one and $30\\%$ of the other, and so is the new label: $\\tilde{\\mathbf{x}} = \\lambda \\mathbf{x}_i + (1 - \\lambda)\\mathbf{x}_j$ and $\\tilde{\\mathbf{y}} = \\lambda \\mathbf{y}_i + (1 - \\lambda)\\mathbf{y}_j$.\n\n**The label must stay true.** Turn a handwritten 6 upside down and it becomes a 9. Flip a chest X-ray and left and right change places. If the label depends on what you changed, the copy teaches a mistake.\n\n**Early stopping** limits how long the model trains. Training error usually keeps falling. Validation error often falls at first and then rises, once the model starts to fit noise. Check it after each pass through the data (an **epoch**), save the model each time it improves and go back to the best saved version.\n\nStopping early has a similar effect to a weight penalty, because weights that start at zero have had less time to grow. For a bowl-shaped (quadratic) loss and gradient descent with step size $\\eta$, stopping after $t$ steps acts roughly like an $L_2$ penalty of strength $\\lambda_{\\text{eff}} \\propto \\frac{1}{\\eta t}$ (Goodfellow et al., §7.8). Fewer steps mean a stronger penalty.\n\nThe validation data has now helped to choose the model, so its score is slightly optimistic. Keep a separate test set for the final check.'
        },
        {
          title: 'Transfer Learning: Feature Extraction vs. Fine-Tuning',
          text: 'Someone who already plays the piano learns the organ faster than a beginner. **Transfer learning** gives a network the same head start. It begins with weights that were **pretrained** on a large data set and adapts them to a new task. Training a network with 25 million weights from scratch on 500 photos would probably overfit.\n\n**What carries over.** In image networks, early layers often respond to edges and simple textures, which appear in almost every picture. Later layers respond to patterns that are more specific to the original task. Yosinski et al. (2014) measured this gradual change from general to specific features.\n\nThere are two common ways to adapt the network:\n\n1. **Train only a new head (linear probing).** Freeze the pretrained layers, called the **backbone**, so their weights do not change. Train one new output layer on top. This is a good first choice when you have few examples and the new pictures resemble the old ones.\n2. **Fine-tune.** Train the new head first. Then unfreeze the top layers, or the whole backbone, and continue with a learning rate that is often 5 to 10 times smaller than the one for the head. Starting with the head matters: while it is still random, it sends back large, misleading gradients that could damage useful features. If batches are small, keep the running averages in any batch normalisation layers fixed.\n\nLet validation results decide how much to unfreeze. The lesson on [LoRA and instruction tuning](#course/ai-ml/genai-aa-peft) uses the same idea for language models. It keeps the large model frozen and trains small additions.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* Dropout can stay on when the model is in use, because the average output is unchanged.\n  * *Correction:* The average is right, but each single answer varies. Four units that should add up to $10$ may give anything from $0$ to $20$ in one pass. Switch the model to evaluation mode. One planned exception is Monte Carlo dropout, which runs many passes on purpose to estimate uncertainty.\n* *Misconception:* Transfer learning works only if the old and new tasks have the same categories.\n  * *Correction:* General features such as edges can help with new categories. Yosinski et al. (2014) found that even features from a fairly distant image task could beat a random start. The benefit usually shrinks as the tasks become less alike, so compare against a model trained from scratch when you can.'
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
      labPrompt: 'Two of the eight answers pass. Press “Next draw” a few times and count how often a pair contains a pass. Then allow four attempts instead of two. Is the chance of a pass twice as large?',
      title: 'Evaluating Generative Models and LLM Systems',
      summary: 'Test whether a generated answer does the job, using checked tasks, source evidence and human judgement where each applies.',
      outcome: 'Choose tests that match the job, estimate how often at least one of several attempts succeeds, and correct a pass rate reported by an automated judge.',
      markdown: true,
      concepts: [
        {
          title: 'Multi-Dimensional Benchmarks and Contamination',
          text: 'A driving test checks more than whether the car reaches the end of the road. A test of a language model should also look at more than one number. **HELM** (Holistic Evaluation of Language Models; Liang et al., 2023) compares models on many tasks and along seven lines: accuracy, calibration, robustness, fairness, bias, toxicity and efficiency. Efficiency covers speed and cost.\n\n**Shared words are not shared meaning.** Older scores such as **BLEU** (bilingual evaluation understudy, made for translation) and **ROUGE** (recall-oriented understudy for gisting evaluation, made for summaries) count the words and short phrases that an answer shares with a reference answer. Suppose the reference says “the pump is safe to start”. The answer “the pump is not safe to start” contains every one of those words and scores well. A correct answer in different words scores badly. These scores can still help to compare texts that should be worded alike.\n\n**Has the model seen the test?** Training text is often collected from the public web, and public test questions are on the web too. A model may then repeat an answer it has read. This is **contamination**, and it makes scores look better than they are. Three habits reduce the risk:\n\n1. **Keep a private test set** built from real questions in your own work, and do not publish it.\n2. **Refresh the test** with questions written after the model’s training data was collected.\n3. **Mark test files with a canary string**, a unique piece of text. People who collect training data can filter out files that contain it, and it can help to reveal a leak later.'
        },
        {
          title: 'Verifiable Tasks and the Unbiased pass@k Estimator',
          text: 'Some answers can be checked by a program. Code can be run against tests, a calculation can be compared with the right result, and a form can be checked for missing fields. Such checks are fast and give the same verdict every time. They are only as good as the tests.\n\n**One attempt or several?** A model that samples its words gives a different answer each time. If a developer can try three suggestions, the useful question is whether at least one of them works. That chance is called **`pass@k`**, with $k$ attempts allowed.\n\n**Count the draws.** Suppose the model writes $n = 10$ answers to one task and $c = 2$ pass. Pick any three of the ten. There are $\\binom{10}{3} = 120$ ways to pick them. The eight failures give $\\binom{8}{3} = 56$ ways to pick three that all fail. The other $64$ picks include a success:\n\n$$\n\\widehat{\\text{pass@}3} = 1 - \\frac{\\binom{8}{3}}{\\binom{10}{3}} = 1 - \\frac{56}{120} = \\frac{64}{120} \\approx 0.5333 \\quad (53.3\\%)\n$$\n\nChen et al. (2021) used this estimate in general form. Generate $n \\ge k$ answers, count the $c$ that pass, and work out the chance that $k$ of them, picked without putting any back, include a success:\n\n$$\n\\widehat{\\text{pass@}k} = 1 - \\frac{\\binom{n - c}{k}}{\\binom{n}{k}} = 1 - \\prod_{i=0}^{k-1} \\frac{n - c - i}{n - i}\n$$\n\nIf fewer than $k$ answers failed, every pick contains a success and the estimate is $1$. For a whole benchmark, average the estimates over all tasks.\n\n**Why not use the simple shortcut?** The success rate of one attempt is $\\hat{p} = 2/10 = 0.20$. Putting it into $1 - (1 - \\hat{p})^k$ gives $1 - 0.8^3 = 0.488$ instead of $0.533$. The shortcut treats each pick as if the answers were put back, so the same failure can be picked twice. For more than one attempt it comes out too low on average. The counting method is **unbiased**: over many repeats, its average is the true value. It assumes that the answers were generated independently with the same settings.'
        },
        {
          title: 'LLM-as-a-Judge, Biases, and Human Calibration',
          text: 'No program can say whether a summary is clear and fair. People can, but they are slow and expensive. A common compromise is an **LLM judge**: a large language model (LLM) that marks answers against written rules, called a rubric (Zheng et al., 2023). It can mark one answer as pass or fail, or choose the better of two. Many such choices can be combined into a ranking with the Bradley–Terry model from the lesson on preferences.\n\n**Judges have habits.** The same study reported several:\n* **Position bias.** The judge favours the answer in a certain place, often the first. Show each pair in both orders, and count a changed verdict as a tie.\n* **Length bias.** The judge favours longer answers, even when the extra text adds nothing.\n* **Self-preference.** The judge may favour answers written by its own family of models.\n\nSo check the judge against people before you trust it. Have people mark a representative sample, often a few hundred answers, and compare.\n\n**Is the agreement better than luck?** Suppose the judge and the people agree on $85\\%$ of answers. If each of them passed half of the answers at random, they would still agree on $50\\%$. **Cohen’s kappa** ($\\kappa$) measures how much of the remaining room the judge fills. Here $p_o$ is the observed agreement and $p_e$ the agreement expected by chance:\n\n$$\n\\kappa = \\frac{p_o - p_e}{1 - p_e}\n$$\n\nIn this example $\\kappa = (0.85 - 0.50)/(1 - 0.50) = 0.70$. A value of $1$ is perfect agreement and $0$ is no better than chance.\n\n**Correct the reported pass rate.** Take 100 answers, of which 60 are really good. The judge passes $90\\%$ of the good ones, which is 54. It also passes $30\\%$ of the 40 bad ones, which is 12. It reports $54 + 12 = 66$ passes, or $66\\%$ instead of $60\\%$.\n\nIf you know both error rates, you can work backwards. Call the share of good answers it passes the **sensitivity** $q_1 = 0.90$, and the share of bad answers it fails the **specificity** $q_0 = 0.70$. The reported rate is $\\hat{p}_{\\text{judge}} = 0.66$. The **Rogan–Gladen** formula recovers the true rate $\\hat{\\theta}$:\n\n$$\n\\hat{\\theta} = \\frac{\\hat{p}_{\\text{judge}} + q_0 - 1}{q_1 + q_0 - 1}\n$$\n\nHere that gives $(0.66 + 0.70 - 1)/(0.90 + 0.70 - 1) = 0.36/0.60 = 0.60$. The formula needs $q_1 + q_0$ to be greater than $1$, which means the judge is better than guessing. Close to $1$, a small error in either rate changes the result a lot. The two rates are estimates, so report their uncertainty. They must also come from answers like those you are correcting.\n\n**Test the risks as well.** The **NIST AI 600-1** profile for generative AI (2024) describes risks to consider. Useful tests include made-up facts, hidden instructions in a document that try to take over the model (**prompt injection**), and refusals. A model should refuse harmful requests without refusing harmless technical ones.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* If the judge agrees with people $80\\%$ of the time, its pass rate can be reported as it stands.\n  * *Correction:* It matters which way the other $20\\%$ goes. A judge that passes many convincing but false answers makes the system look better than it is. Measure both error rates on answers marked by people, then correct the rate or read the disagreements yourself.\n\n* *Misconception:* A high place on a public leaderboard means the model will be reliable in our own work.\n  * *Correction:* Public questions may have leaked into the training text, and they rarely look like your documents or carry your costs. Use a leaderboard to make a shortlist. Decide with private tests from your own work.'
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
      lab: 'lab-release-gate',
      labPrompt: 'The new model misses a quarter of the failures, twice as many as the old one. Press “Next day” until the gate reacts. How far did the release get? Then stay longer at each stage and compare. Finally, let the readings arrive in the wrong unit.',
      intuition: 'A facility can inspect only a few pumps each shift. Compare a simple ranking with a trained model, then document what would justify changing the way the crew chooses pumps.',
      title: 'End-to-End Applied ML Capstone and Reproducible Engineering',
      summary: 'Carry one pump-inspection task from a prediction question through a repeatable evaluation and a measured release decision.',
      outcome: 'Plan a project that others can repeat, compare models one change at a time by their real cost, and release the winner in stages with checks that can stop it.',
      markdown: true,
      concepts: [
        {
          title: 'Reproducibility, Artifact Lineage, and Controlled Ablations',
          text: 'A recipe that says “some flour, bake until done” gives a different cake every time. A model needs an exact recipe as well. **Reproducibility** means that someone else can take your record and get the same result, even months later when something has gone wrong.\n\n**Save four things together** for every model:\n* **The data.** Keep a fingerprint of the files, such as an SHA-256 hash, and a list that says which machines and dates went into training, validation and testing.\n* **The code**, with its version number in Git.\n* **The libraries**, with their exact versions.\n* **The settings**, including every random seed.\n\nSome calculations on graphics processors can still differ slightly between runs. For an important decision, train with several seeds and report the average and the spread.\n\n**Change one thing at a time.** If you change the model and the features together and the result improves, you do not know why. An **ablation** changes or removes a single part and keeps everything else fixed: the split, the preparation and the test script. Keep a change only if its gain is clear compared with the spread and worth the extra complexity.'
        },
        {
          title: 'Worked End-to-End Case Study: Predictive Pump Fault Triage',
          text: 'This example uses invented numbers and ideas from the whole course. A plant has $80$ pumps and $40{,}000$ hourly records. In $2.5\\%$ of them, a bearing fails within the next $24$ hours. An unexpected failure costs $9{,}600$ US dollars. Inspecting a healthy pump costs $400$. Correct decisions count as zero, so these are extra costs. An answer must arrive within $15$ ms for $99\\%$ of the requests. That time is called the **p99 latency**.\n\n**Step 1: ask a clear question and split the data.** Will this pump fail in the next 24 hours, judging only by readings up to now? All records of one pump stay together: $50$ pumps for training, $15$ for validation and $15$ for the final test. Choose cut-off dates as well, so that no model learns from the future.\n\n**Step 2: find the best cut.** Let $p$ be the predicted chance of failure. Doing nothing costs $9{,}600p$ on average. Inspecting costs $400(1 - p)$. Inspect as soon as the first is larger. The two are equal at:\n\n$$\n\\tau^* = \\frac{C_{\\text{FP}}}{C_{\\text{FP}} + C_{\\text{FN}}} = \\frac{400}{400 + 9{,}600} = \\frac{400}{10{,}000} = 0.040\n$$\n\nSo a chance of only $4\\%$ already justifies an inspection. This works only if the predicted chances are honest, which means **calibrated**.\n\n**Step 3: climb a ladder of models.** Start with the simplest and change one thing at a time. The table shows validation results for $1{,}000$ records with $25$ failures. AUPRC is the area under the precision–recall curve. ECE is the expected calibration error. GBDT stands for gradient-boosted decision trees:\n\n| Model Stage | AUPRC | Log-Loss (nats) | ECE | Expected Cost / 1k (USD) | p99 Latency (ms) |\n| :--- | :---: | :---: | :---: | :---: | :---: |\n| Dummy Constant ($\\hat{p}=0.025$) | $0.025$ | $0.1169$ | $0.000$ | $240{,}000$ | $0.05$ |\n| Standardized $L_2$ Logistic | $0.41$ | $0.078$ | $0.011$ | $93{,}200$ | $0.3$ |\n| Tuned GBDT (raw logits) | $0.68$ | $0.061$ | $0.039$ | $54{,}400$ | $3.8$ |\n| Tuned GBDT + Temp. Scaling | $0.68$ | $0.055$ | $0.009$ | $46{,}800$ | $3.9$ |\n\nA model that always says $2.5\\%$ stays below the cut and never asks for an inspection. All $25$ failures are missed, at a cost of $25 \\times 9{,}600 = 240{,}000$ dollars.\n\n**Step 4: look behind the average.** Temperature scaling does not change the order of the predictions, so AUPRC stays at $0.68$. It does make the chances more honest, and ECE falls from $0.039$ to $0.009$. The cut at $4\\%$ now fits.\n\nThe raw model was too sure of itself, so its low chances were too low. Scaling lifts one real failure and five healthy records over the $4\\%$ cut:\n* Before: $4$ missed failures and $40$ needless inspections cost $4 \\times 9{,}600 + 40 \\times 400 = 54{,}400$ dollars.\n* After: $3$ missed failures and $45$ needless inspections cost $3 \\times 9{,}600 + 45 \\times 400 = 46{,}800$ dollars.\n\nOne more failure caught is worth far more than five extra inspections. The saving is $7{,}600$ dollars per $1{,}000$ records.\n\nThen check the groups. In this example, the model finds more than $85\\%$ of the failures on both generations of pump. Its $3.9$ ms is well inside the limit of $15$ ms. With only $25$ failures, all these figures are uncertain, so report ranges. Use the final test pumps once, at the end.'
        },
        {
          title: 'Safe Rollout: Shadow Mode, Canaries, A/B Testing, and Release Gates',
          text: 'A new model can pass every test and still fail in use. Live readings may be prepared in a different way, and people may react to the alarms. So let it in slowly, and decide in advance what will stop it. Such a decision point is a **release gate**. Breck et al. (2017) give a checklist of tests that a system should pass.\n\n**1. Shadow mode.** The new model sees live data, but nobody acts on its answers. Check that the inputs match training, that no fields are missing and that it stays fast at busy times. A sensor that reports in the wrong unit is found here, before it can do harm.\n\n**2. Canary release.** Miners once took a canary underground to warn them of gas. Here a small share of the cases, such as $1\\%$, goes to the new model first. If all is well, raise the share to $5\\%$, $25\\%$ and $100\\%$. **Roll back** at once if a limit is broken, for example on response time, missed failures or drift in the inputs. A common drift limit is a **population stability index** (PSI) of $0.25$.\n\nThere is a trade-off. A small share limits the harm, but it also brings little evidence. With $1\\%$ of $400$ failures a day, you see only four. Stay at a stage long enough to notice the problem you fear.\n\n**3. A/B test.** To find out whether the new version is really better, assign people or machines at random to the old and the new version (Kohavi, Tang, & Xu, 2020). Choose one main measure in advance, plus **guardrail measures** that must not get worse, such as false alarms.\n\nFor a yes-or-no result with starting rate $p_0$ and a smallest change of interest $\\delta$, each group needs about this many people. The rule assumes a $5\\%$ false alarm rate and an $80\\%$ chance of finding a real change of that size:\n\n$$\nn_{\\text{per variant}} \\approx \\frac{16\\, p_0(1 - p_0)}{\\delta^2}\n$$\n\nWith $p_0 = 0.10$ and $\\delta = 0.02$, that is $16 \\times 0.10 \\times 0.90 / 0.02^2 = 3{,}600$ in each group. Half the change needs four times as many.\n\n**4. Write it down.** A **model card** (Mitchell et al., 2019) says what the model is for, where it should not be used, how it performs for each group and what its known weaknesses are. Add a description of the training data and the name of the person to call when something goes wrong.'
        },
        {
          title: 'Common Misconceptions',
          text: '* *Misconception:* The new model is $3\\%$ better on past data, so it can go straight to all users.\n  * *Correction:* A gain on past data can vanish in live use, because inputs are prepared differently, answers arrive too late or people change their behaviour. Go through shadow mode and small stages first, with a way back.\n\n* *Misconception:* You can check an A/B test every hour and stop as soon as $p < 0.05$.\n  * *Correction:* Every look is another chance to be fooled by luck. If the two versions are equal, one look gives a false alarm $5\\%$ of the time, but ten looks give one about $19\\%$ of the time. Fix the number of people in advance, or use a method made for repeated looks, such as **alpha spending**. It shares the allowed $5\\%$ chance of a false alarm between the looks, so each early look must pass a much stricter test.'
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
