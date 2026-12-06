# AI and Machine Learning Course Review and Curriculum Gap Analysis

**Branch under review** · course/ai-ml

**Reviewed files** · `src/courses/ai-ml/course.js`, `src/courses/ai-ml/content/{foundations,classical-advanced,deep-learning,generative-ai,rl-production,glossary,reference}.js`

**Review date:** 2026-12-02

---

## 1. Executive Summary

Direct inspection of all 25 imported manuscript lessons (5 groups, 11 units, 51 practice questions, 25 interactive labs) shows a mathematically cohesive algorithmic core spanning linear algebra/SVD/autograd, probabilistic modeling, classical supervised/unsupervised learning, deep neural architectures, Transformers/PEFT/RLHF/RAG/diffusion, reinforcement learning, inference systems, and NIST AI RMF governance.

However, benchmarking the actual lesson text (not badges, titles, or glossary labels) against standard broad ML curricula—**Stanford CS229**, **Stanford CS329S (ML Systems Design)**, **Goodfellow, Bengio & Courville (*Deep Learning*)**, **Hastie, Tibshirani & Friedman (*The Elements of Statistical Learning*)**, **Google *Rules of Machine Learning***, and **NIST AI RMF 1.0 / NIST AI 600-1**—reveals three actionable findings:

1. **Five high-priority curriculum gaps** sit outside the algorithmic derivations: (i) end-to-end problem framing, messy tabular data pipelines, and baseline ladders; (ii) nested model selection, statistical uncertainty (bootstrap/McNemar/conformal prediction), and subgroup fairness auditing; (iii) deep learning regularization (dropout, label smoothing, data augmentation, early stopping) and transfer learning; (iv) modern generative and LLM evaluation (`pass@k`, HELM, contamination, human-calibrated LLM-as-a-Judge); and (v) a reproducible end-to-end applied capstone with staged shadow/canary/A/B rollout. All five have been authored as complete, learner-facing lessons in `src/courses/ai-ml/content/additions.js`.
2. **Ten substantive correctness, numerical, citation, or markup defects** were identified across the 25 imported lessons and corrected in the course (Section 2).
3. **One major sequencing inversion** (RLHF/PPO taught in Group 4 before MDPs and PPO are introduced in Group 5) was addressed through an in-lesson primer (Section 3).

---

## 2. Manuscript Findings and Corrections

These findings describe the imported manuscript before corrections. Use the stable lesson IDs to locate the revised material. File line numbers refer to the review snapshot.

### 2.1 High-Priority Rendering and Plain-Field Markup Bugs

`src/app/Lesson.jsx` renders `title`, `summary`, `concept.title`, `question.prompt`, `labPrompt`, and `sources[].label` through `<LessonText>` (or plain JSX `<li>` for source labels), which **does not parse `$ ... $`, Markdown italics `*...*`, or Markdown links `[...](...)`**.

| Lesson ID | Location | Defect | Correction |
| :--- | :--- | :--- | :--- |
| `foundations-sup-class` | `src/courses/ai-ml/content/foundations.js:190` (Q2 `prompt`) | Currency `$` signs broke delimiter conversion, leaving inverted `\(` / `\)` around prose and raw `$` delimiters (`costs $C_{\text{FN}} = \$4,500\(in downstream...`). | Replace with clean `\\(...\\)` math and plain currency text (e.g., `costs \\(C_{\\text{FN}} = 4,500\\,\\text{USD}\\) ... \\(C_{\\text{FP}} = 500\\,\\text{USD}\\) ... \\(\\hat{p}\\) ... \\(\\tau^*\\)`). |
| `rlprod-ops-deploy` | `src/courses/ai-ml/content/rl-production.js:111` (`summary`) | Raw dollar-math `$\$30,000$` inside plain-text `summary` renders literally with backslashes and `$` signs. | Replace `four $\$30,000$ GPUs` with `four $30,000 GPUs` (plain text) or `four 30,000 USD GPUs`. |
| `genai-aa-rag` | `src/courses/ai-ml/content/generative-ai.js:238` (Q2 `prompt`) | Literal Markdown asterisks `*"The provided context does not contain this information."*` render verbatim in plain-text `prompt`. | Remove surrounding `*` characters and keep plain quotation marks. |
| `rlprod-rl-mdp`, `rlprod-rl-pg` | `src/courses/ai-ml/content/rl-production.js:48, 94` (`sources[0].label`) | Literal Markdown link `[http://incompleteideas.net/book/the-book-2nd.html](...)` sits inside plain-text `label` (which is not parsed as Markdown) and uses `http://`. | Strip the Markdown link from `label` and optionally set `url` to an HTTPS catalog link (e.g., `https://ieeexplore.ieee.org/book/8360627` or `https://muse.jhu.edu/book/62744`), or omit `url` cleanly. |

