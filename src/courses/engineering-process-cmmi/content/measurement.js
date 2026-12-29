import { sources } from './sources.js';

export const measurementLessons = [
  {
    id: 'ask-what-changed',
    figureAfter: 'A better number can describe different work', conceptFigures: { 'Keep the slow and incomplete cases visible': 'open-at-the-cut-off' },
    intuition: 'Your average journey to work got shorter this month. Did you find a better route, or did you work from home on the days with the worst traffic?',
    title: 'Ask what changed',
    summary: 'Find out what the turnaround dashboard counts before choosing an improvement.',
    intro: true,
    minutes: 4,
    prerequisites: ['check-process-quality'],
    concepts: [
      {
        title: 'A better number can describe different work',
        text: 'Tarn releases more changes within a day than it did last week. In the same week more short wording requests came in, and fewer changes to calculations. Each kind may take exactly as long as before.\n\nBefore you praise a new way of working, ask what counts as a request and when its clock starts.',
      },
      {
        title: 'Keep the slow and incomplete cases visible',
        text: 'The **population** is the set of requests you want to describe. The **measurement window** says which dates count.\n\nSome requests are still open when the report is made. If their deadline has passed, they have missed it, and they belong in the count. If it has not passed, nobody can know yet. Put them on a separate line.',
      },
    ],
    questions: [],
    sources: [sources.process, sources.quality],
  },
  {
    id: 'define-a-useful-measure',
    figureAfter: 'Define the clock and the denominator', conceptFigures: { 'Start from the decision': 'where-the-clock-starts', 'Collect a balancing measure': 'seven-days-later' },
    title: 'Define a useful measure',
    summary: 'Specify the measure, clock, denominator, and companion quality check before looking at the result.',
    minutes: 12,
    prerequisites: ['ask-what-changed', 'check-process-quality'],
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
        text: 'A measure should help somebody to decide something. **Goal, question, metric** is a simple order for getting there. Start with the goal, ask what you need to know, and only then choose what to count.\n\nTarn wants to shorten the wait from a ready request to its release without losing quality. That gives two questions. What fraction of ready requests is released within 24 hours? Do faster releases need more corrections afterwards?',
      },
      {
        title: 'Define the clock and the denominator',
        text: 'Start the clock when the request is ready, that is, when it meets the entry conditions. Stop it at the release. Read both times from the same clock or time zone.\n\nCount only requests that have been ready for at least 24 hours, because only they have had their full chance. The **denominator** is the number you divide by. It includes requests that are still open after 24 hours, so late work stays visible. Newer requests wait for the next report.\n\n$$p = \\frac{k}{n}, \\quad n > 0$$\n\nHere $k$ is the number of eligible requests released within 24 elapsed hours, $n$ is the number of eligible requests, and $p$ is the dimensionless on-time fraction. Multiply the fraction by 100 to report a percentage. With zero eligible requests, the rate is undefined.',
      },
      {
        title: 'Collect a balancing measure',
        text: 'A **balancing measure** looks for harm that an improvement might cause. Tarn counts how many releases need corrective work within seven days.\n\nA **cohort** is a group of requests that became ready in the same period. In the lab of the lesson “Compare process performance”, every request has been released and followed for the full seven days, so all counts use the same total. In real reports some releases are too new. Say how many have been followed for seven days and how many have not.\n\nUse the figures to improve the process and not to rank people. A person who is ranked may simply declare requests ready later, or avoid the difficult ones.',
      },
    ],
    examples: [{
      title: 'Count a missed target even while the work is open',
      text: 'An observed cohort has 10 ready requests, all followed for at least 24 elapsed hours. Seven were released on time, two were released late, and one is still open after 30 h.\n\nThe on-time fraction is $7 / 10 = 0.70$, or 70%. Dividing by the nine released requests would omit the still-open miss and report about 77.8%.\n\nAn additional request ready only 6 h ago belongs in the pending count until its deadline window is observed.',
    }],
    questions: [
      { prompt: 'In a closed observation window, 12 of 20 eligible requests meet 24 h and two of the eight misses are still open. What fraction met the target?', answer: 'Use all 20 eligible requests. The fraction is 12/20, or 60%. The two unresolved misses remain in the denominator.' },
      { prompt: 'Tarn releases eight changes in a pilot and only three have reached seven days of follow-up. Which denominator supports a seven-day corrective-work rate at that point?', answer: 'Use the three releases with complete seven-day follow-up, and report the other five as pending observation. Before judging the pilot, check whether the complete cases differ from the pending ones.' },
    ],
    sources: [sources.improvement, sources.quality],
  },
  {
    id: 'read-counts-before-percentages',
    figureAfter: 'A larger group contributes more cases', conceptFigures: { 'Compare the rates under the same mix': 'same-widths' },
    intuition: 'Nine of ten friends liked the film, and ten of twenty colleagues did. You cannot say that 70% liked it. Count the people: 19 of 30.',
    title: 'Read counts before percentages',
    summary: 'See how group size affects a pooled percentage and how a fixed comparison mix works.',
    intro: true,
    minutes: 6,
    prerequisites: ['define-a-useful-measure'],
    concepts: [
      {
        title: 'A larger group contributes more cases',
        text: 'A **pooled rate** treats several groups as one. Add up the requests that were on time, and divide by all requests together.\n\nThe simple average of two percentages answers another question. It gives each group the same weight, even if one is twice as large.',
      },
      {
        title: 'Compare the rates under the same mix',
        text: 'The **work mix** is the share of requests in each group. In a **fixed-mix comparison** you use the same shares for both periods. Take the shares of the first period, called the **baseline**, and combine them with each period’s own rates.\n\nThe answer is what the total would have been if the mix had not changed. It needs a rate for every group. If a group should count but had no requests, its rate is unknown, and so is the total.',
      },
    ],
    questions: [],
    sources: [sources.improvement, sources.quality],
  },
  {
    id: 'compare-process-performance',
    figureAfter: 'Pool counts, inspect the groups', conceptFigures: { 'Hold the weights fixed': 'two-ways-to-compare', 'Distinguish a signal from a causal result': 'faster-and-more-rework' },
    title: 'Compare process performance',
    summary: 'Separate changes in the work mix from changes in observed performance within each group.',
    minutes: 16,
    prerequisites: ['read-counts-before-percentages'],
    markdown: true,
    lab: 'turnaround-experiment',
    labPrompt: 'Begin with Mix only. Compare 19/30 with 23/30, then find the routine, elevated and fixed-mix comparison rates. Switch to Pilot and compare those rates again. Then check the seven-day rework count. Tarn decided before the pilot that at most 10% may need rework, which is 3 of 30. Recommend a next step.',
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
        text: 'Split requests into routine and elevated groups by the recorded classification at intake. Tarn’s baseline has 9 of 10 routine requests on time and 10 of 20 elevated requests on time, written 9/10 and 10/20. \n\nPool counts to obtain $(9+10)/(10+20)=19/30$, or 63.3%. With the same rates and 20 routine plus 10 elevated requests, the pooled result rises to $(18+5)/(20+10)=23/30$, or 76.7%. \n\nNobody works faster in this example. More of the requests are simply of the faster kind.',
      },
      {
        title: 'Hold the weights fixed',
        text: 'Use baseline shares of 10/30 routine and 20/30 elevated. In each period, apply those shares to that period’s group rates.\n\n$$p_{fixed} = w_r p_r + w_e p_e$$\n\nHere $p_{fixed}$ is the dimensionless fixed-mix on-time fraction, $w_r$ and $w_e$ are the fixed routine and elevated shares, and $p_r$ and $p_e$ are the respective observed on-time fractions. The weights are never negative, and they add up to one.\n\nRound only at the end. The result is an estimate for an imagined mix, so it may not match a whole number of requests.',
      },
      {
        title: 'Distinguish a signal from a causal result',
        text: 'Look at each group and at the balancing measure before you conclude anything. If both groups got faster, that says more than a rise in the total.\n\nIt still does not prove that your change was the reason. The cases may have been simpler, more people may have been at work, or it may be chance. Keep the definitions the same, try the change on a small scale and compare it with similar work.',
      },
    ],
    examples: [{
      title: 'A pilot improves both observed group rates',
      text: 'The pilot has 19/20 routine and 7/10 elevated on time, or 95% and 70%. The pooled fraction is 26/30 (86.7%). At baseline weights the comparison is $(10/30)\\,(19/20)+(20/30)\\,(7/10)=0.7833\\ldots$, or 78.3%, up from 63.3%. \n\nThe seven-day rework count rose from 3/30 to 4/30. **Rework** is work that has to be done again. Both samples are small. Check what led to the fourth case and collect more comparable observations before broadening the change.',
    }],
    questions: [
      { prompt: 'The mix-only period rises to 23/30 from 19/30 while the routine and elevated rates stay at 90% and 50%. What caused the numerical difference in these constructed data?', answer: 'The share of routine requests rose from 10/30 to 20/30. More cases came from the group with the 90% on-time rate. With the baseline weights the comparison remains 63.3%.' },
      { prompt: 'The baseline weights give elevated requests two thirds of the total. The next period has zero elevated observations. What should Tarn report for the fixed-mix rate?', answer: 'It is unavailable. The elevated group has positive weight and no observed rate. Report the observed routine result and the missing elevated count separately.' },
      { prompt: 'Tarn’s pilot is 15 percentage points higher at the baseline mix and one extra request needed rework. Which observation should Tarn pursue before expanding the pilot?', answer: 'Trace the extra rework case and collect further comparable observations in both groups. The result motivates a bounded repeat that checks whether the time gain recurs while rework stays acceptable.' },
    ],
    sources: [sources.improvement, sources.quality],
  },
];
