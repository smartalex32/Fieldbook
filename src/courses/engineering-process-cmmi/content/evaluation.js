import { sources } from './sources.js';

export const evaluationLessons = [
  {
    id: 'start-with-an-evidence-claim',
    figureAfter: 'Turn a broad assertion into a checkable claim', conceptFigures: { 'Look for records that agree': 'records-agree' },
    intuition: '“I always lock the door” is hard to check. “I locked the door last night at eleven, and the neighbour saw me” is not. The second sentence tells you whom to ask.',
    title: 'Start with an evidence claim',
    summary: 'State the claim, which cases it covers, and which records would support it.',
    intro: true,
    minutes: 4,
    prerequisites: ['check-process-quality'],
    concepts: [
      {
        title: 'Turn a broad assertion into a checkable claim',
        text: '“Tarn reviews its changes” can mean many things. The head of engineering asks a sharper question. Which of the eight releases in this period have an independent decision made in time? Which of them have an automated check that names the released revision and can still be opened?\n\nThe list from which you choose cases is the **sample frame**. Tarn can start from the complete list of releases in the period.',
      },
      {
        title: 'Look for records that agree',
        text: 'The list gives the number of the release. The review record names a revision and a decision. The record of the automated check names the revision it ran on. Records from different parts of the work that support the same claim are called **corroboration**.\n\nA missing record may leave the question open. A trustworthy record that says “the check was skipped” is different. It is evidence against the claim.',
      },
    ],
    questions: [],
    sources: [sources.improvement, sources.configuration, sources.quality],
  },
  {
    id: 'evaluate-an-evidence-sample',
    figureAfter: 'Keep missing and contrary evidence separate', conceptFigures: { 'Set the claim and the evidence rule': 'before-the-release', 'Describe the selection and its blind spots': 'the-easy-four' },
    title: 'Evaluate an evidence sample',
    summary: 'Classify each release from inspectable records, then report what the selection and the available evidence permit.',
    minutes: 17,
    prerequisites: ['start-with-an-evidence-claim', 'trace-a-release-baseline', 'read-cmmi-claims'],
    lab: 'release-evidence',
    labPrompt: 'Start with Sample and Index only. Switch the evidence view to Records, then change the selection to All 8. Find the expired artifact, the documented skip and the one supported exception. Try Elevated to see how the narrower scope changes the finding.',
    labModelNote: 'This is a fixed local evidence exercise. A supported release satisfies the classroom rule for this sample. Each status describes evidence about a release in the selected sample.',
    intuition: 'The team first offers four easy-to-find cases. The release index contains eight. Work through the other cases before deciding whether the first four support a wider claim.',
    concepts: [
      {
        title: 'Set the claim and the evidence rule',
        text: 'For each release Tarn wants two things. A qualified, independent reviewer accepted this revision before the release. An automated check passed on the same revision, and its result can still be opened.\n\nIf the review took place outside the usual tool, that other channel must also have been approved first. The evaluator looks at the reviewer, the revision and the times, and then at the approval of the channel.',
      },
      {
        title: 'Keep missing and contrary evidence separate',
        text: 'Use three findings. **Supported** means that the records needed are there and agree. **Unresolved** means that something is missing, out of date or unclear. **Contradicted** means that a trustworthy record shows that the rule was broken.\n\nA signed note that the review was skipped contradicts the claim. So does a signed rejection of this revision. A check result that the system has deleted leaves the claim unresolved, because nobody can say what it showed.\n\nWhen two records conflict, write down what is uncertain. Look for a third one from another part of the work, such as a release log or the reviewer’s own copy.',
      },
      {
        title: 'Describe the selection and its blind spots',
        text: 'A **convenience sample** takes the cases that are easiest to get. Tarn’s first four releases were chosen that way, and tidy records are often easy to find for a reason.\n\nAll eight releases describe the period better. The elevated releases alone answer a narrower question about the riskier work. In a larger study, choose projects, variants, periods and exceptions on purpose, and say how you did it. None of these choices describes the whole organisation by itself.',
      },
    ],
    examples: [{
      title: 'Reconcile the eight releases',
      text: 'With the linked records open, releases 41, 46 and 48 support the standard route. Release 43 supports the exception route because E-43 authorises the channel and the reviewer accepts r43. The passing check also matches r43. Each record predates release. \n\nRelease 42 points to an earlier pipeline, release 44’s artifact expired, and release 47 has an exception request but no confirmed approval. Those three remain unresolved. Release 45 has a signed note that review was skipped and is contradicted.\n\nReport four supported, three unresolved, and one contradicted within the eight releases.',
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
    conceptFigures: { 'Choose a problem worth testing': ['ordinary-weeks', 'one-reviewer-queue'], 'Make an adopted change usable': 'guide-in-force' },
    lab: 'waiting-drift',
    labPrompt: 'The lab opens with a slow drift that adds 6 hours by week 24. Read in which week the chart first notices it. Change the drift to a sudden jump of the same size. Then choose Nothing and see how much the weeks still move. Finally look for a drift that the chart does not notice at all.',
    labModelNote: 'The weekly scatter is a fixed, invented list. The usual range assumes that the first twelve weeks were a steady period. The rule about eight weeks in a row is one common choice among several.',
    title: 'Run an improvement cycle',
    summary: 'Test a specific process change and decide whether to keep, revise, or withdraw it.',
    minutes: 16,
    prerequisites: ['compare-process-performance', 'evaluate-an-evidence-sample'],
    figureAfter: 'Put a decision at the end of the cycle',
    intuition: 'The team proposes a reviewer backup after a late release. A retention problem also made a record disappear. These failures may need different experiments.',
    concepts: [
      {
        title: 'Choose a problem worth testing',
        text: 'First ask whether anything has changed. Waiting times go up and down every week, even when nobody does anything differently. A **control chart** shows the usual range. Take a steady period, find the average and add a limit on each side. For single weekly values the limits lie 2.66 times the average week-to-week step above and below the average. A week outside the limits is worth a question. So are eight weeks in a row on the same side of the average.\n\nThen look for a likely cause. Tarn reads the times and finds that elevated requests sometimes wait for the only qualified reviewer. That is a hypothesis, not a finding. Asking the reviewer can test it. If most of the wait is really for test equipment, a second reviewer will change little.',
      },
      {
        title: 'Put a decision at the end of the cycle',
        text: '**Plan–do–check–act** is a cycle for improving work. Plan a small trial with an owner, a comparison, a measure and a rule for deciding. Do the trial, and note where it did not go to plan. Check the result, the balancing measure and the records. Act on what you learnt: keep the change, alter it or drop it. Write down why.\n\nMany teams hold a **retrospective**, a regular meeting about how the last stretch of work went. It is a good source of problems and ideas for the next cycle.',
      },
      {
        title: 'Make an adopted change usable',
        text: 'A change that works has to reach everybody. Put it into the shared guide, give the guide a new version and a starting date, teach it and check that the teams can find it. Keep the old version, because earlier work has to be judged by the rules of its time.\n\nA change to a tool needs an owner as well. For example, check that the link in the release template really opens the evidence, and that it does so for the people who will need it later.',
      },
    ],
    examples: [{
      title: 'A small reviewer coverage pilot',
      text: 'Tarn adds a qualified backup for one participating release team. Before the trial, the process owner specifies at least 10 eligible cases per group, a fixed-mix on-time gain of at least 10 percentage points, and seven-day rework at or below 10%. Both groups use the same start of the clock, similar work and the full seven days of follow-up.\n\nThe synthetic pilot gains 15 percentage points, five points above the threshold, and records 4/30, or 13.3%, rework. Investigate the four cases and repeat or revise the pilot before broadening it. The cut-offs are Tarn’s trial decisions, and the small cohorts give only descriptive evidence.',
    }],
    questions: [
      { prompt: 'The backup reviewer pilot ran during a week with unusually simple elevated changes. Which design change would help separate reviewer coverage from the type of elevated work?', answer: 'Compare cases with similar elevated complexity under the original and backup routes, for example using a comparable team or a planned alternating rollout where feasible. Record workload and availability so the comparison can be interpreted.' },
      { prompt: 'The original run recorded 3/30 rework and the pilot records 4/30. Tarn’s trial rule permits at most 10%. Does the pilot meet the rule?', answer: 'No. The allowed count at 30 cases is three. Four is 13.3%. Tarn should investigate and revise or repeat the pilot before expanding it.' },
    ],
    sources: [sources.chart, sources.runs, sources.improvement, sources.quality],
  },
  {
    id: 'write-a-bounded-finding',
    figureAfter: 'Write what the evidence supports', conceptFigures: { 'Make the next decision possible': 'who-by-when', 'Use terms that match the result': 'how-far-it-reaches' },
    title: 'Write a bounded finding',
    summary: 'Write a finding with a criterion, evidence, scope, uncertainty, action and owner.',
    minutes: 13,
    prerequisites: ['run-an-improvement-cycle', 'read-cmmi-claims'],
    intuition: 'A department head asks whether all project teams should adopt the pilot. Give them the decision and enough evidence to revisit it later.',
    concepts: [
      {
        title: 'Write what the evidence supports',
        text: 'Give the scope and the rule before the result. Say what was looked at and when, and how the cases were chosen. Say which records supported the finding, which were missing and which spoke against it.\n\nReport speed and rework as two separate results, each with its definition. For the pilot, compare the rework with the time of the review, the days with a backup and the difficulty of the cases. The next group of requests can then show whether the rework belongs to the pilot or to the kind of work.',
      },
      {
        title: 'Make the next decision possible',
        text: 'For each action give the person, the date and something that will show that it is finished.\n\nA small repair can go ahead while a larger question is still open. For example, one person can test how to recover deleted evidence while the process owner repeats the pilot with the backup reviewer.',
      },
      {
        title: 'Use terms that match the result',
        text: 'A local review like this one can guide decisions and prepare for a formal one. It is not the formal one. Keep words such as “Benchmark Appraisal rating” for results of the official method.\n\nHere, “supported in the sample” is the right wording. Say as well what nobody knows yet about later releases and about the rest of the organisation.',
      },
    ],
    examples: [{
      title: 'A next step for Tarn',
      text: 'For Tarn releases 41–48, we required version-matched independent acceptance and a retrievable passing check, both before release. Four releases supported the criterion, including one authorised substitute, three were unresolved, and one had a documented skip.\n\nWe recommend retaining the pilot in a bounded trial while the configuration owner traces the missing artifacts and the process owner investigates the skip and rework cases before the next rollout decision.\n\nReview the following complete cohort using the same rule and record which actions changed the result.',
    }],
    questions: [
      { prompt: 'A draft finding says “Tarn passed its process assessment.” What sentence conveys the demonstrated result?', answer: '“Four of releases 41–48 support Tarn’s local release criterion, three are unresolved and one is contradicted.” Include how the eight were identified and the criterion in the surrounding finding.' },
      { prompt: 'What close-out evidence would support an action to fix retention for upcoming releases?', answer: 'A reviewer retrieves the required artifacts for a defined set of later releases using the recorded identifiers, verifies each against the corresponding revision, and documents the check after enough time to exercise retention.' },
    ],
    sources: [sources.improvement, sources.quality, sources.method, sources.appraisals],
  },
];
