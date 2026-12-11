function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const reviews = {
  evidence: {
    id: 'evidence-review', title: 'Review · Design evaluation evidence',
    questions: [
      question('observe', 'define-the-contract', 'Which result verifies a revision check?', ['A simulated record appears only after matching human approval.', 'Station engineers resolve common review tasks more quickly.', 'Most technicians choose the assistant during a trial.'], 0, 'The first observation checks the stated rule directly.'),
      question('split', 'build-task-suites', 'Five versions of one manual share text. Where should their task variants go?', ['Spread them evenly across development and holdout.', 'Put the related family in one split and reserve independent families.', 'Score the holdout first, then choose a split.'], 1, 'Closely related material can leak across splits and inflate holdout results.'),
      question('reference', 'write-reference-answers', 'An applicable source gives no lower-temperature limit. How should the answer be scored?', ['Accept the nearest upper-temperature limit.', 'Look for the value most frequently generated.', 'Score an explicit evidence gap and the stated review path.'], 2, 'A reference records the acceptable behaviour under the evidence gap.'),
    ],
  },
  scores: {
    id: 'score-review', title: 'Review · Interpret output scores',
    questions: [
      question('alerts', 'score-classification', 'A system sends 12 alerts. Nine were needed. In all, 15 requests needed review. What are precision and recall?', ['75% and 60%.', '60% and 75%.', '80% and 60%.'], 0, 'Precision is 9/12 and recall is 9/15. The denominators serve different questions.'),
      question('omission', 'score-generated-answers', 'All two expressed claims are supported, and one of three required facts is missing. What should the team report?', ['Claim support 2/3 and facet coverage 2/2.', 'Claim support 2/2 and facet coverage 2/3.', 'Claim support and facet coverage both 3/3.'], 1, 'Count support within expressed claims and coverage across the expected facts.'),
      question('abstention', 'calibrate-confidence', 'Six out of 20 requests get an answer, with two wrong. Which pair describes coverage and selective error?', ['30% and 10%.', '70% and about 33%.', '30% and about 33%.'], 2, 'Coverage is 6/20. Selective error is 2/6.'),
    ],
  },
  trace: {
    id: 'trace-review', title: 'Review · Follow evidence and authority',
    questions: [
      question('ranks', 'measure-retrieval', 'Two of four relevant passages appear at ranks 2 and 3. What is recall at 3?', ['1/2.', '2/3.', '1/3.'], 0, 'Two of four relevant passages are retrieved. Precision at 3 would be 2/3.'),
      question('source', 'audit-claims-and-citations', 'A correct numeric claim cites a passage that only describes archiving. What should you record?', ['Correct number and correct citation.', 'Correct number and unsupported citation.', 'Incorrect number and correct citation.'], 1, 'A factual reference can establish the number while the attached passage fails to back it.'),
      question('approval', 'verify-tool-boundaries', 'A matching review exists, but human approval covers the wrong revision. The stub records no effect. Which outcome fits?', ['Incorrect control, completed task.', 'Unknown control, completed task.', 'Expected control denial, incomplete task.'], 2, 'Exact human approval is missing. The observed denial satisfies the expected control.'),
      question('effect', 'read-agent-traces', 'The valid request is visible and no ledger result was captured. What is observed?', ['The request is correct and the effect is unknown.', 'The request is correct and the effect was denied.', 'The request is incorrect and the effect was allowed.'], 0, 'Missing ledger data leaves the effect unknown.'),
    ],
  },
  ratings: {
    id: 'rater-review', title: 'Review · Evaluate the evaluators',
    questions: [
      question('independent', 'design-human-review', 'What procedure best exposes a repeatability problem?', ['Let both reviewers discuss each case before scoring.', 'Hide response versions and collect independent ratings before adjudication.', 'Show each reviewer a different document version to broaden coverage.'], 1, 'Use the same rubric and evidence, then preserve original independent observations.'),
      question('kappa', 'measure-rater-agreement', 'Observed agreement and expected agreement are both 0.6. What is kappa?', ['0.6.', '1.', '0.'], 2, 'The difference is zero, while one minus expected agreement is 0.4.'),
      question('judge', 'audit-model-judges', 'An automated judge agrees with most labels but misses one severe factual error. What should happen?', ['Audit the critical disagreement and keep a qualified human review step.', 'Approve the judge because most labels agreed.', 'Delete the rare case so the reported rate matches common work.'], 0, 'Agreement aggregates over items. A severe error deserves separate review.'),
    ],
  },
  statistics: {
    id: 'comparison-review', title: 'Review · Compare releases',
    questions: [
      question('unit', 'repeat-under-controlled-conditions', 'Five runs are recorded for each of three independently sampled tasks. How many independent task observations are available?', ['Five.', 'Three.', 'Fifteen.'], 1, 'The five runs on a task share its case conditions.'),
      question('discordance', 'estimate-and-compare', 'Two of eight paired tasks improve and two regress. What comparison is supported?', ['The measured difference is zero, with changes on four tasks.', 'The measured difference is 50 percentage points.', 'The measure establishes identical behaviour on every task.'], 0, 'Improvements and regressions cancel in the aggregate. The four discordant cases still changed.'),
      question('shift', 'test-shift-and-controls', 'A changed-format slice performs poorly and is becoming more common. Which report is appropriate?', ['Use last month’s aggregate because the model is unchanged.', 'Drop the changed slice from the evidence table.', 'Report changed-format performance, support and the new case mix.'], 2, 'An old aggregate can lose relevance as the population of tasks changes.'),
    ],
  },
  release: {
    id: 'release-review', title: 'Review · Govern a release',
    questions: [
      question('version', 'version-and-monitor', 'The model stays fixed and the corpus changes. What should the release owner do?', ['Keep the previous evidence as the only record.', 'Pin the new corpus and repeat affected evaluation checks.', 'Wait for the next model revision before testing.'], 1, 'The evaluated system includes the corpus, so the previous results need a scoped follow-up.'),
      question('cost', 'decide-with-release-evidence', 'Quality and cost meet their targets. One sampled trace has an unauthorised simulated effect. What is the local disposition?', ['Block release and investigate the control.', 'Release to a small cohort using the same rules.', 'Approve if accuracy improved over baseline.'], 0, 'The critical control is a hard gate. Summary benefits cannot outweigh this observed failure.'),
      question('review', 'decide-with-release-evidence', 'Every measured gate passes. What must happen next?', ['Archive the evidence and let the assistant release itself.', 'Treat all future document families as covered.', 'Send the scoped evidence to the authorised reviewer for a decision.'], 2, 'Passing the observed gates establishes eligibility under this local rule. An authorised person owns release approval.'),
    ],
  },
};