### 2.2 High-Priority Mathematical, Numerical, and Citation Errors

| Lesson ID | Location | Substantive Issue | Correction |
| :--- | :--- | :--- | :--- |
| `foundations-sup-class` | `src/courses/ai-ml/content/foundations.js:175` (Concept 3, ECE) | **Incorrect ECE formulation for binary probabilities:** Defines calibration via positive-class probability $\hat{p}_i = P(Y=1 \mid \mathbf{x}) \in [0, 1]$, then writes $\operatorname{acc}(B_m) = \frac{1}{|B_m|}\sum \mathbb{I}[\hat{y}_i = y_i]$ alongside $\operatorname{conf}(B_m) = \frac{1}{|B_m|}\sum \hat{p}_i$. In Guo et al. (2017), $\operatorname{conf}(B_m)$ uses **top-class confidence** $\max_k \hat{\pi}_{i,k} \in [1/K, 1]$; plugging binary $\hat{p}_i = 0.1$ into $\operatorname{conf}$ while using $\mathbb{I}[\hat{y}_i = y_i]$ (where $\hat{y}_i = 0$ and $\operatorname{acc} = 0.9$) falsely gives $|0.9 - 0.1| = 0.8$ error for a *perfectly calibrated* model. | Clarify that top-label ECE uses $\hat{c}_i = \max_k \hat{\pi}_{i,k}$ with $\mathbb{I}[\hat{y}_i = y_i]$, whereas binary positive-class ECE compares empirical positive rate $\bar{y}(B_m) = \frac{1}{|B_m|}\sum_{i \in B_m} y_i$ against mean predicted probability $\bar{p}(B_m) = \frac{1}{|B_m|}\sum_{i \in B_m} \hat{p}_i$. |
| `foundations-sup-gen` | `src/courses/ai-ml/content/foundations.js:269` (Concept 3, Common Misconceptions) | **Inverted direction of bias:** States that feature distribution leakage *"biases validation performance downward."* Leakage biases validation **error** downward, which biases apparent validation **performance** **upward** (optimistically). | Change `"biases validation performance downward"` to `"biases validation error downward (optimistically inflating reported performance)"`. |
| `genai-tf-scaling` & `reference.js` | `src/courses/ai-ml/content/generative-ai.js:77` (Concept 3) & `reference.js:8` | **Internal mathematical contradiction on Chinchilla exponents:** Quotes Approach 3 parameters $\alpha = 0.34, \beta = 0.28$, then states minimizing $L(N,D)$ subject to $C = 6ND$ yields $N_{\text{opt}} \propto C^{0.50}, D_{\text{opt}} \propto C^{0.50} \implies D_{\text{opt}} \approx 20 N_{\text{opt}}$. Algebraically, $\alpha = 0.34, \beta = 0.28$ yields $N_{\text{opt}} \propto C^{\frac{\beta}{\alpha+\beta}} = C^{0.452}$ and $D_{\text{opt}} \propto C^{\frac{\alpha}{\alpha+\beta}} = C^{0.548}$ (not $0.50/0.50$, and $D_{\text{opt}}/N_{\text{opt}}$ is not constant across $C$). Besiroglu et al. (2024) also documented inconsistencies in Hoffmann et al.'s Approach 3 fit versus Approaches 1–2. | Distinguish Hoffmann et al.'s empirical $D \approx 20N$ ($C^{0.50}/C^{0.50}$) rule of thumb from the Approach 3 parametric exponents ($a = \frac{\beta}{\alpha+\beta} \approx 0.45$, $b = \frac{\alpha}{\alpha+\beta} \approx 0.55$), and sync `reference.js:8` with the already-updated `glossary.js:98` wording. |
| `rlprod-rl-mdp` | `src/courses/ai-ml/content/rl-production.js:42` (Q2 `prompt`) | **Internal numerical contradiction:** States the agent transitions *"with reward $r = 0.0$ into a terminal goal state $s_{\text{goal}}$"* and then in the very next sentence says *"the goal reward upon entering $s_{\text{goal}}$ is $r = +1.0$"*. The worked answer uses $r_{t+1} = 1.0$. | Remove `with reward \(r = 0.0\)` so the transition reward into $s_{\text{goal}}$ is unambiguously $r = +1.0$. |
| `dl-ib-seq` | `src/courses/ai-ml/content/deep-learning.js:181` (Numerical Example) | **Dimensional contradiction:** States $d_k = d_v = 4$, yet defines $\mathbf{V} \in \mathbb{R}^{2 \times 2}$ ($d_v = 2$) and computes output $\mathbf{A}\mathbf{V} \in \mathbb{R}^{2 \times 2}$. | Change `$d_k = d_v = 4$` to `$d_k = 4, d_v = 2$`. |
| `rlprod-ops-risk` | `src/courses/ai-ml/content/rl-production.js:196` (`sources[0].label`) | **Corrupted citation title:** Cites Chapter 1 of Quiñonero-Candela et al. (2009) as *"When Training and Test Sets Are Different: Characterizing Learning Transformers."* The actual chapter title by Amos Storkey is **"When Training and Test Sets Are Different: Characterising Learning Transfer"** (Transformers were introduced in 2017). | Fix chapter title to `Chapter 1 (Storkey, A.: When Training and Test Sets Are Different: Characterising Learning Transfer)`. |

