import { harvard, nist, openIntro } from './sources.js';

export const data = [
  {
    id: 'data-collection',
    title: 'From a question to a data table',
    summary: 'Define the units, measurements and target of a study before collecting data.',
    outcome: 'Write a measurement protocol and identify what one row represents.',
    minutes: 10,
    intuition: 'One refill can take two presses. A workshop wants the fraction of refill attempts lasting over 40 seconds. What should it count?',
    mainFigure: 'attempt-clock',
    figureAfter: 'State the target before choosing columns',
    conceptFigures: {
      'Preserve the denominator': 'missing-times',
    },
    lab: 'missing-durations',
    labOptions: { mode: 'missing-durations' },
    labPrompt: 'Try none and then all five over 40 seconds. Can the log settle the rate?',
    labModelNote: 'The stripes mark missing times. These are possible completions of the log. There is no evidence here about which is more likely.',
    concepts: [
      {
        title: 'State the target before choosing columns',
        text: 'One 45-second refill with two button presses contributes one long attempt to the total. The **observational unit** is the entity observed, such as one refill attempt. The **population** is the entire set of units the question concerns, for example all attempts at six stations during the coming operating week. A **sample** is the subset measured. An **estimand** is the precise population quantity of interest, such as the proportion of attempts that exceed 40 s under the stated start, stop and cancellation rules.',
      },
      {
        title: 'Write a measurement protocol',
        text: 'A **variable** is a recorded property of each unit. Elapsed time is numerical and can take any value within the timer’s precision. Station identity and completion status are categorical, meaning their values label groups. A count is numerical and discrete, taking separate values such as 0, 1 and 2. Specify the clock, the start and stop signals, units, and what happens when a timer reading is absent. Keep the raw observations and record any recoding.',
      },
      {
        title: 'Preserve the denominator',
        text: 'An aborted refill can still belong to the population. Before collecting data, specify whether the question concerns durations among completed attempts or service failures among all attempts. If a timer fails, flag the unknown duration and keep its row. Missingness related to long durations can make the observed share misleading. Repeated attempts at a station can also share conditions, which matters when estimating uncertainty.',
      },
    ],
    examples: [{ title: 'Name the quantity from the log', text: 'Of 50 attempts, 45 have observed durations, 9 exceed 40 s and 5 have unknown duration. The observed-duration rate is 9/45 = 20%. Across all 50 attempts, the rate could range from 9/50 = 18% to 14/50 = 28% if all unknown durations were eventually classifiable. Keep both the observed result and the missing count.' }],
    questions: [{ prompt: 'Three presses occur during a 52-second refill. Another attempt stops at 20 seconds because the operator cancels. How many rows belong in a table of all attempts?', answer: 'Two rows, one for each attempt. Assign 52 s to the first and record the second as cancelled at 20 s. Whether it counts as a service failure depends on the written outcome rule. Presses can go in a separate event table keyed to the attempt.' }],
    takeaways: 'Write the target, unit, outcome and cleanup rules before using the table to compute rates.',
    sources: [openIntro('§§1.1–1.2, Comparative evidence and data basics', '9–21')],
  },
  {
    id: 'sampling-designs',
    title: 'Who gets into the sample?',
    summary: 'Compare simple random, stratified and cluster sampling and identify coverage and response gaps.',
    outcome: 'Choose a sampling design that matches the target population and field constraints.',
    minutes: 12,
    prerequisites: ['data-collection'],
    intuition: 'A station log captured every weekday visit but went offline on Saturday and Sunday. A random draw from its thousands of entries still leaves out an entire operating condition.',
    mainFigure: 'weekday-frame',
    figureAfter: 'Start with a frame',
    conceptFigures: {
      'Spread the draw across groups or visit whole groups': ['sampling-designs', 'visit-weights'],
    },
    concepts: [
      {
        title: 'Start with a frame',
        text: 'The frame is the list you can actually draw from. If weekends are missing, even a perfect draw misses them. The **sampling frame** is the list or mechanism that makes units available for selection. A **simple random sample** of fixed size gives each subset of that size the same chance of selection. A convenience sample uses accessible units, such as the first 50 weekday visitors. **Coverage bias** can arise when the frame misses parts of the target systematically. **Nonresponse bias** can arise when selected units with different outcomes respond at different rates. A bigger draw from the same frame reduces neither bias by itself.',
      },
      {
        title: 'Spread the draw across groups or visit whole groups',
        text: 'In **stratified sampling**, divide the frame into non-overlapping strata such as weekday and weekend, then draw from every stratum. If sampling fractions differ, combine stratum estimates using population shares. In one-stage **cluster sampling**, randomly select whole groups such as stations and observe every eligible unit in the selected groups. It can save travel, but observations within a station may resemble one another. A multistage design samples units within chosen groups.',
      },
      {
        title: 'Selection without replacement changes the next draw',
        text: 'Once one station ID is drawn without replacement, it cannot appear again. If the draw is a small fraction of a large frame, treating draws as independent is often adequate. For a large fraction, use the actual finite-population design. For a simple random sample of a given size, the sample mean varies less from draw to draw without replacement than with replacement, provided you draw at least two units and the values differ across the list. Measuring the whole list removes variation due to selection within that list.',
      },
    ],
    examples: [{ title: 'Combine unequal sampling fractions', text: 'Weekdays account for 80% of visits and weekends 20%. Take 50 observations from each stratum for coverage. If the measured delay rates are 10% and 30%, the weighted estimate is 0.80 × 0.10 + 0.20 × 0.30 = 0.14, or 14%. The raw pooled rate of 20% describes this deliberately balanced sample.' }],
    questions: [
      { prompt: 'A technician randomly draws three stations and records every attempt at the selected stations. What sampling design is that?', answer: 'One-stage cluster sampling. The stations are sampled clusters and every attempt within them is recorded.' },
      { prompt: 'Why might 600 attempts sampled from three stations provide less information than 600 independent attempts?', answer: 'Attempts at the same station share equipment, settings and traffic, so their outcomes may be related. The analysis must account for the station clusters.' },
    ],
    takeaways: 'Match the frame to the target. Carry the selection design into the estimate and its uncertainty.',
    sources: [openIntro('§1.3 and §3.3, Sampling strategies and small populations', '22–31, 112–114')],
  },
  {
    id: 'describing-data',
    title: 'Describe the shape before averaging',
    summary: 'Read typical values, tails, spread and base counts from simple summaries.',
    outcome: 'Choose numerical and categorical summaries that preserve the differences relevant to a decision.',
    minutes: 12,
    prerequisites: ['data-collection'],
    intuition: 'Two pumps each have a mean delivery time of 11 seconds. One is steady. The other delays just often enough for customers to remember it.',
    mainFigure: 'describing-data',
    figureAfter: 'Two processes can share a mean',
    conceptFigures: {
      'Choose a centre and a spread': ['delivery-histogram', 'spread-blocks'],
    },
    concepts: [
      {
        title: 'Two processes can share a mean',
        text: 'A dot plot places one dot per observation on a number line. A **histogram** counts observations in intervals, making shape visible in a larger set. Use common bin edges to compare groups. A long right tail indicates a few larger observations. In a time-ordered process, also plot the observations in collection order to reveal drift that a histogram discards.',
      },
      {
        title: 'Choose a centre and a spread',
        text: String.raw`Read Σ as “add these numbers”. Squaring a gap in seconds gives seconds squared. Taking a square root puts the result back in seconds. The **sample mean** is $\bar x=\sum_i x_i/n$, where $x_i$ is reading $i$ and $n$ is the count. The **median** is the middle ordered value, averaging the two middle values for an even count. A percentile marks a position in the ordered values. The lower and upper **quartiles** mark the 25th and 75th percentiles. The **interquartile range** is the 75th percentile minus the 25th, describing the middle half. State the percentile convention for small samples. The **sample standard deviation** $s$ is the square root of $s^2=\sum_i(x_i-\bar x)^2/(n-1)$, for $n\gt1$. Deviations and $s$ have the original units, while the sample variance $s^2$ has squared units. The $n-1$ denominator accounts for estimating the centre and gives an unbiased variance estimate for independent draws from a common population with finite variance.`,
      },
      {
        title: 'Show counts alongside rates',
        text: 'A **contingency table** counts how often pairs of categories occur together. For example, each row could be a station and each column could be either on-time or late. Put numerators and denominators next to rates, especially for unequal groups. The fraction of one station’s attempts that were late uses that station’s attempt count. The fraction of all late attempts that came from that station uses the total late count. State which question the denominator answers.',
      },
    ],
    examples: [{ title: 'Describe four timed attempts', text: String.raw`At 8, 9, 11 and 16 s, the mean is $44/4=11$ s and the median is $(9+11)/2=10$ s. Squared deviations total $9+4+0+25=38$ s², so $s=\sqrt{38/3}\approx3.56$ s. The 16 s run pulls the mean upward. If the service target is 12 s, report 1 of 4 above target as well.` }],
    questions: [
      { prompt: 'Station A has 8 late attempts out of 40. Station B has 12 out of 120. Which station has the higher late rate?', answer: 'Station A has 20%, compared with 10% at Station B.' },
      { prompt: 'Station A has 8 late attempts out of 40. Station B has 12 out of 120. Which station contributes more late attempts?', answer: 'Station B contributes 12 late attempts, compared with eight from Station A.' },
    ],
    takeaways: 'Show the distribution and denominator with the summary most directly tied to the decision.',
    sources: [openIntro('§§2.1–2.2, Numerical and categorical summaries', '41–70')],
  },
];