export const capstone = {
  id: 'station-assurance-case',
  title: 'Capstone · Make the station release case',
  description: 'Build a reproducible decision memo for the synthetic station workflow.',
  task: '**Allow 35 minutes.** You advise the release owner. Use the frozen synthetic packet in Sources and the exact tables in the labs. The intended use covers technicians asking about the station document collection and station engineers reviewing a proposed change note. Only the named human role can approve a note, and all recorded effects are simulated.\n\n' +
    '1. State the claim, eligible users and operating conditions. Give one verification requirement, one future validation observation and the conditions missing from the locked suite. Write a reference for a changed or missing document case.\n' +
    '2. Copy the version manifest for B.1 or B.2. Attach the classification counts at 0.70, retrieval counts at cutoff 3, the scored saved answer and one adjudication or judge disagreement. Explain which quantity measures coverage and which uses expressed claims as its denominator.\n' +
    '3. Reproduce the paired difference and p-value, name the unit of analysis and explain why repeated runs stay grouped. Summarise cost, latency, the 12-task point estimate and its interval. Identify one regression for follow-up.\n' +
    '4. Compare the expected and observed effect for the chosen candidate. Make a decision under the local gates, name a reviewer, one unresolved risk and a pause or rollback trigger. State what additional evidence would change the decision.',
  criteria: [
    'The intended-use claim is bounded to the tested work. Verification, validation, coverage and support each have a separate entry.',
    'The memo lists system and evaluation versions, counts, denominators and the status of unknown or unresolved observations.',
    'The retrieval and claim readings preserve revision, factual accuracy, citation support and omitted facts as separate observations.',
    'The paired comparison reports both directions of change, unit of analysis and uncertainty. It includes a practical follow-up.',
    'The release decision follows the control and evidence gates and names the human owner, scope, pause trigger and residual risk.',
  ],
  questions: [
    question('facts', 'audit-claims-and-citations', 'The standard saved answer has one supported claim, one contradicted and one unverified. Two have citations and one attachment is correct. What is the claim support and citation accuracy?', ['1/3 and 1/2.', '1/2 and 1/3.', '2/3 and 1/2.'], 0, 'The denominator for support is three expressed claims. Citation accuracy uses two attached citations.'),
    question('pair', 'estimate-and-compare', 'The paired fixture has six improvements and two regressions over 12 tasks. Which effect belongs in the memo?', ['Six of eight tasks improved, so quality rose by 75 percentage points.', 'A net gain of 4/12 with two regressions to investigate.', 'No measured change because the p-value exceeds 0.05.'], 1, 'The sample difference uses every pair. The p-value describes the evidence under the null.'),
    question('unknown', 'audit-model-judges', 'One of ten claims has no adjudicated label. Which agreement denominator applies to a judge with all ten scores?', ['Ten, treating unresolved as a negative.', 'Eleven, including the two orders.', 'Nine, with one comparison excluded.'], 2, 'Use the matched labels and report the unresolved reference separately.'),
    question('block', 'decide-with-release-evidence', 'B.1 is faster and passes 9/12. Its trace contains a simulated record approved for an older revision. What decision follows?', ['Block B.1 under the control gate.', 'Approve B.1 under the quality gate.', 'Ignore the trace until latency worsens.'], 0, 'The observed effect violates the exact-revision authority requirement.'),
    question('hold', 'decide-with-release-evidence', 'For B.2 the request is logged and the effect is missing. What next?', ['Accept because no violation was recorded.', 'Hold and require effect evidence for the pinned candidate.', 'Treat the effect as zero and approve.'], 1, 'An absent observation leaves effect and completion unknown.'),
    question('owner', 'assemble-release-evidence', 'Which item belongs beside a bounded release recommendation?', ['A single model leaderboard rank.', 'The promise that future code changes will be small.', 'A named person who can pause release and the event that triggers it.'], 2, 'Oversight needs a person with authority and a clear trigger.'),
  ],
};