### 2.3 Medium-Priority Terminology, Assumption, and Notation Refinements

| Lesson ID | Location | Observation | Recommended Refinement |
| :--- | :--- | :--- | :--- |
| `dl-ib-cnn` & `glossary.js` | `deep-learning.js:134, 149`; `glossary.js:308` | Calls $r_l = r_{l-1} + (K_l - 1)S_{l-1}$ the **effective receptive field**. Per Luo et al. (2016, NeurIPS), that geometric recurrence gives the **theoretical receptive field**, whereas the **effective receptive field (ERF)** is a strictly smaller Gaussian-weighted interior growing as $O(\sqrt{L})$. | Rename $r_l$ to **theoretical receptive field** and add one sentence distinguishing it from the smaller gradient-weighted effective receptive field (Luo et al., 2016). |
| `foundations-sup-class` | `foundations.js:175, 190–191` | $\tau^* = \frac{C_{\text{FP}}}{C_{\text{FP}} + C_{\text{FN}}}$ assumes $C_{\text{TP}} = C_{\text{TN}} = 0$ (net incremental error costs). In wafer inspection, if manual review costs $500 for *both* flagged bad wafers (TP) and flagged good wafers (FP), then flagging costs $500$ unconditionally and $\tau^* = 500/4500 \approx 0.111$. | Explicitly state the $C_{\text{TP}} = C_{\text{TN}} = 0$ (net incremental cost) assumption in Concept 3 and Q2. |
| `classical-tk-ensembles` | `classical-advanced.js:69, 81` | Notation collision: uses $h_m(\mathbf{x}_i)$ for the $m$-th tree and $h_i$ for the second derivative (Hessian) in the same Taylor expansion. Also minor rounding slip in Q1: $(0.64 - 0.10144)/0.64 = 84.15\%$, reported as $84.1\%$. | Use $f_m(\mathbf{x}_i)$ for the tree (matching Chen & Guestrin, 2016) and round $84.15\%$ to $84.2\%$. |
| `foundations-sup-opt` | `foundations.js:218` | States Heavy-Ball Momentum accelerates convergence from $O(\kappa)$ to $O(\sqrt{\kappa})$ unconditionally. Global $O(\sqrt{\kappa}\ln(1/\epsilon))$ convergence holds for strongly convex quadratics; general $L$-smooth $\mu$-strongly convex objectives require Nesterov accelerated gradient for a global guarantee. | Qualify the rate statement as *"on strongly convex quadratics (and via Nesterov acceleration on general smooth strongly convex functions)"*. |
| `genai-tf-arch` | `generative-ai.js:27` | Mixes decimal `KB` and binary `GiB` in the KV cache example ($131{,}072\,\text{bytes} = 128\,\text{KiB}$; $128\,\text{KiB} \times 8{,}192 = 1.00\,\text{GiB}$). | Use `KiB` consistently alongside `GiB` (matching `GB = 10^9` bytes explicitly declared in Q1). |

---

## 3. Sequencing and Prerequisite Assessment

The current overview starts with framing and a complete small baseline. The published bare course link opens the matrix lesson and offers a direct path to framing. The mathematics, preference learning and reinforcement learning units now end with separate checks. The points below record the original manuscript review.

