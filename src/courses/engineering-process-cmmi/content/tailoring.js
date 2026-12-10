import { sources } from './sources.js';

export const tailoringLessons = [
  {
    id: 'fit-the-process-to-the-work',
    title: 'Fit the process to the work',
    summary: 'Keep the purpose of review steady while adapting the amount and kind of review to the change.',
    intro: true,
    minutes: 4,
    prerequisites: ['assign-process-ownership'],
    illustration: false,
    concepts: [
      {
        title: 'Two changes, two exposures',
        text: 'Tarn receives a spelling correction and a change to the way values are rounded before export. A spelling error is easy to spot and correct. A rounding change can silently change reports that leave the lab. Both changes should be checked by someone other than the author. The rounding change also calls for a reviewer who can check the calculation against a reference example.',
      },
      {
        title: 'A common rule can leave room for choice',
        text: 'Tailoring means selecting or adjusting a process for the work while meeting the obligations that still apply. Tarn can use a shorter checklist for the spelling change. A separate, approved exception can handle a case outside the allowed choices. The record should explain which route was taken, who approved it where required, and what evidence was kept.',
      },
    ],
    questions: [],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'tailor-a-project-process',
    title: 'Tailor a project process',
    summary: 'Select a versioned process variant and write a bounded exception when the standard choices do not fit.',
    minutes: 13,
    prerequisites: ['fit-the-process-to-the-work', 'assign-process-ownership'],
    illustration: false,
    markdown: true,
    intuition: 'Finance wants a wording edit shipped quickly. The lab wants a calculation change shipped safely. Both requests use Tarn’s shared release assets.',
    concepts: [
      {
        title: 'Use the asset that fits the obligation',
        text: 'A process asset is a reusable resource for applying a process, such as a policy, checklist, example, or template. Tarn’s policy requires an independent review and an automated check on the released revision. The procedure explains who does what. The **Review Guide v3** gives examples of changes and lists two allowed checklists. A process asset library is where teams find and maintain those resources with owners, revision history and effective dates.',
      },
      {
        title: 'Record a variant before using it',
        text: 'A variant is an allowed way to apply the process. Tarn’s routine variant uses a peer reviewer and a short checklist. A change to a calculation or an exported unit uses the elevated variant, with a qualified domain reviewer and a reference case. The project records the variant, reason, applicable guide version and required evidence. Reassess the selection when work changes. Reclassify a spelling change if it grows into a change to an exported unit.',
      },
      {
        title: 'Handle an exception with a time limit',
        text: 'An exception is an authorised departure from the applicable process rule. Tarn sometimes allows a signed, independent review outside the normal tool when that tool is unavailable. Approval must precede release and name the candidate revision, reason, residual risk (the risk that remains after the substitute is in place), substitute evidence, owner, and end of the exception. An exception to the recording channel preserves the independent review. A postponed review would require a different decision under Tarn’s rules.',
      },
      {
        title: 'Translate the decision into the tool',
        text: 'Git is a version control system, a tool that records each saved change to a set of files. A branch is a named line of development in Git. GitLab is a service that hosts Git projects. In GitLab, a merge request proposes integrating changes from a branch and gives reviewers a place to discuss and record a decision. On GitLab’s Free tier, approvals are optional. The paid Premium and Ultimate tiers can enforce configured approval rules. A team using optional approvals still needs a reliable way to apply its review policy, such as a designated release authority checking the evidence before authorising release.',
      },
    ],
    examples: [{
      title: 'An approved alternate review channel',
      text: 'A calculation fix with candidate r43 needs a qualified reviewer. The review interface is unavailable. Tarn’s process owner approves exception E-43 for this release alone before deployment. The process owner records the risk of losing the usual review trail and the location of a qualified reviewer’s signed decision tied to r43. The reviewer signs acceptance of r43. The operator verifies that decision, the channel approval and the automated check on r43 before releasing. The next change follows the normal guide.',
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
        text: 'Configuration management is the work of identifying selected items, controlling their changes, recording status, and checking that the approved configuration matches what is delivered. A configuration item is a product or work product whose state the team chooses to control, such as source code, a report schema, or test data. A configuration baseline is a recorded, approved set of identified versions used as a reference. Tarn keeps the source revision, build configuration, input set, and package digest together. A digest is a fingerprint computed from the package bytes.',
      },
      {
        title: 'Join the records on a version',
        text: 'A commit identifies a specific state of the tracked source. A pipeline runs a configured sequence of automated jobs. A continuous integration (CI) job can store an artifact, a file produced during the job, such as test results or a package. Compare the revision on the review decision and pipeline to the released revision. Tarn uses a simplified workflow where all three cite the same candidate commit. When a merge or packaging step creates a different revision, record the relationship and verify the actual release candidate under the applicable policy. An approval on an earlier draft covers only that draft’s contents.',
      },
      {
        title: 'Keep the approved state retrievable',
        text: 'Status accounting is keeping a record of configuration versions and decisions, including what was approved, what changed, and what was delivered. In this example the operator controls merges into the protected release branch. Direct push, sending commits straight to the branch without a merge request, is explicitly disabled. Verify all effective GitLab branch rules and roles. A GitLab artifact can expire under its configured retention policy, with exceptions such as retained jobs or recent pipelines depending on settings. Keep the required release evidence through the review period and test retrieval from a historical release. The branch, retention period and approval rules are local settings.',
      },
    ],
    examples: [
      {
        title: 'Follow the GitLab records for release 43',
        text: 'From release 43, open merge request !143, where the branch `fix/export-rounding` proposes a change to the protected release branch. Open the linked approved exception E-43 and read the qualified reviewer’s separate decision for candidate r43. Open pipeline 243, check that its commit is r43, and retrieve its `reference-output.csv` artifact. Confirm the report covers the recorded reference input. Separately, match the package digest in the release record to the package the operator deployed. Tarn’s register keeps a controlled copy of the report for its 90-day review window. The example uses shortened labels for revisions.',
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
    title: 'Check process quality',
    summary: 'Distinguish a product check from assurance of the way the work was done.',
    minutes: 12,
    prerequisites: ['trace-a-release-baseline'],
    illustration: false,
    intuition: 'A calculation test passes on the current report. Tarn still needs to know whether the right people checked the right version before it shipped.',
    concepts: [
      {
        title: 'Ask separate quality questions',
        text: 'A product check tests a claim about the work product, such as whether the exported value for a reference input is correct. Quality assurance (QA) in this lesson focuses on whether the agreed process is followed and effective. Tarn samples releases and asks whether an independent person reviewed the applicable candidate on time. Quality assurance is a wider discipline and can also examine work products. The two questions here need distinct evidence.',
      },
      {
        title: 'Protect the judgement and describe the scope',
        text: 'The person evaluating a sample should be able to report an adverse finding without the case owner overruling it. Tarn assigns someone outside the sampled release decision and names an escalation route. Before reviewing, record the selection rule, intended coverage, criteria, time window and records needed. Compare an approval to a dated release event and check that it covers the candidate. Where those records disagree, investigate before drawing a conclusion.',
      },
      {
        title: 'Close the loop with a verified correction',
        text: 'A nonconformance is a detected failure to satisfy a stated requirement. Record the requirement, the evidence, how the immediate case will be handled, and who decides whether broader correction is needed. Restoring access to a check result corrects one record. Changing how releases retain required artifacts addresses a possible recurring cause. Verify the correction on later releases before closing the improvement action.',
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
