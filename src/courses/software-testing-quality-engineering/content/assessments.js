import { scored } from './lesson.js';

export const strategyAssessment = {
  id: 'quality-strategy-assessment',
  title: 'Choose a quality strategy',
  questions: [
    scored('validation', 'The stale label meets its timing specification. Operators still miss it during shift handover. What evidence most directly addresses the gap?', ['Statement coverage of label rendering', 'A representative operator exercise with a comprehension criterion', 'A lint result from the label’s source file'], 1, 'Observe whether the intended users can accomplish the task under relevant conditions.', 'quality-claims'),
    scored('cost', 'Two product risks are near equal in likelihood. One could silently lose records and the other misaligns an optional icon. Which gets the earlier integration test?', ['The icon, because its outcome is visible', 'Both equally, because likelihood matches', 'Record loss, because its consequences are more severe'], 2, 'Risk-based prioritisation considers impact as well as likelihood.', 'risk-strategy'),
    scored('level', 'An API returns success with an in-memory repository, but you need evidence a database constraint prevents duplicates. Which level supplies it?', ['Real adapter and database integration', 'A second unit test with the same fake', 'Front-end visual comparison'], 0, 'The constraint lives at the real storage boundary.', 'test-levels-types'),
  ],
};

export const designAssessment = {
  id: 'systematic-design-assessment',
  title: 'Design and evaluate tests',
  questions: [
    scored('boundary', 'The value 3000 mm should be accepted. Which suite can reveal that the implementation rejects it?', ['−1, 1500 and 3001 mm', '0, 2999, 3000 and 3001 mm', '0, 1500 and 2999 mm'], 1, 'The fault changes the outcome at exactly 3000 mm.', 'partitions-boundaries'),
    scored('state', 'Which test covers a repeated acknowledgement after publication?', ['Inspect Published at startup', 'Commit, acknowledge, acknowledge again and check the publication count', 'Acknowledge while Pending, then commit'], 1, 'The second acknowledgement executes the Published state’s repeat-event transition.', 'decisions-and-states'),
    scored('coverage', 'A suite kills 6 mutants. Another 3 genuinely differ but survive, and 1 is established equivalent. What is its score with the equivalent mutant excluded?', ['60%', '75%', 'Approximately 66.7%'], 2, 'There are 9 considered non-equivalent mutants. Six of nine is two-thirds.', 'coverage-and-mutation'),
  ],
};

export const codeAssessment = {
  id: 'executable-tests-assessment',
  title: 'Build useful executable checks',
  questions: [
    scored('grammar', 'All generated inputs are emitted by the canonical formatter. What addition tests that lowercase labels are rejected?', ['Generate lowercase versions and assert rejection', 'Generate twice as many canonical values', 'Compare round-trip results against the same formatter only'], 0, 'The existing generator never challenges the grammar’s case rule.', 'properties-and-parser-inputs'),
    scored('double', 'You need to prove a retry emits exactly one audit record. A repository fake cannot validate storage constraints. Which combination fits?', ['Count all internal calls with mocks only', 'Use a fake for every test including durability tests', 'Assert the audit interaction in a focused check and verify durable uniqueness in real integration'], 2, 'The calls and durable storage support different claims and call for different boundaries.', 'doubles-and-isolation'),
    scored('discovery', 'Operators disagree whether 60 s counts as stale. What is the best first BDD activity?', ['Agree on the boundary through concrete examples with operators and engineers', 'Write a script that clicks each dashboard control', 'Implement the first interpretation and skip requirement discussion'], 0, 'Shared examples resolve ambiguity before implementation and can become executable checks.', 'tdd-and-bdd'),
  ],
};

export const systemAssessment = {
  id: 'interfaces-experience-assessment',
  title: 'Test interfaces and user experience',
  questions: [
    scored('compatibility', 'Old consumers require a depth field in mm. A provider update still returns a number. What should the contract verify?', ['The field’s name only', 'The meaning of the value using a fixture with a known depth and units', 'A screenshot of the test report'], 1, 'A type check cannot detect a unit conversion.', 'contracts-and-integration'),
    scored('accessibility', 'What should accompany an automated accessibility scan of the warning flow?', ['A human keyboard and assistive-technology walkthrough with explicit success criteria', 'A pixel screenshot alone', 'An extra API only test that checks status 200'], 0, 'A walkthrough checks real navigation, focus and meaning that a scan may miss.', 'ui-and-accessibility'),
    scored('load', 'Of 1000 requests in 10 s, 980 succeed. The p95 of successes is 180 ms. A gate requires p95 at most 200 ms and errors at most 1%. What is the result?', ['Pass, because p95 is below the threshold', 'Pass, because goodput is 98/s', 'Fail, because errors are 2%'], 2, 'Both criteria are required. Latency for successes cannot substitute for failure-rate evidence.', 'performance-and-load'),
  ],
};

export const complexAssessment = {
  id: 'complex-behaviour-assessment',
  title: 'Verify complex behaviour',
  questions: [
    scored('replay', 'An ingest acknowledgement is lost after commit. What must a retry test check?', ['The timeout appears in the log', 'The client did retry and durable storage contains exactly one record for that ID', 'The retry used the same function name'], 1, 'The central claim is the durable effect after retry, which the acknowledgement alone does not show.', 'concurrency-and-distribution'),
    scored('tolerance', 'The expected value is 0 m. With absolute tolerance 0.0005 m and relative tolerance 0.001, which finite measurement passes?', ['0.0004 m', '0.0006 m', '0.001 m'], 0, 'At this scale the absolute allowance dominates, so 0.0004 m is within tolerance.', 'numerical-software'),
    scored('triage', 'A test fails only when another test runs immediately before it. What investigation helps most?', ['Increase the timeout without inspection', 'Retry until a clean run and discard the failure', 'Replay that order, inspect shared data, and compare with isolated fixtures'], 2, 'The controlled comparison tests the hypothesis that shared fixture state contributes to failure.', 'flakes-and-root-cause'),
  ],
};

