export const scopeAssessment = {
  id: 'check-scope-and-estimates',
  title: 'Review scope and estimates',
  questions: [
    {
      id: 'trace-acceptance',
      lessonId: 'define-engineering-scope',
      prompt: 'Which record lets an operator check the Birch export requirement?',
      choices: [
        'A 24 h export with every expected timestamp reconciled',
        'A 24 h export with the total number of rows recorded',
        'A 24 h export with the first timestamp independently checked',
      ],
      correct: 0,
      explanation: 'Reconcile all 1,440 expected timestamps. The count alone allows duplicates to conceal gaps.',
    },
    {
      id: 'package-boundary',
      lessonId: 'build-a-work-breakdown',
      prompt: 'Where should the signed integrated trial record appear in the work breakdown?',
      choices: [
        'Under firmware because its team builds one trial input',
        'Under trial and handoff with an owner and a sign-off condition',
        'Under firmware and fixture with its full budget in both',
      ],
      correct: 1,
      explanation: 'The trial outcome belongs in the package that owns integration evidence. Its incoming activities remain traceable through the activity network.',
    },
    {
      id: 'translate-effort',
      lessonId: 'estimate-effort-and-duration',
      prompt: 'A new package needs two configurations at 5 h each plus 2 h of setup. The assigned role has 4 productive h per day. What working duration follows if the work is serial and ready?',
      choices: ['2 working days', '2.5 working days', '3 working days'],
      correct: 2,
      explanation: 'Add setup before dividing. (2 + 2 × 5) h / (4 h/day) = 3 working days.',
    },
  ],
};

export const scheduleAssessment = {
  id: 'check-schedule-and-capacity',
  title: 'Review schedule and capacity',
  questions: [
    {
      id: 'pert-weighted',
      lessonId: 'three-point-estimates-and-pert',
      prompt: 'For optimistic, most likely and pessimistic durations of 2, 3 and 10 working days, what classical PERT mean should Birch test in its schedule?',
      choices: ['3 working days', '4 working days', '5 working days'],
      correct: 1,
      explanation: 'Weight the most likely duration four times. The mean is (2 + 4 × 3 + 10)/6 = 4 working days.',
    },
    {
      id: 'join-driver',
      lessonId: 'critical-path-and-float',
      prompt: 'F starts after both D and E. With D and E tied at day 8, D alone finishes one day earlier. What happens to F?',
      choices: ['It starts one day earlier', 'It starts one day later', 'It still starts on day 8'],
      correct: 2,
      explanation: 'F still waits for E at the later handoff. Shortening both driving paths could change the join.',
    },
    {
      id: 'free-float',
      lessonId: 'critical-path-and-float',
      prompt: 'In the baseline, C ends on day 5, E starts on day 5 and can start one day later without delaying F. Which float values describe C?',
      choices: ['0 days free, 1 day total', '1 day free, 1 day total', '1 day free, 2 days total'],
      correct: 0,
      explanation: 'E begins immediately after C, so C has zero free float. The branch has one day of shared total float before it delays sign-off.',
    },
    {
      id: 'feasible-forecast',
      lessonId: 'level-capacity-and-reforecast',
      prompt: 'B runs from day 2 to 6. B and C each require 4 h/day of a role with 4 h/day total. If only C can move, which candidate first removes overlap?',
      choices: ['Start C on day 3, finish sign-off on day 12', 'Start C on day 5, finish sign-off on day 14', 'Start C on day 6, finish sign-off on day 15'],
      correct: 2,
      explanation: 'Starting C at B’s finish leaves one role booking per day. C and E then end at days 9 and 11, so F and G add four days to reach day 15.',
    },
  ],
};

