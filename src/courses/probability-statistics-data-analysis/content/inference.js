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
    mainFigure: 'offset-cluster',
    figureAfter: 'Repeatability and bias answer different questions',
    conceptFigures: {
      'Combine uncertainty contributions on a common scale': 'budget-floor',
    },
    lab: 'repeat-budget',
    labOptions: { mode: 'repeat-budget' },
    labPrompt: 'Try one reading and then 100. Which part remains even with many repeats?',
    labModelNote: 'Independent noise has standard deviation 0.30 mm. One independent calibration error of standard uncertainty 0.20 mm affects every reading.',
    concepts: [
      {
        title: 'Repeatability and bias answer different questions',
        text: 'Repeatability describes scatter under repeated measurements under specified conditions. **Bias** is the expected signed difference between a reading and a reference value. Estimate a systematic offset from calibration and apply a correction when justified. Keep uncertainty about the correction in the budget. A small observed scatter gives no direct measure of a shared offset.',
      },
      {
        title: 'Combine uncertainty contributions on a common scale',
        text: String.raw`A **standard uncertainty** expresses one source of uncertainty as a standard deviation. For independent errors, add the squares of their contributions and take the square root. In the triangle below, the repeat readings contribute 0.10 mm and calibration contributes 0.20 mm. The long side gives the combined standard uncertainty, $\sqrt{0.10^2+0.20^2}=\sqrt{0.01+0.04}\approx0.224$ mm.

Now suppose two gauges drift upwards together as the room warms. Their errors have positive correlation, so adding their squares alone would underestimate the uncertainty of the sum. For a sum of two inputs with standard uncertainties $u_1,u_2$ in the same units and correlation $\rho$,

$$u_c=\sqrt{u_1^2+u_2^2+2\rho u_1u_2}.$$

Here $u_c$ is the combined standard uncertainty in the input units. Correlation is a dimensionless measure of linear co-movement from −1 to 1. The cross term is twice the **covariance**, which measures how two quantities vary together in product units. Zero covariance gives root-sum-of-squares. For a difference, the cross term changes sign. For nonlinear measurements the corresponding sensitivity calculation usually uses a local linear approximation. A Type A evaluation uses statistical analysis of observations. A Type B evaluation uses other information such as a calibration certificate.`,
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
    mainFigure: 'confidence-intervals',
    figureAfter: 'Confidence describes a procedure',
    conceptFigures: {
      'Use Student’s t when estimating spread': 'width-margin',
      'Use a score interval for a proportion': 'zero-failures',
    },
    concepts: [
      {
        title: 'Confidence describes a procedure',
        text: 'A **confidence interval** gives a range of values for an unknown quantity. The recipe uses the sample, so a different sample would usually give a different range. At 95% confidence, about 95% of intervals from repetitions of a well-calibrated procedure would cover the same fixed parameter under the design and model. For an exact procedure in a continuous setting the nominal rate can be exact, while approximate procedures can miss the target rate. One realised interval has fixed endpoints, and this interpretation gives no probability that the fixed parameter lies in that particular interval. It also gives no coverage guarantee for individual future values.',
      },
      {
        title: 'Use Student’s t when estimating spread',
        text: String.raw`First check what each recorded result is. A numerical measurement, such as a width, supports estimating a mean. A yes-or-no result, such as whether a test failed, supports estimating a proportion. In both cases check that the observations are independent before using these procedures. For example, repeated readings of the same part do not count as separately sampled parts.

For a population mean with unknown spread, use $\bar x\pm t^*s/\sqrt n$. Here $\bar x$ and $s$ are the sample mean and standard deviation in the measurement units, $n$ is the number of observations, and $SE=s/\sqrt n$ is the estimated standard error. The positive multiplier $t^*$ is a **Student’s t** critical value. Its reference distribution has heavier tails than a standard normal for small samples. The **degrees of freedom** are $\nu=n-1$ because the deviations from the fitted mean must sum to zero. For 16 readings, only 15 deviations can vary freely. The last must bring the total to zero, so use the row for 15 degrees of freedom. For a two-sided 95% interval, 2.5% goes in each tail, so choose the table column for 97.5% to the left. The interval has exact model coverage for independent normal readings and can work approximately with larger independent samples without severe skew or outliers.

| Degrees of freedom $\nu$ | $t^*$ for 97.5% to the left |
| ---: | ---: |
| 8 | 2.306 |
| 15 | 2.131 |
| 24 | 2.064 |`,
      },
      {
        title: 'Use a score interval for a proportion',
        text: String.raw`For $k$ events in $n$ independent trials with common probability $p$, write the estimate $\hat p=k/n$. A two-sided **Wilson score interval** is

$$\frac{\hat p+(z^*)^2/(2n)\ \pm\ z^*\sqrt{\hat p(1-\hat p)/n+(z^*)^2/(4n^2)}}{1+(z^*)^2/n}.$$

Here $z^*$ is the standard normal critical value, about 1.960 for a two-sided 95% interval. Everything in the formula is dimensionless. Start with the usual proportion standard error squared, $\hat p(1-\hat p)/n$, and add $(z^*)^2/(4n^2)$ before taking the square root. This adjusted uncertainty, the centre shift in the numerator and the common denominator are what keep the interval useful at zero observed events. A binomial tail can also give a conservative exact interval or a one-sided bound. For zero events, the one-sided 95% upper bound solves $(1-p)^n=0.05$, giving $p=1-0.05^{1/n}$. This is the rate at which zero events would be seen just 5% of the time.`,
      },
    ],
    examples: [
      { title: 'Interval for a mean width', text: String.raw`The workshop records a width in millimetres for each of 16 independently sampled components. The readings are approximately normal, and the population standard deviation is unknown. Use the t procedure for the mean.

1. The sample gives $\bar x=10.00$ mm and $s=0.40$ mm. Estimate $SE=0.40/\sqrt{16}=0.10$ mm.
2. Find the row for $16-1=15$ degrees of freedom. The 97.5%-left column gives $t^*=2.131$. The margin is $2.131(0.10\ \mathrm{mm})=0.2131\ \mathrm{mm}$.
3. Subtract the margin from 10.00 mm for the lower endpoint and add it for the upper endpoint. That gives roughly [9.79, 10.21] mm for the **process mean**.` },
      { title: 'Zero observed failures', text: String.raw`Now each of 40 independent tests gives a yes-or-no result with a common failure probability. Use Wilson for a two-sided interval. The estimate is $\hat p=0/40=0$ and $z^*=1.960$. The usual plug-in variance term is zero, so the adjusted square-root term is $\sqrt{1.960^2/(4\cdot40^2)}=0.0245$. The numerator has midpoint $1.960^2/(2\cdot40)=0.04802$ and margin $1.960(0.0245)=0.04802$. Divide both endpoint numerators by $1+1.960^2/40\approx1.09604$. This gives about [0%, 8.76%] for the failure probability.

The exact one-sided 95% upper bound is about 7.22%. Choose whether the requirement calls for a two-sided interval or only an upper bound before collecting data.` },
    ],
    questions: [
      { prompt: 'Nine independent, approximately normal readings have mean 52 s and sample standard deviation 6 s. Use the table to calculate a two-sided 95% interval. What does it describe?', answer: 'Each outcome is a time, so estimate a mean. The standard error is 6/√9 = 2 s. At 8 degrees of freedom the 97.5%-left column gives 2.306. The margin is 2.306 × 2 s = 4.612 s. The endpoints are 52 − 4.612 and 52 + 4.612, giving approximately [47.39, 56.61] s for the population mean. The coverage refers to repeated intervals for the mean under the same assumptions.' },
      { prompt: 'Four of 20 independent tests fail under a common failure probability. What 95% interval estimates that probability?', answer: String.raw`These are binary outcomes, so use Wilson with $\hat p=0.20$ and $z^*=1.960$. The adjusted square-root term is $\sqrt{0.20(0.80)/20+1.960^2/(4\cdot20^2)}\approx0.10199$. The numerator midpoint is 0.29604 and the margin is about 0.19989. Divide each endpoint numerator, $0.29604\pm0.19989$, by $1.19208$. The interval is approximately [8.07%, 41.60%] for the common failure probability.` },
    ],
    sources: [openIntro('§5.2 and §7.1, Confidence intervals and one-sample t', '181–188, 251–261'), nist('§7.2.4.1, Confidence intervals for a proportion', 'prc/section2/prc241.htm'), nist('§1.3.6.7.2, Student’s t table', 'eda/section3/eda3672.htm')],
  },
  {
    id: 'tests-and-decisions',
    title: 'Test a claim and interpret the evidence',
    summary: 'Compute a p-value from a reference model and separate a decision threshold from an effect size.',
    outcome: 'Specify a test direction, calculate a tail probability and explain what the result supports.',
    minutes: 14,
    prerequisites: ['confidence-intervals'],
    intuition: 'A supplier says half the parts pass inspection. If that is true, how often would nine or more pass out of ten?',
    mainFigure: 'null-counts',
    figureAfter: 'Specify the reference before looking',
    conceptFigures: {
      'Count outcomes at least as extreme': 'pass-tail',
      'Interpret the decision with its cost and estimate': 'ten-trial-power',
    },
    lab: 'test-tail',
    labOptions: { mode: 'test-tail' },
    labPrompt: 'Lower the observed count to eight. Which two outcomes would you miss by counting exactly eight? Explain why they matter for the 5% decision.',
    labModelNote: 'Ten independent trials each have a 50% chance of passing under the claim. The upper tail was chosen in advance.',
    concepts: [
      {
        title: 'Specify the reference before looking',
        text: String.raw`Decide in advance whether high counts alone would challenge the claim or whether low counts would too. A **null hypothesis** $H_0$ specifies a reference claim, such as a pass probability $p=p_0=0.50$. An **alternative hypothesis** $H_1$ gives the direction or departures the test is designed to detect, such as $p\gt0.50$. A **test statistic** summarises the data for that comparison. With independent trials of common probability, the count itself has a known binomial distribution under $H_0$. Set the direction and a significance level $\alpha$, such as 0.05, before seeing the data. For a composite null such as $p\le0.50$, the upper tail is largest at $p=0.50$.`,
      },
      {
        title: 'Count outcomes at least as extreme',
        text: String.raw`A **p-value** answers a question about the null model. If that model and its assumptions hold, how often would the test produce a statistic as extreme as the one you observed, or more extreme, in the direction specified? For a large-sample proportion score test, $z=(\hat p-p_0)/\sqrt{p_0(1-p_0)/n}$, with $\hat p$ the sample proportion and $n$ the trial count. The dimensionless $z$ uses variation under the null. Use a normal tail only when both null expected counts are sufficiently large. Use a binomial tail for small samples. A two-sided test considers departures in both directions according to its specified extremeness rule. For a mean tested against a reference value $\mu_0$, use $t=(\bar x-\mu_0)/(s/\sqrt n)$ with $n-1$ degrees of freedom under the one-sample t conditions. The numerator and standard error share measurement units, so the statistic is dimensionless.`,
      },
      {
        title: 'Interpret the decision with its cost and estimate',
        text: String.raw`Rejecting a true null is a **Type I error**. A valid level-$\alpha$ procedure limits its probability to $\alpha$ under the null. Failing to reject at a specified alternative is a **Type II error**. **Power** is the chance of rejecting at that alternative. A p-value is neither the probability the null is true nor an effect size. Report the estimate, an interval and the practical threshold. A large p-value can reflect wide uncertainty, so failing to reject alone does not establish equivalence. A two-sided interval and a two-sided test agree about rejecting values when they use matching methods and levels, as with the Wilson and score pair.

Use a fixed rule for the ten trials. Reject for nine or ten passes. At a true pass rate of 50%, the rule rejects about 1.07% of the time. Including eight would raise that chance to 5.47%, above our 5% limit. At a true pass rate of 90%, the same rule rejects about 73.6% of the time. That last percentage is the power for this particular improvement.`,
      },
    ],
    examples: [{ title: 'Exact one-sided test with ten trials', text: String.raw`Suppose 9 of 10 independent trials pass against the reference $p_0=0.50$ and the planned alternative $p\gt0.50$. The tail sums 9 and 10 passes, giving $(\binom{10}{9}+\binom{10}{10})/2^{10}=11/1024\approx0.0107$. Reject at $\alpha=0.05$. The estimate is 90%. Use its uncertainty to decide whether performance meets a specific operating requirement.` }],
    questions: [{ prompt: 'Eight of ten independent trials pass. Does a one-sided test for an increase over a 50% pass rate reject the null at the 0.05 level?', answer: String.raw`The upper tail is $(45+10+1)/1024=0.0547$. It exceeds 0.05, so the rule does not reject. The observed proportion is 80%, but ten trials leave substantial uncertainty about the underlying rate.` }],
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
    mainFigure: 'tank-pairs',
    figureAfter: 'A pair becomes one observation',
    conceptFigures: {
      'Independent groups contribute two sources of variation': 'paired-width',
    },
    concepts: [
      {
        title: 'A pair becomes one observation',
        text: String.raw`Subtract probe B from probe A on every tank. Nine independent tanks give nine differences. **Paired data** link two readings on the same unit or on deliberately matched units. Define each signed difference $d_i=x_{Ai}-x_{Bi}$ in measurement units and apply the one-sample t procedure to the differences, $\bar d\pm t^*s_d/\sqrt n$. Here $n$ counts independent pairs, $\bar d$ is the mean difference and $s_d$ is its sample standard deviation. Check skew and outliers in the differences and assess dependence among pairs. A paired design can remove shared shifts and reduce noise. An order effect can still contaminate the contrast if one method always goes first.`,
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
    examples: [{ title: 'Compare two probes on nine tanks', text: 'If A − B averages 5 °C and the sample standard deviation of differences is 3 °C, the standard error is 3/√9 = 1 °C. Using t* = 2.306 at 8 degrees of freedom gives [2.69, 7.31] °C for the mean difference under independent, approximately normal tank differences.' },
      { title: 'Compare two independent sets of runs', text: String.raw`Take nine independent runs on each of two machines. The mean times are 25 s on A and 19 s on B. Their sample standard deviations are 3 s and 6 s. Assume independent groups and approximately normal times. The estimated difference is 6 s.

The variance contributions are $3^2/9=1$ s² and $6^2/9=4$ s². The standard error is $\sqrt{1+4}\approx2.24$ s. Welch’s formula gives $\nu=25/(1/8+16/8)\approx11.8$ degrees of freedom. For 95% confidence, $t^*\approx2.18$. The margin is $2.18\sqrt5\approx4.9$ s, so the interval runs from 1.1 to 10.9 s.` }],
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
    mainFigure: 'reject-bars',
    figureAfter: 'Two proportions give a difference in percentage points',
    conceptFigures: {
      'Check a promised mix of categories': 'defect-counts',
      'Compare a whole table with expected counts': 'shift-mosaic',
    },
    concepts: [
      {
        title: 'Two proportions give a difference in percentage points',
        text: String.raw`Going from 12 to 24 rejects per hundred means 12 more per hundred. Relative to the original rate it means twice as many. Pool the two rates for the test only under the claim that they are equal. For independent groups, with counts $k_A,k_B$ out of $n_A,n_B$, compare $\hat p_A-\hat p_B$. The **pooled proportion** $\hat p_{\rm pool}=(k_A+k_B)/(n_A+n_B)$ estimates a common rate under the null of equal proportions. For the large-sample test, divide the difference by $\sqrt{\hat p_{\rm pool}(1-\hat p_{\rm pool})(1/n_A+1/n_B)}$ and read a standard normal tail. In a simple large-sample interval, estimate each group's variation separately, using $SE=\sqrt{\hat p_A(1-\hat p_A)/n_A+\hat p_B(1-\hat p_B)/n_B}$. The interval is difference $\pm z^*SE$. All terms are proportions or dimensionless counts. A common teaching check for the approximation is at least ten expected events and non-events per group for the test, and ten observed of each per group for this simple interval. For sparse independent data use an appropriate exact test and a score-based or other suitable difference interval.`,
      },
      {
        title: 'Check a promised mix of categories',
        text: String.raw`A **chi-square test** compares observed cell counts $O$ with expected counts $E$ under a reference model, using $\chi^2=\sum (O-E)^2/E$. This statistic is dimensionless and larger values give more evidence against the null. A **goodness-of-fit test** uses $E=n p_j$ in category $j$, where $p_j$ is a probability fixed in advance. With $J$ categories it has $J-1$ degrees of freedom when no probabilities were fitted.

A supplier predicts that scratches, dents and cracks account for 50%, 30% and 20% of defects. In 100 independently sampled defects, expect 50, 30 and 20. The audit finds 40, 35 and 25. Square the gaps and divide by the expected counts. The total is $100/50+25/30+25/20\approx2+0.83+1.25=4.08$. The promised shares were fixed, so use $3-1=2$ degrees of freedom. If the supplier’s shares are right, the chance of a total this large or larger is about 0.13. This audit gives little evidence against the promised shares.`,
      },
      {
        title: 'Compare a whole table with expected counts',
        text: String.raw`A **test of independence** uses $E=(\text{row total})(\text{column total})/n$ and $(R-1)(C-1)$ degrees of freedom for $R$ rows and $C$ columns. It asks whether row and column variables are associated. Use independent observations counted once in mutually exclusive cells. The textbook approximation uses expected counts of at least five in each cell. Paired binary outcomes or sparse tables need a method suited to their design.`,
      },
    ],
    examples: [
      { title: 'Compare two independent rejection rates', text: 'Line A rejects 24/100 and B rejects 12/100. The estimated difference is +12 percentage points. Under equal rates, the pooled estimate is 36/200 = 0.18. The null standard error is √[0.18(0.82)(1/100 + 1/100)] ≈ 0.0543, so the standard score is about 2.21 and the two-sided p-value about 0.027. Estimating the two variances separately gives a standard error of about 0.0537 and a two-sided 95% interval of approximately [1.5, 22.5] percentage points.' },
      { title: 'Check an association across 80 units', text: String.raw`Two shifts inspect 40 independent units each. Across both shifts, 50 units are accepted and 30 rejected. Under independence, both shifts should have the same acceptance and rejection proportions. Multiply each shift total by the relevant overall proportion to get its expected count.

| Cell | Observed $O$ | Expected $E$ | $(O-E)^2/E$ |
| --- | ---: | ---: | ---: |
| Shift A, accept | 30 | $40(50/80)=25$ | $25/25=1$ |
| Shift A, reject | 10 | $40(30/80)=15$ | $25/15\approx1.67$ |
| Shift B, accept | 20 | $40(50/80)=25$ | $25/25=1$ |
| Shift B, reject | 20 | $40(30/80)=15$ | $25/15\approx1.67$ |

The counts meet the approximation check. Sum the four contributions to get $\chi^2\approx5.33$. With two rows and two columns the degrees of freedom are $(2-1)(2-1)=1$. Enter 5.33 and 1 degree of freedom in a chi-square **upper-tail** lookup to get about 0.021. Large values of the statistic represent greater disagreement with independence. The rejection rates differ by 25 percentage points in this sample. Identifying the cause requires information about the design and exposures.` },
    ],
    questions: [
      { prompt: 'Line A rejects 18 of 100 units and line B rejects 12 of 100. What is the estimated rejection-rate difference, A minus B?', answer: '0.18 − 0.12 = 0.06, or six percentage points.' },
      { prompt: 'Line A rejects 18 of 100 units and line B rejects 12 of 100. What pooled rejection rate is used to test equal proportions?', answer: 'The pooled rate is (18 + 12)/(100 + 100) = 0.15. Under the equal-rate reference, each line would expect 15 rejects in 100.' },
      { prompt: 'In 40 independent observations, two categories occur 24 and 16 times. A fully specified model predicts probability 0.50 for each. What is the chi-square goodness-of-fit statistic?', answer: 'The expected counts are 20 each. The statistic is (24 − 20)²/20 + (16 − 20)²/20 = 1.60.' },
      { prompt: 'In 40 independent observations, two categories occur 24 and 16 times. A fully specified model predicts probability 0.50 for each. How many degrees of freedom does the test use?', answer: 'One. The category counts sum to the fixed total of 40 and no probabilities were estimated from these data.' },
      { prompt: 'Shift A accepts 35 of 50 units and shift B accepts 25 of 50. The units are independent. What are the expected counts per shift under independence?', answer: 'There are 60 acceptances and 40 rejections overall, so each equally sized shift expects 30 acceptances and 20 rejections.' },
      { prompt: 'Shift A accepts 35 of 50 units and shift B accepts 25 of 50. The units are independent. What is the chi-square statistic for independence?', answer: 'Each shift differs from expectation by five in each cell. The sum is $2(25/30)+2(25/20)\\approx4.17$.' },
      { prompt: 'Shift A accepts 35 of 50 units and shift B accepts 25 of 50. The units are independent. Which tail should you use to interpret the chi-square statistic?', answer: 'Use the upper tail with one degree of freedom. Larger sums of the squared departures are more extreme.' },
    ],
    sources: [openIntro('§§6.2–6.4, Two proportions, goodness of fit and association', '217–248')],
  },
];
