import { costSource, nasaSource, scheduleSource } from './sources.js';

export const executionLessons = [
  {
    id: 'why-evidence-changes-a-forecast',
    title: 'Why evidence changes a forecast',
    summary: 'Read a missed fixture handoff as new information about the remaining project.',
    outcome: 'Explain why the approved plan and the expected finish belong in separate records.',
    intro: true,
    minutes: 7,
    prerequisites: ['level-capacity-and-reforecast'],
    intuition: 'You told your aunt you would arrive at six. At four you are standing in traffic. You do not pretend that you said seven. You ring and say, “I said six, and now it looks like seven.”',
    figureAfter: 'Keep the approved comparison available',
    conceptFigures: {
      'Agree on what has happened so far': 'one-cutoff',
    },
    concepts: [
      { title: 'Keep the approved comparison available', text: 'Before work begins, Birch approves its planned dates and budgets. This approved comparison is the baseline. The team uses it to understand later changes. A new prediction about when work will finish goes in the current forecast. Keeping both views lets the sponsor see why the project now needs a decision.' },
      { title: 'Agree on what has happened so far', text: 'At day 6 the firmware is ready for verification. The fixture still needs one working day of alignment work. The status date is the common time boundary for checking completed work, effort still needed and costs incurred. The next lessons use the day-6 evidence to update the expected finish and size the cost problem.' },
    ],
    questions: [],
    sources: [scheduleSource('Practices 9–10, pp. 121–145', 121), nasaSource('§§6.2–6.3, pp. 51–54', 51)],
  },
  {
    id: 'status-a-baseline',
    title: 'Update the schedule at a status date',
    summary: 'Record actual progress, recompute the remaining logic and compare it with the approved baseline.',
    outcome: 'Calculate the Birch finish using a fixed day-6 evidence cutoff.',
    minutes: 12,
    prerequisites: ['why-evidence-changes-a-forecast'],
    markdown: true,
    intuition: 'Before a long walk you marked your lunch stop on the map. At noon you check where you really are. You leave the old mark where it is, because the distance between the two tells you something.',
    figureAfter: 'Preserve the baseline comparison',
    conceptFigures: {
      'Record evidence at one time boundary': 'three-records',
      'Recheck the controlling chain': 'driver-changes',
    },
    concepts: [
      { title: 'Record evidence at one time boundary', text: 'At the status date, record actual starts and finishes, revised remaining durations, changes to handoffs and booked resources. Give completed work an evidence reference, such as the accepted interface plan or the firmware build record. A status update reflects observations up to the cutoff.\n\nForecast unstarted work at or after it. If the team reports actual work out of sequence, check whether a partial handoff occurred, a link is wrong or execution deviated from the plan.' },
      { title: 'Preserve the baseline comparison', text: 'Capture both the approved dates and the recalculated dates, and explain the differences. Keep each approved baseline as a numbered, dated version so earlier versions stay readable. A formal change can authorise revised scope, resources or dates and identify which baseline version applies. A forecast update goes ahead when evidence changes, so the variance, the gap between the baseline and the forecast, is visible while a change is under review.' },
      { title: 'Recheck the controlling chain', text: 'Forecast C from the cutoff with the remaining one working day, even though it started earlier. Recalculate remaining handoffs and check the shared specialist calendar again. When the expected driver moves to the fixture branch, look first for a change to the branch that actually controls the trial.' },
    ],
    examples: [{
      title: 'Rebuild the day-6 forward forecast',
      text: `The accepted A and B records close those activities at days 2 and 6. C started at day 2 and remains open. Its owner forecasts one working day of alignment by day 7. D runs from day 6 to 8. E runs from day 7 to 9. Both inputs for F become available at day 9, so F runs through day 12 and G closes at day 13. Confirm the trial booking before treating that forecast as executable.

| Handoff | Approved day | Day-6 forecast |
| --- | ---: | ---: |
| C finished | 5 | 7 |
| D finished | 8 | 8 |
| E finished | 7 | 9 |
| F started | 8 | 9 |
| G finished | 12 | 13 |`,
    }],
    lab: 'day-six-forecast',
    labPrompt: 'The lab opens as if C were already finished. Give C the one day that its owner reports and check that the finish matches the worked example. Then try to win the day back with D alone.',
    labModelNote: 'A and B are finished and cannot change. The trial and the sign-off keep their planned three days and one day.',
    questions: [
      { prompt: 'At the day-6 status boundary, C changes its remaining estimate from one to two working days. Other work is unchanged. What finish should Birch forecast?', answer: 'C finishes day 8 and E finishes day 10. D still finishes day 8, so F starts day 10. F and G take a total of four working days, giving forecast day 14. Record two days of variance against day 12.' },
      { prompt: 'The team records C as finished on day 5 because that was its baseline date. Which source should control C’s actual finish?', answer: 'Use the acceptance record for the assembled fixture. If it has yet to be issued at the status date, keep C open and record its remaining effort and duration.' },
    ],
    sources: [scheduleSource('Practices 9–10, pp. 121–145', 121), nasaSource('§§6.2–6.3 and 7.6, pp. 51–54, 64–65', 51)],
  },
  {
    id: 'measure-earned-value',
    title: 'Measure earned value from evidence',
    summary: 'Use planned value, earned value and actual cost from the same cutoff to locate a variance.',
    outcome: 'Calculate and interpret the four Birch earned-value signals at day 6.',
    minutes: 16,
    prerequisites: ['status-a-baseline'],
    intuition: 'You are painting ten doors and have paid for half of the paint. That does not tell you how many doors are done. You need three numbers: doors you meant to finish by now, doors that are finished, and money spent.',
    figureAfter: 'Compare three quantities at one cutoff',
    conceptFigures: {
      'Budget and define how work earns credit': 'credit-on-acceptance',
      'Use variance and ratios as signals': 'two-gaps',
    },
    concepts: [
      { title: 'Budget and define how work earns credit', text: 'Earned value management (EVM) uses budgeted amounts to compare planned and accomplished work, then compares accomplished work with its actual cost. Plan the acceptance or progress rule before work starts.\n\nBirch uses a simplified single-cutoff illustration and gives each activity credit only on acceptance. This is called the 0/100 rule because an activity earns 0% of its budget until it is accepted and 100% after. In a recurring report, use this rule for work scheduled to start and finish in the same reporting period. For work spanning periods, use a method such as budget-weighted milestones with observable evidence.' },
      { title: 'Compare three quantities at one cutoff', text: 'Planned value (PV) is the budget of work scheduled to qualify for credit by the status date. Earned value (EV) is the budget of work that actually qualifies for credit by that date.\n\nActual cost (AC) is the cost incurred for the work performed by the date, including work in progress and accrued costs within the same reporting boundary. An accrued cost is one the project owes for work already done, even if nobody has paid the invoice yet. Each value here is in thousands of euros.' },
      { title: 'Use variance and ratios as signals', text: 'Schedule variance (SV) is EV − PV and cost variance (CV) is EV − AC. A negative SV shows a shortfall of budgeted accomplishment at the cutoff. A negative CV shows higher costs than the credited work budget. The schedule performance index (SPI) is EV/PV and the cost performance index (CPI) is EV/AC.\n\nThese ratios are unitless and require positive denominators. Use activity dates and critical-path logic to explain the time impact. At eventual completion, SV can return to zero because all planned work has been credited, even for a late release.' },
    ],
    equationNotation: {
      SV: 'Schedule variance, the earned value minus planned value in currency units.',
      CV: 'Cost variance, the earned value minus actual cost in currency units.',
      SPI: 'Schedule performance index, a dimensionless ratio defined when planned value is positive.',
      CPI: 'Cost performance index, a dimensionless ratio defined when actual cost is positive.',
    },
    examples: [{
      title: 'Calculate the day-6 snapshot',
      text: 'A, B and C should have qualified by day 6, so PV = 4 + 12 + 8 = €24k, where k means thousand. Evidence credits only A and B. EV = 4 + 12 = €16k. The incurred costs are €4k, €13k and €3k respectively, so AC = €20k. SV = 16 − 24 = −€8k, and CV = 16 − 20 = −€4k. SPI = 16/24 ≈ 0.667 and CPI = 16/20 = 0.8. The project earned €0.80 of budgeted work per euro incurred. Some costs have already accrued against C, whose credit is still pending under the rule. Investigate the activities before assuming that this efficiency persists.',
    }],
    lab: 'earn-the-credit',
    labPrompt: 'Accept the fixture. The work gap closes and the money gap turns from 4 over to 4 under. Then take the acceptance back and let open work earn half. Which of the two changes shows that something is really finished?',
    labModelNote: 'Half credit counts any activity that has started, so here it adds half of the budget of open B or C. Birch uses the rule that open work earns nothing.',
    questions: [
      { prompt: 'A snapshot has PV €24k, EV €16k and AC €20k. How many working days late does its schedule variance imply?', answer: 'SV is −€8k of budgeted accomplishment. Use the statused network to estimate time. For Birch, E’s revised finish day 9 controls the trial’s start and leads to a day-13 forecast, one day later than baseline.' },
      { prompt: 'At the same day-6 cutoff, suppose evidence also accepts C and there is no change to incurred cost. What is the new CV?', answer: 'EV becomes €24k because €8k of extra budget now qualifies. AC remains €20k, so CV = 24 − 20 = +€4k at that cutoff. The sign reflects cost relative to credited budget.' },
    ],
    sources: [costSource('ch. 18, Earned Value Management Process, pp. 223–240', 223), costSource('ch. 19, Analyze Performance, pp. 252–264', 252)],
  },
  {
    id: 'forecast-cost-to-complete',
    title: 'Forecast cost to complete',
    summary: 'Re-estimate the remaining work, test an efficiency-based alternative and explain the difference.',
    outcome: 'Reconcile a work-based cost forecast with a persistent-CPI cross-check.',
    minutes: 14,
    prerequisites: ['measure-earned-value'],
    intuition: 'Halfway through a holiday, you have spent more than you planned. What will the whole trip cost? You could assume that every day goes on like this. You could also look at which tickets are already paid for.',
    figureAfter: 'Rebuild the estimate from what remains',
    conceptFigures: {
      'Keep the budget and the prediction distinct': 'two-purses',
      'Compare a continuing-efficiency scenario': 'two-ways-ahead',
    },
    concepts: [
      { title: 'Keep the budget and the prediction distinct', text: 'Budget at completion (BAC) is the sum of the approved performance budgets. Estimate to complete (ETC) is the forecast cost of the remaining work. Estimate at completion (EAC) adds the actual cost already incurred to ETC. Use the same cost boundary and status date as the earned-value snapshot. Show any extra decision funding separately from the approved budget until it is authorised.' },
      { title: 'Rebuild the estimate from what remains', text: 'Ask owners for remaining quantities, productive hours, rates, commitments, risks and costs created by a moved date. Check the cutoff so an invoice accrued in actual cost is counted once. Use a dated cost and schedule projection that agrees about what is left, including the work done to complete handoff.' },
      { title: 'Compare a continuing-efficiency scenario', text: 'If remaining work is assumed to earn at the same cost efficiency as completed work so far, divide remaining budget (BAC − EV) by CPI to estimate ETC. Then EAC = AC + (BAC − EV)/CPI, equivalent to BAC/CPI for that same nonzero CPI.\n\nAn early 0/100 snapshot and a temporarily high cost mix can make the persistent-CPI case too pessimistic. Document the scenario and investigate the gap against the work-based forecast.' },
    ],
    equationNotation: {
      CPI: 'Cost performance index, earned value divided by positive actual cost. The continuing-efficiency forecast requires a positive index.',
    },
    examples: [{
      title: 'Explain a €51k forecast and a €62.5k cross-check',
      text: 'At day 6, add estimates of €5k for remaining C and €6k, €6k, €10k and €4k for D through G. ETC = €31k and EAC = €20k + €31k = €51k. With BAC €50k and CPI 0.8, the continuing-efficiency scenario gives €50k/0.8 = €62.5k. The bottom-up ledger assumes the fixture alignment issue is bounded and the rest of the work proceeds at the quoted rates. Confirm the remaining fixture quote and flag any trial rebooking cost before using €51k for a decision.',
    }],
    lab: 'spend-the-rest',
    labPrompt: 'Start with the efficiency so far, €0.80 of work for each euro. Raise it until both forecasts almost agree. Would you believe that number?',
    labModelNote: 'The first forecast is the money spent plus the remaining budget divided by the chosen efficiency. The second is the money spent plus the owners’ own figures.',
    questions: [
      { prompt: 'Rebooking the trial would add €1.5k to remaining costs. With incurred cost €20k and previous ETC €31k, what is revised EAC?', answer: 'ETC becomes €31k + €1.5k = €32.5k. EAC = €20k + €32.5k = €52.5k. Record the assumption about rebooking as part of the forecast basis.' },
      { prompt: 'What must Birch be able to defend before treating BAC/CPI as its central cost forecast?', answer: 'It needs evidence that the cost efficiency reflected in CPI will persist across the remaining work, with the same measurement boundaries and no important one-off causes. Review cost and progress for each work breakdown structure (WBS) package before choosing that assumption.' },
    ],
    sources: [costSource('ch. 19, Project Future Performance, pp. 264–270', 264)],
  },
];