export const statusAssessment = {
  id: 'check-status-and-cost',
  title: 'Review schedule status and cost',
  questions: [
    {
      id: 'status-cutoff',
      lessonId: 'status-a-baseline',
      prompt: 'At day 6, C has one working day remaining, E takes two more, and D will finish day 8. What date should Birch put in the current forecast for start of F?',
      choices: ['Day 7', 'Day 8', 'Day 9'],
      correct: 2,
      explanation: 'C finishes day 7. E finishes day 9. The current forecast follows the later of D and E.',
    },
    {
      id: 'credit-at-cutoff',
      lessonId: 'measure-earned-value',
      prompt: 'A, B and C were planned to earn €4k, €12k and €8k by day 6. Only A and B qualify and the incurred cost is €20k. What is the earned value?',
      choices: ['€16k', '€20k', '€24k'],
      correct: 0,
      explanation: 'Earned value is the budget for the two accepted activities. €20k is AC and €24k is PV.',
    },
    {
      id: 'forecast-basis',
      lessonId: 'forecast-cost-to-complete',
      prompt: 'At day 6, AC is €20k, the owner’s estimate of remaining work is €31k and BAC is €50k. What is the bottom-up EAC?',
      choices: ['€31k', '€51k', '€62.5k'],
      correct: 1,
      explanation: 'Add AC and the remaining estimate, €20k + €31k = €51k. €62.5k is the alternative assuming CPI 0.8 persists.',
    },
  ],
};

export const releaseAssessment = {
  id: 'check-release-and-recovery',
  title: 'Review release and recovery',
  questions: [
    {
      id: 'choose-approach',
      lessonId: 'choose-a-delivery-approach',
      prompt: 'The trial window is hard to move and operators are still evaluating the export layout. Which control suits each?',
      choices: [
        'Book the trial predictively and inspect the export in short cycles',
        'Revise the trial booking every cycle and freeze the export at first draft',
        'Freeze both the trial window and the export layout before feedback',
      ],
      correct: 0,
      explanation: 'The witness and station need a predictable booking. Short export demonstrations reduce design uncertainty within that interface and date.',
    },
    {
      id: 'matched-release',
      lessonId: 'build-a-release-gate',
      prompt: 'The operator has a passing result for firmware v1, but the deployed configuration uses v2. What is the next gate action?',
      choices: [
        'Approve v2 because its trial slot has already been used',
        'Hold v2 and request evidence that applies to its changes',
        'Approve v2 based on the predecessor’s successful handoff',
      ],
      correct: 1,
      explanation: 'The approval needs evidence matched to the installed version. Assess the change to determine which checks must be repeated.',
    },
    {
      id: 'action-trigger',
      lessonId: 'manage-risk-and-plan-recovery',
      prompt: 'What evidence should trigger the request to book parallel qualification?',
      choices: [
        'A favourable status report for the firmware workstream',
        'A preliminary claim that extra help may be available',
        'Confirmation of the second station and operator for day 7–8',
      ],
      correct: 2,
      explanation: 'The specific capacity enables the saved day. Also confirm trial bookings, scope and sponsor approval before executing the plan.',
    },
  ],
};