1. **Major Prerequisite Inversion (`genai-aa-rlhf` $\to$ `rlprod-rl-mdp`, `rlprod-rl-pg`):** Lesson 19 (`genai-aa-rlhf`, Group 4) teaches RLHF with PPO, referencing policies $\pi_\theta$, reward models, value critics $V_\psi$, and linking forward to `rlprod-rl-pg` (Lesson 23, Group 5)—three lessons *before* `rlprod-rl-mdp` defines policies, rewards, or value functions.
   - *Actionable options:* (a) Keep published lesson IDs stable and insert a concise 3-sentence self-contained RL/policy orientation callout at the start of `genai-aa-rlhf` Concept 2 (explaining policy $\pi_\theta(y \mid x)$, scalar reward, and critic $V_\psi$ intuitively with a forward pointer to Unit 5.1 for derivations), **or** (b) reorder Unit 5.1 (`reinforcement-learning`) before Group 4 if route order is not yet locked. Option (a) is safest for stability.
2. **Minor Intra-Unit Forward References in Group 1:**
   - `foundations-sup-class` mentions *gradient descent* (taught next in `foundations-sup-opt`) and *validation set* (taught in `foundations-sup-gen`).
   - `foundations-sup-gen` Q1 mentions *dropout* (previously undefined anywhere in the course; now formally taught in added lesson `dl-ib-reg-transfer`). Parent may optionally replace `"dropout"` in `foundations-sup-gen` Q1 with `"reducing model capacity (fewer parameters)"` so Group 1 stays strictly self-contained.
3. **Placement of New Lessons:** All 5 additions fit cleanly into existing units without breaking existing lesson IDs or the 25-lesson order assertion in `test/ai-ml.test.js`:
   - `foundations-sup-framing` before `foundations-sup-erm` (in `classical-supervised`): frames tasks, pipelines, and baselines right before ERM/OLS.
   - `foundations-sup-eval` after `foundations-sup-gen` (in `classical-supervised`): builds directly on classification metrics, calibration, and K-fold CV to teach nested selection, uncertainty, and subgroup auditing.
   - `dl-ib-reg-transfer` after `dl-ib-seq` (in `inductive-biases`): closes Group 3 with dropout, label smoothing, augmentation, early stopping, and transfer learning—forming a natural bridge into Group 4 foundation models and LoRA.
   - `genai-aa-eval` after `genai-aa-rag` (in `adaptation-alignment`): equips learners to evaluate pretraining, fine-tuning, alignment, and RAG systems rigorously.
   - `rlprod-ops-capstone` after `rlprod-ops-risk` (in `mlops-governance`): synthesizes the entire curriculum into a reproducible end-to-end applied capstone.

---

## 4. Curriculum Coverage Assessment (Essential vs. Thin vs. Deferred)

Benchmarked against **Stanford CS229**, **Stanford CS329S**, **Goodfellow et al. (*Deep Learning*)**, **Hastie et al. (*ESL*)**, **Google *Rules of ML***, and **NIST AI RMF 1.0 / AI 600-1**:

