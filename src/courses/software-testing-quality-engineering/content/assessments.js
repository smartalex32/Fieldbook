import { scored } from './lesson.js';

export const strategyAssessment = {
  id: 'quality-strategy-assessment',
  title: 'Choose a quality strategy',
  questions: [
    scored('validation', 'The stale label meets its timing specification, but operators miss it at shift handover. Which evidence should the risk-based plan prioritise?', ['An operator exercise with a criterion for recognising stale data', 'A larger set of automated tests for the two-second requirement', 'A review that compares the label text with the approved design'], 0, 'The timing check supplies verification evidence. Operator performance supplies validation evidence for the highest remaining risk.', 'quality-claims'),
    scored('cost', 'Two product risks are near equal in likelihood. One could silently lose records and the other misaligns an optional icon. Which gets the earlier integration test?', ['The icon, because visual evidence is faster to collect', 'Both equally, because their likely frequencies are similar', 'Record loss, because its consequences are more severe'], 2, 'Risk-based prioritisation considers impact as well as likelihood.', 'risk-strategy'),
    scored('level', 'An application programming interface (API) returns success with an in-memory repository, but you need evidence a database constraint prevents duplicates. Which level supplies it?', ['Real adapter and database integration', 'A second unit test with the same fake', 'Front-end visual comparison'], 0, 'The constraint lives at the real storage boundary.', 'test-levels-types'),
  ],
};

export const designAssessment = {
  id: 'systematic-design-assessment',
  title: 'Design and evaluate tests',
  questions: [
    scored('boundary', 'The value 3000 mm should be accepted. Which suite can reveal that the implementation rejects it?', ['−1, 1500 and 3001 mm', '0, 2999, 3000 and 3001 mm', '0, 1500 and 2999 mm'], 1, 'The fault changes the outcome at exactly 3000 mm.', 'partitions-boundaries'),
    scored('state', 'Which sequence checks that repeat publish confirmations leave one publication record?', ['Commit, confirm, then inspect the count before any repeat', 'Commit, confirm, repeat confirmation, then inspect the count', 'Confirm while Pending, commit, then inspect the count'], 1, 'The repeat event must execute in Published, and the count checks its side effect.', 'decisions-and-states'),
    scored('coverage', 'Tests at 999 and 1001 mm reach both branches and assert exact results. Which addition would detect a > to ≥ mutation at the 1000 mm threshold?', ['Sample 998 mm and expect 998 mm', 'Sample 1000 mm and expect any integer', 'Sample 1000 mm and expect 1000 mm'], 2, 'Boundary selection reaches the only changed input. The exact oracle rejects the mutant’s 1010 mm result while branch coverage stays constant.', 'coverage-and-mutation'),
  ],
};

export const codeAssessment = {
  id: 'executable-tests-assessment',
  title: 'Build useful executable checks',
  questions: [
    scored('grammar', 'All generated inputs are emitted by the canonical formatter. What addition tests that lowercase labels are rejected?', ['Generate lowercase versions and assert rejection', 'Generate twice as many canonical values', 'Compare round-trip results against the same formatter only'], 0, 'The existing generator never challenges the grammar’s case rule.', 'properties-and-parser-inputs'),
    scored('double', 'A retry is first described with an operator using a behaviour-driven development example. Which two checks give evidence about the audit interaction and storage?', ['Use a spy for the audit call and run a real repository uniqueness test', 'Use a real repository for both checks and infer the audit from storage', 'Use a recording fake repository and infer restart durability from it'], 0, 'The spy checks the required interaction. A real repository test checks whether storage enforces uniqueness.', 'doubles-and-isolation'),
    scored('discovery', 'Operators disagree whether 60 s counts as stale. What is the best first behaviour-driven development (BDD) activity?', ['Agree on the boundary through concrete examples with operators and engineers', 'Write a script that clicks each dashboard control', 'Implement the first interpretation and skip requirement discussion'], 0, 'Shared examples resolve ambiguity before implementation and can become executable checks.', 'tdd-and-bdd'),
  ],
};

