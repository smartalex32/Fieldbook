import { item } from './lesson.js';

const check = (id, title, question) => ({ id, title, questions: [question] });
const review = (id, title, questions) => ({ id, title, questions, minutes: 8 });

export const checks = {
  frame: check('discrepancy-check', 'Check the investigation boundary',
    item('statement', 'define-the-discrepancy', 'Which statement defines the Cedar discrepancy?', [
      'The cache probably reused an old result.',
      'The accepted B sample is 31 µg/L and the version 4 report displays 23 µg/L for B.',
      'The software team should use a two-station test.',
    ], 1, 'A comparable expectation and observed output define the discrepancy. A mechanism or proposed test comes later.')),
  clock: check('clock-order-check', 'Check an interval comparison',
    item('overlap', 'bound-event-order', 'With independent possible times [8,16] s and [12,20] s, what order is assured?', [
      'Neither strict ordering is assured.',
      'The first event always precedes the second.',
      'The second event always precedes the first.',
    ], 0, 'There are feasible pairs for both orders and for equal times.')),
  gates: check('gate-check', 'Check a sufficient route',
    item('independent-path', 'build-a-fault-tree', 'In (Q AND R) OR C, which sole active condition satisfies the top event?', [
      'Q', 'R', 'C',
    ], 2, 'C is an independent sufficient input of the OR gate.')),
  replay: check('replay-check', 'Check what a software replay establishes',
    item('matched', 'isolate-a-software-change', 'The same parser and source inputs produce the expected result after the key gains a station field. What does this support?', [
      'The parser’s entire implementation is correct.',
      'The key change repairs the discrepancy in that replay.',
      'Every report from earlier days was wrong.',
    ], 1, 'The input and parser were held constant in the stated comparison. Its finding applies to the reproduced case.')),
  effect: check('effectiveness-check', 'Check follow-up exposure',
    item('sample', 'test-action-effectiveness', 'A follow-up window shows zero failures in 180 matched runs. The criterion requires at least 1,200 matched runs and no more than 1% failures. What applies?', [
      'Observed rate is within the ceiling and exposure is still insufficient.',
      'The sample verifies effectiveness because no failures appeared.',
      'A sample with no failures has no computable observed rate.',
    ], 0, 'The observed rate is 0/180. The minimum sample size remains unmet.')),
};

