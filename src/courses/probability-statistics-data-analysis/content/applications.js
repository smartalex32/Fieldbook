import { asa, nist, openIntro } from './sources.js';

export const regression = [
  {
    id: 'least-squares',
    title: 'Fit and interpret a calibration line',
    summary: 'Use a scatterplot, correlation and least squares to describe a linear relationship.',
    outcome: 'Fit a straight line and interpret the slope, intercept and residual in measurement units.',
    minutes: 13,
    prerequisites: ['describing-data', 'variation-and-uncertainty'],
    intuition: 'A reference load is known in newtons and a gauge returns millivolts. A fitted line describes how much the output changes per newton.',
    mainFigure: 'load-cloud',
    figureAfter: 'Plot the pairs before fitting',
    conceptFigures: {
      'Minimise squared vertical residuals': 'load-stems',
    },
    concepts: [
      {
        title: 'Plot the pairs before fitting',
        text: String.raw`A **scatterplot** places each pair $(x_i,y_i)$ at its measured coordinates. Mark the mean load and mean reading together to find the centre of the points. The predictor $x$ is the horizontal quantity and the response $y$ is the vertical quantity. The sample **correlation** $r$ measures linear association, with values from −1 to 1. It is the sample covariance divided by the product of the two sample standard deviations, so $r$ has no units when both spreads are positive. A curved relation can have nearly zero correlation. Changing measurement units by positive scale factors leaves $r$ unchanged. A strong correlation alone cannot tell us what caused the change. For example, on hotter days both fan speed and cold drink sales might rise because of the temperature.`,
      },
      {
        title: 'Minimise squared vertical residuals',
        text: String.raw`Hold the loads fixed and measure vertical misses in millivolts (mV). The fitted response is $\hat y_i=b_0+b_1x_i$. A **residual** is $e_i=y_i-\hat y_i$, in response units. **Ordinary least squares** chooses intercept $b_0$ and slope $b_1$ to minimise $\sum_i e_i^2$. The line goes through $(\bar x,\bar y)$. Write $S_{xx}=\sum_i(x_i-\bar x)^2$. When $S_{xx}$ is positive,

$$b_1=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{S_{xx}},\qquad b_0=\bar y-b_1\bar x.$$

Here $b_1$ has response units per predictor unit and $b_0$ has response units. The intercept is a fitted value at zero and is physically interpretable only where that setting makes sense. A line fit is directional: this loss minimises deviations in $y$. If the predictor is noisy or the task is to infer load from voltage, assess whether a different calibration model or inverse uncertainty analysis is needed.`,
        derivation: String.raw`Set the partial derivatives of $\sum_i(y_i-b_0-b_1x_i)^2$ with respect to $b_0$ and $b_1$ to zero. The first gives $b_0=\bar y-b_1\bar x$; substituting in the second gives the centred slope equation. Since the objective is a sum of squares, this stationary point is a minimum, unique when $S_{xx}\gt0$.`,
      },
    ],
    examples: [{ title: 'Three reference loads', text: String.raw`For loads 1, 2 and 3 N, responses are 3, 4 and 8 mV. The means are 2 N and 5 mV. The slope numerator is $(-1)(-2)+(0)(-1)+(1)(3)=5$ N·mV and $S_{xx}=2$ N². Thus the slope is 2.5 mV/N and the intercept is 0 mV. At 2 N the fit gives 5 mV and the residual is $4-5=-1$ mV.` }],
    questions: [
      { prompt: 'A fitted calibration line has intercept 0.4 mV and slope 2.0 mV/N. At 3 N the measured response is 6.1 mV. What is the fitted response at 3 N?', answer: '0.4 mV + (2.0 mV/N)(3 N) = 6.4 mV.' },
      { prompt: 'A fitted calibration line has intercept 0.4 mV and slope 2.0 mV/N. At 3 N the measured response is 6.1 mV. What is the signed residual at 3 N?', answer: 'The reading minus the fit is 6.1 − 6.4 = −0.3 mV, below the line.' },
    ],
    sources: [openIntro('§§8.1–8.2, Correlation, residuals and least squares', '305–327'), nist('§4.4.3.1, Least squares', 'pmd/section4/pmd431.htm')],
  },
  {
    id: 'regression-diagnostics',
    intuition: 'A calibration line fits the readings you measured, but you also want to predict a new reading. Check what the line misses and ask whether the interval describes its average prediction or an individual future reading.',
    title: 'Diagnose a fit and quantify its uncertainty',
    summary: 'Read residual plots, identify influence and distinguish uncertainty about a line from a future reading.',
    outcome: 'Explain how changing one observation affects the fit and choose the right interval target.',
    minutes: 14,
    prerequisites: ['least-squares', 'confidence-intervals'],
    lab: 'calibration-influence',
    labPrompt: 'Keep the offset from the baseline fit at +5 mV. Move the added load from 3 N to 10 N. Compare the change in slope and the added point’s residual at the two loads. Then reset to 3 N and vary the offset to isolate the effect of a larger discrepancy.',
    labModelNote: 'The plot compares unweighted least-squares fits with and without the added reading. A small residual can result from the added point pulling the line toward itself.',
    mainFigure: 'residual-patterns',
    figureAfter: 'Ask what is left in the residuals',
    conceptFigures: {
      'Check how much one reading changes the fit': 'influential-point',
      'A new reading has its own variation': 'prediction-bands',
    },
    concepts: [
      {
        title: 'Ask what is left in the residuals',
        text: 'Plot the residuals against the fitted values and then in the order you collected them. A curve suggests that the average response may bend. A widening fan suggests that some predictions have more scatter than others, and runs over time suggest dependence or drift.',
      },
      {
        title: 'Check how much one reading changes the fit',
        text: '**Leverage** measures how far a reading’s predictor lies from the centre relative to the overall spread. The farther out it is, the more strongly it pulls the line towards itself. **Influence** describes how much the fit changes when you remove that reading. At 10 N the extra reading is 5 mV above the original line. Once you include it, the slope rises from 2.00 to 2.57 mV/N and its residual falls to 0.82 mV. A small residual can hide a large change in slope. Check how the reading was taken and compare both fits before deciding whether to exclude it.',
      },
      {
        title: 'Quantify uncertainty under a model',
        text: String.raw`Assume a straight conditional mean, independent normal errors of common variance and fixed predictor values. With $n\gt2$ and positive $S_{xx}$, the residual standard deviation $s_e=\sqrt{\sum_i e_i^2/(n-2)}$ is in response units. For the population slope $\beta_1$, use $b_1\pm t^*s_e/\sqrt{S_{xx}}$ with $n-2$ degrees of freedom. The margin has units of response per predictor unit. A zero-excluding interval supports a nonzero linear slope under the model. It does not identify the cause.`,
      },
      {
        title: 'A new reading has its own variation',
        text: String.raw`The next reading can miss even a perfectly known average. At a fixed predictor $x_0$, define $h_0=1/n+(x_0-\bar x)^2/S_{xx}$, which is dimensionless. A confidence interval for the mean response there uses $\hat y(x_0)\pm t^*s_e\sqrt{h_0}$. A **prediction interval** for one new independent reading uses $\hat y(x_0)\pm t^*s_e\sqrt{1+h_0}$, because the new reading has its own error. Both intervals rely on the model conditions above. Both widen away from the predictor centre. Extend beyond tested settings only with evidence that the relation remains valid there.`,
      },
    ],
    examples: [{ title: 'Compare margins at the calibration centre', text: String.raw`For $n=6$, $s_e=2$ mV and $x_0=\bar x$, $h_0=1/6$. With $t^*=2.776$ at four degrees of freedom, the 95% mean-response margin is $2.776(2)\sqrt{1/6}\approx2.27$ mV. The prediction margin is $2.776(2)\sqrt{1+1/6}\approx6.00$ mV. The fitted centre is the same for both intervals.` }],
    questions: [{ prompt: 'A fit with six calibration points has slope 1.50 mV/N, residual standard deviation 2.00 mV and Sxx = 20 N². Use the critical value 2.776. Give the 95% slope interval.', answer: 'The slope standard error is 2/√20 ≈ 0.447 mV/N. The interval is 1.50 ± 2.776 × 0.447, or [0.26, 2.74] mV/N, under the stated linear, independent, constant-variance normal model.' }],
    sources: [openIntro('§§8.3–8.4, Unusual points and slope inference', '328–340'), nist('§4.5, Using models for estimation and prediction', 'pmd/section5/pmd5.htm')],
  },
  {
    id: 'adjusted-regression',
    title: 'Compare like with like in a regression',
    summary: 'Interpret adjusted coefficients, changing effects and a model for a binary response.',
    outcome: 'Explain what a coefficient holds fixed and when the data support that comparison.',
    minutes: 12,
    prerequisites: ['regression-diagnostics', 'conditional-probability'],
    intuition: 'One line passes more jobs overall. The other does better on both light and heavy jobs. Could their different workloads explain this?',
    mainFigure: 'parallel-duration',
    figureAfter: 'Additional predictors change the comparison',
    conceptFigures: {
      'Check whether effects depend on the setting': 'interacting-duration',
      'Look inside each workload group': 'workload-reversal',
      'Use a probability scale for a binary response': 'odds-strip',
    },
    lab: 'common-mix',
    labOptions: { mode: 'common-mix' },
    labPrompt: 'Start with the real mixes, where B leads. Set both lines to the same share of light jobs. What happens to the lead, and why?',
    labModelNote: 'The rates within each group stay fixed. This comparison alone cannot establish cause.',
    concepts: [
      {
        title: 'Additional predictors change the comparison',
        text: String.raw`To compare two production lines, start by holding the temperature fixed. A fitted model predicts a job’s duration from both line and temperature. Measure temperature $x$ in degrees Celsius above 20 °C and code line as $g=0$ for A or $g=1$ for B. Suppose the fitted duration in seconds is $20+0.6x-2g$. At 25 °C, $x=5$ for **both** predictions. Line A gives $20+0.6(5)-2(0)=23$ s. Line B gives $20+0.6(5)-2(1)=21$ s. At this temperature, B is predicted to finish 2 s sooner. The shared temperature contribution cancels when you subtract A from B.

A **multiple regression** uses more than one predictor. In the general form $\hat y=b_0+b_1x+b_2g$, $b_0$ is the fitted time in seconds for A at the reference temperature, $b_1$ is time per degree at fixed line and $b_2$ is the fitted time difference at fixed temperature. If sampled temperatures barely overlap between lines, the comparison may rely heavily on the fitted model. Predictors that move together closely create **collinearity**, which makes individual slopes hard to estimate.`,
      },
      {
        title: 'Check whether effects depend on the setting',
        text: String.raw`An **interaction** lets one fitted effect depend on another predictor. Add $0.3xg$ seconds to the earlier example. At 25 °C, A still takes 23 s because $g=0$. B now takes $21+0.3(5)=22.5$ s, so its fitted advantage shrinks to 0.5 s. At the 20 °C reference, $x=0$ and B is still 2 s quicker.

In general, adding $b_3xg$ gives an A slope $b_1$ and a B slope $b_1+b_3$, both in time per degree. The fitted line contrast at temperature $x$ is then $b_2+b_3x$ in time units. Centre the temperature on a useful reference so the intercept and line coefficient describe a meaningful condition.`,
      },
      {
        title: 'Look inside each workload group',
        text: `Line A passes a larger share of both light jobs and heavy jobs. Yet B handles many more light jobs, so it passes a larger share overall. A pooled association can even reverse within groups, which is called **Simpson’s paradox**. A covariate can help describe the pattern. Whether adjustment identifies a causal effect depends on the study design and which variables were measured.`,
      },
      {
        title: 'Use a probability scale for a binary response',
        text: String.raw`To model a yes-or-no outcome, write the probability as **odds** first. If the chance of passing is $p=0.20$, the odds of pass to fail are $p/(1-p)=0.20/0.80=0.25$. To go back, divide the odds by one plus the odds. For example, odds of 0.25 give $0.25/(1+0.25)=0.20$. The model uses probabilities strictly between 0 and 1 so their odds are positive and finite.

The **natural logarithm** $\ln(a)$ gives the power of $e\approx2.718$ that produces a positive number $a$. Exponentiation reverses the operation, so $\exp(\ln 2)=2$. **Logistic regression** models the natural logarithm of the odds. With $\ln[p/(1-p)]=b_0+b_1x$, increasing $x$ by one unit adds $b_1$ to the log-odds. Applying the exponential shows that this multiplies the odds by $e^{b_1}$. The predictors keep their stated units and the odds are dimensionless.`,
      },
    ],
    examples: [
      { title: 'One adjustment explains a reversal', text: 'On light jobs, lines A and B pass 19/20 and 90/100, or 95% and 90%. On heavy jobs they pass 70/100 and 13/20, or 70% and 65%. A is ahead within both workload levels, but overall A passes 89/120 ≈ 74.2% and B passes 103/120 ≈ 85.8%. B handled more of the easier jobs. Select an explicit workload mix when making a fair comparison.' },
      { title: 'Double the odds at two starting probabilities', text: String.raw`Suppose a one-unit setting change adds $\ln 2$ to the log-odds, so it doubles the odds. At a starting probability of 0.20, the odds are 0.25. Doubling gives 0.50, and $0.50/(1+0.50)=1/3$, an increase of about 13.3 percentage points.

At a starting probability of 0.50, the odds are 1. Doubling gives 2, and $2/(1+2)=2/3$, an increase of about 16.7 percentage points. The same coefficient gives the same odds multiplier at both settings. Its effect on probability depends on the baseline.` },
    ],
    questions: [
      { prompt: 'A duration model in seconds is 20 + 0.6x − 2g + 0.3xg, where x is temperature in degrees Celsius relative to 20 °C and g is 1 for line B. What is B minus A at 30 °C?', answer: 'At 30 °C, x = 10 °C above the reference. Holding that temperature fixed, the terms shared with A cancel. The difference is −2 s + (0.3 s/°C)(10 °C) = +1 s. At 20 °C the contrast would be −2 s.' },
      { prompt: 'A setting triples the odds for a response with baseline probability 0.10. What probability does that give?', answer: 'The odds grow from 1/9 to 1/3. Convert back to probability, (1/3)/(1 + 1/3) = 0.25.' },
      { prompt: 'A setting triples the odds for a response with baseline probability 0.25. What probability does that give?', answer: 'The odds grow from 1/3 to 1. Convert back to probability, 1/(1 + 1) = 0.50.' },
      { prompt: 'If tripling odds changes probability from 0.10 to 0.25 in one group and from 0.25 to 0.50 in another, which group has the larger absolute increase?', answer: 'The second group gains 25 percentage points. The first gains 15, even though the odds multiplier is the same.' },
    ],
    sources: [openIntro('§§9.1, 9.3–9.5, Multiple and logistic regression', '343–352, 358–382')],
  },
];