export const systemAssessment = {
  id: 'interfaces-experience-assessment',
  title: 'Test interfaces and user experience',
  questions: [
    scored('compatibility', 'Old consumers require a depth field in mm. A provider update still returns a number. What should the contract verify?', ['The name and numeric type of the returned depth field', 'The depth value and unit for a known physical sample', 'The response status and presence of a depth field'], 1, 'A type check cannot detect a unit conversion.', 'contracts-and-integration'),
    scored('accessibility', 'A provider contract confirms that a stale flag is delivered. What evidence is still needed for a keyboard operator to use the warning?', ['Replay the provider fixture against another version of the service', 'Measure whether the system delivers the warning under peak load', 'Complete the dashboard flow by keyboard and inspect focus and status'], 2, 'The contract establishes delivery. A representative user-interface walkthrough establishes whether the status can be reached and interpreted.', 'ui-and-accessibility'),
    scored('load', 'Of 1000 requests in 10 s, 980 succeed. The p95 of successes is 180 ms. A gate requires p95 at most 200 ms and errors at most 1%. What is the result?', ['Pass, because p95 is below the threshold', 'Pass, because goodput is 98/s', 'Fail, because errors are 2%'], 2, 'Both criteria are required. Latency for successes cannot substitute for failure-rate evidence.', 'performance-and-load'),
  ],
};

export const complexAssessment = {
  id: 'complex-behaviour-assessment',
  title: 'Verify complex behaviour',
  questions: [
    scored('replay', 'An ingest acknowledgement is lost after commit. What must a retry test check?', ['The retry uses the same ID and receives a valid response', 'The retry uses the same ID and leaves one durable record', 'The retry uses a new ID and leaves one additional record'], 1, 'The central claim is the durable effect after retry, which the acknowledgement alone does not show.', 'concurrency-and-distribution'),
    scored('tolerance', 'The expected value is 0 m. With absolute tolerance 0.0005 m and relative tolerance 0.001, which finite measurement passes?', ['0.0004 m', '0.0006 m', '0.001 m'], 0, 'At this scale the absolute allowance dominates, so 0.0004 m is within tolerance.', 'numerical-software'),
    scored('triage', 'A retry integration test fails only after the repository recovery test. Which run best separates a replay defect from leaked test state?', ['Run the two tests in the failing order with both the original and isolated fixtures', 'Run the retry test repeatedly in isolation and report only its most recent result', 'Run the two tests with a longer deadline and preserve their shared fixture'], 0, 'Keep the schedule as the controlled scenario and vary fixture isolation. Then inspect durable state and acknowledgements at the retry boundary.', 'flakes-and-root-cause'),
  ],
};

export const releaseAssessment = {
  id: 'release-decisions-assessment',
  title: 'Judge quality evidence',
  questions: [
    scored('applicability', 'A requirement has a passing report for the prior build. The candidate has a mandatory gate. Which action applies traceability?', ['Link the old report to the new build because the test did not change', 'Link the requirement to a new result or a documented evidence reuse decision', 'Mark the gate as a measured failure and remove the old test link'], 1, 'A release gate needs applicable evidence. Traceability ties the observation and reuse argument to the specific claim and build.', 'traceability'),
    scored('exceptions', 'A required performance test did not run. What is the default under an all-required gate?', ['Treat it as a pass because no failures were observed', 'Hold pending evidence or an explicit policy exception', 'Count the absence as a performance failure measurement'], 1, 'Missing evidence blocks progression without asserting that the service failed an executed workload.', 'ci-quality-gates'),
    scored('comparison', 'One release had 18 pre-release defects and 2 confirmed post-release defects in a fixed four-week window. What is its observed detection fraction?', ['10%', '90%', '100%'], 1, 'Eighteen of twenty known defects were detected pre-release in the stated cohort.', 'quality-improvement'),
    scored('scope', 'A model was validated for stable conditions. What evidence is needed before it is approved for fast changes?', ['Stable-condition repeatability across two calculation step sizes', 'Fast-change test cases generated from the same model', 'Independent fast-change observations and a use-specific error limit'], 2, 'The new use requires independent evidence for the expanded conditions and its own decision criteria.', 'model-use-decision'),
  ],
};