export const reviews = {
  framing: review('framing-review', 'Review problem definition and preservation', [
    item('scope', 'define-the-discrepancy', 'Eight selected alarm cases include two confirmed wrong reports. What belongs in the first summary?', [
      'One quarter of all reports are wrong.',
      'The two wrong reports prove the detector covers all cases.',
      'Two of eight investigated alarm cases differ from their references.',
    ], 2, 'Describe the sample selection and examined denominator before extrapolating.'),
    item('restart', 'contain-and-preserve', 'A restart is needed to recover promptly, and a volatile cache snapshot could be relevant. What should responders record?', [
      'The snapshot or the reason it was unavailable, plus the recovery version and time.',
      'Only the recovery time, since restored output proves the mechanism.',
      'Only the original failure, since later changes are irrelevant to investigation.',
    ], 0, 'A recovery step can remove important evidence. Document preserved state and gaps alongside the response.'),
  ]),
  evidence: review('evidence-review', 'Review evidence, time and controls', [
    item('coverage', 'preserve-evidence', 'An event is absent from logs while one producer’s collection was paused. What has the team established?', [
      'The event occurred before the pause.',
      'The retained logs have a coverage gap.',
      'The event was prevented.',
    ], 1, 'Missing collection blocks an inference from silence. Seek a corroborating record.'),
    item('touch', 'bound-event-order', 'Event A can occur at 10–14 s and B at 14–18 s. What statement follows?', [
      'A is strictly earlier.',
      'Both orders are possible.',
      'A cannot be later, and the times may coincide.',
    ], 2, 'The closest endpoints meet. Equality prevents a claim of strict precedence.'),
    item('control', 'compare-with-a-baseline', 'Which comparison best isolates a release change?', [
      'Run old and new releases on the same retained inputs and configuration.',
      'Compare old night logs with new daytime logs under unknown demands.',
      'Compare two new releases on different fixtures.',
    ], 0, 'Hold the plausible competing drivers fixed and verify that both runs used the declared setup.'),
  ]),
  hypotheses: review('hypothesis-review', 'Review hypotheses and causal links', [
    item('why', 'use-five-whys', 'A why chain reaches two plausible contributors at its third question. How should the investigator proceed?', [
      'Retain both and seek observations for each link.',
      'Keep the contributor that makes the chain exactly five steps.',
      'Count the paths as two independent proven causes.',
    ], 0, 'The method organizes enquiry. Each proposed link needs its own support.'),
    item('fish', 'build-a-fishbone', 'What interpretation follows from a fishbone branch with six candidate conditions?', [
      'Its share of all candidates is a likelihood estimate.',
      'It provides six leads, with evidence strength assessed separately.',
      'Every candidate in that branch is necessary.',
    ], 1, 'The diagram groups possibilities. Candidate counts do not encode probability or logical necessity.'),
    item('common', 'draw-a-causal-graph', 'A drill both raises traffic and activates tracing. Delays increase. What test would isolate the tracing effect?', [
      'Compare delayed and prompt requests across different drill loads.',
      'Draw a direct tracing-to-delay edge and count incident mentions.',
      'Compare tracing settings at the same controlled workload.',
    ], 2, 'Fix traffic, which is a competing path from the drill to delay.'),
  ]),
  logic: review('fault-logic-review', 'Review fault logic and barriers', [
    item('gate', 'build-a-fault-tree', 'When is the top event of an ordinary inclusive OR gate false?', [
      'Whenever two inputs are true.',
      'When its first input is false, regardless of others.',
      'When every input is false.',
    ], 2, 'At least one active input suffices.'),
    item('shared', 'find-minimal-sets', 'What are the minimal sets for (A OR C) AND (B OR C) when repeated C names one shared event?', [
      '{A, B} and {C}', '{A, C} and {B, C}', '{A}, {B} and {C}',
    ], 0, 'C activates both gates. With C false, both A and B are required.'),
    item('detection', 'identify-failed-barriers', 'Which detector can catch the Cedar defect in the two-station fixture?', [
      'A gate that checks there are two report rows.',
      'A station-value check using independent accepted source samples.',
      'A second reader retrieving the same values through the same cache.',
    ], 1, 'The independent check can compare identity and value without sharing the defective lookup.'),
  ]),
  discrimination: review('discriminator-review', 'Review discriminating tests and software replay', [
    item('predict', 'design-a-discriminator', 'Both proposed mechanisms predict the same observed output in the planned experiment. What would improve discrimination?', [
      'Choose a stage or intervention where their predictions diverge.',
      'Repeat the identical comparison until one mechanism is selected.',
      'Use the result to reject the less popular mechanism.',
    ], 0, 'A test must yield different expected outcomes to distinguish these accounts.'),
    item('order', 'isolate-a-software-change', 'With a day-only key, whichever station requests first fills the cache. A has 23 and B has 31. What should a B-first replay return?', [
      'A=23 and B=31', 'A=23 and B=23', 'A=31 and B=31',
    ], 2, 'Both requests share a key. B’s value fills the entry before A reads.'),
  ]),
  cases: review('technical-cases-review', 'Review evidence across technical systems', [
    item('units', 'trace-a-simulation-discrepancy', 'At 25 mm/s for 4 s, what displacement should the SI output report?', [
      '0.025 m', '0.10 m', '100 m',
    ], 1, 'Convert velocity to 0.025 m/s and multiply by 4 s.'),
    item('cohort', 'compare-performance-cohorts', 'The old build has means 40 and 80 ms by cohort. The new build has 44 and 84 ms. Which standardized change follows at an equal mix?', [
      '60 to 64 ms', '72 to 52 ms', '84 to 80 ms',
    ], 0, 'At equal weights, the two means are (40 + 80)/2 and (44 + 84)/2.'),
    item('inventory', 'diagnose-a-stalled-service', 'A queue starts at five jobs, accepts 40 and completes zero with no other exits. What backlog should the ledger show?', [
      '5 jobs', '35 jobs', '45 jobs',
    ], 2, 'Beginning work plus 40 arrivals less no completions yields 45.'),
  ]),
  actions: review('effectiveness-review', 'Review corrective action and follow-up', [
    item('action', 'choose-a-corrective-action', 'Which action targets the reproduced Cedar mechanism?', [
      'Change the key to include date and station identity.',
      'Raise the output counter’s display refresh rate.',
      'Add operators to the weekly meeting.',
    ], 0, 'The additional key field separates station entries for the same date.'),
    item('difference', 'test-action-effectiveness', 'The observed failure rate changes from 2% to 0.5%. What is the absolute reduction?', [
      '0.5 percentage points', '1.5 percentage points', '75 percentage points',
    ], 1, 'Subtract the two percentages. The relative decrease is 75%, which is a different measure.'),
    item('reopen', 'write-the-investigation-record', 'Which evidence directly warrants reopening a tested mechanism claim?', [
      'A review date shifts by a week.',
      'The code archive grows with unrelated documentation.',
      'A comparable controlled replay contradicts the claimed intervention effect.',
    ], 2, 'A comparable counterexample directly challenges the causal account.'),
  ]),
};

