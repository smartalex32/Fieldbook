import { sources } from './sources.js';

export const measurementLessons = [
  {
    id: 'ask-what-changed',
    title: 'Ask what changed',
    summary: 'Find out what the turnaround dashboard counts before choosing an improvement.',
    intro: true,
    minutes: 4,
    prerequisites: ['check-process-quality'],
    illustration: false,
    concepts: [
      {
        title: 'A better number can describe different work',
        text: 'Tarn starts releasing more changes within a day. The same week, it receives more short wording requests and fewer calculation changes. Both groups might still take as long as before. Find out what counts as a request and when its clock starts before treating the improvement as a change in the way the team works.',
      },
      {
        title: 'Keep the slow and incomplete cases visible',
        text: 'The population is the set of requests the team wants to describe. A measurement window defines which dates to use. Requests can be open when the dashboard is prepared. Depending on whether enough time has passed to judge them against the deadline, the dashboard may need to record that they already missed the target or that they are still awaiting observation.',
      },
    ],
    questions: [],
    sources: [sources.process, sources.quality],
  },
  {
    id: 'define-a-useful-measure',
    title: 'Define a useful measure',
    summary: 'Specify the measure, clock, denominator, and companion quality check before looking at the result.',
    minutes: 12,
    prerequisites: ['ask-what-changed', 'check-process-quality'],
    illustration: false,
    markdown: true,
    intuition: 'If the clock starts at merge, a change that spent four days waiting for review can appear to have taken minutes.',
    equationNotation: {
      k: 'Eligible requests released within 24 elapsed hours, in requests.',
      n: 'Eligible requests with a complete observation window, in requests.',
      p: 'Dimensionless fraction of eligible requests released within the target.',
    },
    concepts: [
      {
        title: 'Start from the decision',
        text: 'Goal–question–metric is a way to define a measure by starting with a goal and asking what observation answers a decision question. Tarn’s goal is to reduce the delay from a ready request to release while maintaining quality. Ask “What fraction of ready requests are released within 24 elapsed hours?” and “Does faster release cause more corrections for customers?”',
      },
      {
        title: 'Define the clock and the denominator',
        text: 'Start the clock at the timestamp when the request meets the entry conditions. Stop it at the recorded release. Select requests that became ready in the stated window and, for this teaching dataset, report only after every request has had at least 24 elapsed hours of observation. The denominator includes open requests older than that deadline, so overdue work stays visible. Pending cases that have not reached the deadline are held for a later report. Compare both timestamps in a common time reference.\n\n$$p = \\frac{k}{n}, \\quad n > 0$$\n\nHere $k$ is the number of eligible requests released within 24 elapsed hours, $n$ is the number of eligible requests, and $p$ is the dimensionless on-time fraction. Multiply the fraction by 100 to report a percentage. With zero eligible requests, the rate is undefined.',
      },
      {
        title: 'Collect a balancing measure',
        text: 'A balancing measure looks for harm that could accompany improvement on the target metric. Tarn counts requests that lead to corrective work within seven days of release. A cohort is a group of requests that became ready in the same window. The lab uses closed cohorts in which all requests eventually ship and have the full follow-up, so the counts share the same denominator there. In live reporting, publish how many released changes have seven days of follow-up, and keep open or partially observed cases visible. Use the dashboard to plan process changes. Individual rankings can reward delaying the “ready” timestamp or avoiding elevated work.',
      },
    ],
    examples: [{
      title: 'Count a missed target even while the work is open',
      text: 'An observed cohort has 10 ready requests, all followed for at least 24 elapsed hours. Seven were released on time, two were released late, and one is still open after 30 h. The on-time fraction is $7 / 10 = 0.70$, or 70%. Dividing by the nine released requests would omit the still-open miss and report about 77.8%. An additional request ready only 6 h ago belongs in the pending count until its deadline window is observed.',
    }],
    questions: [
      { prompt: 'In a closed observation window, 12 of 20 eligible requests meet 24 h and two of the eight misses are still open. What fraction met the target?', answer: 'Use all 20 eligible requests. The fraction is 12/20, or 60%. The two unresolved misses remain in the denominator.' },
      { prompt: 'Tarn releases eight changes in a pilot and only three have reached seven days of follow-up. Which denominator supports a seven-day corrective-work rate at that point?', answer: 'Use the three releases with complete seven-day follow-up, and report the other five as pending observation. Before judging the pilot, check whether the complete cases differ from the pending ones.' },
    ],
    sources: [sources.improvement, sources.quality],
  },
  {
    id: 'read-counts-before-percentages',
    title: 'Read counts before percentages',
    summary: 'See how group size affects a pooled percentage and how a fixed comparison mix works.',
    intro: true,
    minutes: 6,
    prerequisites: ['define-a-useful-measure'],
    illustration: false,
    concepts: [
      {
        title: 'A larger group contributes more cases',
        text: 'A pooled rate combines observations across groups. Tarn counts on-time requests in each group, adds those counts, and divides by all eligible requests combined. When the groups are different sizes, a simple average of the two percentages gives each group equal weight and answers a different question.',
      },
      {
        title: 'Compare the rates under the same mix',
        text: 'The work mix is the share of cases in each group. A fixed-mix comparison uses the same chosen shares in both periods. For example, use the baseline shares of routine and elevated work, then apply them to each period’s own group rates. This answers what the combined rate would look like if the mix stayed fixed and those rates applied. If a group has positive weight but no observations, that group’s contribution is unknown.',
      },
    ],
    questions: [],
    sources: [sources.improvement, sources.quality],
  },
  {
    id: 'compare-process-performance',
    title: 'Compare process performance',
    summary: 'Separate changes in the work mix from changes in observed performance within each group.',
    minutes: 16,
    prerequisites: ['read-counts-before-percentages'],
    illustration: false,
    markdown: true,
    lab: 'turnaround-experiment',
    labPrompt: 'Begin with Mix only. Compare 19/30 with 23/30, then find the routine, elevated and fixed-mix comparison rates. Switch to Pilot and compare those rates again. Check the seven-day rework count before recommending a next step.',
    labModelNote: 'The lab uses two synthetic groups and fixed datasets. A fixed mix removes this particular composition effect. Other changes in cases or operating conditions need their own investigation.',
    intuition: 'After a busy month, Tarn’s dashboard looks better. The team should decide whether the faster headline comes from changes in how it worked or from which requests arrived.',
    equationNotation: {
      'p_{fixed}': 'Dimensionless on-time fraction under the baseline work mix.',
      'p_r': 'Dimensionless routine on-time fraction.',
      'p_e': 'Dimensionless elevated on-time fraction.',
      'w_r': 'Baseline share of routine requests, dimensionless.',
      'w_e': 'Baseline share of elevated requests, dimensionless.',
    },
    concepts: [
      {
        title: 'Pool counts, inspect the groups',
        text: 'Split requests into routine and elevated groups by the recorded classification at intake. Tarn’s baseline has 9 of 10 routine requests on time and 10 of 20 elevated requests on time, written 9/10 and 10/20. Pool counts to obtain $(9+10)/(10+20)=19/30$, or 63.3%. With the same rates and 20 routine plus 10 elevated requests, the pooled result rises to $(18+5)/(20+10)=23/30$, or 76.7%. A larger share of cases now comes from the faster group on the same route.',
      },
      {
        title: 'Hold the weights fixed',
        text: 'Use baseline shares of 10/30 routine and 20/30 elevated. In each period, apply those shares to that period’s group rates.\n\n$$p_{fixed} = w_r p_r + w_e p_e$$\n\nHere $p_{fixed}$ is the dimensionless fixed-mix on-time fraction, $w_r$ and $w_e$ are the fixed routine and elevated shares, and $p_r$ and $p_e$ are the respective observed on-time fractions. The weights are nonnegative and sum to one. Keep unrounded fractions through the calculation. A fixed-mix rate is a weighted estimate and can correspond to a fractional count under the reference mix.',
      },
      {
        title: 'Distinguish a signal from a causal result',
        text: 'Compare the per-group counts and the balancing measure before drawing a conclusion. Faster work in both groups is more informative than a pooled jump alone. External changes, case complexity within a group, staffing, and chance still offer rival explanations. Keep the measurement definitions stable and try the change in a bounded pilot with a check against comparable work.',
      },
    ],
    examples: [{
      title: 'A pilot improves both observed group rates',
      text: 'The pilot has 19/20 routine and 7/10 elevated on time, or 95% and 70%. The pooled fraction is 26/30 (86.7%). At baseline weights the comparison is $(10/30)\\,(19/20)+(20/30)\\,(7/10)=0.7833\\ldots$, or 78.3%, up from 63.3%. The seven-day rework count rose from 3/30 to 4/30. Both samples are small. Check what led to the fourth case and collect more comparable observations before broadening the change.',
    }],
    questions: [
      { prompt: 'The mix-only period rises to 23/30 from 19/30 while the routine and elevated rates stay at 90% and 50%. What caused the numerical difference in these constructed data?', answer: 'The share of routine requests rose from 10/30 to 20/30. More cases came from the group with the 90% on-time rate. With the baseline weights the comparison remains 63.3%.' },
      { prompt: 'The baseline weights give elevated requests two thirds of the total. The next period has zero elevated observations. What should Tarn report for the fixed-mix rate?', answer: 'It is unavailable. The elevated group has positive weight and no observed rate. Report the observed routine result and the missing elevated count separately.' },
      { prompt: 'Tarn’s pilot is 15 percentage points higher at the baseline mix and one extra request needed rework. Which observation should Tarn pursue before expanding the pilot?', answer: 'Trace the extra rework case and collect further comparable observations in both groups. The result motivates a bounded repeat that checks whether the time gain recurs while rework stays acceptable.' },
    ],
    sources: [sources.improvement, sources.quality],
  },
];