export const probability = [
  {
    id: 'events-and-counting',
    title: 'Events, overlap and counting',
    summary: 'Translate questions about sets of outcomes into probabilities.',
    outcome: 'Compute a union or complement and count equally likely selections.',
    minutes: 12,
    prerequisites: ['describing-data'],
    intuition: 'A process log labels delays as warm-up related, load related or both. Adding the first two counts treats a delay with both labels twice.',
    mainFigure: 'delay-overlap',
    figureAfter: 'Count the overlap once',
    conceptFigures: {
      'Choose when order matters': 'pair-order',
    },
    concepts: [
      {
        title: 'Outcomes form events',
        text: String.raw`The **sample space** is the set of possible outcomes. An **event** is a group of outcomes that answer a yes-or-no question. The event “warm-up related” contains every outcome carrying that label. Probability $P(A)$ assigns event $A$ a number from 0 to 1. For a finite set of equally likely outcomes, it is the count in $A$ divided by the sample-space count. The **complement** $A^c$ contains all outcomes outside $A$, so $P(A^c)=1-P(A)$. If needing at least one success, start by asking how to count zero.`,
      },
      {
        title: 'Count the overlap once',
        text: String.raw`Count each delay once, even if it has two labels. The union includes either label or both. The intersection includes only those with both. The **intersection** $A\cap B$ includes outcomes in both events. The **union** $A\cup B$ includes outcomes in either or both. Since both individual counts include the intersection, subtract it once: $P(A\cup B)=P(A)+P(B)-P(A\cap B)$. If $A$ and $B$ are **disjoint**, their intersection is empty and the subtraction is zero. All probabilities here are dimensionless fractions.`,
      },
      {
        title: 'Choose when order matters',
        text: String.raw`With three jobs, there are $3\times2=6$ ordered choices but only three pairs. With 6 IDs the same method gives $6\times5=30$ ordered choices and 15 pairs. Each pair occurs in two orders when you draw without replacement. In general $\binom{n}{k}=n!/[k!(n-k)!]$ counts unordered choices of $k$ distinct units from $n$. Here $m!$ is the product of integers from 1 through $m$, with $0!=1$. Use equal counts to assign probabilities only when the design makes the relevant outcomes equally likely.`,
      },
    ],
    examples: [{ title: 'Find at least one label', text: 'Among 100 equally likely logged delays, 22 carry the warm-up label, 18 the load label and 5 both. The chance of at least one label is (22 + 18 − 5)/100 = 35%. The chance of neither is 1 − 0.35 = 65%.' }],
    questions: [{ prompt: 'Choose two of six equally likely station IDs without replacement, ignoring order. Exactly two IDs are outdoors. What is the chance both selected IDs are outdoors?', answer: String.raw`There are $\binom{6}{2}=15$ equally likely pairs. Only one pair has both outdoor IDs, so the probability is $1/15\approx6.67\%$.` }],
    sources: [openIntro('§3.1, Defining probability', '81–94'), harvard('Lectures 1–3, Counting and inclusion–exclusion')],
  },
  {
    id: 'conditional-probability',
    title: 'What an alert says about its cause',
    summary: 'Update probabilities from evidence while keeping the prior rate in view.',
    outcome: 'Compute an alert’s probability of indicating a genuine fault.',
    minutes: 14,
    prerequisites: ['events-and-counting'],
    lab: 'alert-rates',
    labPrompt: 'Raise Fault prevalence from 2% to 20%. Compare the expected true and false alerts and explain why the share of alerts with a fault changes.',
    labModelNote: 'The lab uses a two-state model with fixed alert rates. The counts are expected counts per 10,000 checks, and the model assigns different alert rates to faulty and healthy equipment.',
    intuition: 'A rare equipment fault can trigger an alert, but healthy equipment can also alert. An alert narrows the question to the equipment that alerted. To see how often an alert signals a fault, count faulty equipment within that group.',
    mainFigure: 'fault-branches',
    figureAfter: 'Conditioning changes the denominator',
    conceptFigures: {
      'Reverse the condition using the total alert rate': 'alert-strip',
    },
    concepts: [
      {
        title: 'Conditioning changes the denominator',
        text: String.raw`In the probability of a fault given an alert, read the vertical bar as “among the checks that alerted”. A **conditional probability** answers a question within a subgroup. In $P(A\mid B)=P(A\cap B)/P(B)$, event $B$ is the subgroup and $A$ is the event of interest. The denominator must be positive. Rearranging gives the multiplication rule $P(A\cap B)=P(A\mid B)P(B)$. **Independence** means the joint probability equals the product of the individual probabilities. For a positive $P(B)$, independence means learning $B$ leaves $P(A)$ unchanged.

**Mutually exclusive** events cannot happen together. A check cannot both sound an alert and stay quiet. If both outcomes have positive chances, learning that one happened rules the other out, so they are dependent. In contrast, suppose an unrelated display independently flashes on half of all checks. It still flashes on half the checks with an alert in the long run.`,
      },
      {
        title: 'Reverse the condition using the total alert rate',
        text: String.raw`Let $F$ mean fault and $A$ mean alert. $A$ now names the alert, so in $P(F\mid A)$ the alert is the subgroup and the fault is the event of interest. The **prior probability** $P(F)$ is the fault rate before seeing the alert. **Sensitivity** is $P(A\mid F)$, and the **false-positive rate** is $P(A\mid F^c)$. Sum the two paths to an alert to get $P(A)=P(A\mid F)P(F)+P(A\mid F^c)P(F^c)$. Then **Bayes’ rule** gives $P(F\mid A)=P(A\mid F)P(F)/P(A)$, the **posterior probability** after observing an alert. Rates and probabilities are fractions.`,
      },
    ],
    examples: [{ title: 'Start with 10,000 checks', text: 'At 2% prevalence, expect 200 faulty checks. At 90% sensitivity, 180 produce alerts. Of 9,800 healthy checks, 5% or 490 trigger false alerts. The fault probability among alerts is 180/(180 + 490) ≈ 26.9%.' }],
    questions: [
      { prompt: 'A fault occurs on 10% of checks. Sensitivity is 80% and the false-positive rate is 10%. How many alerts are expected over 1,000 checks?', answer: 'Of 100 faulty checks, expect 80 alerts. Of 900 nonfaulty checks, expect 90 alerts. The total is 170.' },
      { prompt: 'A fault occurs on 10% of checks. Sensitivity is 80% and the false-positive rate is 10%. What share of alerts are expected to indicate a fault?', answer: 'There are 80 correct alerts out of an expected 170, so the probability of a fault given an alert is approximately 47.1%.' },
    ],
    takeaways: 'Multiply along each route, add across routes, then divide by the total for the event you observed.',
    sources: [openIntro('§3.2, Conditional probability', '95–111'), harvard('Lectures 4–6, Conditioning, total probability and Bayes')],
  },
  {
    id: 'discrete-models',
    title: 'Model a count or number of trials',
    summary: 'Use probability masses and distinguish fixed trial counts from stopping rules.',
    outcome: 'Choose a discrete distribution from the way observations are generated.',
    minutes: 15,
    prerequisites: ['conditional-probability'],
    intuition: 'A workshop expects about one late job in every five. How likely are two delays in the next five jobs? How long might you wait for the first?',
    mainFigure: 'five-jobs',
    figureAfter: 'Fix the number of trials to count successes',
    conceptFigures: {
      'Fix the target count to model waiting in trials': 'first-late',
    },
    lab: 'late-count',
    labOptions: { mode: 'late-count' },
    labPrompt: 'Change the chance of delay to 50%. Use the two tallest bars to find the chance of two or three delays altogether.',
    labModelNote: 'Each of five jobs has the same chance of delay. A shared power failure would break independence.',
    concepts: [
      {
        title: 'A random variable gives each outcome a number',
        text: String.raw`A **random variable** $X$ maps the outcome to a number, such as the count of late attempts. For a discrete variable the **probability mass function** gives $P(X=k)$ at each possible value $k$. Masses sum to 1. The **expected value** is $\mu=\sum_k kP(X=k)$, a probability-weighted average in the units of $X$. The population variance is $\sigma^2=\sum_k(k-\mu)^2P(X=k)$ in squared units. Its square root $\sigma$ is the population standard deviation. A **Bernoulli variable** records a single outcome as 1 for the chosen event and 0 otherwise. With event probability $p$, its mean is $p$ and variance is $p(1-p)$.`,
      },
      {
        title: 'Fix the number of trials to count successes',
        text: String.raw`Choose two late slots out of five. For example, the first and third jobs could be late. Swapping their names leaves the two slots unchanged. A **binomial distribution** counts the number of successes $k$ in $n$ independent Bernoulli trials with the same $p$. A success is simply the labelled event and can be a failure in engineering terms. Each specific sequence with $k$ successes has probability $p^k(1-p)^{n-k}$ and there are $\binom{n}{k}$ ways to place those successes. Therefore $P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}$. The mean is $np$ and the variance is $np(1-p)$ in count-squared units. When sampling without replacement from a small fixed lot, use the **hypergeometric distribution**. For $K$ marked units among $N$, the count of equally likely samples with $k$ marked is $\binom{K}{k}\binom{N-K}{n-k}$ out of $\binom{N}{n}$, with infeasible counts assigned zero probability.`,
      },
      {
        title: 'Fix the target count to model waiting in trials',
        text: String.raw`A **geometric distribution** gives the number of trials up to and including the first success. To first succeed on trial $k\ge1$, miss $k-1$ times and then succeed, giving $(1-p)^{k-1}p$ for fixed $0\lt p\le1$. The mean is $1/p$ trials. The **negative binomial distribution** extends this to a fixed target $j$ successes. For success $j$ on trial $k\ge j$, put $j-1$ successes among the previous $k-1$ trials and put one at the end. This gives $\binom{k-1}{j-1}p^j(1-p)^{k-j}$. A shared fault or a probability that changes as equipment warms up violates the fixed independent trial model.`,
      },
    ],
    examples: [{ title: 'A short queue of independent jobs', text: String.raw`With $n=5$ jobs and late probability $p=0.20$, the chance of two late jobs is $\binom{5}{2}(0.20)^2(0.80)^3=0.2048$. The expected late count is $5(0.20)=1$ job. The expectation averages over batches and is compatible with any count from 0 to 5 in one batch.` }],
    questions: [
      { prompt: 'Two of ten sensors in a lot are faulty. Choose three without replacement and find the probability of no faults.', answer: String.raw`There are $\binom{8}{3}=56$ clean samples out of $\binom{10}{3}=120$. The probability is $56/120\approx46.7\%$. The later draws depend on what the earlier draws removed.` },
      { prompt: 'On each independent test, a warning occurs with probability 0.25. What is the chance the first warning occurs on the third test?', answer: 'Two misses followed by a warning have probability 0.75² × 0.25 = 0.140625, or about 14.1%.' },
    ],
    sources: [openIntro('§§3.3–3.4 and §§4.2–4.4, Random variables and trial-based distributions', '112–124, 144–162'), harvard('Lectures 7–10, Discrete models and expectation')],
  },
];

