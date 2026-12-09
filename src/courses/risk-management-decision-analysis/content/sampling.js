import { credibility, simulation } from './sources.js';

export const samplingLessons = [
  {
    id: 'prepare-a-sampling-model',
    title: 'From assumptions to simulated outcomes',
    summary: 'Read a discrete probability model as intervals on a line and see what repeated draws can tell you.',
    intro: true,
    minutes: 8,
    markdown: true,
    prerequisites: ['expected-value-and-tail-risk'],
    outcome: 'Describe how one uniform draw becomes one possible service loss.',
    relevance: 'For a probability refresher, see [discrete models](#course/probability-statistics-data-analysis/discrete-models).',
    figureAfter: 'Turn a probability into a draw',
    concepts: [
      { title: 'Describe the possible losses', text: 'A probability distribution describes the possible values of a quantity and their chances. An illustrative Alder operating window can lose 0, 4 or 12 bench h. The teaching model assigns these losses chances of 75%, 20% and 5%. The outcomes cover the window exactly once. A model can instead have continuously varying losses, but this three-value version permits a hand check.' },
      { title: 'Turn a probability into a draw', text: 'A uniform draw is a number from zero up to but excluding one, with equal chances of landing in equal-length intervals. Map it to 0 h below 0.75, to 4 h from 0.75 up to 0.95, and to 12 h from 0.95 onwards. The length of each interval gives its modelled probability. The lab draws one value per window. As a preview of joint simulation, if a second input depends on the first, draw it from the conditional distribution for the first draw’s outcome.' },
      { title: 'Read the spread', text: 'A percentile gives a loss at or below which a stated proportion has accumulated. Use the smallest loss whose cumulative probability reaches the requested level. Here the 10th percentile (P10) is 0 h and the 90th (P90) is 4 h because the chance of at most 4 h is 95%. A range from P10 to P90 summarises spread. Discrete ties can put more than 80% of outcomes inside that inclusive range. Track rare severe losses separately.' },
    ],
    questions: [],
    sources: [simulation, credibility],
  },
  {
    id: 'monte-carlo-replay',
    illustration: false,
    title: 'Simulate and check the loss distribution',
    summary: 'Vary the trial count, seed and tail assumption and explain which kinds of uncertainty each control changes.',
    minutes: 17,
    markdown: true,
    prerequisites: ['prepare-a-sampling-model'],
    outcome: 'Compare a reproducible simulated distribution to an exact calculation and interpret its tail.',
    lab: 'outage-sampling',
    labPrompt: 'Record the seed and tail count at 20 trials, then increase to 2,000 using the same seed. Compare the simulated frequencies to the exact distribution. Set severe loss to zero and repeat the check.',
    labModelNote: 'All samples use the same synthetic window distribution and independent trials under the model. Replay and exact agreement checks support the implementation only. Real forecasting would require representative interruption and recovery records.',
    concepts: [
      { title: 'Repeat the same experiment many times', text: 'Monte Carlo simulation draws possible input values and runs the model repeatedly to approximate the distribution of its outputs. A pseudorandom generator produces a repeatable sequence from a seed, its starting number. Use the same seed and the same mapping to replay a run. In this lab, increasing trial count extends the same sequence and changing the seed gives a different sequence. Hold the seed fixed to see how an input change moves outcomes under the same draws.' },
      { title: 'Summarise model outcomes and check the sampler', text: 'Estimate the mean from observed losses and the exceedance probability from the fraction of trials above the threshold. To find an empirical P90, sort the losses and pick the first value with a cumulative sample fraction of at least 90%. Compare with hand enumeration when possible. Rounding and sampling can move a reported percentile across a discrete step, especially near the target cumulative percentage.' },
      { title: 'Separate sampling variation from model uncertainty', text: 'More independent trials generally make a sample frequency more stable under a fixed distribution. A rare event can be absent in a short run even if the model assigns it positive probability. More draws also preserve a mistaken probability, omitted dependence or missing event. Check the sampler with a case that can be enumerated, and check the input model with evidence from operations or representative tests.' },
    ],
    examples: [{
      title: 'An independent enumeration',
      text: 'In 100 hypothetical windows with exactly the model proportions, there are 75 zero losses, 20 four-hour losses and 5 twelve-hour losses. Total loss is 80 + 60 = 140 bench h, or 1.4 bench h per window. Five of the 100 exceed 8 h, giving 5%. The 10th sorted value is 0 h and the 90th is 4 h. Treat these as analytic targets rather than an expected exact count for one seed.',
    }],
    questions: [
      { prompt: 'In the default loss model the only outcome above 8 h has a 5% chance. A 20-trial replay returns zero severe events. What does this show about the modelled chance?', answer: 'The modelled chance remains 5%. In 20 independent trials, zero severe events has probability 0.95 to the twentieth power, about 36%. The observation is quite plausible under the model.' },
      { prompt: 'The model keeps 20% probability at 4 h and raises the probability of 12 h to 10%, taking mass from 0 h. What exact mean should a large simulation approach?', answer: 'The zero-loss probability becomes 70%. The mean is 0.70 × 0 h + 0.20 × 4 h + 0.10 × 12 h = 2.0 bench h per window.' },
    ],
    sources: [simulation, credibility],
  },
];