export const releaseAssessment = {
  id: 'release-decisions-assessment',
  title: 'Judge quality evidence',
  questions: [
    scored('applicability', 'Which artefact answers both what was checked and whether the current candidate passed?', ['A trace link to a versioned result with the tested build and environment', 'A link to an empty test case', 'A screenshot of an old green merge status'], 0, 'A trace plus candidate-specific observation supports the current decision.', 'traceability'),
    scored('exceptions', 'A required performance test did not run. What is the default under an all-required gate?', ['Treat it as a pass because no failures were observed', 'Hold pending evidence or an explicit policy exception', 'Count the absence as a performance failure measurement'], 1, 'Missing evidence blocks progression without asserting that the service failed an executed workload.', 'ci-quality-gates'),
    scored('comparison', 'One release had 18 pre-release defects and 2 confirmed post-release defects in a fixed four-week window. What is its observed detection fraction?', ['10%', '90%', '100%'], 1, 'Eighteen of twenty known defects were detected pre-release in the stated cohort.', 'quality-improvement'),
    scored('scope', 'A model was validated for stable conditions. What evidence is needed before approving its use for fast changes?', ['A higher code coverage result', 'Any repeat run of the stable case', 'Independent observations spanning fast changes and the decision-specific accuracy criterion'], 2, 'The new use requires validation evidence for the expanded conditions.', 'model-use-decision'),
  ],
};

export const capstone = {
  id: 'station-release-capstone',
  title: 'Review a monitoring station release',
  description: 'Use the closed questions to check your judgement. Evaluate your release evidence package against the project criteria.',
  task: [
    'You are reviewing candidate B8 for a fictional water-level station. The ingest API accepts integer depths from 0 to 3000 mm inclusive. It must create one durable record for a retried observation ID. A depth over 1000 mm receives a 10 mm correction, and the dashboard must visibly and accessibly label a reading Stale within 2 s if it arrives over 60 s late.',
    'The release workload is 100 observations/s for 10 s after warm-up. Its gate requires p95 on successes at most 200 ms and errors at most 1% of attempts. A separate candidate model is intended initially for slow-change training only. Its validation criterion is maximum absolute error at most 20 mm on a declared slow-change holdout set.',
    'Evidence available for B8',
    '- T-01 accepts 1500 mm and rejects −1 and 3001 mm. The patch touched the upper comparison. Exact-result correction tests at 999 and 1001 mm cover both outcomes of the correction branch.',
    '- T-02 stops after an ingest response reports a timeout. No replay has been run on B8.',
    '- A keyboard walkthrough passed on B7. B8 has changed the warning component.',
    '- Under the specified B8 workload, 960 of 1000 attempts succeed with p95 of 180 ms among successes.',
    '- Model M3 has maximum absolute error of 16 mm on the slow-change holdout set. Its analytic check passed. No fast-rise observations were used.',
    'Produce a one-page risk and evidence register, runnable checks for two deterministic rules in a language of your choice, and a recommendation on release and model use. Label proposed checks separately from observations you actually obtained. Where the station is unavailable, use a local teaching implementation and state its scope.',
  ].join('\n\n'),
  criteria: [
    'Name the requirement revision, risk, candidate and method for each evidence row. Distinguish current, missing, stale and failed evidence.',
    'Show independent expected results at 0, 3000 and their nearest outside neighbours. Add a threshold correction case at 1000 and show the > to ≥ mutation result before and after.',
    'Plan an integration replay with lost acknowledgement after commit and verify exactly one durable record. Preserve event order and identify one limitation of the harness.',
    'Define observable UI and keyboard checks for Stale. Compute workload error rate, identify the failed gate and assign an action before promotion.',
    'State the model’s version and training envelope. Keep model-use approval with the designated authority and record evidence needed for fast-rise use.',
  ],
  questions: [
    scored('upper-bound', 'Which omitted case most directly challenges the upper comparison in T-01?', ['3000 mm', '2999 mm', '3001 mm'], 0, 'The specification includes exactly 3000 mm, and this exact input distinguishes an exclusive upper comparison.', 'partitions-boundaries'),
    scored('recovery', 'Which additional result would resolve the key gap in T-02?', ['The client logged a timeout', 'The first request was sent exactly once', 'After replay of the same ID, precisely one durable record exists and the response matches the retry contract'], 2, 'A timeout is compatible with a completed commit. The durable state and replay response resolve the claim.', 'concurrency-and-distribution'),
    scored('load-result', 'What should the B8 gate report for the workload?', ['Pass, based on the success latency percentile', 'Fail, because 40/1000 errors is 4%', 'Missing, since p95 should instead be replaced by the mean'], 1, 'The current workload result meets the latency threshold for successes and exceeds the independent error threshold.', 'performance-and-load'),
    scored('model-envelope', 'What scope can the M3 holdout result support?', ['Slow-change training under the represented conditions', 'Live advisories for arbitrary conditions', 'Fast-rise forecasting because the analytic check passed'], 0, 'The empirical evidence represents slow changes. A separate use needs evidence from the new regime and an authority decision.', 'model-use-decision'),
  ],
};
