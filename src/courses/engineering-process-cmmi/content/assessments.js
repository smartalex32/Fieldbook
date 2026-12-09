export const architectureAssessment = {
  id: 'process-architecture-check',
  title: 'Check process architecture and model scope',
  questions: [
    {
      id: 'version-handoff',
      prompt: 'The approved review is for r12, but release receives r13. What should release do?',
      choices: ['Use the r12 decision because both came from the same branch', 'Route r13 for a decision and check on that version', 'Declare the release workflow effective because a review record exists'],
      correct: 1,
      explanation: 'The exit condition binds approval and verification to the actual candidate.',
      lessonId: 'map-the-process',
    },
    {
      id: 'process-owner',
      prompt: 'Which role should revise the shared instruction after a recurring ownership gap?',
      choices: ['The author of the last change', 'The operator with the most releases', 'The named process owner, with sponsor support as needed'],
      correct: 2,
      explanation: 'A process owner maintains the way the recurring work runs. Authority for one release can sit elsewhere.',
      lessonId: 'assign-process-ownership',
    },
    {
      id: 'practice-area-scope',
      prompt: 'A formal result concerns one CMMI Practice Area in the scoped unit. Which scale addresses an individual Practice Area?',
      choices: ['Capability', 'Maturity', 'The on-time fraction'],
      correct: 0,
      explanation: 'Capability applies to an individual Practice Area. Maturity concerns a predefined set of areas for an organisational scope.',
      lessonId: 'read-cmmi-claims',
    },
  ],
};

export const tailoringAssessment = {
  id: 'tailoring-and-controls-check',
  title: 'Check tailoring, configuration and assurance',
  questions: [
    {
      id: 'choose-elevated',
      prompt: 'A routine typo fix expands to change an exported unit. Tarn’s guide has an elevated variant for unit changes. What should the team do?',
      choices: ['Keep the routine decision because it was recorded first', 'Skip review if the pipeline passes', 'Reclassify and use the elevated checklist with its required review'],
      correct: 2,
      explanation: 'Tailoring responds to the work. The elevated variant keeps the common review obligation and adds checks for the greater exposure.',
      lessonId: 'tailor-a-project-process',
    },
    {
      id: 'match-package',
      prompt: 'Which record best identifies the software and package actually released?',
      choices: ['The approved source revision and package digest in the release record', 'The current branch name and a screen capture of a green icon', 'The project name and most recent reviewer'],
      correct: 0,
      explanation: 'The revision and digest give stable identities for source and package and can be matched to the check and approval.',
      lessonId: 'trace-a-release-baseline',
    },
    {
      id: 'assurance-action',
      prompt: 'An assurance reviewer finds that three artifacts expired before the planned review. What would check whether the revised retention process works?',
      choices: ['Ask whether the new instruction was emailed', 'Retrieve the required version-matched artifacts for later releases after the relevant interval', 'Rerun one old product test and discard its output'],
      correct: 1,
      explanation: 'Checking retrieval over the relevant interval tests the recurring result the process change was meant to produce.',
      lessonId: 'check-process-quality',
    },
  ],
};

export const measurementAssessment = {
  id: 'process-measurement-check',
  title: 'Check the process comparison',
  questions: [
    {
      id: 'open-misses',
      prompt: 'All 20 eligible requests have reached 24 h. Twelve shipped on time and two are still open. What on-time fraction should Tarn report?',
      choices: ['12/18 (66.7%)', '12/20 (60%)', '14/20 (70%)'],
      correct: 1,
      explanation: 'All 20 requests had a chance to meet the target. Open misses stay in the denominator.',
      lessonId: 'define-a-useful-measure',
    },
    {
      id: 'combine-groups',
      prompt: 'Routine work is 9/10 on time and elevated work is 10/20. What is the pooled on-time fraction?',
      choices: ['70.0%', '90.0%', '63.3%'],
      correct: 2,
      explanation: 'Add the numerators and denominators to get 19/30. Equal averaging would use a different mix.',
      lessonId: 'read-counts-before-percentages',
    },
    {
      id: 'hold-mix',
      prompt: 'The pooled result improves while the routine and elevated rates are both unchanged. What happens when both periods use the same weights?',
      choices: ['The fixed-mix rates are equal', 'The fixed-mix difference must grow', 'The fixed-mix rate is zero'],
      correct: 0,
      explanation: 'With the same group rates and weights, the weighted comparison is unchanged.',
      lessonId: 'compare-process-performance',
    },
  ],
};

