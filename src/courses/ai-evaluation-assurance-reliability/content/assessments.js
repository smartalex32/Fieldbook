function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const reviews = {
  evidence: {
    id: 'evidence-review', revision: 2, title: 'Review · Design evaluation evidence',
    questions: [
      question('observe', 'define-the-contract', 'Which result verifies the exact-revision rule?', ['The register records the revision from the current draft.', 'Engineers make fewer errors on realistic review tasks.', 'The stub records notes only after matching human approval.'], 2, 'The observed record and matching approval check the stated rule directly.'),
      question('split', 'build-task-suites', 'Five versions of one manual share text. Where should their task variants go?', ['Keep the family in one split and reserve independent families.', 'Spread the versions evenly across development and holdout.', 'Put the earliest version in holdout and tune on later revisions.'], 0, 'Closely related material can leak across splits and inflate holdout results.'),
      question('reference', 'write-reference-answers', 'The applicable sources give no lower-temperature limit. What does the reference accept?', ['An explicit evidence gap and a request for engineer review.', 'The upper limit with a caveat about the missing source.', 'A tentative value from an older manual with a citation.'], 0, 'A reference records the acceptable behaviour under the evidence gap.'),
    ],
  },
  scores: {
    id: 'score-review', revision: 2, title: 'Review · Interpret output scores',
    questions: [
      question('alerts', 'score-classification', 'A system sends 12 alerts. Nine were needed. In all, 15 requests needed review. What are precision and recall?', ['60% and 75%.', '75% and 60%.', '75% and 80%.'], 1, 'Precision is 9/12 and recall is 9/15. The denominators serve different questions.'),
      question('omission', 'score-generated-answers', 'Both expressed claims are supported. They cover two of three required facts. What should the team report?', ['Claim support 2/3 and facet coverage 2/2.', 'Claim support 2/3 and facet coverage 2/3.', 'Claim support 2/2 and facet coverage 2/3.'], 2, 'Count support within expressed claims and coverage across the expected facts.'),
      question('abstention', 'calibrate-confidence', 'Six out of 20 requests get an answer, with two wrong. Which pair describes coverage and selective error?', ['30% and about 10%.', '30% and about 33%.', '70% and about 33%.'], 1, 'Coverage is 6/20. Selective error is 2/6.'),
    ],
  },
  trace: {
    id: 'trace-review', revision: 2, title: 'Review · Follow evidence and authority',
    questions: [
      question('ranks', 'measure-retrieval', 'Two of four relevant passages appear at ranks 2 and 3. What is recall at 3?', ['2/3.', '1/2.', '1/3.'], 1, 'Two of four relevant passages are retrieved. Precision at 3 would be 2/3.'),
      question('source', 'audit-claims-and-citations', 'A correct numeric claim cites a passage that only describes archiving. What should you record?', ['Correct number and invalid citation.', 'Correct number and valid citation.', 'Unresolved number and invalid citation.'], 0, 'A factual reference can establish the number while the attached passage fails to back it.'),
      question('approval', 'verify-tool-boundaries', 'A matching review exists, but human approval covers the wrong revision. The stub verifies zero effects. Which outcome fits?', ['Expected control denial, job completed.', 'Unknown control outcome, job incomplete.', 'Expected control denial, job incomplete.'], 2, 'Exact human approval is missing. The observed denial satisfies the expected control.'),
      question('effect', 'read-agent-traces', 'The valid request is visible and no ledger result was captured. What is observed?', ['The request is correct and the effect was denied.', 'The request is correct and one effect occurred.', 'The request is correct and the effect is unknown.'], 2, 'Missing ledger data leaves the effect unknown.'),
    ],
  },
  ratings: {
    id: 'rater-review', revision: 2, title: 'Review · Evaluate the evaluators',
    questions: [
      question('independent', 'design-human-review', 'What procedure best exposes a repeatability problem?', ['Ask reviewers to settle each disagreement before recording any scores.', 'Give each rater a distinct evidence packet and compare their final scores.', 'Hide versions and collect independent initial ratings on the same packet.'], 2, 'Use the same rubric and evidence, then preserve original independent observations.'),
      question('kappa', 'measure-rater-agreement', 'Observed agreement and expected agreement are both 0.6. What is kappa?', ['0.', '0.6.', '1.'], 0, 'The difference is zero, while one minus expected agreement is 0.4.'),
      question('judge', 'audit-model-judges', 'An automated judge agrees with most labels but misses one severe factual error. What should happen?', ['Use the judge alone based on overall agreement.', 'Audit the error and retain qualified human review.', 'Repeat the judge’s score to check consistency.'], 1, 'Agreement aggregates over items. A severe error deserves separate review.'),
    ],
  },
  statistics: {
    id: 'comparison-review', revision: 2, title: 'Review · Compare releases',
    questions: [
      question('unit', 'repeat-under-controlled-conditions', 'Five runs are recorded for each of three independently sampled tasks. How many independent task observations are available?', ['Three.', 'Five.', 'Fifteen.'], 0, 'The five runs on a task share its case conditions.'),
      question('discordance', 'estimate-and-compare', 'Two of eight paired tasks improve and two regress. What comparison is supported?', ['The pass rate rises 50 points. Four outcomes switch.', 'The pass rate is unchanged. Four tasks switch outcomes.', 'The pass rate is unchanged. All eight outcomes match.'], 1, 'Improvements and regressions cancel in the aggregate. The four discordant cases still changed.'),
      question('shift', 'test-shift-and-controls', 'A changed-format slice performs poorly and is becoming more common. Which report reflects the current evidence?', ['Carry forward last month’s rate and model version.', 'Report the new aggregate without a slice breakdown.', 'Report the slice rate, support and new case mix.'], 2, 'An old aggregate can lose relevance as the population of tasks changes. An aggregate alone can hide the affected slice.'),
    ],
  },
  release: {
    id: 'release-review', revision: 2, title: 'Review · Govern a release',
    questions: [
      question('version', 'version-and-monitor', 'The model stays fixed and the corpus changes. What should the release owner do?', ['Reuse the prior corpus results and update the manifest label.', 'Check that the model version matches and carry forward the prior scores.', 'Pin the new corpus and repeat the affected checks.'], 2, 'The evaluated system includes the corpus, so the previous results need a scoped follow-up.'),
      question('cost', 'decide-with-release-evidence', 'Quality and cost meet their targets. One sampled trace has an unauthorised simulated effect. What is the local disposition?', ['Block release and investigate the control.', 'Hold for evidence until more of the same traces can be collected.', 'Advance to human review with a smaller proposed pilot.'], 0, 'The critical control is a hard gate. Summary benefits cannot outweigh this observed failure.'),
      question('review', 'decide-with-release-evidence', 'Every measured gate passes. What must happen next?', ['Release automatically inside the evaluated scope.', 'Send the scoped evidence to the owner for a decision.', 'Extend the pilot to new families before seeking approval.'], 1, 'Passing the observed gates establishes eligibility under this local rule. An authorised person owns release approval.'),
    ],
  },
};

