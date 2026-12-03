import { asa, harvard, measurement, nist, openIntro } from './sources.js';

export const inference = [
  {
    id: 'variation-and-uncertainty',
    title: 'Separate repeatability from measurement uncertainty',
    summary: 'Combine independent and common uncertainty contributions without averaging away a shared error.',
    outcome: 'Calculate a simple uncertainty budget and identify which contribution more repeats can reduce.',
    minutes: 14,
    prerequisites: ['sampling-distributions'],
    intuition: 'Repeated measurements of a 100 mm reference give readings clustered tightly around 101 mm. Reporting more digits on the average would leave the shared offset.',
    concepts: [
      {
        title: 'Repeatability and bias answer different questions',
        text: 'Repeatability describes scatter under repeated measurements under specified conditions. **Bias** is the expected signed difference between a reading and a reference value. Estimate a systematic offset from calibration and apply a correction when justified. Keep uncertainty about the correction in the budget. A small observed scatter gives no direct measure of a shared offset.',
      },
      {
        title: 'Combine uncertainty contributions on a common scale',
        text: String.raw`A **standard uncertainty** expresses an uncertainty contribution on a standard-deviation scale. A Type A evaluation uses statistical analysis of observations. A Type B evaluation uses other information such as a calibration certificate. For a sum of two inputs with standard uncertainties $u_1,u_2$ in the same units and correlation $\rho$,

$$u_c=\sqrt{u_1^2+u_2^2+2\rho u_1u_2}.$$

Here $u_c$ is the combined standard uncertainty in the input units. Correlation is a dimensionless measure of linear co-movement from −1 to 1. The cross term is twice the **covariance**, which measures how two quantities vary together in product units. Zero covariance gives root-sum-of-squares. For a difference, the cross term changes sign. For nonlinear measurements the corresponding sensitivity calculation usually uses a local linear approximation.`,
        derivation: String.raw`For a smooth measurement function $y=f(x_1,x_2)$, the first-order expansion gives $dy\approx a_1dx_1+a_2dx_2$ with $a_i=\partial f/\partial x_i$ evaluated at the input estimates. Taking the variance gives $u_c^2\approx a_1^2u_1^2+a_2^2u_2^2+2a_1a_2\operatorname{Cov}(x_1,x_2)$. Each coefficient has units of output per input, so every term has squared output units. For a linear sum or difference the propagation identity is exact.`,
      },
      {
        title: 'Report what the interval describes',
        text: 'A sampling standard error describes how an estimator would move in repeated samples. A measurement uncertainty budget can also include calibration, environmental and instrument effects. An expanded uncertainty multiplies the combined standard uncertainty by a stated coverage factor. Give the factor and explain how it was chosen before interpreting the interval as having a particular coverage.',
      },
    ],
    examples: [{ title: 'A shared calibration term limits precision', text: String.raw`Nine independent repeated readings have a repeatability standard deviation of 0.30 mm. Their mean has estimated standard error $0.30/\sqrt9=0.10$ mm. An independent calibration correction contributes 0.20 mm everywhere. The corrected mean has combined standard uncertainty $\sqrt{0.10^2+0.20^2}\approx0.224$ mm. If the same conditions hold for more repeats, the budget approaches 0.20 mm.` }],
    questions: [{ prompt: 'Two independent readings are subtracted. Each has a 0.10 mm independent repeatability contribution and the same additive calibration correction with uncertainty 0.20 mm. What is the difference’s standard uncertainty?', answer: 'The common additive correction cancels in the difference. The separate repeatability errors add in variance, giving √(0.10² + 0.10²) ≈ 0.141 mm.' }],
    sources: [measurement, harvard('Lecture 21, Covariance and variance of a sum')],
  },
  {
    id: 'confidence-intervals',
    title: 'Intervals for means and proportions',
    summary: 'Construct a confidence interval and explain the repeated-sampling claim behind it.',
    outcome: 'Choose a t interval for a mean or a binomial proportion interval and report its limits.',
    minutes: 16,
    prerequisites: ['variation-and-uncertainty'],
    intuition: 'A workshop measures 16 components and estimates a mean width of 10.00 mm. How far from that estimate could the process mean reasonably be?',
    figureAfter: 'Confidence describes a procedure',
    concepts: [
      {
        title: 'Confidence describes a procedure',
        text: 'A **confidence interval** is produced by a rule applied to the data. At 95% confidence, about 95% of intervals from repetitions of a well-calibrated procedure would cover the same fixed parameter under the design and model. For an exact procedure in a continuous setting the nominal rate can be exact, while approximate procedures can miss the target rate. One realised interval has fixed endpoints, and this interpretation gives no probability that the fixed parameter lies in that particular interval. It also gives no coverage guarantee for individual future values.',
      },
      {
        title: 'Use Student’s t when estimating spread',
        text: String.raw`For a population mean with unknown spread, use $\bar x\pm t^*s/\sqrt n$. Here $\bar x$ and $s$ are the sample mean and standard deviation in the measurement units, $n$ is the number of observations, and $t^*$ is a positive **Student’s t** critical value. This reference distribution has heavier tails than a standard normal for small samples. Its **degrees of freedom** here are $\nu=n-1$, the number of free deviations after fitting the mean. For a two-sided 95% interval, look up the 97.5th percentile since 2.5% goes in each tail. The interval has exact model coverage for independent normal readings and can work approximately with larger independent samples without severe skew or outliers.`,
      },
      {
        title: 'Use a score interval for a proportion',
        text: String.raw`For $k$ events in $n$ independent trials with common probability $p$, write the estimate $\hat p=k/n$. A two-sided **Wilson score interval** is

$$\frac{\hat p+(z^*)^2/(2n)\ \pm\ z^*\sqrt{\hat p(1-\hat p)/n+(z^*)^2/(4n^2)}}{1+(z^*)^2/n}.$$

Here $z^*$ is the standard normal critical value, about 1.960 for 95%. Everything in the formula is dimensionless. The simpler plug-in normal interval collapses when the observed rate is zero. Wilson usually gives more useful approximate coverage, including at extreme observed counts. A binomial tail can also give a conservative exact interval or a one-sided bound. For zero events, the one-sided 95% upper bound solves $(1-p)^n=0.05$, giving $p=1-0.05^{1/n}$. This is the rate at which zero events would be seen just 5% of the time.`,
      },
    ],
    examples: [
      { title: 'Interval for a mean width', text: String.raw`With independent approximately normal measurements, $\bar x=10.00$ mm, $s=0.40$ mm and $n=16$. The standard error is $0.10$ mm. At 15 degrees of freedom, $t^*\approx2.131$. The margin is 0.213 mm, giving a 95% confidence interval of about [9.79, 10.21] mm for the process mean.` },
      { title: 'Zero observed failures', text: 'With 0 events in 40 independent tests, the Wilson 95% interval is approximately [0%, 8.76%]. The exact one-sided 95% upper bound is about 7.22%. The procedures answer different questions. State whether the requirement calls for a two-sided interval or an upper bound before collecting data.' },
    ],
    questions: [{ prompt: 'Nine independent, approximately normal readings have mean 52 s and sample standard deviation 6 s. Use the two-sided 95% critical value 2.306. What does the interval describe?', answer: 'The standard error is 6/√9 = 2 s. The margin is 2.306 × 2 s = 4.612 s, giving approximately [47.39, 56.61] s for the population mean. The coverage refers to repeated intervals for the mean under the same assumptions.' }],
    sources: [openIntro('§5.2 and §7.1, Confidence intervals and one-sample t', '181–188, 251–261'), nist('§7.2.4.1, Confidence intervals for a proportion', 'prc/section2/prc241.htm'), nist('§1.3.6.7.2, Student’s t table', 'eda/section3/eda3672.htm')],
  },
  {
    id: 'tests-and-decisions',
    title: 'Test a claim and interpret the evidence',
    summary: 'Compute a p-value from a reference model and separate a decision threshold from an effect size.',
    outcome: 'Specify a test direction, calculate a tail probability and explain what the result supports.',
    minutes: 14,
    prerequisites: ['confidence-intervals'],
    intuition: 'A trial suggests a change is real, but the improvement could still be too small to justify replacing the current process.',
    concepts: [
      {
        title: 'Specify the reference before looking',
        text: String.raw`A **null hypothesis** $H_0$ specifies a reference claim, such as a pass probability $p=p_0=0.50$. An **alternative hypothesis** $H_1$ gives the direction or departures the test is designed to detect, such as $p\gt0.50$. A **test statistic** summarises the data for that comparison. With independent trials of common probability, the count itself has a known binomial distribution under $H_0$. Set the direction and a significance level $\alpha$, such as 0.05, before seeing the data. For a composite null such as $p\le0.50$, the upper tail is largest at $p=0.50$.`,
      },
      {
        title: 'Count outcomes at least as extreme',
        text: String.raw`A **p-value** measures the probability, under the null model and its assumptions, of a statistic at least as extreme in the specified direction as observed. For a large-sample proportion score test, $z=(\hat p-p_0)/\sqrt{p_0(1-p_0)/n}$, with $\hat p$ the sample proportion and $n$ the trial count. The dimensionless $z$ uses variation under the null. Use a normal tail only when both null expected counts are sufficiently large. Use a binomial tail for small samples. A two-sided test considers departures in both directions according to its specified extremeness rule. For a mean tested against a reference value $\mu_0$, use $t=(\bar x-\mu_0)/(s/\sqrt n)$ with $n-1$ degrees of freedom under the one-sample t conditions. The numerator and standard error share measurement units, so the statistic is dimensionless.`,
      },
      {
        title: 'Interpret the decision with its cost and estimate',
        text: String.raw`Rejecting a true null is a **Type I error**. A valid level-$\alpha$ procedure limits its probability to $\alpha$ under the null. Failing to reject at a specified alternative is a **Type II error**. **Power** is the chance of rejecting at that alternative. A p-value is neither the probability the null is true nor an effect size. Report the estimate, an interval and the practical threshold. A large p-value can reflect wide uncertainty, so failing to reject alone does not establish equivalence. A two-sided interval and a two-sided test agree about rejecting values when they use matching methods and levels, as with the Wilson and score pair.`,
      },
    ],
    examples: [{ title: 'Exact one-sided test with ten trials', text: String.raw`Suppose 9 of 10 independent trials pass against the reference $p_0=0.50$ and the planned alternative $p\gt0.50$. The tail sums 9 and 10 passes, giving $(\binom{10}{9}+\binom{10}{10})/2^{10}=11/1024\approx0.0107$. Reject at $\alpha=0.05$. The estimate is 90%. Use its uncertainty to decide whether performance meets a specific operating requirement.` }],
    questions: [{ prompt: 'Under the same one-sided test, eight of ten trials pass. Compare the p-value with 0.05 and explain the result.', answer: String.raw`The upper tail is $(45+10+1)/1024=0.0547$. It exceeds 0.05, so the rule does not reject. The observed proportion is 80%, but ten trials leave substantial uncertainty about the underlying rate.` }],
    sources: [openIntro('§5.3 and §6.1, Testing one proportion', '189–205, 208–216'), asa],
  },
  {
    id: 'comparing-means',
    title: 'Compare means with the right experimental unit',
    summary: 'Use paired differences or an independent-groups Welch interval according to the design.',
    outcome: 'Compute an interval for a mean difference from paired or independent data.',
    minutes: 15,
    prerequisites: ['tests-and-decisions'],
    intuition: 'Two probes measure each of nine tanks. The tanks differ substantially in temperature, while the probes’ differences within a tank are modest.',
    concepts: [
      {
        title: 'A pair becomes one observation',
        text: String.raw`**Paired data** link two readings on the same unit or on deliberately matched units. Define each signed difference $d_i=x_{Ai}-x_{Bi}$ in measurement units and apply the one-sample t procedure to the differences, $\bar d\pm t^*s_d/\sqrt n$. Here $n$ counts independent pairs, $\bar d$ is the mean difference and $s_d$ is its sample standard deviation. Check skew and outliers in the differences and assess dependence among pairs. A paired design can remove shared shifts and reduce noise. An order effect can still contaminate the contrast if one method always goes first.`,
      },
      {
        title: 'Independent groups contribute two sources of variation',
        text: String.raw`For independent groups, **Welch’s t interval** is $(\bar x_A-\bar x_B)\pm t^*\sqrt{v_A+v_B}$, where $v_A=s_A^2/n_A$ and $v_B=s_B^2/n_B$ are estimated variances of the group means. Each group has its own standard deviation $s$ and sample size $n$. The resulting standard error and endpoints have the original measurement units. Software uses approximate degrees of freedom $\nu=(v_A+v_B)^2/[v_A^2/(n_A-1)+v_B^2/(n_B-1)]$. Welch can handle unequal variances. Check independence and shape within each group, particularly with small samples.`,
      },
      {
        title: 'Interpret a contrast in its design',
        text: 'An interval excluding zero supports a difference under a matching two-sided test. Whether the difference is worth acting on depends on the plausible range relative to the required improvement. A difference between self-selected groups can also reflect baseline conditions. Random assignment addresses such confounding by balancing influences in expectation.',
      },
    ],
    examples: [{ title: 'Compare two probes on nine tanks', text: 'If A − B averages 5 °C and the sample standard deviation of differences is 3 °C, the standard error is 3/√9 = 1 °C. Using t* = 2.306 at 8 degrees of freedom gives [2.69, 7.31] °C for the mean difference under independent, approximately normal tank differences.' }],
    questions: [{ prompt: 'Separate independent groups of 16 jobs have mean durations 23 s and 20 s, each with sample standard deviation 4 s. Use Welch’s 95% critical value 2.042. What interval estimates the first mean minus the second?', answer: 'The difference is 3 s. Each variance contribution is 4²/16 = 1 s², so the standard error is √2 s. The degrees of freedom are 30. The interval is 3 ± 2.042√2 s, approximately [0.11, 5.89] s under the independent-group model and appropriate distribution conditions.' }],
    sources: [openIntro('§§7.2–7.3, Paired and independent means', '262–277'), nist('§7.3.1, Comparing two means', 'prc/section3/prc31.htm')],
  },
  {
    id: 'categorical-inference',
    title: 'Compare rates and categorical patterns',
    summary: 'Use a two-proportion comparison or a chi-square test with the correct denominators.',
    outcome: 'Match a categorical question to a rate difference, goodness-of-fit test or independence test.',
    minutes: 15,
    prerequisites: ['tests-and-decisions'],
    intuition: 'Two lines have different rejection rates. A separate audit asks whether three defect categories occur in the proportions promised by a process model.',
    concepts: [
      {
        title: 'Two proportions give a difference in percentage points',
        text: String.raw`For independent groups, with counts $k_A,k_B$ out of $n_A,n_B$, compare $\hat p_A-\hat p_B$. The **pooled proportion** $\hat p_{\rm pool}=(k_A+k_B)/(n_A+n_B)$ estimates a common rate under the null of equal proportions. For the large-sample test, divide the difference by $\sqrt{\hat p_{\rm pool}(1-\hat p_{\rm pool})(1/n_A+1/n_B)}$ and read a standard normal tail. In a simple large-sample interval, estimate each group's variation separately, using $SE=\sqrt{\hat p_A(1-\hat p_A)/n_A+\hat p_B(1-\hat p_B)/n_B}$. The interval is difference $\pm z^*SE$. All terms are proportions or dimensionless counts. A common teaching check for the approximation is at least ten expected events and non-events per group for the test, and ten observed of each per group for this simple interval. For sparse independent data use an appropriate exact test and a score-based or other suitable difference interval.`,
      },
      {
        title: 'Compare a whole table with expected counts',
        text: String.raw`A **chi-square test** compares observed cell counts $O$ with expected counts $E$ under a reference model, using $\chi^2=\sum (O-E)^2/E$. This statistic is dimensionless and larger values give more evidence against the null. A **goodness-of-fit test** uses $E=n p_j$ in category $j$, where $p_j$ is a probability fixed in advance. With $J$ categories it has $J-1$ degrees of freedom when no probabilities were fitted. A **test of independence** uses $E=(\text{row total})(\text{column total})/n$ and $(R-1)(C-1)$ degrees of freedom for $R$ rows and $C$ columns. It asks whether row and column variables are associated. Use independent observations counted once in mutually exclusive cells. The textbook approximation uses expected counts of at least five in each cell. Paired binary outcomes or sparse tables need a method suited to their design.`,
      },
    ],
    examples: [
      { title: 'Compare two independent rejection rates', text: 'Line A rejects 24/100 and B rejects 12/100. The estimated difference is +12 percentage points. Under equal rates, the pooled estimate is 36/200 = 0.18. The null standard error is √[0.18(0.82)(1/100 + 1/100)] ≈ 0.0543, so the standard score is about 2.21 and the two-sided p-value about 0.027. Estimating the two variances separately gives a standard error of about 0.0537 and a two-sided 95% interval of approximately [1.5, 22.5] percentage points.' },
      { title: 'Check an association across 80 units', text: 'For two shifts of 40 units each, accepted/rejected counts are (30, 10) and (20, 20). Independence predicts (25, 15) in each row. The chi-square statistic is 2 × (25/25 + 25/15) ≈ 5.33. With one degree of freedom the upper tail is about 0.021. The rejection rates differ by 25 percentage points in this sample. The table describes association. Identifying its cause requires information about the design and exposures.' },
    ],
    questions: [
      { prompt: 'Line A rejects 18 of 100 units and line B rejects 12 of 100. What are the estimated difference and pooled rate for testing equal proportions?', answer: 'A minus B is 0.18 − 0.12 = 0.06, or 6 percentage points. The pooled proportion is (18 + 12)/(100 + 100) = 0.15. Under the equal-rate reference, each line would expect 15 rejects out of 100.' },
      { prompt: 'From 40 independent observations, two categories occur 24 and 16 times. A specified model assigns each probability 0.50. Find the goodness-of-fit statistic and degrees of freedom.', answer: 'Each category expects 40 × 0.50 = 20 counts. The statistic is (24 − 20)²/20 + (16 − 20)²/20 = 1.60. There is one degree of freedom since the counts add to 40 and no model probabilities were estimated.' },
    ],
    sources: [openIntro('§§6.2–6.4, Two proportions, goodness of fit and association', '217–248')],
  },
];