| Curriculum Pillar | Reference Curricula | Pre-Review Status in 25 Lessons | Gap Tier | Action Taken |
| :--- | :--- | :--- | :--- | :--- |
| Problem framing, proxy vs. business metrics, messy data pipelines (missingness, categoricals), baseline ladders, Datasheets | CS329S, Google Rules of ML, Deep Learning Ch. 11, Gebru et al. (2021) | **Absent** (0 occurrences of problem framing, dummy baseline, feature engineering, datasheet) | **Essential Gap** | **Added** (`foundations-sup-framing`) |
| Hyperparameter search (random vs. grid), Nested CV, bootstrap CIs, McNemar paired tests, Split Conformal Prediction, subgroup fairness trade-offs | CS229, ESL Ch. 7, Cawley & Talbot (2010), Bergstra & Bengio (2012), Dietterich (1998), Angelopoulos & Bates (2023), Kleinberg et al. (2017) | **Absent / Severely Thin** (only basic K-fold CV in `foundations-sup-gen` and 1 mention of subgroups in `rlprod-ops-risk` Q2) | **Essential Gap** | **Added** (`foundations-sup-eval`) |
| Deep learning regularization (dropout, label smoothing, data augmentation, early stopping) & transfer learning (linear probe vs. fine-tuning) | Deep Learning Ch. 7, CS229/CS231n, Srivastava et al. (2014), Szegedy et al. (2016), Yosinski et al. (2014) | **Absent** (`dropout` mentioned once undefined; augmentation & transfer learning = 0 occurrences) | **Essential Gap** | **Added** (`dl-ib-reg-transfer`) |
| Modern generative & LLM evaluation (HELM, contamination, verifiable `pass@k`, LLM-as-a-Judge biases & human calibration, NIST AI 600-1) | Liang et al. (2023), Chen et al. (2021), Zheng et al. (2023), NIST AI 600-1 (2024) | **Absent / Thin** (only PPL in `genai-tf-scaling` and retrieval Recall@k/MRR + 1-sentence RAG Triad in `genai-aa-rag`) | **Essential Gap** | **Added** (`genai-aa-eval`) |
| Reproducible end-to-end applied capstone, ablations, shadow/canary rollout, A/B testing, Model Cards, ML Test Score | CS329S, Breck et al. (2017), Mitchell et al. (2019), Kohavi et al. (2020), NIST AI 100-1 | **Absent** (no end-to-end synthesis, no ablations, no shadow/canary/A/B testing) | **Essential Gap** | **Added** (`rlprod-ops-capstone`) |
| Generative classifiers (Naive Bayes, LDA/QDA) and $k$-Nearest Neighbors | CS229, ESL Ch. 4 & 13 | Covered thinly via GMMs/kernels; not blocking for practitioner mastery | Covered / Thin | **Deferred** (see Section 6) |
| BM25 lexical scoring formula & Cross-Encoder mechanics | Information Retrieval / RAG | Mentioned by name in `genai-aa-rag`, not derived | Covered / Thin | **Minor expansion candidate** in `genai-aa-rag` |
| Continuous generative evaluation (FID, precision/recall for distributions) & Flow Matching | Diffusion / Generative Media | Flow Matching mentioned in `genai-cg-diffusion` misconception; FID absent | Covered / Thin | **Deferred** (follow-up extension to Unit 4.3) |
| Post-hoc feature attribution (SHAP / permutation importance) | Interpretable ML | Mentioned in NIST characteristics; no formula | Covered / Thin | **Deferred** (see Section 6) |

---

## 5. Summary of Added Lessons (`src/courses/ai-ml/content/additions.js`)

`src/courses/ai-ml/content/additions.js` default-exports an array of `{ unitId, beforeLessonId?, lesson }` placement objects using existing units. Every lesson uses `markdown: true`, `outcome`, raw `$`/`$$` LaTeX in concept bodies and worked answers, plain text in `title`/`summary`/`concept.title`/`question.prompt`, verified `https://` primary sources, and 3 concrete numerically worked practice questions (15 new questions total, bringing the course to 30 lessons and 66 questions).

| # | Placement (`unitId`, `beforeLessonId`) | Lesson ID & Title | Core Coverage | Illustration Design |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `classical-supervised`, before `foundations-sup-erm` | `foundations-sup-framing` — Problem Framing, Data Pipelines, and Baselines | ML suitability, prediction timestamp & post-outcome leakage, MCAR/MAR/MNAR + missingness indicators, smoothed out-of-fold target encoding, Datasheets, dummy/heuristic/linear baseline ladder | Point-in-time prediction/outcome timeline showing legal vs. leaking feature windows + pipeline fit/transform boundary |
| 2 | `classical-supervised`, append after `foundations-sup-gen` | `foundations-sup-eval` — Model Selection, Uncertainty Quantification, and Subgroup Analysis | Selection bias & Nested CV, Random vs. Grid search probability, bootstrap CIs, McNemar paired test, Split Conformal Prediction, subgroup error analysis & Kleinberg impossibility trade-off | Nested CV outer/inner loop diagram or 2D grid-vs-random search projection showing effective 1D coverage |
| 3 | `inductive-biases`, append after `dl-ib-seq` | `dl-ib-reg-transfer` — Regularization, Data Augmentation, and Transfer Learning | Inverted dropout scaling & variance, label smoothing targets & entropy floor, label-preserving augmentation, early stopping as implicit $L_2$, linear probe vs. fine-tuning hierarchy | Layer generality-to-specificity diagram contrasting frozen linear probing vs. discriminative fine-tuning |
| 4 | `adaptation-alignment`, append after `genai-aa-rag` | `genai-aa-eval` — Evaluating Generative Models and LLM Systems | HELM 7-metric framing, BLEU/ROUGE limits, contamination & canaries, unbiased `pass@k`, LLM-as-a-Judge biases, Cohen's $\kappa$, Rogan–Gladen bias correction, NIST AI 600-1 | Evaluation funnel (deterministic verifiers $\to$ reference-guided rubric judges $\to$ human gold calibration audit) |
| 5 | `mlops-governance`, append after `rlprod-ops-risk` | `rlprod-ops-capstone` — End-to-End Applied ML Capstone and Reproducible Engineering | Immutable artifact lineage & ablations, numerically worked 6-step pump-fault triage capstone (dummy $\to$ logistic $\to$ GBDT $\to$ temp. scaling), shadow/canary/A/B rollout, rollback gates, Model Cards & ML Test Score | Staged promotion pipeline (`Offline Gate -> Shadow -> Canary 1%/5%/25% -> 100% + Drift Monitor & Rollback`) |

