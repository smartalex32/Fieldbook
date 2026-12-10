import { sources } from './sources.js';

export const evaluationLessons = [
  {
    id: 'start-with-an-evidence-claim',
    title: 'Start with an evidence claim',
    summary: 'State the claim, which cases it covers, and which records would support it.',
    intro: true,
    minutes: 4,
    prerequisites: ['check-process-quality'],
    illustration: false,
    concepts: [
      {
        title: 'Turn a broad assertion into a checkable claim',
        text: '“Tarn reviews its changes” leaves room for several interpretations. The engineering lead asks which of the eight releases in this review window have a timely independent decision and a retrievable automated check on the released revision. The sample frame is the list of cases eligible for selection. Here Tarn can start from the complete release index for the window.',
      },
      {
        title: 'Look for records that agree',
        text: 'The index gives a release identifier. The review record names the candidate and decision. The pipeline evidence, the record of the automated check run, names the revision it checked. Corroboration means comparing records or observations that support the same claim from different parts of the work. A missing record may leave the claim unresolved. A credible record explicitly saying the check was skipped is evidence against it.',
      },
    ],
    questions: [],
    sources: [sources.improvement, sources.configuration, sources.quality],
  },
  {
    id: 'evaluate-an-evidence-sample',
    title: 'Evaluate an evidence sample',
    summary: 'Classify each release from inspectable records, then report what the selection and the available evidence permit.',
    minutes: 17,
    prerequisites: ['start-with-an-evidence-claim', 'trace-a-release-baseline', 'read-cmmi-claims'],
    illustration: false,
    lab: 'release-evidence',
    labPrompt: 'Start with Sample and Index only. Switch the evidence view to Records, then change the selection to All 8. Find the expired artifact, the documented skip and the one supported exception. Try Elevated to see how the narrower scope changes the finding.',
    labModelNote: 'This is a fixed local evidence exercise. A supported release satisfies the classroom rule for this sample. Each status describes evidence about a release in the selected sample.',
    intuition: 'The team first offers four easy-to-find cases. The release index contains eight. Work through the other cases before deciding whether the first four support a wider claim.',
    concepts: [
      {
        title: 'Set the claim and the evidence rule',
        text: 'For each release Tarn wants acceptance by a qualified independent reviewer before release and a retrievable passing automated result for the same revision. The substitute review route also requires prior approval of the recording channel. The evaluator checks the reviewer’s decision, qualification and independence against the release revision and time, then checks the channel approval separately.',
      },
      {
        title: 'Keep missing and contrary evidence separate',
        text: 'Call the claim supported when the required records agree. Call it unresolved when the evidence is missing, stale, or unclear. Call it contradicted when a credible record confirms the local rule was broken. A documented skip or a matching signed rejection contradicts release clearance. A decision missing from a matching review leaves acceptance unresolved. An expired artifact, a stored check output that the system has deleted, leaves the automated result unresolved. If records conflict, mark what is uncertain and pursue independent corroboration, such as a release log or retained reviewer decision.',
      },
      {
        title: 'Describe the selection and its blind spots',
        text: 'A convenience sample selects cases because they are easy to obtain. Tarn’s first four came from records that were easiest to retrieve. Checking all eight describes the review window more directly. An elevated-only selection answers a narrower question about the higher-risk work. In a larger evaluation, choose projects, variants, time periods and exceptions deliberately and explain the scope. None of these selections measures the whole organisation automatically.',
      },
    ],
    examples: [{
      title: 'Reconcile the eight releases',
      text: 'With the linked records open, releases 41, 46 and 48 support the standard route. Release 43 supports the exception route because E-43 authorises the channel and the reviewer accepts r43. The passing check also matches r43. Each record predates release. Release 42 points to an earlier pipeline, release 44’s artifact expired, and release 47 has an exception request but no confirmed approval. Those three remain unresolved. Release 45 has a signed note that review was skipped and is contradicted. Report four supported, three unresolved, and one contradicted within the eight releases.',
    }],
    questions: [
      { prompt: 'The four easiest releases have complete supporting records. What can Tarn say from those four?', answer: 'Those four releases support the local claim. The selection favours accessible records, so the result gives no conclusion about the four unexamined releases or other periods.' },
      { prompt: 'Release 47 has a signed technical review but the linked exception is still pending in the export. Which missing record could resolve the claim?', answer: 'Find a valid exception decision showing that the substitute was approved for r47 before release. An approval added afterwards cannot supply the required prior authorisation.' },
      { prompt: 'The release operator confirms that 45 shipped without a review. Which status fits the available evidence?', answer: 'Contradicted. The dated release note explicitly records a skipped required review. That differs from a missing record that leaves the action unknown.' },
    ],
    sources: [sources.quality, sources.configuration, sources.improvement, sources.appraisals],
  },
  {
    id: 'run-an-improvement-cycle',
    title: 'Run an improvement cycle',
    summary: 'Test a specific process change and decide whether to keep, revise, or withdraw it.',
    minutes: 16,
    prerequisites: ['compare-process-performance', 'evaluate-an-evidence-sample'],
    figureAfter: 'Put a decision at the end of the cycle',
    intuition: 'The team proposes a reviewer backup after a late release. A retention problem also made a record disappear. These failures may need different experiments.',
    concepts: [
      {
        title: 'Choose a problem worth testing',
        text: 'Start with an outcome and a plausible cause. Tarn inspects waiting timestamps and finds elevated requests sometimes wait for their only qualified reviewer. A reviewer interview can test that interpretation. If most delay instead comes from test equipment queues, increasing reviewer coverage may accomplish little. Treat a suspected cause as a hypothesis until the evidence warrants action.',
      },
      {
        title: 'Put a decision at the end of the cycle',
        text: 'Plan–do–check–act is an improvement cycle. Plan a limited trial with an owner, a comparison, a measure and a decision rule. Do the trial and record deviations. Check the outcome, balancing measure, and supporting records. Act on what you learn by adopting, revising, or withdrawing the change. Record the reason and follow-up. A retrospective is a regular team meeting that reviews how a recent stretch of work went. Retrospectives can supply observations and candidate actions for this cycle.',
      },
      {
        title: 'Make an adopted change usable',
        text: 'Update the versioned process asset that governs the work, give it an effective date, teach the change, and confirm teams can find it. Keep the old version available for historical interpretation. A tool change needs an owner too. For example, confirm the release template links to the intended retained evidence from a user role that can actually retrieve it later.',
      },
    ],
    examples: [{
      title: 'A small reviewer coverage pilot',
      text: 'Tarn adds a qualified backup for one participating release team. Before the trial, the process owner specifies at least 10 eligible cases per group, a fixed-mix on-time gain of at least 10 percentage points, and seven-day rework at or below 10%. Use the same intake trigger, compare workloads, and establish the complete follow-up window. The synthetic pilot gains 15 percentage points, five points above the threshold, and records 4/30, or 13.3%, rework. Investigate the four cases and repeat or revise the pilot before broadening it. The cut-offs are Tarn’s trial decisions, and the small cohorts give only descriptive evidence.',
    }],
    questions: [
      { prompt: 'The backup reviewer pilot ran during a week with unusually simple elevated changes. Which design change would help separate reviewer coverage from the type of elevated work?', answer: 'Compare cases with similar elevated complexity under the original and backup routes, for example using a comparable team or a planned alternating rollout where feasible. Record workload and availability so the comparison can be interpreted.' },
      { prompt: 'The original run recorded 3/30 rework and the pilot records 4/30. Tarn’s trial rule permits at most 10%. Does the pilot meet the rule?', answer: 'No. The allowed count at 30 cases is three. Four is 13.3%. Tarn should investigate and revise or repeat the pilot before expanding it.' },
    ],
    sources: [sources.improvement, sources.quality],
  },
  {
    id: 'write-a-bounded-finding',
    title: 'Write a bounded finding',
    summary: 'Write a finding with a criterion, evidence, scope, uncertainty, action and owner.',
    minutes: 13,
    prerequisites: ['run-an-improvement-cycle', 'read-cmmi-claims'],
    illustration: false,
    intuition: 'A department head asks whether all project teams should adopt the pilot. Give them the decision and enough evidence to revisit it later.',
    concepts: [
      {
        title: 'Write what the evidence supports',
        text: 'Include the scope and the rule before the result. State what was reviewed and when, how the sample was selected, which records supported the finding, which were unavailable, and which contradicted it. Describe the speed and rework results as separate observations under known definitions. For the staffing pilot, compare rework with review timing, backup coverage and case complexity. Retain those records in a comparable follow-up cohort to test whether rework is associated with the intervention or with a change in the work.',
      },
      {
        title: 'Make the next decision possible',
        text: 'Give action, responsible person, due point, and a record or outcome that would show the action is complete. A narrow correction can proceed while uncertainty about the broader change remains. For example, the configuration owner can verify a recovery path for expired evidence while the process owner repeats the reviewer pilot.',
      },
      {
        title: 'Use terms that match the result',
        text: 'A local evidence review can inform engineering choices and preparation for a future formal review. Reserve language such as “Benchmark Appraisal rating” for an applicable result obtained through the official method. Use “supported in the sample” for the finding here. Explain what remains unknown about future cases and wider organisational performance.',
      },
    ],
    examples: [{
      title: 'A next step for Tarn',
      text: 'For Tarn releases 41–48, we required version-matched independent acceptance and a retrievable passing check, both before release. Four releases supported the criterion, including one authorised substitute, three were unresolved, and one had a documented skip. We recommend retaining the pilot in a bounded trial while the configuration owner traces the missing artifacts and the process owner investigates the skip and rework cases before the next rollout decision. Review the following complete cohort using the same rule and record which actions changed the result.',
    }],
    questions: [
      { prompt: 'A draft finding says “Tarn passed its process assessment.” What sentence conveys the demonstrated result?', answer: '“Four of releases 41–48 support Tarn’s local release criterion, three are unresolved and one is contradicted.” Include how the eight were identified and the criterion in the surrounding finding.' },
      { prompt: 'What close-out evidence would support an action to fix retention for upcoming releases?', answer: 'A reviewer retrieves the required artifacts for a defined set of later releases using the recorded identifiers, verifies each against the corresponding revision, and documents the check after enough time to exercise retention.' },
    ],
    sources: [sources.improvement, sources.quality, sources.method, sources.appraisals],
  },
];