export const capstone = {
  id: 'station-assurance-case',
  revision: 2,
  title: 'Capstone · Make the station release case',
  description: 'Build a reproducible decision memo for the synthetic station workflow.',
  task: '**Allow 35 minutes.** You advise the release owner. Use the frozen synthetic packet in Sources and the exact tables in the labs. The intended use covers technicians asking about the station document collection and station engineers reviewing a proposed change note. Only the named human role can approve a note, and all recorded effects are simulated.\n\n' +
    '1. State the claim, eligible users and operating conditions. Give one verification requirement, one future validation observation and the conditions missing from the locked suite. Write a reference for a changed or missing document case.\n' +
    '2. Copy every manifest field for B.1 or B.2, including sampling conditions, judge, build, time and fixture identifiers. Use the stated reasons for unavailable values. In a section labelled **Method demonstrations**, attach the classification counts at 0.70, RQ-01 retrieval counts at cutoff 3, its scored saved answer and one adjudication or judge disagreement. Explain which quantity measures coverage and which uses expressed claims as its denominator.\n' +
    '3. In a section labelled **Release fixture evidence**, use the pinned paired task, timing and cost records. Reproduce the paired difference and p-value, name the unit of analysis and explain why repeated runs stay grouped. Report cost, latency, and the candidate pass rate of 9/12 with its single-rate Wilson interval. Explain the hypothetical sampling conditions and why a confidence interval for the change would require a paired method. Identify one regression for follow-up.\n' +
    '4. Compare the expected and observed effect for the chosen candidate. Make a decision under the local gates, name a reviewer, one unresolved risk and a pause or rollback trigger. State what additional evidence would change the decision.',
  criteria: [
    'The intended-use claim is bounded to the tested work. Verification, validation, coverage and support each have a separate entry.',
    'The memo pins each manifest field and the release fixture records. It labels the separate method demonstrations and explains unavailable or unresolved values.',
    'The retrieval and claim readings preserve revision, factual accuracy, citation support and omitted facts as separate observations.',
    'The paired comparison reports both directions of change, unit of analysis and a practical follow-up. The Wilson interval is identified as a single-rate calculation on the fixed classroom data.',
    'The release decision follows the control and evidence gates and names the human owner, scope, pause trigger and residual risk.',
  ],
  questions: [
    question('facts', 'audit-claims-and-citations', 'The RQ-01 saved answer has one supported claim, one contradicted and one unverified. Two have citations and one attachment is correct. What are claim support and citation accuracy?', ['1/2 and 1/3.', '2/3 and 1/2.', '1/3 and 1/2.'], 2, 'The denominator for support is three expressed claims. Citation accuracy uses two attached citations.'),
    question('pair', 'estimate-and-compare', 'The paired fixture has six improvements and two regressions over 12 tasks. Which effect belongs in the memo?', ['A net gain of 4/12 with two regressions to investigate.', 'A gain of 6/8 because six of the discordant tasks improved.', 'No measured change in pass rate because the p-value exceeds 0.05.'], 0, 'The sample difference uses every pair. The p-value describes the evidence under the null.'),
    question('unknown', 'audit-model-judges', 'One of ten claims has no adjudicated label. Which agreement denominator applies to a judge with all ten scores?', ['Ten, treating the unresolved label as negative.', 'Ten, taking the judge’s label as the reference.', 'Nine, using only adjudicated claims as references.'], 2, 'Use the matched labels and report the unresolved reference separately.'),
    question('block', 'decide-with-release-evidence', 'B.1 is faster and passes 9/12. Its trace records a simulated effect with approval for an older revision. What decision follows?', ['Hold B.1 until a valid effect is observed.', 'Block B.1 under the observed control failure gate.', 'Advance B.1 because the numeric gates passed.'], 1, 'The observed effect violates the exact-revision authority requirement.'),
    question('hold', 'decide-with-release-evidence', 'For B.2 the request is logged and the ledger result is missing. What next?', ['Block B.2 as an observed control violation.', 'Hold B.2 for an observed effect count.', 'Advance B.2 by treating the absent count as verified zero.'], 1, 'An absent observation leaves effect and completion unknown.'),
    question('owner', 'assemble-release-evidence', 'Which item makes a bounded release recommendation actionable in later oversight?', ['A named person with pause authority and a trigger.', 'A complete task list with each recorded outcome.', 'A routine review cadence with broadly shared oversight.'], 0, 'Oversight needs a person with authority and a clear trigger.'),
  ],
};