### Integration

The five additions are in their related units, with static figures and glossary definitions. The generative evaluation lesson also includes an interactive pass@k comparison.

---

## 6. Deferred and Specialized Follow-Up Topics

These topics are legitimate ML subfields that were intentionally deferred rather than added to the core 30-lesson spine to preserve focus and learner pacing:

1. **Bayesian Optimization & Gaussian Processes:** Valuable for expensive black-box hyperparameter tuning and scientific experimental design, but requires kernel covariance function theory beyond `classical-tk-kernels`.
2. **Time-Series Forecasting & Survival Analysis:** Classical ARIMA/state-space models, temporal cross-validation nuances (embargo/purge gaps in finance), and censored survival hazard modeling warrant a dedicated applied module.
3. **Explainability & Post-Hoc Feature Attribution (SHAP, Permutation Importance):** Useful for regulated tabular workflows; merits careful treatment of correlated-feature pitfalls (conditional vs. interventional Shapley values).
4. **Classical Generative & Instance-Based Baselines (Naive Bayes, LDA/QDA, $k$-NN):** Standard in undergraduate syllabi (CS229/ESL), though largely superseded in modern tabular practice by regularized linear models and GBDTs already covered.
5. **Distributed Training Systems (DDP, FSDP/ZeRO, Tensor & Pipeline Parallelism):** High-value systems engineering for multi-node pretraining, best placed in a dedicated ML Systems / HPC track.
6. **Multimodal Vision-Language Models, Tool-Using Agents, and Continuous-Generation Metrics (FID / Flow Matching):** Fast-evolving frontiers; foundational attention, RAG, and DDPM building blocks are already in place for a future Unit 4.4.
7. **Privacy-Preserving ML (Differential Privacy / DP-SGD, Federated Learning) & Adversarial Robustness:** Important specialized trustworthiness domains beyond core NIST AI RMF governance.
8. **Graph Neural Networks, Causal Inference (SCMs / *do*-calculus), and Custom GPU Kernels:** Already documented as out-of-scope specialized extensions in `content/reference.js`.

---

## 7. Verified Primary Reference Inventory (Accessed 2026-12-02)

All URLs and bibliographic metadata below were verified directly against primary publications:

1. Angelopoulos, A. N., & Bates, S. (2023). *Conformal Prediction: A Gentle Introduction*. Foundations and Trends in Machine Learning, 16(4), 494–591 (arXiv:2107.07511). `https://arxiv.org/abs/2107.07511`
2. Bergstra, J., & Bengio, Y. (2012). *Random Search for Hyper-Parameter Optimization*. Journal of Machine Learning Research, 13, 281–305. `https://www.jmlr.org/papers/v13/bergstra12a.html`
3. Besiroglu, T., Erdil, E., Barnett, M., & You, J. (2024). *Chinchilla Scaling: A Replication Attempt*. arXiv:2404.10102. `https://arxiv.org/abs/2404.10102`
4. Breck, E., Cai, S., Nielsen, E., Salib, M., & Sculley, D. (2017). *The ML Test Score: A Rubric for ML Production Readiness and Technical Debt Reduction*. IEEE Big Data, 1123–1132. `https://doi.org/10.1109/BigData.2017.8258038`
5. Cawley, G. C., & Talbot, N. L. C. (2010). *On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation*. Journal of Machine Learning Research, 11, 2079–2107. `https://www.jmlr.org/papers/v11/cawley10a.html`
6. Chen, M., Tworek, J., Jun, H., et al. (2021). *Evaluating Large Language Models Trained on Code*. arXiv:2107.03374. `https://arxiv.org/abs/2107.03374`
7. Dietterich, T. G. (1998). *Approximate Statistical Tests for Comparing Supervised Classification Learning Algorithms*. Neural Computation, 10(7), 1895–1923. `https://doi.org/10.1162/089976698300017197`
8. Gebru, T., Morgenstern, J., Vecchione, B., Vaughan, J. W., Wallach, H., Daumé III, H., & Crawford, K. (2021). *Datasheets for Datasets*. Communications of the ACM, 64(12), 86–92 (arXiv:1803.09010). `https://arxiv.org/abs/1803.09010`
9. Goodfellow, I., Bengio, Y., & Courville, A. (2016). *Deep Learning*. MIT Press (Chapters 7 & 11). `https://www.deeplearningbook.org/`
10. Hastie, T., Tibshirani, R., & Friedman, J. (2009). *The Elements of Statistical Learning* (2nd ed.). Springer. `https://hastie.su.domains/ElemStatLearn/`
11. Kleinberg, J., Mullainathan, S., & Raghavan, M. (2017). *Inherent Trade-Offs in the Fair Determination of Risk Scores*. ITCS 2017 (arXiv:1609.05807). `https://arxiv.org/abs/1609.05807`
12. Kohavi, R., Tang, D., & Xu, Y. (2020). *Trustworthy Online Controlled Experiments: A Practical Guide to A/B Testing*. Cambridge University Press. `https://doi.org/10.1017/9781108653985`
13. Liang, P., Bommasani, R., Lee, T., et al. (2023). *Holistic Evaluation of Language Models (HELM)*. Transactions on Machine Learning Research (arXiv:2211.09110). `https://arxiv.org/abs/2211.09110`
14. Luo, W., Li, Y., Urtasun, R., & Zemel, R. (2016). *Understanding the Effective Receptive Field in Deep Convolutional Neural Networks*. NeurIPS 29 (arXiv:1701.04128). `https://arxiv.org/abs/1701.04128`
15. Mitchell, M., Wu, S., Zaldivar, A., et al. (2019). *Model Cards for Model Reporting*. ACM FAT* '19, 220–229 (arXiv:1810.03993). `https://arxiv.org/abs/1810.03993`
16. National Institute of Standards and Technology (NIST). (2023). *Artificial Intelligence Risk Management Framework (AI RMF 1.0)*, NIST AI 100-1. `https://doi.org/10.6028/NIST.AI.100-1`
17. National Institute of Standards and Technology (NIST). (2024). *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile (NIST AI 600-1)*. `https://doi.org/10.6028/NIST.AI.600-1`
18. Srivastava, N., Hinton, G., Krizhevsky, A., Sutskever, I., & Salakhutdinov, R. (2014). *Dropout: A Simple Way to Prevent Neural Networks from Overfitting*. Journal of Machine Learning Research, 15(56), 1929–1958. `https://jmlr.org/papers/v15/srivastava14a.html`
19. Stanford University CS229 (*Machine Learning*) & CS329S (*Machine Learning Systems Design*). `https://cs229.stanford.edu/` and `https://stanford-cs329s.github.io/`
20. Storkey, A. (2009). *When Training and Test Sets Are Different: Characterising Learning Transfer*. In J. Quiñonero-Candela et al. (Eds.), *Dataset Shift in Machine Learning*, Ch. 1, MIT Press.
21. Szegedy, C., Vanhoucke, V., Ioffe, S., Shlens, J., & Wojna, Z. (2016). *Rethinking the Inception Architecture for Computer Vision*. IEEE CVPR, 2818–2826 (arXiv:1512.00567). `https://arxiv.org/abs/1512.00567`
22. Yosinski, J., Clune, J., Bengio, Y., & Lipson, H. (2014). *How Transferable Are Features in Deep Neural Networks?* NeurIPS 27 (arXiv:1411.1792). `https://arxiv.org/abs/1411.1792`
23. Zheng, L., Chiang, W.-L., Sheng, Y., et al. (2023). *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena*. NeurIPS 36 (arXiv:2306.05685). `https://arxiv.org/abs/2306.05685`
24. Zinkevich, M. (2017). *Rules of Machine Learning: Best Practices for ML Engineering*. Google for Developers. `https://developers.google.com/machine-learning/guides/rules-of-ml`