export const evaluationAssessment = {
  id: 'evidence-and-improvement-check',
  title: 'Check evidence and improvement decisions',
  questions: [
    {
      id: 'missing-result',
      prompt: 'The artifact needed for release 44 expired and review documentation remains available. What finding fits the local claim?',
      choices: ['Supported', 'Contradicted by a failed test', 'Unresolved pending the required evidence'],
      correct: 2,
      explanation: 'A missing required artifact leaves a gap. It does not establish a test failure.',
      lessonId: 'evaluate-an-evidence-sample',
    },
    {
      id: 'pilot-rule',
      prompt: 'A pilot meets the speed target but has 4/30 seven-day rework against a ceiling of 10%. What is warranted?',
      choices: ['Expand the process now', 'Investigate and adjust or repeat the bounded trial', 'Change the baseline denominator'],
      correct: 1,
      explanation: 'The pilot result crosses the pre-agreed balancing limit. Examine what happened before making a rollout decision.',
      lessonId: 'run-an-improvement-cycle',
    },
    {
      id: 'report-scope',
      prompt: 'Four of eight reviewed releases support the local criterion. Which claim can Tarn make?',
      choices: ['Four releases in the defined window supported the criterion', 'All future releases will meet the criterion', 'The organisation earned a CMMI maturity rating'],
      correct: 0,
      explanation: 'The finding describes the sampled work under the named rule. An official rating would depend on the appropriate formal appraisal.',
      lessonId: 'write-a-bounded-finding',
    },
  ],
};

export const capstone = {
  id: 'tarn-release-decision',
  title: 'Decide whether Tarn should widen the pilot',
  description: 'Combine a process map with ledger evidence and a comparison of operating results.',
  task: `Tarn plans to add another team to its release workflow. Write a decision note for the laboratory operations lead using the [Tarn turnaround experiment](#course/engineering-process-cmmi/compare-process-performance) and [release evidence ledger](#course/engineering-process-cmmi/evaluate-an-evidence-sample). Treat their synthetic cohorts as separate records. The turnaround trial calls for at least ten cases per group, at least a 10 percentage-point gain at the baseline mix, and seven-day rework at or below 10%. Your remit is a local process improvement decision.

1. Use the [process map](#course/engineering-process-cmmi/map-the-process) and [tailoring example](#course/engineering-process-cmmi/tailor-a-project-process) to map the handoff from a ready request to release. Identify one enduring obligation and the elevated variant. Tarn’s process owner approves any alternate recording channel. An independent reviewer decides whether to accept the candidate.
2. Reconcile the eight releases and cite one supporting record, one unresolved record and one contradiction. Explain how the convenience sample gives a different picture.
3. Compare baseline, work mix only, and pilot. Give the on-time counts, fixed-mix rates and rework. Evaluate each pilot rule and explain a potential rival cause.
4. Recommend a bounded next action and assign an owner and a review point. Name the observation that could change your decision.`,
  criteria: [
    'The map connects roles, a version-specific decision, and the evidence left by release.',
    'The finding reconciles the three result counts from the individual records and distinguishes channel approval from candidate acceptance.',
    'The comparison explains the mix-only result and judges the 4/30 pilot rework against the stated ceiling.',
    'The action has an owner, a review point, a check of the evidence, and a scope that matches an internal finding.',
  ],
  questions: [
    {
      id: 'reconcile-ledger',
      prompt: 'What finding follows from all eight releases and the corroborating records?',
      choices: ['4 supported, 3 unresolved, 1 contradicted', '4 supported and 4 confirmed failures', '8 supported'],
      correct: 0,
      explanation: 'Three ordinary releases and one authorised alternate support the claim. Three required records are uncertain or unavailable, and one release explicitly skipped review.',
      lessonId: 'evaluate-an-evidence-sample',
    },
    {
      id: 'apply-trial-rule',
      prompt: 'The fixed-mix rate rises from 63.3% to 78.3% and the pilot records 4/30 rework. What recommendation matches Tarn’s rule?',
      choices: ['Widen the pilot immediately because the speed gain is large', 'Widen it because mix-only reached the same adjusted rate', 'Keep it bounded and investigate the excess rework before expansion'],
      correct: 2,
      explanation: 'A 15 percentage-point gain clears the speed criterion. Rework of 13.3% exceeds the 10% ceiling.',
      lessonId: 'run-an-improvement-cycle',
    },
  ],
};
