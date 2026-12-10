import { sources } from './sources.js';

export const architectureLessons = [
  {
    id: 'follow-a-change',
    title: 'Follow a change from request to release',
    summary: 'Trace a report change from the first request to the record that explains what shipped.',
    intro: true,
    illustration: false,
    minutes: 4,
    concepts: [
      {
        title: 'A change crosses several desks',
        text: 'The Tarn materials laboratory publishes reports through a small software service. A technician reports that the report summary drops trailing zeros. The technician knows which output looks wrong. A developer knows how to change it. A reviewer decides whether the change preserves the measured value. The release operator needs to know exactly which version to publish.',
      },
      {
        title: 'Leave a trace at each handoff',
        text: 'An engineering process is a repeatable way to turn a need into an outcome. A handoff occurs when one person or system passes work to the next. The request gives the developer a failing example. The reviewer records a decision about a particular revision, one saved and numbered version of the code. The release record says which version went live. These records can later help someone reconstruct what happened.',
      },
    ],
    questions: [],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'map-the-process',
    title: 'Map the process',
    summary: 'Describe when a process starts, how decisions move work forward, and where outcomes are checked.',
    outcome: 'Draw a handoff with an entry condition, an exit condition, and a return path.',
    minutes: 12,
    prerequisites: ['follow-a-change'],
    intuition: 'A ticket saying “fix rounding” reaches a developer with no example and no expected output. A clear start condition would send it back for the missing information.',
    figureAfter: 'Specify what moves across each boundary',
    concepts: [
      {
        title: 'Connect processes across the lifecycle',
        text: 'A lifecycle describes how an engineering system progresses from need and development through operation and eventual retirement. A process describes work engineers do within or across those stages. Tarn runs change review during development and again for software already in service. Process architecture is the arrangement of these processes and their relationships. For example, change review passes an approved revision to release, and a failed production check can send work back for investigation.',
      },
      {
        title: 'Specify what moves across each boundary',
        text: 'A trigger is an event that starts one run of the process, such as receiving a change request. An entry condition describes what must be ready to start work. An input is what the process uses. Tarn requires a reproducible example and expected output before implementation. An exit condition describes when work can move on. Tarn requires a decision about the candidate revision and a check of that revision before release. The released report version is an output. Restoring the intended display is the outcome that matters to the laboratory.',
      },
      {
        title: 'Show the return path',
        text: 'The straight path describes a successful case. If a reviewer finds that a change also alters the stored value, the candidate goes back to implementation. If the live report still drops zeros, the laboratory opens a follow-up tied to the release. The general principle is to define where exceptions go and who receives them. Tarn chooses a change ticket as its tracking record.',
      },
    ],
    examples: [{
      title: 'A reproducible request becomes a release',
      text: 'A request supplies one input value, 2.50 megapascals (MPa), a unit of stress, and shows that the displayed summary says 2.5 MPa. Tarn wants two decimal places while keeping the same stored measurement. The developer changes the formatter. The reviewer and automated check exercise the example on the candidate revision. The operator publishes the checked version and records an observed display of 2.50 MPa. The next request can use the same sequence with a different example.',
    }],
    questions: [
      { prompt: 'A release decision accepts candidate r21 but the implementation team supplies r22. Which exit condition should the release step check?', answer: 'It should check that the decision and the automated check apply to the candidate being released. Send r22 back for a decision and check, or release r21 if it is still the intended approved candidate.' },
      { prompt: 'Tarn can count 12 closed change tickets. Which observation would show whether the two-decimal display problem was resolved?', answer: 'Render the released report with the triggering example and observe the expected two-decimal display. Closed tickets count a workflow output across cases. Observing the display tests the intended outcome of this release.' },
    ],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'assign-process-ownership',
    title: 'Assign process ownership',
    summary: 'Assign recurring process decisions and individual case decisions to people who can act on them.',
    minutes: 11,
    prerequisites: ['map-the-process'],
    markdown: true,
    illustration: false,
    intuition: 'After three teams implement report changes differently, a reviewer spots a recurring gap. Who can fix the shared workflow, and who decides whether today’s candidate can ship?',
    concepts: [
      {
        title: 'Give the process an owner and a purpose',
        text: 'A sponsor provides resources and resolves trade-offs across teams. A process owner is accountable for the design, use, and improvement of a recurring process. At Tarn the laboratory operations lead owns the release workflow. They keep its shared instructions usable, monitor repeat problems, and coordinate revisions. They need an explicit escalation path when another team controls a dependency.',
      },
      {
        title: 'Name the person who decides this case',
        text: 'A process performer carries out an activity. A decision authority can accept, reject, or escalate a particular case. A developer prepares the change, a reviewer records the technical decision, and an operator releases the candidate after checking the prerequisites. Tarn can assign more than one role to a person where its rules allow it. An independent reviewer, however, must exercise judgement separately from the author. The roles are a local allocation of accountability.',
      },
      {
        title: 'Make handoffs verifiable',
        text: 'State what the next role receives, where it finds it, and what happens when timing or quality falls short. Ask a new team member to find the current instruction and trace one completed case. If they need a former colleague’s chat history to work out the approver, the process has a dependency the owner can fix.',
      },
    ],
    examples: [{
      title: 'Separate a late release from a recurring queue',
      text: '| Decision | Tarn role | Expected record |\n| --- | --- | --- |\n| Is the formatter change ready? | Independent reviewer | Decision tied to the candidate revision |\n| Can the accepted package be released now? | Release operator | Release record with package identity |\n| Should review coverage change for all teams? | Process owner, with sponsor support for staffing | Versioned workflow update and follow-up date |',
    }],
    questions: [
      { prompt: 'The reviewer is absent and today’s package is waiting. Which role should define a standing backup arrangement for future requests?', answer: 'The process owner should maintain the standing arrangement, with the sponsor resolving resource constraints. Today’s release should follow its currently approved decision or escalation route.' },
      { prompt: 'Tarn has a shared checklist, but two teams cite different revisions. What should the process owner verify first?', answer: 'Find the authoritative published version and verify how each team learns which revision applies. The revision used on a case should be recorded so historical decisions can be interpreted.' },
    ],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'read-cmmi-claims',
    title: 'Read a CMMI capability or maturity claim',
    summary: 'Read a rating from the Capability Maturity Model Integration (CMMI) framework and identify which teams, practices or parts of the organisation it covers.',
    minutes: 14,
    prerequisites: ['assign-process-ownership'],
    markdown: true,
    illustration: false,
    intuition: 'A manager points to one well-controlled release and asks whether Tarn has reached a maturity level. Start by identifying what the release actually shows.',
    concepts: [
      {
        title: 'Locate the term in the model',
        text: 'Capability Maturity Model Integration (CMMI) is a published model for improving how organisations work. ISACA, the professional association that owns it, maintains the model and its appraisal method. A domain places the model in a context such as Development. A Capability Area groups related Practice Areas, which organise practices around a particular topic. Within a Practice Area, a practice group collects practices at one level.\n\nThe public version 3.0 names help you find a topic. For instance, look at Configuration Management when discussing versioned releases, Process Quality Assurance for adherence to agreed work, and Managing Performance & Measurement for the use of metrics. Tarn’s checklist is a local process asset, a reusable resource for carrying out the work.',
      },
      {
        title: 'Read two scales with two scopes',
        text: 'A capability level describes achievement in an individual Practice Area within the scope being considered. A maturity level describes staged achievement across a predefined set of Practice Areas for an organisational scope. Both scales build on earlier levels. Here are the public level names.\n\n| Level | Capability | Maturity |\n| --- | --- | --- |\n| 0 | Incomplete | Incomplete |\n| 1 | Initial | Initial |\n| 2 | Managed | Managed |\n| 3 | Defined | Defined |\n| 4 | — | Quantitatively Managed |\n| 5 | — | Optimizing |\n\nFor orientation, Defined capability includes using organisational standards and tailoring within the Practice Area. Quantitatively Managed maturity concerns quantitative objectives and predictable performance. Optimizing maturity builds on stability to improve and adapt. A dashboard can give a useful measure without establishing that any of these descriptions hold throughout the intended scope.',
      },
      {
        title: 'Check the method and organisational scope',
        text: 'A CMMI appraisal uses an ISACA-defined method to evaluate processes against the model. A Benchmark Appraisal can produce ratings for its defined scope. An Evaluation Appraisal is a flexible type in the defined method that provides improvement findings without ratings. Tarn’s internal examination of releases asks whether sampled records support a local claim. Successful lab work and course scores describe the exercise and carry no appraisal rating or personal credential.',
      },
    ],
    examples: [{
      title: 'One controlled practice and a broad claim',
      text: 'Tarn can identify and reproduce several report releases. That evidence is relevant to configuration management, the work of identifying and controlling versions. It describes the sampled release work. To interpret a supplier’s actual rating claim, ask for the rated scope, model context, appraisal type, and date or published result. A team’s success story cannot supply those facts.',
    }],
    questions: [
      { prompt: 'A report describes two Practice Areas with different capability levels in the same assessed unit. Can that be meaningful?', answer: 'Yes. A capability level concerns an individual Practice Area, so achievements can differ. Maturity refers to a predefined set of Practice Areas at the relevant organisational scope.' },
      { prompt: 'An internal release exercise gives all eight records a satisfactory finding. What can Tarn report from that exercise?', answer: 'It can report that the eight records satisfied the named internal criteria, with the scope and limits of the exercise. The result carries no CMMI rating.' },
    ],
    sources: [sources.version, sources.scope, sources.levels, sources.method, sources.appraisals],
  },
];