export const experiments = [
  {
    id: 'randomised-experiments',
    title: 'Design a controlled comparison',
    summary: 'Identify the assignment unit and decide when pairing, blocks or clusters matter.',
    outcome: 'Propose a randomised assignment plan and identify what limits its causal and population claims.',
    minutes: 12,
    prerequisites: ['sampling-designs', 'comparing-means'],
    intuition: 'A cooler is tested with a new controller during the morning and the current controller during the afternoon. The controller setting and room temperature change together.',
    mainFigure: 'controller-days',
    figureAfter: 'Randomise at the level that receives the treatment',
    conceptFigures: {
      'Block known nuisance variation': 'block-order',
    },
    concepts: [
      {
        title: 'Random assignment and random sampling solve different problems',
        text: 'An **observational study** measures conditions as they occur. A **confounder** is a variable related to both the exposure and the outcome that can create or mask an association. In a controlled experiment the team assigns **treatments**, the conditions being compared. Random assignment balances pre-existing influences in expectation and supports a causal comparison for the units studied, given faithful execution and no interference between units. Random sampling targets a population and addresses a different part of the claim.',
      },
      {
        title: 'Randomise at the level that receives the treatment',
        text: 'Count the days you can assign independently before counting thermometer readings. The **experimental unit** is the smallest entity independently assigned a treatment. In a chamber with one set point and 12 devices, the chamber run receives the setting. Device reads help characterise the run. Treating them as 12 independently assigned runs is **pseudoreplication**. If treatments spill over between units, assign the shared group or change the physical design to separate exposures.',
      },
      {
        title: 'Block known nuisance variation',
        text: 'A **block** groups test units expected to behave similarly before treatment. For example, put runs from the same day in one block when conditions change from day to day. Compare treatments within each block using random assignment. Pairing is the special case with two matched observations for a comparison. In a **crossover design**, the same unit receives both treatments in an assigned order. Counterbalance or randomise order and allow a suitable washout so the earlier treatment does not carry over. **Blinding** keeps assignment unknown to people who could change the measurements or assessments. Protocols should also document deviations and missing outcomes.',
      },
    ],
    examples: [{ title: 'Separate a controller effect from room conditions', text: 'On each of several independently selected days, run both controllers under a common test condition, with order randomly assigned inside the day and the cooler returned to its starting state before the second run. Analyse one signed difference per day. A stable day-level shift then cancels in each contrast. Assess whether start-state drift or carryover remained.' }],
    questions: [
      { prompt: 'Four chambers each hold ten sensors, and the set point is assigned independently to each chamber. How many independent treatment assignments were made?', answer: 'Four, one per chamber. Sensors in a chamber share its assigned setting.' },
      { prompt: 'Four chambers each hold ten sensors, and the set point is assigned independently to each chamber. What can additional sensor readings improve in this experiment?', answer: 'They can characterise outcomes within the chamber and improve the precision of its average. The number of independent treatment assignments stays four.' },
    ],
    sources: [openIntro('§1.4, Experiments', '32–38'), nist('§5.3.3.2, Randomized block designs', 'pri/section3/pri332.htm')],
  },
  {
    id: 'factorial-experiments',
    title: 'Test two settings together',
    summary: 'Use a full factorial design to estimate main effects and interactions.',
    outcome: 'Calculate a difference of differences and interpret an omnibus comparison of means.',
    minutes: 14,
    prerequisites: ['randomised-experiments', 'adjusted-regression'],
    intuition: 'A fan cools a machine inside an enclosure. Does switching from low to high speed reduce the temperature by the same amount with the enclosure open and closed?',
    mainFigure: 'cooling-grid',
    figureAfter: 'Cover all combinations',
    conceptFigures: {
      'Check the simple effects before averaging': 'factorial-experiments',
      'Compare several means with one reference test': 'group-spread',
    },
    lab: 'fan-effect',
    labOptions: { mode: 'fan-effect' },
    labPrompt: 'Raise the closed high-speed mean to 42 °C. How large is the gap between enclosures at each speed, and why can that gap remain when the interaction is zero?',
    labModelNote: 'Only four means are shown. Without independent repeats this cannot test whether a difference exceeds random variation.',
    concepts: [
      {
        title: 'Cover all combinations',
        text: 'A **factor** is an input assigned by the experiment and a **level** is one of its settings. A **full factorial design** includes every combination of levels. For two factors with two levels, this gives four treatment combinations. A **replicate** repeats a treatment on another independently assigned unit. Randomise run order or use blocks when nuisance conditions differ. Two factors tested from one shared baseline miss the combination that could reveal an interaction.',
      },
      {
        title: 'Check the simple effects before averaging',
        text: 'An interaction tells us how much the fan effect changes when the case closes. A **simple effect** is the change from one factor at a fixed setting of the other. In a balanced two-by-two design, the **main effect** of A is the average of its two simple effects. The interaction contrast can be reported as the high-B simple effect of A minus the low-B simple effect of A. This difference of differences is in response units. Parallel lines on an interaction plot indicate equal simple effects. Use replicated runs to quantify whether a visible difference could plausibly be sampling noise.',
      },
      {
        title: 'Compare several means with one reference test',
        text: String.raw`Compare how far the group averages are from each other with how much runs vary inside each group. A one-way **analysis of variance (ANOVA)** tests whether the group means are equal.

Time three runs on each machine. Machine A takes 1, 2 and 3 s. B takes 3, 4 and 5 s. C takes 5, 6 and 7 s. Their means are 2, 4 and 6 s. The **grand mean** across all nine runs is 4 s.

Square the gap between each machine’s mean and 4 s. Count each squared gap three times, once for each run. The total between machines is $3(2^2+0^2+2^2)=24$ s². Within each machine the readings lie 1, 0 and 1 s from their own mean. All three machines together give $3(1^2+0^2+1^2)=6$ s².

Divide each total by its degrees of freedom to get a **mean square**. Between machines there are $3-1=2$ degrees of freedom and within machines there are $9-3=6$. The ratio is $F=(24/2)/(6/6)=12$. The variation between machines per degree of freedom is twelve times the variation within machines.

For $G$ groups, use the same steps. The between-group sum of squares is $\sum_g n_g(\bar y_g-\bar y)^2$, where $n_g$ counts observations in group $g$, $\bar y_g$ is the group mean and $\bar y$ is the grand mean. The within-group sum is $\sum_g\sum_i(y_{gi}-\bar y_g)^2$, with reading $y_{gi}$. Both have squared response units. Divide each by its degrees of freedom, $G-1$ and $N-G$ for total count $N$, and take the between mean square divided by the within mean square. This dimensionless $F$ statistic has an $F$ reference distribution under independent normal errors with common variance and equal means. A small upper-tail probability supports some difference among the means. Planned contrasts specify which differences matter. A factorial analysis can use regression with factor indicators and their interaction to test those terms directly.`,
      },
    ],
    examples: [{ title: 'Fan and enclosure settings', text: 'Mean temperature with low/high fan is 52/46 °C in the open enclosure, and 48/38 °C in the closed enclosure. The simple fan effects are −6 °C open and −10 °C closed. The balanced main effect is (−6 − 10)/2 = −8 °C. The closed-minus-open difference in the fan effect is −10 − (−6) = −4 °C. The higher fan setting cools more in the closed enclosure in this dataset.' }],
    questions: [
      { prompt: 'Low and high fan settings give 50 °C and 44 °C under enclosure setting 1, and 46 °C and 40 °C under enclosure setting 2. What is the main effect of switching from low to high fan?', answer: 'The change is −6 °C in each enclosure. The balanced mean effect is therefore −6 °C.' },
      { prompt: 'Low and high fan settings give 50 °C and 44 °C under enclosure setting 1, and 46 °C and 40 °C under enclosure setting 2. What is the fan-by-enclosure interaction contrast?', answer: 'The fan effect is the same under both settings, giving −6 − (−6) = 0 °C.' },
      { prompt: 'Three groups of four runs have a between-group sum of squares of 32 s² and a within-group sum of squares of 18 s². Compute the one-way F statistic.', answer: 'There are 3 − 1 = 2 between-group and 12 − 3 = 9 within-group degrees of freedom. The mean squares are 32/2 = 16 s² and 18/9 = 2 s², so F = 8. The reference uses 2 and 9 degrees of freedom.' },
    ],
    sources: [nist('§5.3.3.3, Full factorial designs', 'pri/section3/pri333.htm'), openIntro('§7.5, Comparing means with ANOVA', '285–302')],
  },
  {
    id: 'planning-and-reporting',
    title: 'Plan the decision before collecting data',
    summary: 'Set a meaningful threshold, plan precision and keep exploratory claims transparent.',
    outcome: 'Write an analysis plan that names the effect, error target, decision rule and design limits.',
    minutes: 12,
    prerequisites: ['factorial-experiments', 'categorical-inference'],
    intuition: 'How many pairs of trials would let you spot a useful saving of four seconds? Decide what would matter before starting the pilot.',
    mainFigure: 'pairs-needed',
    figureAfter: 'Design around the smallest useful effect',
    conceptFigures: {
      'Handle several opportunities to claim a result': 'repeated-chances',
    },
    lab: 'pair-target',
    labOptions: { mode: 'pair-target' },
    labPrompt: 'Halve the target from 4 s to 2 s. If you expect to lose ten pairs, how many should you recruit for the smaller target?',
    labModelNote: 'This normal approximation assumes independent differences with standard deviation 10 s, 80% power and a two-sided 5% test. It allows for no lost pairs.',
    concepts: [
      {
        title: 'Design around the smallest useful effect',
        text: String.raw`Name the smallest useful gain first. Power is the chance of detecting that gain if it is real. Choose a minimum worthwhile effect $\Delta$ in response units before starting. Power depends on the test, the true effect, the variation and the number of independent units. For an approximate two-sided normal test of one mean (or a mean of independent paired differences) against zero with known or pilot-planned spread $\sigma$, plan

$$n\approx\left(\frac{(z_{1-\alpha/2}+z_{1-\beta})\,\sigma}{\Delta}\right)^2.$$

Here $z_q$ is the standard normal quantile at probability $q$, $\alpha$ is the significance level, $1-\beta$ is the desired power at effect magnitude $\Delta$, and $n$ is the number of independent units or pairs. This approximation uses the rejection tail in the direction of the target effect. Round up and check power for the actual t procedure, plausible spread and attrition. If the rule requires showing an effect above a practical margin, plan around the gap between that margin and the assumed true effect.`,
      },
      {
        title: 'Handle several opportunities to claim a result',
        text: String.raw`Every new test gives you another chance to flag a difference by accident. This matters when the study calls a result if any of its tests passes the threshold. The chance of at least one false alarm across the whole set of tests is called the **familywise error rate**. A **Bonferroni adjustment** uses $\alpha/m$ per test for $m$ planned tests to bound the probability of at least one false rejection by $\alpha$, even when tests are dependent. It follows by adding the individual error probabilities as an upper bound. Specify a primary outcome and a stopping rule. Repeated looks at data under an ordinary fixed-sample cutoff can inflate the error rate. Sequential studies need methods that account for those looks. Label investigations chosen after seeing results as exploratory.`,
      },
      {
        title: 'Make the conclusion reproducible',
        text: 'Record the population, units, treatment assignment, exclusion and missing-data rules, planned analysis, direction and practical threshold. Preserve observations and transformations. Report counts at the assignment level, effect sizes and intervals, conditions checked, deviations, and a decision tied to the rule. If the evidence is too imprecise to distinguish acceptable from unacceptable effects, say which additional comparison would change the decision.',
      },
    ],
    examples: [{ title: 'Size a paired comparison against zero', text: 'For a 4 s target effect and paired differences with planned spread 10 s, approximate 80% power at two-sided 5% using z values 1.960 and 0.842. The estimate is ((1.960 + 0.842) × 10/4)² ≈ 49.07. Start at 50 independent pairs, then verify with a paired t calculation and budget for unusable pairs.' }],
    questions: [
      { prompt: 'Four comparisons must control familywise Type I error at 0.05. What threshold does Bonferroni use for each comparison?', answer: 'Divide the familywise limit by four to get 0.0125 per comparison.' },
      { prompt: 'Four comparisons must control familywise Type I error at 0.05. Does Bonferroni require the four tests to be independent?', answer: 'No. The union bound applies even with dependent false-rejection events. Each test still needs a valid p-value under its own null.' },
    ],
    sources: [openIntro('§§7.4–7.5, Power and multiple comparisons', '278–302'), nist('§7.2.2.2, Sample size', 'prc/section2/prc222.htm'), asa],
  },
];
