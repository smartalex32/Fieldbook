import { sources } from './sources.js';

export const tailoringLessons = [
  {
    id: 'fit-the-process-to-the-work',
    figureAfter: 'Two changes, two exposures', conceptFigures: { 'A common rule can leave room for choice': 'same-core-two-lists' },
    intuition: 'You check the front door before you go to the shop. You check the door, the windows, the water and the gas before you go away for a month. The purpose is the same, but the list is longer.',
    title: 'Fit the process to the work',
    summary: 'Keep the purpose of review steady while adapting the amount and kind of review to the change.',
    intro: true,
    minutes: 4,
    prerequisites: ['assign-process-ownership'],
    concepts: [
      {
        title: 'Two changes, two exposures',
        text: 'Tarn receives two changes. One corrects a spelling mistake. The other changes how values are rounded before they are exported.\n\nA spelling mistake is easy to see and easy to correct. A rounding change can quietly alter every report that leaves the laboratory. Somebody other than the author should check both. The rounding change also needs a reviewer who can compare the calculation with a **reference example**, a case with a known right answer.',
      },
      {
        title: 'A common rule can leave room for choice',
        text: '**Tailoring** means adapting a process to the work while keeping the obligations that still apply. Tarn can use a shorter checklist for the spelling change.\n\nSome cases fit none of the allowed choices. They need a separate approval, called an exception. The record should say which route was taken, who approved it where that was needed, and which evidence was kept.',
      },
    ],
    questions: [],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'tailor-a-project-process',
    figureAfter: 'Record a variant before using it', conceptFigures: { 'Use the asset that fits the obligation': 'library-shelf', 'Handle an exception with a time limit': 'exception-in-time', 'Translate the decision into the tool': 'merge-request' },
    title: 'Tailor a project process',
    summary: 'Select a versioned process variant and write a bounded exception when the standard choices do not fit.',
    minutes: 13,
    prerequisites: ['fit-the-process-to-the-work', 'assign-process-ownership'],
    markdown: true,
    intuition: 'Finance wants a wording edit shipped quickly. The lab wants a calculation change shipped safely. Both requests use Tarn’s shared release assets.',
    concepts: [
      {
        title: 'Use the asset that fits the obligation',
        text: 'A **process asset** is something reusable that helps people to carry out a process. Tarn has four kinds. The policy says what must happen: an independent review and an automated check on the released revision. The procedure says who does what. The **Review Guide v3** gives examples and names two allowed checklists. The checklists are ticked off case by case.\n\nA **process asset library** is the place where teams find these things. Each has an owner, a history of versions and a date from which it applies.',
      },
      {
        title: 'Record a variant before using it',
        text: 'A **variant** is an allowed way to carry out the process. Tarn’s routine variant uses a colleague as reviewer and a short checklist. The elevated variant is for changes to a calculation or an exported unit. It needs a reviewer who knows the subject and a reference case.\n\nThe project records the variant, the reason, the version of the guide and the evidence it needs. Look at the choice again when the work changes. A spelling correction that starts to touch an exported unit has become elevated work.',
      },
      {
        title: 'Handle an exception with a time limit',
        text: 'An **exception** is permission to depart from the rule for a stated case. Tarn sometimes allows a signed review outside the usual tool when the tool is down. The review still happens. Only the place where it is recorded changes. Putting the review off until later would be a different decision.\n\nThe approval has to come before the release. It names the revision, the reason, the substitute evidence, the owner and the moment at which the exception ends. It also names the **residual risk**, the risk that remains even with the substitute.',
      },
      {
        title: 'Translate the decision into the tool',
        text: '**Git** is a version control system, a tool that records each saved change to a set of files. A **branch** is a line of development with a name. GitLab is a service that hosts Git projects. A **merge request** in GitLab proposes to bring the changes of a branch into another one. Reviewers discuss it and record their decision there.\n\nA tool enforces only what it is set up to enforce. On GitLab’s Free tier, approvals are optional. The paid Premium and Ultimate tiers can require them. A team with optional approvals needs another reliable step, such as one person who checks the evidence before each release.',
      },
    ],
    examples: [{
      title: 'An approved alternate review channel',
      text: 'A calculation fix with candidate r43 needs a qualified reviewer. The review interface is unavailable. Before the release, Tarn’s process owner approves exception E-43 for this release alone. The process owner records the risk of losing the usual review trail and the location of a qualified reviewer’s signed decision tied to r43.\n\nThe reviewer signs acceptance of r43. The operator verifies that decision, the channel approval and the automated check on r43 before releasing. The next change follows the normal guide.',
    }],
    questions: [
      { prompt: 'A change marked routine adds a unit conversion to the exported report. Which process asset or decision should the team update first?', answer: 'Update the variant selection against Review Guide v3 before release. The unit conversion triggers the elevated checklist and its qualified reviewer and reference case.' },
      { prompt: 'On GitLab Free, the merge request shows an approval button. What must the operator still establish before releasing under Tarn’s policy?', answer: 'Verify that a qualified independent decision applies to the release candidate, and that the automated check matches it. The button records optional approval. Tarn assigns its release authority to enforce the local rule.' },
      { prompt: 'A reviewer signs a substitute decision for r43 after the release. Does it satisfy the exception described here?', answer: 'No. Tarn’s exception preserves review before release. Record the timing discrepancy and have the responsible authority assess the released change.' },
    ],
    sources: [sources.process, sources.nasa, sources.approvals],
  },
  {
    id: 'trace-a-release-baseline',
    conceptFigures: { 'Identify the things that need control': 'one-byte-different', 'Keep the approved state retrievable': 'keep-it-long-enough' },
    lab: 'release-match',
    labPrompt: 'The review and the check both name r43, but the package holds r44, one edit later. Find two ways to make the release acceptable. Leave the review and the package on the same version, then set the check to r42 and read why that pass does not count.',
    labModelNote: 'The lab compares version names only. A real release also needs the right reviewer, the right times and the package digest.',
    title: 'Trace a release baseline',
    summary: 'Connect the approved candidate to the exact inputs, automated check, and package that shipped.',
    minutes: 15,
    prerequisites: ['tailor-a-project-process'],
    figureAfter: 'Join the records on a version',
    markdown: true,
    intuition: 'A report file passes tests on Tuesday. A developer pushes one more edit on Wednesday. A green tick from Tuesday has a version. Find it before it justifies Wednesday’s release.',
    concepts: [
      {
        title: 'Identify the things that need control',
        text: '**Configuration management** is the work of knowing which versions belong together. You name the things that matter, control how they change, keep a record of their state and check that what was delivered is what was approved.\n\nEach thing under control is a **configuration item**, such as source code, the layout of a report or test data. An approved set of versions is a **configuration baseline**. Tarn’s baseline holds the source revision, the build settings, the input set and the digest of the package. A **digest** is a fingerprint computed from every byte of the package.',
      },
      {
        title: 'Join the records on a version',
        text: 'In Git each saved state of the source is a **commit**. A **pipeline** is a sequence of automatic jobs that runs on one commit. Running such checks on every change is called **continuous integration (CI)**. A job can store a file, called an **artifact**, such as test results or a package.\n\nCompare three things: the revision that was reviewed, the revision that the pipeline checked and the revision that was released. In Tarn’s simple workflow all three must be the same commit. A review of an earlier draft covers that draft only.\n\nSome workflows create a new revision when a change is merged or packaged. Then record how the two are related, and check the one that is really released.',
      },
      {
        title: 'Keep the approved state retrievable',
        text: '**Status accounting** is the record of what was approved, what changed and what was delivered. It is only useful if you can still open it.\n\nAt Tarn the operator controls every merge into the protected release branch. Sending commits straight to that branch, called a **direct push**, is switched off. Check the rules that are really in force, because several settings and roles can apply at once.\n\nGitLab can delete artifacts after a set time. Some are kept longer, depending on the settings. Keep the evidence you need until the review is over, and try to open it for an old release. The branch, the times and the approval rules are local choices.',
      },
    ],
    examples: [
      {
        title: 'Follow the GitLab records for release 43',
        text: 'From release 43, open merge request !143, where the branch `fix/export-rounding` proposes a change to the protected release branch. Open the linked approved exception E-43 and read the qualified reviewer’s separate decision for candidate r43.\n\nOpen pipeline 243, check that its commit is r43, and retrieve its `reference-output.csv` artifact. Confirm the report covers the recorded reference input.\n\nSeparately, match the package digest in the release record to the package the operator deployed. Tarn’s register keeps a controlled copy of the report for its 90-day review window. The example uses shortened labels for revisions.',
      },
      {
        title: 'Treat an older pipeline as incomplete evidence',
        text: 'Tarn release 42 says r42. Its merge request records an independent review of r42. The linked pipeline and report cover r41. The release record can still identify r42 and its package. Ask for the corresponding r42 check record. A fresh rerun can assess the current product while the evidence of the earlier check remains unresolved.',
      },
    ],
    questions: [
      { prompt: 'The release record contains only a link to the moving main branch. What identifier should Tarn capture to distinguish this release from the next one?', answer: 'Capture the actual commit identifier and its associated package digest as part of the approved configuration baseline. A moving branch can point at a later commit.' },
      { prompt: 'The result artifact expired, leaving a pipeline link and a green icon. How should an evaluator report the result when the local criterion requires the artifact?', answer: 'Report the required evidence as unavailable and seek a retained copy tied to the release revision and check time. The icon reports a pipeline status, and Tarn’s criterion also requires the detail in the artifact.' },
    ],
    sources: [sources.configuration, sources.nasa, sources.branches, sources.artifacts],
  },
  {
    id: 'check-process-quality',
    figureAfter: 'Ask separate quality questions', conceptFigures: { 'Protect the judgement and describe the scope': 'own-way-to-report', 'Close the loop with a verified correction': 'mend-and-prevent' },
    title: 'Check process quality',
    summary: 'Distinguish a product check from assurance of the way the work was done.',
    minutes: 12,
    prerequisites: ['trace-a-release-baseline'],
    intuition: 'A calculation test passes on the current report. Tarn still needs to know whether the right people checked the right version before it shipped.',
    concepts: [
      {
        title: 'Ask separate quality questions',
        text: 'A **product check** asks whether the thing you made is right. Does the exported value for a reference input match the known answer?\n\n**Quality assurance (QA)** in this lesson asks whether the agreed way of working was followed and whether it helps. Did an independent person review this version in time? Quality assurance can also look at products, but the two questions need different evidence.',
      },
      {
        title: 'Protect the judgement and describe the scope',
        text: 'The person who examines the releases must be able to report bad news. The person whose release is examined should not be able to stop it. Tarn picks somebody from outside those releases and names whom they report to.\n\nBefore looking, write down how the cases are chosen, what they should cover, the rule, the period and the records needed. Compare each approval with the time of the release and with the version. Where records disagree, find out why before you conclude anything.',
      },
      {
        title: 'Close the loop with a verified correction',
        text: 'A **nonconformance** is a case in which a stated requirement was not met. Record the requirement, the evidence, what will be done about this case and who decides whether more is needed.\n\nThere are two different repairs. Finding a lost check result repairs one record. Changing how all releases keep their results deals with a cause that may return. Look at later releases before you call the second one done.',
      },
    ],
    examples: [{
      title: 'Recover one record and test the durable fix',
      text: 'Release 44’s artifact is unavailable at the assurance review. Tarn records a retention evidence gap and asks the owner to retrieve any controlled copy tied to r44. The process owner also revises the release template to identify a retained copy and adds a retrieval check. A reviewer then tries that retrieval on the next five releases. Recovery of the old artifact and effectiveness of the new template are separate results.',
    }],
    questions: [
      { prompt: 'A retained test report proves that the report total met its numerical tolerance. What further record supports Tarn’s claim about independent review?', answer: 'Find the dated independent review decision bound to the released revision, or the approved substitute and its signed decision within scope. The test report supports a product assertion.' },
      { prompt: 'A later review finds a completed sample form but no underlying evidence. What should the assurance reviewer do?', answer: 'Record which criterion cannot be confirmed, seek the original records, and keep the conclusion open or qualified until the gap is resolved. A checked box alone does not establish what happened.' },
    ],
    sources: [sources.quality, sources.configuration, sources.process],
  },
];