export const models = [
  {
    id: 'continuous-models',
    title: 'Density, tails and the normal model',
    summary: 'Read continuous probability as area and standardise a normal measurement.',
    outcome: 'Use a normal lookup to find a tail probability or measurement cutoff and explain when the model is plausible.',
    minutes: 13,
    prerequisites: ['discrete-models'],
    intuition: 'A nozzle fills around 500 mL. A quality limit at 506 mL is meaningful, even though the probability that an ideal continuous reading equals exactly 506 mL is zero.',
    mainFigure: 'uniform-fill',
    figureAfter: 'Find probability over an interval',
    conceptFigures: {
      'Standardise before reading the normal tail': 'continuous-models',
    },
    lab: 'fill-tail',
    labOptions: { mode: 'fill-tail' },
    labPrompt: 'Lower the limit to 500 mL and then 494 mL. What fraction of fills lies between those two limits?',
    labModelNote: 'The normal model has mean 500 mL and standard deviation 3 mL. Its tails extend beyond the picture. A real process may have heavier tails.',
    concepts: [
      {
        title: 'Find probability over an interval',
        text: String.raw`Probability is the area you shade. A single point has no width. For fills in millilitres (mL), the height is measured per millilitre. A **probability density** assigns non-negative heights to a continuous scale. Probability is area under the curve over an interval, and total area is 1. A density over millilitres has units of inverse millilitres. The **cumulative distribution function** $F_X(x)=P(X\le x)$ gives the probability at or below $x$ for a random variable $X$. A **quantile** is a value where cumulative probability reaches a specified level. Under a **uniform distribution** on $[a,b]$, all intervals of the same length have the same probability within the range, and the density is the constant $1/(b-a)$, with $a$ and $b$ in the units of $X$.`,
        derivation: String.raw`If a continuous density is $f_X$, the cumulative probability is $F_X(x)=\int_{-\infty}^{x}f_X(v)\,dv$, where $v$ ranges over values in the units of $X$. Differentiating recovers the density where it is continuous. For example, a constant density of $1/(b-a)$ integrates to exactly one on $[a,b]$.`,
      },
      {
        title: 'Standardise before reading the normal tail',
        text: String.raw`The **normal distribution** is symmetric with mean $\mu$ and standard deviation $\sigma\gt0$ in the same units as the observation $x$. The **standard score** $z=(x-\mu)/\sigma$ gives the signed distance from the mean in standard deviations. For a normal variable it lives on the standard normal scale, with mean 0 and standard deviation 1. The two-sided central 95% lies approximately between $z=-1.960$ and $z=1.960$.

This table gives the area on the **left** of each value for a standard normal variable $Z$. The **upper tail** is the area on the right, so subtract the listed probability from 1. For a percentile, start with the area you want and read the table backwards. Then solve for the measurement as $x=\mu+z\sigma$.

| Standard score $z$ | Left area $P(Z\le z)$ |
| ---: | ---: |
| −1.282 | 0.1000 |
| 0.000 | 0.5000 |
| 1.282 | 0.9000 |
| 1.645 | 0.9500 |
| 2.000 | 0.97725 |`,
      },
      {
        title: 'Inspect the shape behind the model',
        text: 'A normal curve can approximate stable, roughly symmetric readings with thin tails. Durations may be bounded near zero and skewed. A **lognormal distribution** describes positive readings whose logarithms are normal. A heavy-tailed process can produce far more extreme readings than a normal approximation suggests. Inspect a histogram and time plot before trusting a tail calculation. Independence across observations is a separate requirement when modelling a sample.',
      },
    ],
    examples: [
      { title: 'Estimate overfill under a normal model', text: String.raw`For $\mu=500$ mL and $\sigma=3$ mL, the 506 mL limit has $z=(506-500)/3=2$. The table gives 0.97725 below the limit. The shaded region in the figure is above it, so its area is $1-0.97725=0.02275$, or about 2.28%.` },
      { title: 'Find a cutoff with 5% above it', text: String.raw`Keep the same nozzle model. If 5% is to the right of the cutoff, 95% must be on the left. Find 0.9500 in the table to get $z\approx1.645$. Convert back to the fill scale as $500\ \mathrm{mL}+1.645(3\ \mathrm{mL})\approx504.94\ \mathrm{mL}$.` },
    ],
    questions: [
      { prompt: 'An independent timing offset is modelled as uniform between −2 ms and 2 ms. What is the chance its magnitude exceeds 1 ms?', answer: 'Two 1 ms intervals qualify, from −2 to −1 and from 1 to 2. Their total length of 2 ms divided by the full 4 ms is 0.50. Single endpoints have zero probability under this continuous model.' },
      { prompt: 'A stable process produces approximately normal widths with mean 82 mm and standard deviation 4 mm. Which threshold leaves about 10% of widths above it? Choose the side of the table before converting back to millimetres.', answer: String.raw`The upper tail occupies 0.10, so look up the left area $1-0.10=0.90$. The table gives $z\approx1.282$. The threshold is $82\ \mathrm{mm}+1.282(4\ \mathrm{mm})\approx87.13\ \mathrm{mm}$. Using the row for 0.10 would leave about 90% above the threshold.` },
    ],
    sources: [openIntro('§3.5 and §4.1, Continuous and normal distributions', '125–129, 133–143'), nist('§1.3.6.6, Gallery of distributions', 'eda/section3/eda366.htm')],
  },
  {
    id: 'rates-and-waiting',
    title: 'Event counts and time between arrivals',
    summary: 'Use Poisson counts and exponential waits for stable independent arrivals.',
    outcome: 'Compute count and waiting probabilities with consistent rate and time units.',
    minutes: 13,
    prerequisites: ['continuous-models'],
    intuition: 'A facility receives three routine service requests per hour on average. A planner asks how often the next 20 minutes will be quiet.',
    mainFigure: 'request-mass',
    figureAfter: 'Separate the rate from the window',
    conceptFigures: {
      'A long wait means an empty window': 'quiet-tail',
    },
    concepts: [
      {
        title: 'Separate the rate from the window',
        text: String.raw`Three an hour is an average. A quiet twenty minutes is possible. Change twenty minutes to one third of an hour before multiplying. A **homogeneous Poisson process** is a model for arrivals that average the same number per hour and have independent counts in non-overlapping windows. The constant average rate is $\lambda$. Events occur singly, with probability approximately $\lambda\,\Delta t$ over a very short interval $\Delta t$ and negligible chance of multiple arrivals to first order. Over an interval of duration $t$, the expected count is $m=\lambda t$. Use matching time units, such as events per hour and duration in hours.

The **exponential function** $\exp(a)=e^a$ raises the constant $e\approx2.71828$ to the power $a$. A negative power gives the reciprocal, so $\exp(-1)=1/e\approx0.368$ and $\exp(0)=1$. Use a calculator’s exp or $e^x$ function.

The **Poisson distribution** gives $P(X=k)=e^{-m}m^k/k!$, where $X$ is the random count and $k\ge0$ is the number of arrivals you are counting. The mean and the variance of the count both have numerical value $m$.`,
      },
      {
        title: 'A long wait means an empty window',
        text: String.raw`Let $T$ be the time to the next arrival. Then $P(T\gt t)=P(X=0)=e^{-\lambda t}$ for $t\ge0$, the survival probability of an **exponential distribution**. For positive $\lambda$, the mean wait is $1/\lambda$ in time units. The model is **memoryless**: after a quiet period, the probability of another quiet interval of a given length is unchanged. This follows because the next interval has independent counts. Time-varying demand, bursts and outages can break these assumptions.`,
      },
    ],
    examples: [{ title: 'Compare two lengths of quiet window', text: String.raw`At 3 requests per hour, a 20-minute window is $1/3$ h, so $m=3(1/3)=1$. Enter $\exp(-1)$ to find the chance of no arrivals, about 0.368. Its complement, $1-0.368=0.632$, is the chance of at least one arrival.

For 40 minutes, $t=2/3$ h and $m=3(2/3)=2$, so the chance of no arrivals falls to $\exp(-2)\approx0.135$. The longer window is empty only if both independent 20-minute windows are empty. Multiplying their probabilities gives the same result, approximately $0.368^2=0.135$. About 13.5% of waits exceed 40 minutes under this model.` }],
    questions: [
      { prompt: 'A service receives a steady Poisson rate of two requests per hour. What is the probability of exactly two requests in a 30-minute window?', answer: 'The window has mean count one. The probability is $e^{-1}1^2/2!\\approx0.184$.' },
      { prompt: 'A service receives a steady Poisson rate of two requests per hour. What is the mean wait to the next request?', answer: 'Take the reciprocal of the rate, giving half an hour.' },
      { prompt: 'A service receives a steady Poisson rate of two requests per hour. What is the probability of waiting longer than 15 minutes?', answer: 'The 0.25 h window has expected count 0.5. The wait lasts longer if the window is empty, with probability $e^{-0.5}\\approx0.607$.' },
      { prompt: 'A service receives a steady Poisson rate of two requests per hour. What is the probability of waiting longer than 45 minutes?', answer: 'The 0.75 h window has expected count 1.5. The probability of an empty window is $e^{-1.5}\\approx0.223$. The longer wait is less likely because it requires a longer empty period.' },
    ],
    sources: [openIntro('§4.5, Poisson distribution', '163–167'), harvard('Lectures 11, 16 and 24, Counts, exponential waiting and Poisson processes'), nist('§1.3.6.6.7, Exponential distribution', 'eda/section3/eda3667.htm')],
  },
  {
    id: 'sampling-distributions',
    title: 'How estimates move from sample to sample',
    summary: 'Distinguish spread of observations from spread of an estimate.',
    outcome: 'Calculate the standard error of a mean or proportion and check the conditions behind its use.',
    minutes: 14,
    prerequisites: ['continuous-models', 'sampling-designs'],
    intuition: 'Two crews measure different sets of lamps from the same process and get slightly different average warm-up times. How much disagreement is ordinary sampling variation?',
    lab: 'sample-precision',
    labPrompt: 'Increase Sample size from 10 to 40 at 30% event probability. Compare the width and spacing of the bars, then lower the event probability to 5% and inspect the shape.',
    labModelNote: 'Each bar is exact probability mass at an attainable sample proportion. The model assumes independent trials at a common probability and has no coverage or measurement bias.',
    mainFigure: 'repeated-crews',
    figureAfter: 'Imagine repeating the same design',
    conceptFigures: {
      'Averaging reduces independent variation': 'mean-width',
      'Separate concentration from shape': 'mean-shape',
    },
    concepts: [
      {
        title: 'Imagine repeating the same design',
        text: 'Standard error describes how much an estimate, such as the average, would move across new samples. A **statistic** is a number you compute from the data you collected. A **parameter** describes the whole population or its model. The average warm-up time of nine tested lamps is a statistic. The mean warm-up time of all lamps made by the process is a parameter. A **point estimate** uses one statistic to estimate a parameter. The statistic varies across repetitions of the design, and its probability distribution across those repetitions is its **sampling distribution**. The standard deviation of that distribution is the **standard error**.',
      },
      {
        title: 'Averaging reduces independent variation',
        text: String.raw`For $n$ independent draws from a common population with finite standard deviation $\sigma$, the sample mean has mean $\mu$ and standard error $SE(\bar x)=\sigma/\sqrt n$. These three quantities have the original measurement units. In practice estimate the standard error by $s/\sqrt n$, using the sample standard deviation $s$. A sample proportion $\hat p=X/n$ is an average of Bernoulli indicators, so $SE(\hat p)=\sqrt{p(1-p)/n}$ for independent trials with common $p$. The proportions and their standard error are dimensionless. Quadrupling sample size halves these standard errors under the model.`,
      },
      {
        title: 'Separate concentration from shape',
        text: 'Imagine independent lamp warm-up times with an **exponential distribution**. Most lamps warm up quickly, but a few take much longer. Averaging more lamps makes the distribution of the mean narrower and more symmetric. With independent, identically distributed observations and finite variance, the **law of large numbers** says that the average concentrates near the population mean as sample size grows. The **central limit theorem** says that the sampling distribution of the mean, centred and scaled by its standard error, approaches a standard normal distribution when the variance is positive and finite. There is no universal sufficient sample size. Strong skew and rare events can require many observations. For a proportion, use at least 10 expected successes and 10 expected failures as a screening heuristic for a normal approximation. Check the exact binomial model for rare events or decision-critical tails. Shared stations, batches or time trends require an analysis that accounts for dependence.',
      },
    ],
    examples: [{ title: 'Plan a precision improvement', text: String.raw`If individual readings have $\sigma=12$ s, then independent samples of 9 have $SE=12/3=4$ s. Independent samples of 36 have $SE=12/6=2$ s. Individual readings still have a standard deviation of 12 s.` }],
    questions: [{ prompt: 'At an event probability of 0.20, compare the standard errors of sample proportions from 25 and 100 independent trials. Which is more credible for a normal approximation?', answer: String.raw`The errors are $\sqrt{0.2(0.8)/25}=0.08$ and $\sqrt{0.2(0.8)/100}=0.04$, or 8 and 4 percentage points. The 100-trial design expects 20 successes and 80 failures, versus 5 and 20 at 25 trials. The larger design is the better normal approximation here. Use the exact binomial model if precision around the tails matters.` }],
    sources: [openIntro('§5.1 and §7.1, Sampling variability and one-sample means', '170–180, 251–261'), harvard('Lecture 29, Law of large numbers and central limit theorem')],
  },
];