export const capstone = {
  id: 'station-release-capstone',
  title: 'Review a monitoring station release',
  description: 'Use the closed questions to check your judgement. Evaluate your release evidence package against the project criteria.',
  task: [
    'You are reviewing candidate B8 for a fictional water-level station. The ingest application programming interface (API) accepts integer depths from 0 to 3000 mm inclusive. It must create one durable record for a retried observation ID. A depth over 1000 mm receives a 10 mm correction, and the dashboard must visibly and accessibly label a reading Stale within 2 s if it arrives over 60 s late.',
    'The release workload is 100 observations/s for 10 s after warm-up. Its gate requires p95 on successes at most 200 ms and errors at most 1% of attempts. A separate candidate model is intended initially for slow-change training only. Its validation criterion is maximum absolute error at most 20 mm on a declared slow-change holdout set.',
    'Evidence available for B8',
    '- T-01 accepts 1500 mm and rejects −1 and 3001 mm. The patch touched the upper comparison. Exact-result correction tests at 999 and 1001 mm cover both outcomes of the correction branch.',
    '- T-02 stops after an ingest response reports a timeout. No replay has been run on B8.',
    '- A keyboard walkthrough passed on B7. B8 has changed the warning component.',
    '- Under the specified B8 workload, 960 of 1000 attempts succeed within the 10 s window. The other 40 have explicit failure outcomes by window close. The p95 among successes is 180 ms.',
    '- Model M3 has maximum absolute error of 16 mm on the slow-change holdout set. Its analytic check passed. No fast-rise observations were used.',
    'Produce a one-page risk and evidence register, runnable checks for two deterministic rules in a language of your choice, and a recommendation on release and model use. Label proposed checks separately from observations you actually obtained. Where the station is unavailable, use a local teaching implementation and state its scope.',
  ].join('\n\n'),
  criteria: [
    'Name the requirement revision, risk, candidate and method for each evidence row. Distinguish current, missing, stale and failed evidence.',
    'Show independent expected results at 0, 3000 and their nearest outside neighbours. Add a threshold correction case at 1000 and show the > to ≥ mutation result before and after.',
    'Plan an integration replay with lost acknowledgement after commit and verify exactly one durable record. Preserve event order and identify one limitation of the harness.',
    'Define observable user-interface and keyboard checks for Stale. Compute workload error rate, identify the failed gate and assign an action before promotion.',
    'Include the command, runtime version and expected pass and fail outcomes for each check. Mark each item as proposed or actually observed.',
    'State the model’s version and slow-change exercise envelope. Keep model-use approval with the designated authority and record evidence needed for fast-rise use.',
  ],
  questions: [
    scored('upper-bound', 'Which omitted case most directly challenges the upper comparison in T-01?', ['3000 mm', '2999 mm', '3001 mm'], 0, 'The specification includes exactly 3000 mm, and this exact input distinguishes an exclusive upper comparison.', 'partitions-boundaries'),
    scored('recovery', 'Which observation resolves the gap in T-02?', ['Retrying the same ID returns success without a storage query', 'Retrying a new ID returns success and adds one storage row', 'Retrying the same ID gives the required response and leaves one row'], 2, 'A timeout can follow a successful commit. The durable state and replay response resolve the claim.', 'concurrency-and-distribution'),
    scored('load-result', 'What should the B8 gate report for the workload?', ['Pass because latency among successful requests meets its limit', 'Fail because the attempt error fraction exceeds 1%', 'Hold because the evidence comes from the prior candidate'], 1, 'The current workload meets the latency limit for successes and exceeds the independent error limit.', 'performance-and-load'),
    scored('threshold-mutant', 'The correction tests at 999 and 1001 mm pass. Which check kills the equality mutant?', ['Expect 1011 mm at 1001 mm', 'Expect 1000 mm at 1000 mm', 'Expect 999 mm at 999 mm'], 1, 'The mutant adds 10 mm at equality. The requirement leaves the value unchanged there.', 'coverage-and-mutation'),
    scored('stale-accessibility', 'Which result closes the Stale warning evidence gap for B8?', ['A B8 keyboard walkthrough confirms the status and its meaning', 'A B7 keyboard walkthrough confirms the prior design still works', 'A B8 service test confirms that the status field is set to Stale'], 0, 'The current release needs evidence that operators can perceive and use the warning in the dashboard.', 'ui-and-accessibility'),
    scored('model-envelope', 'What scope can the M3 holdout result support?', ['Slow-change training under the represented conditions', 'Live advisories for arbitrary conditions', 'Fast-rise forecasting because the analytic check passed'], 0, 'The empirical evidence represents slow changes. A separate use needs evidence from the new regime and an authority decision.', 'model-use-decision'),
  ],
};