export const capstone = {
  id: 'cedar-investigation', title: 'Investigate the Cedar report discrepancy',
  description: 'List the records you used. Compare possible causes, propose a fix and say what would convince you the fix worked.', minutes: 55,
  task: `Investigate the Cedar daily report. The report checks row count. Use the synthetic records below, retaining each identifier in your evidence ledger.

| Evidence ID | Recorded observation or run condition |
| --- | --- |
| C14-A and C14-B | Accepted source text 23 and 31 µg/L for stations A and B on the same date. |
| T12, W27 and R31 | Ingress at 12 s, worker lookup at 16 s and report receipt at 31 s, each on an independent clock bounded by ±4 s. |
| RUN-3 | Prior build with parser P3 and station-aware key K2. |
| RUN-4 | Combined build with parser P4 and day-only key K1. The retained A-first report displays A=23 and B=23. |
| RUN-P and RUN-K | Reproduce the parser-only and key-repair comparisons with the same retained source fixture. |

Use the [timeline](#course/root-cause-analysis/bound-event-order) and [replay](#course/root-cause-analysis/isolate-a-software-change). Identify the affected scope, preserve the original observations in a versioned ledger and mark any inferred arrows. Describe a parser prediction and a cache prediction in a repeatable test. Include the corrected-key replay and predict the result of reversing order in the defective version. Separate the faulty mechanism and the failed publication barrier.

Propose an owner and a verification witness for each action. Baseline F0 has 24 failures in 1,200 eligible runs. Compare F1 at matched load with 6/1,200, F2 at matched load with 0/180 and F3 at changed workload with 3/1,200. Require at least 1,200 matched runs and an observed failure rate no higher than 1%. State a reopen rule and an unresolved question. See [Follow-up exposure](#course/root-cause-analysis/test-action-effectiveness).

The scored questions check interpretation of selected evidence. Use the project criteria to review your full ledger, graph and action plan. After completing a draft, reveal the capstone self-review answer in [Write a reviewable causal account and reopen rule](#course/root-cause-analysis/write-the-investigation-record).`,
  criteria: [
    'Define expected and observed behavior, impacted scope, preservation and provenance.',
    'Show clock bounds and evidence-backed or proposed causal links with a traceable distinction.',
    'Use a reproducible comparison with separate predictions and an explained remaining uncertainty.',
    'Tie owned actions to the observed mechanism and the insufficient publication barrier.',
    'Report the comparable follow-up, closure criteria and a concrete condition for reopening.',
  ],
  questions: [
    item('trace', 'isolate-a-software-change', 'Which witness most directly supports cross-station cache reuse?', [
      'A release was deployed before the first wrong report.',
      'The B lookup returns a payload whose provenance identifies station A.',
      'The reported time precision is one second.',
    ], 1, 'The provenance traces the wrong value through the proposed mechanism.'),
    item('compared', 'test-action-effectiveness', 'Which follow-up satisfies the stated classroom closure criteria?', [
      '0/180 matched', '3/1,200 with changed workload', '6/1,200 matched',
    ], 2, 'Only 6/1,200 is comparable, meets the sample minimum and stays within the stated ceiling.'),
    item('boundary', 'write-the-investigation-record', 'What limitation belongs in the capstone account?', [
      'Whether other configurations or earlier days can exhibit the same mechanism is untested in this fixture.',
      'Replacing the key in this fixture proves the entire report system is correct.',
      'A passing row-count check proves the publication gate protects station identity.',
    ], 0, 'The controlled comparisons establish a bounded finding and leave broader coverage open.'),
  ],
};
