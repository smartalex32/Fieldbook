import { credibility, simulation } from './sources.js';

export const samplingLessons = [
  {
    id: 'prepare-a-sampling-model',
    figureAfter: 'Turn a probability into a draw', conceptFigures: { 'Describe the possible losses': 'three-possible-losses', 'Read the spread': 'climb-to-percentile' }, intuition: 'Spin a wheel whose widest wedge says “nothing lost” and whose thinnest says “twelve hours lost”. One spin is one imaginary working day.',
    title: 'From assumptions to simulated outcomes',
    summary: 'Read a discrete probability model as intervals on a line and see what repeated draws can tell you.',
    intro: true,
    minutes: 8,
    markdown: true,
    prerequisites: ['expected-value-and-tail-risk'],
    outcome: 'Describe how one uniform draw becomes one possible service loss.',
    relevance: 'For a probability refresher, see [discrete models](#course/probability-statistics-data-analysis/discrete-models).',
    concepts: [
      { title: 'Describe the possible losses', text: 'A probability distribution describes the possible values of a quantity and their chances.\n\nAn illustrative Alder operating window can lose 0, 4 or 12 bench h. The teaching model assigns these losses chances of 75%, 20% and 5%. The outcomes cover the window exactly once.\n\nReal losses can take any value in a range. This three-value version keeps the arithmetic small enough to check by hand.' },
      { title: 'Turn a probability into a draw', text: 'A uniform draw is a number from zero up to but excluding one, with equal chances of landing in equal-length intervals.\n\nMap it to 0 h below 0.75, to 4 h from 0.75 up to 0.95, and to 12 h from 0.95 onwards. Each interval’s length equals its probability, so a draw of 0.80 gives 4 h.\n\nThe lab draws one value per window. If a later model has a second input that depends on the first, draw the second from its distribution given the first draw’s outcome.' },
      { title: 'Read the spread', text: 'A percentile is the loss at or below which a stated share of outcomes falls.\n\nUse the smallest loss whose cumulative probability, the chance of that loss or less, reaches the level you want. The chance of 0 h or less is 75% and the chance of 4 h or less is 95%. So the 10th percentile (P10) is 0 h and the 90th percentile (P90) is 4 h.\n\nThe range from P10 to P90 summarises spread.\n\nWith only three possible values, more than 80% of outcomes can fall inside that range. Track rare severe losses separately.' },
    ],
    questions: [],
    sources: [simulation, credibility],
  },
  {
    id: 'monte-carlo-replay',
    figureAfter: 'Repeat the same experiment many times', conceptFigures: { 'Summarise model outcomes and check the sampler': 'count-to-ninetieth', 'Separate sampling variation from model uncertainty': 'more-draws-wrong-model' }, intuition: 'Ten coin tosses can easily give seven heads. Ten thousand will not stray far from half, unless the coin is bent, and no number of tosses will straighten it.',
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
      { title: 'Repeat the same experiment many times', text: 'Monte Carlo simulation draws possible input values and runs the model repeatedly to approximate the distribution of its outputs.\n\nA pseudorandom generator produces a repeatable sequence from a seed, its starting number. Use the same seed and the same mapping to replay a run.\n\nIn this lab, increasing trial count extends the same sequence and changing the seed gives a different sequence. Hold the seed fixed when you change an input, so the outcomes move only because of that change.' },
      { title: 'Summarise model outcomes and check the sampler', text: 'Estimate the mean as the average simulated loss. Estimate the exceedance probability as the fraction of trials above the threshold.\n\nTo find the sample P90, sort the losses and pick the first value at or past the 90% position. Compare with the exact values from listing the outcomes by hand when you can.\n\nBecause the losses jump between three values, a small sampling change can move a reported percentile from one value to the next.' },
      { title: 'Separate sampling variation from model uncertainty', text: 'More trials make sample frequencies settle closer to the model’s probabilities. A rare event can be missing from a short run even when the model gives it a real chance.\n\nMore draws cannot fix the model itself. A wrong probability, an ignored dependence or a missing event stays wrong however many trials you run.\n\nCheck the sampler against a case you can work out by hand. Check the model inputs against operating records or representative tests.' },
    ],
    examples: [{
      title: 'An independent enumeration',
      text: 'In 100 hypothetical windows with exactly the model proportions, there are 75 zero losses, 20 four-hour losses and 5 twelve-hour losses. Total loss is 80 + 60 = 140 bench h, or 1.4 bench h per window. Five of the 100 exceed 8 h, giving 5%. The 10th sorted value is 0 h and the 90th is 4 h. These are the exact values a long simulation should approach. A single seed will usually land near them and seldom exactly on them.',
    }],
    questions: [
      { prompt: 'In the default loss model the only outcome above 8 h has a 5% chance. A 20-trial replay returns zero severe events. What does this show about the modelled chance?', answer: 'The modelled chance remains 5%. In 20 independent trials, zero severe events has probability 0.95 to the twentieth power, about 36%. The observation is quite plausible under the model.' },
      { prompt: 'The model keeps 20% probability at 4 h and raises the probability of 12 h to 10%, taking mass from 0 h. What exact mean should a large simulation approach?', answer: 'The zero-loss probability becomes 70%. The mean is 0.70 × 0 h + 0.20 × 4 h + 0.10 × 12 h = 2.0 bench h per window.' },
    ],
    sources: [simulation, credibility],
  },
];