export const capstone = {
  id: 'birch-delivery-decision',
  title: 'Birch delivery decision',
  description: 'Use the day-6 records to recommend a feasible pilot recovery. The scored checks cover evidence and calculations. Use the criteria to review your decision brief.',
  task: `Prepare a dated decision brief for the Birch sponsor with enough evidence for another engineer to reproduce it.

1. **Attach the scope and logic.** Use the seven activity IDs from the [worked forward schedule](#course/technical-project-management/build-a-dependency-schedule). Link the expected 1,440 records, three reference checkpoints within 0.5 K and signed handoff to the responsible packages. Include the exclusion for remote alerts. State the common working calendar and zero-lag links. Use C at 3 working days for the approved day-12 baseline. In the [schedule lab](#course/technical-project-management/critical-path-and-float) also test C at 4 working days and identify every driver.
2. **Show the capacity check.** Use the [bench lab](#course/technical-project-management/level-capacity-and-reforecast) with 4 h/day for both competing builds and 4 h/day total availability. Record the overloaded intervals for the initial dates. Record C’s first feasible start when B stays in place and state the resulting sign-off. Day-6 records below instead come from the original 8 h/day plan.
3. **Show day-6 status.** Use the [status ledger](#course/technical-project-management/status-a-baseline) and [cost forecast](#course/technical-project-management/forecast-cost-to-complete). A and B were accepted on days 2 and 6. C started day 2, needs one additional working day after the cutoff and has yet to qualify for credit. A, B and C had budgets of €4k, €12k and €8k and incurred costs of €4k, €13k and €3k. The original BAC is €50k. Forecast remaining cost for C–G is €5k, €6k, €6k, €10k and €4k. Compute PV, EV, AC, SV, CV, SPI, CPI and the bottom-up EAC. Trace the dependencies to the current G finish and report variance against the approved finish.
4. **Recommend a decision.** Recompute the finish and EAC for a second station and prequalified operator that cut E from two days to one for an extra €2k. The sponsor requires sign-off by day 12 and has a €54k ceiling. Confirm the resource by day 7 and the day-8 trial window before committing. Use the [readiness packet](#course/technical-project-management/build-a-release-gate) to name who confirms capacity, who clears entry to the trial, who signs its results, who signs site acceptance and who authorises expenditure and receives the handoff. Treat day 13 at €51k as the uncompressed forecast conditional on a day-9 trial slot and unchanged remaining costs. If either recovery confirmation fails, show what must be rebooked and how a later slot or added rebooking cost changes the decision.`,
  criteria: [
    'A schedule witness names all predecessors and shows the controlling baseline path and the two paths at a tie. The capacity witness shows the exposed shared-role constraint and its effect on sign-off.',
    'The day-6 ledger records the cutoff, acceptance rule and PV, EV and AC with common units. The report gives both variances and indices, explains what they measure and traces the slip using current dates.',
    'The brief compares the two EAC and finish pairs with the €54k and day-12 limits. Both qualification checks and the authorised release criteria remain in the recovery.',
    'The brief names the evidence owners, approval roles, versioned receipts and confirmation deadlines. It tests the day-9 fallback booking and quotes any cost change before treating the forecast as available. It keeps the approved baseline visible.',
  ],
  questions: [
    {
      id: 'finish-tie',
      lessonId: 'critical-path-and-float',
      prompt: 'When C is 4 working days, how many Birch paths drive the day-12 finish?',
      choices: ['One, through D', 'One, through E', 'Two, through D and E'],
      correct: 2,
      explanation: 'Both paths reach the start of F on day 8. Each path shares A, F and G.',
    },
    {
      id: 'cutoff-evidence',
      lessonId: 'measure-earned-value',
      prompt: 'Which day-6 indices follow from the accepted scope and incurred costs?',
      choices: ['SPI 0.667 and CPI 0.800', 'SPI 0.800 and CPI 0.667', 'SPI 0.833 and CPI 1.250'],
      correct: 0,
      explanation: 'At day 6 EV is €16k. Divide it by PV €24k for SPI and by AC €20k for CPI.',
    },
    {
      id: 'recovery-feasibility',
      lessonId: 'manage-risk-and-plan-recovery',
      prompt: 'What should the sponsor expect if the parallel qualification option and the day-8 window are confirmed?',
      choices: ['Day 12 at €51k', 'Day 12 at €53k', 'Day 13 at €53k'],
      correct: 1,
      explanation: 'D and E both finish on day 8, and F and G take four more days. EAC rises from €51k to €53k. The agreed release gates still apply.',
    },
    {
      id: 'release-evidence',
      lessonId: 'build-a-release-gate',
      prompt: 'The capacity and cost conditions hold, but one configuration lacks a signed qualification record. What is the trial decision?',
      choices: ['Use the available record to accept both configurations', 'Approve the trial because the recovery budget is authorised', 'Hold the trial until both records apply to the setup'],
      correct: 2,
      explanation: 'The recovery saves time through parallel work. Both signed checks remain trial inputs, and the trial lead confirms the evidence before starting.',
    },
  ],
};
