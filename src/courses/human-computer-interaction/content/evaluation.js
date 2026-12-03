import { lesson } from './lesson.js';

export const evaluation = [
  lesson('usability-testing-metrics', 'Usability testing, SUS and experiments',
    'Plan a formative study and a summative benchmark, and interpret their evidence with its limits.', {
      after: ['wireframing-prototyping-figma', 'alert-prioritization-isa182'],
      outcome: 'Define a neutral operator task, success metric and experiment interpretation.',
      minutes: 25, refs: ['UX-03', 'UX-11', 'UX-12', 'UX-17', 'UX-18', 'UX-32', 'UX-33'],
      lab: 'evaluation', labPrompt: 'Switch between versions. Compare unassisted success, successful-task time and mean SUS. Toggle the time cutoff and see how the acceptance result changes.',
      labModelNote: 'The scripted pilot has four synthetic sessions per version. The results are descriptive. The fixture neither randomises actual operators nor predicts a production effect.',
      concepts: [
        ['Choose the evaluation purpose', 'Formative testing seeks causes of problems so a design can change. Moderate a neutral task and watch where someone hesitates. Think-aloud can explain confusion and can change task timing. Summative testing measures performance on a stable design with a fixed script and success rules. Unmoderated tasks can cover more contexts but need extra care about eligibility, session quality and ambiguous failure. Faulkner found 55–99% of the issues across sampled groups of five in one dataset. Design study size for coverage, precision, and the decision.'],
        ['Define a denominator and an outcome', 'For OS-UX-02, start the clock on task presentation. Successful unassisted completion means saving a correct North 07 stale handoff without prompts. Timely completion adds the 45 s bound. Record attempts, help, wrong-station saves and technical interruptions. Report both success numerator and denominator. Report time among successes alongside the omitted failures. Predefine how timeouts, retries and missing values enter the analysis.'],
        ['Score perceived usability separately', 'The System Usability Scale (SUS) has ten items rated 1 to 5. For each odd-numbered item use response minus 1. For even-numbered items use 5 minus response. Sum and multiply by 2.5, yielding 0 to 100. For 4,2 repeated five times, each contribution is 3 and SUS is 75. A SUS score is a scale score, and completion proportion has its own denominator and interpretation. Administer the instrument consistently after use.'],
        ['Use experiments to estimate effects', 'For an A/B comparison, randomly assign independent operators to prototype A or B where possible. Set an outcome and guardrail such as wrong-station saves, decide sample size and stopping rules before observing results, and keep concurrent changes out. Report a difference with an uncertainty interval. Counterbalance order and use equivalent tasks for within-participant comparisons. Small pilot differences support a hypothesis and can be driven by task mix or chance.'],
      ],
      practice: [['In version B, three of four complete unassisted, but one of the three takes 49 s. What should the report say?', 'Unassisted success is 3/4 and timely success is 2/4 using the 45 s threshold. Describe what happened in the failed and late sessions. A pilot of four gives limited precision.']],
      check: ['Version B has lower median time among successful sessions and fewer successes. What should you report?', ['Both metrics with denominators and the failures', 'Only the median because speed is objective', 'A guaranteed usability gain'], 0, 'Completion and speed describe different outcomes. A fast median can omit all the failed sessions.'],
    }),
  lesson('design-critique-and-iteration', 'Heuristics, walkthroughs and design decisions',
    'Combine inspection, observation and verification into a defensible next design decision.', {
      after: ['usability-testing-metrics'], outcome: 'Write a design decision with evidence, trade-offs, scope and a retest plan.',
      refs: ['UX-04', 'UX-11', 'UX-16', 'UX-26', 'UX-03'],
      illustration: true,
      concepts: [
        ['Inspect from several perspectives', 'Nielsen’s heuristics prompt reviews of system status, familiar language, control and freedom, consistency, error prevention, recognition, efficient use, focused presentation, error recovery and help. Review independently, then merge findings by task and consequence. A cognitive walkthrough takes a specific user and sequence of actions and asks whether they will form the goal, notice the action, associate it with the goal and understand the feedback. Log the evidence supporting each inference.'],
        ['Critique against the decision', 'A critique names the task and compares alternatives using reproducible examples. “The chart is busy” gives little direction. “With four maps open, the top strip hides stale age as soon as a row is selected” gives a condition and impact. Consider a fixed status strip or a station-scoped sidebar. Compare scanability, plot area, focus risk and implementation effort. Separate confirmed observations from hypotheses.'],
        ['Trace evidence and recommend a bounded next step', 'For OS-UX-01, link automated age-boundary cases and manual audit results to the version under review. For OS-UX-02, report participant mix, timely success and common failure mechanisms. A possible finding is that repeated events hide the stale badge under a narrow layout. Prioritise fixes by consequence, frequency and persistence, preserve the requirement and publish a retest condition. The acceptance owner records a decision against agreed evidence and conditions.'],
      ],
      practice: [['A reviewer sees the stale label at 1440 px but the keyboard-focused submit control is covered at 320 px. A pilot also has two late handoffs. Draft a decision.', 'Record the narrow-width focus finding and pilot results with evidence and uncertainty. Fix the covering region, verify the full keyboard flow and freshness cases, then retest the handoff under interruption with representative operators. Give the acceptance owner criteria and remaining risks.']],
      check: ['Which report supports an acceptance decision?', ['“Most testers liked it.”', 'A metric without scenario, denominator or version', 'A versioned record of criterion checks, task results, unresolved findings and a retest decision'], 2, 'Traceable evidence makes the decision’s scope and remaining uncertainty clear.'],
    }),
];
