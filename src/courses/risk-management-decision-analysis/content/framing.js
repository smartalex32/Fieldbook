import { matrixCheck } from './assessments.js';

import { credibility, framing, matrix, reliability } from './sources.js';

export const framingLessons = [
  {
    id: 'frame-a-risk-decision',
    title: 'What might change the decision?',
    summary: 'Frame an uncertain engineering decision around a service objective, a time window and the people responsible.',
    intro: true,
    minutes: 7,
    outcome: 'Describe an engineering risk as a possible event and its consequence for an objective.',
    figureAfter: 'Follow the scenario',
    concepts: [
      {
        title: 'Start with what the service must do',
        text: 'The Alder engineering team runs a water-circulation loop for bench tests. Tomorrow it can run the usual setup, reinforce it, or inspect the equipment before choosing. Each choice uses staff time. If the water stops circulating during a run, the run no longer counts and the team needs another shift. Before comparing the choices, agree on the objective. Here the objective is to finish tomorrow’s trial without more interruption than the test allows.',
      },
      {
        title: 'Follow the scenario',
        text: 'A scenario is a possible chain of events in a stated operating situation. During a shift with high demand for circulation, the loop may lose flow and the run may have to restart. High demand is the condition. Loss of flow is the event. A repeated run is the consequence because it affects the objective. Risk describes how outcomes that might happen would affect an objective when you cannot be sure which will happen. The exposure is the opportunity for the event to happen. Here one exposure is one operating shift.',
      },
      {
        title: 'Separate variation from missing knowledge',
        text: 'Test demand changes from one shift to the next, and careful measurement cannot remove that change. Uncertainty from natural variation like this is called aleatory uncertainty. The team may also have no records of how the pumps behave under the heaviest demand. Uncertainty from limited knowledge is called epistemic uncertainty. More data cannot remove variation, so plan for it. More data can reduce missing knowledge, so collect high-load evidence to learn how the equipment behaves there. Name the person who can choose a response and the observation that should bring the decision back for review.',
      },
    ],
    questions: [],
    sources: [framing, credibility],
  },
  {
    id: 'identify-and-record-risks',
    illustration: false,
    title: 'Identify and record risks',
    summary: 'Walk operating states and interfaces to build a risk register that stays useful as evidence changes.',
    minutes: 12,
    markdown: true,
    prerequisites: ['frame-a-risk-decision'],
    outcome: 'Write a prospective risk statement with an evidence source, a response owner and a review trigger.',
    intuition: 'An engineer can inspect two pumps independently and still overlook the electrical supply that both use.',
    concepts: [
      { title: 'Walk the system in context', text: 'Sketch the system boundary and everything that crosses it, including power, test requests, water and status messages. Follow start-up, steady running, shutdown and restart after an interruption. Ask operators what changes between shifts and inspect handoff points. For each scenario, keep a record of the design version and the operating window so evidence stays comparable.' },
      { title: 'Separate the condition, event and effect', text: 'Write each risk as a sentence someone could check against records. For example, *If a shared feed trips while the loop is in service, both pumps may stop, causing a lost bench run.* A risk register is a maintained table of these scenarios, their owners and their treatment status. A control is a measure intended to prevent, detect or lessen an effect. Record the existing control and how you know whether it works.' },
      { title: 'Make the record actionable', text: 'Label which entries are observed facts, which are inferred causes and which are still unknown. Record how you count an exposed shift and what pattern in the records counts as an interruption. Ask which observation, design change or deadline calls for reconsideration. Revisit the list after interface changes and look for duplicated scenarios that could inflate a combined estimate.' },
    ],
    examples: [{
      title: 'An interrupted shift',
      text: '| Condition and event | Consequence | Evidence and next action | Owner and trigger |\n| --- | --- | --- | --- |\n| Shared feed trips during a test shift | Run invalidated | Review synchronised feed and pump status records. Count all shifts with usable records and retain the missing count. | Test lead reviews after the next feed trip or a feed redesign. |',
    }],
    questions: [
      { prompt: 'In the statement “A shared feed might trip during a test shift and stop circulation”, which qualifying event would you count to estimate the chance of losing circulation?', answer: 'Define a shift-level loss of circulation in advance, for example flow below the test limit long enough to invalidate a run. Count shifts meeting that rule. Keep feed trips as a separate diagnostic observation, since some may occur off-shift or be too short to invalidate a run.' },
      { prompt: 'A planned feed redesign changes the two pumps from a shared feed to separate feeds. What register update should the test lead make first?', answer: 'Record the new configuration and revise the scenario and evidence plan. Verify where the feeds remain shared upstream and tag earlier observations with the previous configuration. The revised estimate will need evidence for the redesigned arrangement.' },
    ],
    sources: [framing, credibility],
  },
  {
    id: 'likelihood-consequence-and-calibration',
    illustration: false,
    title: 'Estimate likelihood and consequence',
    summary: 'Match exposure and evidence to a probability claim, then compare forecasts with observed outcomes.',
    minutes: 14,
    markdown: true,
    prerequisites: ['identify-and-record-risks'],
    outcome: 'Compute an observed shift probability and judge what a calibration check supports.',
    intuition: 'Eight interruptions across 200 shifts is useful evidence only once you know which shifts and which interruption rule the counter used.',
    concepts: [
      { title: 'Give each likelihood a denominator', text: 'Likelihood here means the chance of a specified event in one exposure. If 8 of 200 comparable, fully observed shifts have at least one qualifying interruption, the observed fraction is 8/200 = 4% of shifts. A rate counts events per time at risk and can include repeated events on one shift. Converting a rate to a shift probability needs a model of when events happen and how often they repeat. Compare shifts with similar conditions and record any shifts with missing data. Zero events in ten shifts still leaves a rare event quite possible.' },
      { title: 'Measure consequence at the objective', text: 'Measure consequence in units tied to the objective. Report lost bench time in hours (h) and repeated tests as counts. Report labour separately when a shift uses several staff. Use a range or several outcome cases if the effect varies. A 1% possibility of losing 24 bench h and a 10% possibility of losing 2 bench h deserve separate entries. Keep high-consequence outcomes visible even when the chance is poorly known.' },
      { title: 'Test probability forecasts against outcomes', text: 'Calibration asks whether events forecast at a given probability happen about that often over comparable cases. Save the predictions before each shift, pair them with later observed outcomes, and show counts by forecast band. A forecast band is the group of shifts that received the same issued probability. Label changes in the equipment or decision policy. An inspection prompted by a forecast can change the outcome, so judge each prediction under the operating policy that was in force. Small bands and repeated shifts on the same equipment make close agreement less convincing.' },
    ],
    examples: [{
      title: 'A calibration ledger',
      text: '| Probability issued | Shifts with resolved outcomes | Interrupted shifts | Observed fraction |\n| ---: | ---: | ---: | ---: |\n| 10% | 50 | 4 | 8% |\n| 30% | 20 | 9 | 45% |\n\nIn the 30% band, 9 of 20 shifts were interrupted, so the observed fraction is 45%. That is 15 percentage points above the issued value. The band holds only 20 shifts, so check the conditions and the records and collect more forecasts before changing the method. Calibration alone is not enough. A forecast that gives every shift the overall average can be well calibrated and still give no way to tell a risky shift from a safe one.',
    }],
    questions: [
      { prompt: 'There were 12 interruptions on 8 of 120 fully observed shifts. What observed fraction estimates the probability of at least one interruption in a comparable shift?', answer: 'Count each affected shift once. Divide 8 by 120 to obtain about 6.7% of shifts. Twelve is the event count and can inform a rate if exposure time is known.' },
      { prompt: 'Six of 25 shifts forecast at 20% were interrupted. What does this calibration check show?', answer: 'The observed fraction is 6/25 = 24%, four percentage points above the forecast. This is one modest-sized band of evidence. Keep the count, case mix and policy with the result and check more comparable shifts.' },
    ],
    sources: [credibility, reliability],
  },
  {
    id: 'ordinal-risk-matrices',
    knowledgeCheck: matrixCheck,

    illustration: false,
    title: 'What a risk matrix can tell you',
    summary: 'Use ordered likelihood and severity bands for screening and spot where score arithmetic distorts priorities.',
    minutes: 12,
    markdown: true,
    prerequisites: ['likelihood-consequence-and-calibration'],
    outcome: 'Identify an ordinal ranking reversal and recover the numbers needed for a decision.',
    concepts: [
      { title: 'A matrix routes cases for review', text: 'A risk matrix is a grid. One axis groups likelihood into ordered bins and the other groups consequence. Each cell names the action for that pair of bins. The consequence categories are often called severity bands. An ordinal scale gives an order, such as low, medium and high. The distances between successive labels have no defined size. A matrix can make escalation consistent when users know the boundaries, horizon and routing rules.' },
      { title: 'Ranks tell you the order', text: 'A higher rank means only “more” on that axis. Multiplying rank codes quietly treats the codes as measured quantities. If you renumber the codes and keep their order, the products can change order too. Broad bands can also hide different risks in the same cell, while nearly identical estimates on opposite sides of a boundary can receive different actions.' },
      { title: 'Keep the evidence beside the screening result', text: 'Record the original likelihood range, plausible consequences and condition, along with the assigned band and its rationale. Send severe or poorly known cases to review as required by local rules. Compare mitigation options with estimates in real units and explicit constraints when the choice depends on how far apart the risks are. For an event with a single positive loss and zero loss otherwise, multiply its probability by that loss to estimate the average loss per exposure.' },
    ],
    examples: [{
      title: 'An order-preserving change reverses the product',
      text: '| Scenario | Likelihood rank | Severity rank | Product |\n| --- | ---: | ---: | ---: |\n| A | 1 | 3 | 3 |\n| B | 2 | 2 | 4 |\n\nRelabel severity ranks 1, 2, 3 as 1, 2, 5. The new products are 5 for A and 4 for B. All severity judgements stayed in the same order, yet A moves ahead of B. The order of the products depends on an arbitrary choice of codes.',
    }],
    questions: [
      { prompt: 'The chance band spans 1% to 10% and the severity band spans 1 to 10 bench hours. The two risks in this cell are 2% × 2 h and 9% × 9 h. What does the common cell hide about expected lost time, assuming zero loss otherwise?', answer: 'The products in physical units are 0.02 × 2 h = 0.04 h and 0.09 × 9 h = 0.81 h per exposure. The second is about 20 times the first. The cell can prescribe a common review process while the estimates support different interventions.' },
      { prompt: 'Two estimates are 4.9% and 5.1% per shift, each with material uncertainty. A band boundary is at 5%. What should the register preserve?', answer: 'Keep the underlying estimates, uncertainty, exposure and rule as well as the resulting bands. The bands may route the two cases differently. The small difference needs additional evidence before it supports a claim that the risks are meaningfully different.' },
    ],
    sources: [matrix, credibility],
  },
];
