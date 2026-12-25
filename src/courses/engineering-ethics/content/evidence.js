import { belmont, commonRule, engineeringCouncil, nspe, ohio, researchMisconduct } from './sources.js';

export const evidenceLessons = [
  {
    id: 'evidence-before-release',
    title: 'From an observation to a release claim',
    summary: 'Distinguish what a test observed from what an engineer can reasonably claim.',
    intro: true,
    minutes: 6,
    prerequisites: ['duties-and-authority'],
    intuition: 'You try on a new coat in a warm shop and it feels fine. That tells you it fits. It does not tell you how it copes with rain, because nobody has checked that yet.\n\nAt fictional Linden Crossing, a new departure status display worked during a staffed morning trial. In the afternoon a supervisor asks for approval to run it at every landing. The morning result is relevant. The decision also depends on which conditions the team checked.',
    figureAfter: 'Name what the observation covers',
    conceptFigures: {
      'Separate missing evidence from an observed failure': 'unknown-or-failed',
      'Identify who can act and who needs the result': 'meanwhile',
    },
    concepts: [
      {
        title: 'Name what the observation covers',
        text: 'An observation records what happened under particular conditions. A claim says what the result supports. The morning log can show that staff saw a service suspension message during the trial. To evaluate a claim about every landing, ask about the version, locations, operating hours, staffing, accessibility and what the display shows when information is unavailable.',
      },
      {
        title: 'Separate missing evidence from an observed failure',
        text: 'An acceptance criterion is a condition that must be met for a stated decision. If an unstaffed landing was never examined, its result is unknown. If people were observed following a stale boarding message there after a suspension, the evidence establishes a failure in those conditions. Both can support a hold. They call for different investigation and corrective work.',
      },
      {
        title: 'Identify who can act and who needs the result',
        text: 'A safety control is a measure that reduces the chance or consequences of harm. Until the proposed change has evidence for the intended scope, a verified manual service may remain in place. The engineer supplies a finding and the duty operations lead decides under the adopted procedure. Staff and passengers need a clear description of the current service while the decision is pending.',
      },
    ],
    questions: [],
    sources: [engineeringCouncil('Principles 2–4'), nspe('I.1, II.1.a and II.3.a')],
  },
  {
    id: 'safety-release-decisions',
    title: 'Hold or escalate a release',
    summary: 'Use evidence and explicit ownership to recommend a hold or an enforceable release boundary.',
    outcome: 'Write a decision-ready safety finding with an interim control, an approver and conditions for reconsideration.',
    minutes: 19,
    prerequisites: ['evidence-before-release'],
    markdown: true,
    relevance: 'The introduction distinguishes missing evidence from a failed test. For optional preparation, review [how to record who is exposed and what could happen](#course/risk-management-decision-analysis/identify-and-record-risks) or [how to turn a quality claim into a testable observation](#course/software-testing-quality-engineering/quality-claims).',
    intuition: 'A pool may open its shallow end while the deep end is under repair. That works only if a rope or a lifeguard really keeps swimmers out of the deep end. A sign alone may not be enough.\n\nFictional Linden Crossing can keep a verified manual service running, with longer queues and fewer sailings. The new display could improve service, but if passengers act on outdated information they may enter a closed boarding area. The duty operations lead owns release, a separate safety reviewer checks the evidence and the engineer can request a hold.',
    figureAfter: 'Hold the scope the evidence cannot support',
    conceptFigures: {
      'Connect a hazardous condition to the people exposed': 'hazard-and-exposure',
      'Escalate to someone who can intervene': 'escalation-path',
      'Require evidence of the control and a clear restart decision': 'hold-and-restart',
    },
    concepts: [
      {
        title: 'Connect a hazardous condition to the people exposed',
        text: 'A hazard is a condition with the potential to cause harm. Exposure describes who can encounter it and when. An incorrect boarding indication while a landing is closed creates a risk for passengers who rely on the display. A staffed trial can show that one member of staff corrected a message. It says little about the same situation at an unstaffed landing.',
      },
      {
        title: 'Hold the scope the evidence cannot support',
        text: 'A release gate is a condition that must be satisfied before operation can begin within a defined scope. The fictional gate asks for independent evidence that passengers get usable status information when service changes, and that staff can maintain the verified fallback. With incomplete evidence, ask the duty lead to hold the change.\n\nA bounded release is a release within a narrower set of conditions. It requires evidence for those conditions and a practical control that keeps the system inside them.',
      },
      {
        title: 'Escalate to someone who can intervene',
        text: 'Escalation means raising an unresolved concern to an authority able to act. Send the finding, evidence limits, possible harm and immediate recommendation to the named lead and safety reviewer.\n\nIf the lead presses ahead and exposure remains, follow the safety escalation route to the next competent authority in time for it to act.\n\nThe National Society of Professional Engineers (NSPE) code, in Rule II.1.a, calls for notifying the employer or client and any other appropriate authority when a decision overrides engineering judgement and endangers life or property.\n\nOhio rule 4733-35-03(A) separately directs covered engineers and surveyors facing a situation where public safety, health and welfare lack protection to end the employer or client relationship and decline responsibility for the design, report or statement. It also directs notification of the proper authority if the engineer or surveyor judges the situation sufficiently important.\n\nDetermine which rules and reporting routes apply in context, and use emergency procedures when warranted.',
      },
      {
        title: 'Require evidence of the control and a clear restart decision',
        text: 'Record the service that remains available and its burden on passengers. Give the operations owner a specific action and time to check it. Ask the independent reviewer to confirm the tested operating conditions and the fallback rehearsal. Return the decision to the duty lead for sign-off. A change in version, staffing or site conditions can invalidate the earlier basis. Specify what would reimpose the hold.',
      },
    ],
    examples: [{
      title: 'Write the Linden hold and its next review',
      context: 'Morning staff corrected a status error. Unstaffed changes are untested. The duty lead wants restored service before the weekend. The existing manual service has been rehearsed and can continue with longer queues.',
      comparison: [
        { title: 'Hold the change now', text: 'Keep the manual service and publish accessible queue and timetable updates. Send the reviewer the observed correction, the unstaffed evidence gap and the relevant service risk. Give the duty lead a review before the weekend timetable is finalised.' },
        { title: 'Review a staffed-only option', text: 'If an independent check verifies staffed operation and fallback, ask operations to demonstrate that the display can stay disabled at unstaffed landings. Ask the duty lead to consider only the supported scope. Stop if staffing or boundary enforcement fails.' },
      ],
      text: 'The schedule and access benefits matter after the safety conditions are met. Until the bounded option is verified and signed, the team keeps the manual service.',
    }],
    lab: 'release-evidence',
    labPrompt: 'Start with the evidence gap. Select Verified staffed scope, then set Staffed boundary enforceable. Read the remaining action. Record the duty lead’s sign-off last, then remove the boundary and watch the recommendation change.',
    labModelNote: 'The rehearsal treats the scope, boundary and written sign-off as explicit conditions. Its outputs describe a fictional review process.',
    questions: [
      { prompt: 'Staffed operation has been verified. Staffing can change at short notice and no owner can enforce the restriction. The duty lead signs the staffed-only option. What do you recommend?', answer: 'Hold the change and continue the verified fallback. The signed option depends on a boundary the team cannot maintain. Ask operations to demonstrate a workable staffing control, or ask the safety reviewer for evidence supporting the broader intended scope.' },
      { prompt: 'The duty lead rejects a documented hold and wants passengers to start using the unreviewed change today. What should the engineer carry forward?', answer: 'Escalate the specific safety concern promptly to the designated authority and use applicable emergency procedures when needed. Carry the observed evidence, limits, exposure, immediate control recommendation, and who is deploying the change. Keep a record and have qualified staff confirm any separate reporting duties.' },
    ],
    takeaways: 'A release recommendation needs evidence for its scope, an enforceable control where applicable and accountable authorisation.',
    sources: [engineeringCouncil('Principles 2–4'), nspe('I.1, II.1.a–b and III.2.b'), ohio('Rules 4733-35-01 and 4733-35-03')],
  },
  {
    id: 'preserve-data-integrity',
    title: 'Preserve and correct the evidence',
    summary: 'Trace a performance claim to its inputs and correct it without losing the record.',
    outcome: 'Reconcile the attempted and reported runs and write a correction that decision makers can verify.',
    minutes: 16,
    prerequisites: ['evidence-before-release'],
    intuition: 'You tell a friend that every parcel you sent this year arrived. Then you remember six that you never heard about. You do not know that they were lost, but “every parcel” is no longer true.\n\nIn a fictional lab, a chart sent to the release committee says 24 of 24 checks passed. The run ledger list has 30 entries. Six were put aside after setup warnings. A correction matters now because the committee is about to use the result.',
    figureAfter: 'Reconcile exclusions and denominators',
    conceptFigures: {
      'Retain how the result was produced': 'trace-back',
      'Correct the decision record and refer concerns fairly': 'correction-keeps-both',
    },
    concepts: [
      {
        title: 'Retain how the result was produced',
        text: 'Data integrity is the property of records remaining accurate, complete enough for their purpose and traceable through changes. Provenance identifies where an item came from, including the instrument or source, version, conditions and person or process that produced it.\n\nKeep raw observations, eligibility rules, analysis versions and the outgoing claim together by reference. Preserve original records with appropriate access limits.',
      },
      {
        title: 'Reconcile exclusions and denominators',
        text: 'The denominator counts the observations a rate refers to. If six trials had warnings, the ledger still records 30 attempts.\n\nThe 24 of 24 figure may describe classifiable results if the warnings were excluded under an appropriate rule. If the rule was chosen after seeing outcomes, label the change and have it reviewed. A count of six unresolved attempts signals a distinct evidence gap. Compare results under the original and proposed eligibility rules when possible.',
      },
      {
        title: 'Correct the decision record and refer concerns fairly',
        text: 'First inform people relying on the disputed claim and hold any dependent decision if warranted. Preserve the versions, record the time, state what changed and have a second person reconcile the totals.\n\nFabrication means inventing data, falsification means manipulating the research record so it misrepresents the work, and plagiarism means taking another person’s work without appropriate credit.\n\nIn covered US Public Health Service research, 42 Code of Federal Regulations (CFR) Part 93 distinguishes these from honest error or differences of opinion. A finding has additional requirements, including a significant departure from accepted practices, intentional, knowing or reckless conduct and evidence that makes the allegation more likely true than false.\n\nRefer credible concerns through the institutional process. A discrepancy alone leaves its cause open.',
      },
    ],
    examples: [{
      title: 'Correct the chart before committee review',
      text: 'The 30 attempted runs comprise 24 classifiable passes and six unresolved runs flagged for setup warnings. Withdraw the broad “all checks passed” statement. Give the committee both counts and the stated warning criterion, say whether the exclusion rule was set before testing, and link the original run ledger and corrected analysis. Keep the decision pending until an independent reviewer resolves eligibility and checks whether repeat evidence is needed. Send the correction to everyone who received the original decision material.',
    }],
    lab: 'run-count',
    labPrompt: 'Read the widest range the six open runs allow. Settle two of them as failures, as in the first exercise, and watch the range narrow. Then settle the other four as passes.',
    labModelNote: 'The 24 passes stay fixed. The range covers only these 30 runs. It says nothing about how later runs would behave.',
    questions: [
      { prompt: 'A reviewer confirms that two of the six warnings repeat the same valid failure. Four runs are still unresolved. What can the corrected summary say?', answer: 'Report 30 attempts, 24 passes, two valid failures and four unresolved runs. Among the 26 classifiable runs, 24 passed. State the repeat pattern and link the evidence. Reassess the release criterion using the failures and the remaining uncertainty.' },
      { prompt: 'The analyst says a filter setting accidentally excluded the warnings. What comes before naming the cause in the committee report?', answer: 'Preserve the filter version and ledger, check the explanation independently and state what has been confirmed. Correct the chart and notify the decision owner now. Use the designated integrity process if evidence warrants it.' },
    ],
    sources: [engineeringCouncil('Principles 1 and 3'), nspe('II.3.a and III.3.a'), researchMisconduct('§§93.75, 93.102–103, 93.211–212, 93.227 and 93.234')],
  },
  {
    id: 'protect-research-participants',
    title: 'Design a responsible participant study',
    summary: 'Design a study that respects volunteers, reduces risk and shares research burdens fairly.',
    outcome: 'Prepare the key facts an independent reviewer needs before recruitment or data collection.',
    minutes: 15,
    prerequisites: ['preserve-data-integrity'],
    intuition: 'Your manager asks you to join a survey about how well you do your job, and says it is optional. You might wonder what happens if you say no. A choice is only free if refusing costs you nothing.\n\nA fictional maintenance group wants to learn how people use new shift instructions. Its first plan recruits only apprentices, and their supervisors would see individual error scores. The apprentices know the work and are easy to reach. Their dependence on those supervisors can make refusal hard.',
    figureAfter: 'Make participation an informed and voluntary choice',
    conceptFigures: {
      'Reduce harm and distribute burdens fairly': 'where-scores-go',
      'Ask an independent office to determine the review path': 'before-recruiting',
    },
    concepts: [
      {
        title: 'Make participation an informed and voluntary choice',
        text: 'The Belmont Report calls for respect for persons, including recognition of people’s ability to decide for themselves and protection where it is limited. Informed consent involves understandable information, comprehension and a voluntary choice. Tell participants what they will do, what is recorded, who gets results and what withdrawal can change. Have someone outside the reporting line recruit for the study when that helps protect voluntariness.',
      },
      {
        title: 'Reduce harm and distribute burdens fairly',
        text: 'Beneficence means protecting people from harm while seeking useful benefits. Justice asks whether the burdens and benefits of research fall fairly.\n\nUse a simulated task in place of a live operational event when it answers the research question. Recruit for relevant experience across work groups, offer accessible participation and limit supervisor access. Consider scheduling and career risk as well as immediate physical risk.',
      },
      {
        title: 'Ask an independent office to determine the review path',
        text: 'An institutional review board is an independent committee that reviews research involving people under applicable requirements.\n\nFor covered US Department of Health and Human Services research, 45 Code of Federal Regulations (CFR) Part 46 Subpart A §§46.101–102 help determine whether the policy applies. Is the activity a systematic investigation designed to produce knowledge beyond this operation? A study can serve that aim as well as local improvement. Will investigators interact with living people or use identifiable private information or specimens?\n\nThe reviewer then checks coverage, exemptions and the applicable review and consent route. Other settings have their own rules.\n\nTell the designated office the purpose, methods, recruitment, data and funding. Ask the office for a determination before collecting data or recruiting, and resubmit material changes through the applicable process.',
      },
    ],
    examples: [{
      title: 'Redesign the maintenance study for independent review',
      text: 'Use a simulated handover with experienced staff and apprentices. Ask a neutral coordinator to invite participants and give an accessible explanation of recording, access and withdrawal. Keep performance linked to a coded study record accessible only to authorised study staff. Provide managers with group findings, taking care about small groups. Document how voluntary refusal works, why each group is needed, the retention plan and the risk of linking scores back to people. Send the revised protocol, the written plan for the study, to the designated office before recruiting.',
    }],
    questions: [
      { prompt: 'The supervisor says a signed form solves the concern if the study takes place at a mandatory meeting. What would you change?', answer: 'Separate the study from mandatory work and use an independent contact. Provide time to understand the task and an effective way to decline without a penalty. Ask the designated reviewer to assess the revised recruitment and consent plan before enrolment.' },
      { prompt: 'Mid-study the team wants to add audio recordings for a future research question. What should it do first?', answer: 'Pause the proposed addition and describe the new purpose, privacy exposure, storage and who will listen. Request an amendment or new determination through the applicable process and update consent or permissions as required before collecting the audio.' },
    ],
    sources: [engineeringCouncil('Principles 1, 2 and 4'), belmont('Parts B and C'), commonRule('§§46.101–102, 46.104, 46.109, 46.111 and 46.116')],
  },
];
