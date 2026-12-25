import { sources } from './sources.js';

export const architectureLessons = [
  {
    id: 'follow-a-change',
    figureAfter: 'A change crosses several desks', conceptFigures: { 'Leave a trace at each handoff': 'trail-back' },
    intuition: 'You ask a neighbour to water your plants, and they ask their daughter. The plants die. Nobody did anything wrong that they can remember. Something was lost each time the job was passed on.',
    title: 'Follow a change from request to release',
    summary: 'Trace a report change from the first request to the record that explains what shipped.',
    intro: true,
    minutes: 4,
    concepts: [
      {
        title: 'A change crosses several desks',
        text: 'The Tarn materials laboratory measures how strong materials are. It publishes its reports with a small software service. A technician notices that a report shows 2.5 where it should show 2.50. The last zero matters, because it tells the reader how precise the value is.\n\nThe technician knows what looks wrong. A developer knows how to change it. A reviewer judges whether the measured value stays the same. The release operator needs to know exactly which version to publish.',
      },
      {
        title: 'Leave a trace at each handoff',
        text: 'An engineering **process** is a repeatable way to turn a need into a result. A **handoff** is the moment when one person or system passes the work to the next.\n\nEach handoff at Tarn leaves a record. The request gives the developer an example that fails. The reviewer’s decision names one **revision**, a saved and numbered version of the code. The release record says which version went live. Later, these records let somebody else work out what happened.',
      },
    ],
    questions: [],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'map-the-process',
    conceptFigures: { 'Connect processes across the lifecycle': 'two-places-in-life', 'Show the return path': 'stored-and-shown' },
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
        text: 'A **lifecycle** is the whole life of a system: somebody needs it, it is developed, it is used and one day it is retired. A process is work that people do in one or more of those stages. Tarn reviews changes during development, and again for software that is already in use.\n\n**Process architecture** is the way these processes fit together. At Tarn, change review passes an approved revision to release. If a check on the live system fails, work goes back to be investigated.',
      },
      {
        title: 'Specify what moves across each boundary',
        text: 'A **trigger** starts the process, such as a request that comes in. An **entry condition** says what must be ready before work starts. Tarn asks for an example that anyone can repeat and for the expected result. An **input** is what the process uses.\n\nAn **exit condition** says when the work may move on. Tarn needs a decision about the revision proposed for release, called the **candidate**, and a check of that same revision.\n\nThe released version is an **output**. What the laboratory wants is the **outcome**: a report that shows 2.50.',
      },
      {
        title: 'Show the return path',
        text: 'A straight line describes a case in which nothing goes wrong. Say what happens in the others. If a reviewer finds that the stored value has changed too, the candidate goes back to the developer. If the live report still drops the zero, the laboratory opens a new request that names the release.\n\nFor every kind of trouble, say where the work goes and who receives it. Tarn keeps track with a change ticket.',
      },
    ],
    examples: [{
      title: 'A reproducible request becomes a release',
      text: 'A request supplies one stored value, 2.496 megapascals (MPa), a unit of stress, and shows that the displayed summary says 2.5 MPa. Tarn wants two decimal places while keeping the same stored measurement.\n\n The developer changes the formatter. The reviewer and automated check exercise the example on the candidate revision. The operator publishes the checked version and records an observed display of 2.50 MPa. The next request can use the same sequence with a different example.',
    }],
    questions: [
      { prompt: 'A release decision accepts candidate r21 but the implementation team supplies r22. Which exit condition should the release step check?', answer: 'It should check that the decision and the automated check apply to the candidate being released. Send r22 back for a decision and check, or release r21 if it is still the intended approved candidate.' },
      { prompt: 'Tarn can count 12 closed change tickets. Which observation would show whether the two-decimal display problem was resolved?', answer: 'Render the released report with the triggering example and observe the expected two-decimal display. Closed tickets count a workflow output across cases. Observing the display tests the intended outcome of this release.' },
    ],
    sources: [sources.process, sources.nasa],
  },
  {
    id: 'assign-process-ownership',
    figureAfter: 'Give the process an owner and a purpose', conceptFigures: { 'Name the person who decides this case': 'who-decides', 'Make handoffs verifiable': 'find-the-approver' },
    title: 'Assign process ownership',
    summary: 'Assign recurring process decisions and individual case decisions to people who can act on them.',
    minutes: 11,
    prerequisites: ['map-the-process'],
    markdown: true,
    intuition: 'After three teams implement report changes differently, a reviewer spots a recurring gap. Who can fix the shared workflow, and who decides whether today’s candidate can ship?',
    concepts: [
      {
        title: 'Give the process an owner and a purpose',
        text: 'A **process owner** is responsible for how a recurring process is designed, used and improved. At Tarn this is the head of laboratory operations. They keep the shared instructions usable, watch for problems that keep coming back and arrange changes.\n\nA **sponsor** provides people and money and settles conflicts between teams. When the owner depends on another team, they need a known way to pass the problem up. This is called an **escalation path**.',
      },
      {
        title: 'Name the person who decides this case',
        text: 'A **process performer** does one part of the work. A **decision authority** may accept or reject one case, or pass it up. At Tarn a developer prepares the change. A reviewer records the technical decision. An operator checks that everything is in place and releases.\n\nOne person may have more than one role if the rules allow it. The reviewer must be **independent**, which here means that they did not write the change. These roles are Tarn’s own choice.',
      },
      {
        title: 'Make handoffs verifiable',
        text: 'Say what the next person receives, where they find it and what happens if it is late or incomplete.\n\nThen try it. Ask a new colleague to find the current instruction and to follow one finished case. If they need an old chat to learn who approves, the process depends on somebody’s memory. The owner can repair that.',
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
    figureAfter: 'Read two scales with two scopes', conceptFigures: { 'Locate the term in the model': 'nested-model', 'Check the method and organisational scope': 'sample-and-scope' },
    title: 'Read a CMMI capability or maturity claim',
    summary: 'Read a rating from the Capability Maturity Model Integration (CMMI) framework and identify which teams, practices or parts of the organisation it covers.',
    minutes: 14,
    prerequisites: ['assign-process-ownership'],
    markdown: true,
    intuition: 'A manager points to one well-controlled release and asks whether Tarn has reached a maturity level. Start by identifying what the release actually shows.',
    concepts: [
      {
        title: 'Locate the term in the model',
        text: '**Capability Maturity Model Integration (CMMI)** is a published model for improving the way organisations work. ISACA, the professional association that owns it, maintains the model and the method for checking against it.\n\nThe model is arranged in layers. A **domain** gives the setting, such as Development. A **Capability Area** groups related topics. Each topic is a Practice Area. Within a Practice Area, a **practice group** collects the practices of one level.\n\nMany Practice Areas, including the three below, form a core that every domain shares. A domain adds a few of its own.\n\nThe public names of version 3.0 help you to find a topic. Configuration Management fits a talk about released versions. Process Quality Assurance is about keeping to agreed work. Managing Performance & Measurement is about using measures. Tarn’s own checklist is not part of the model. It is a local **process asset**, something reusable that helps to carry out the work.',
      },
      {
        title: 'Read two scales with two scopes',
        text: 'A **capability level** describes one Practice Area in the part of the organisation that was looked at. A **maturity level** describes a whole set of Practice Areas, fixed in advance, for a stated part of the organisation. On both scales each level includes the ones below it.\n\nThese are the public names of the levels.\n\n| Level | Capability | Maturity |\n| --- | --- | --- |\n| 0 | Incomplete | Incomplete |\n| 1 | Initial | Initial |\n| 2 | Managed | Managed |\n| 3 | Defined | Defined |\n| 4 | — | Quantitatively Managed |\n| 5 | — | Optimizing |\n\nThree examples give an idea of what the names mean. At Defined capability, the Practice Area uses standards shared by the organisation and adapts them to the work. At Quantitatively Managed maturity, there are goals in numbers and results are predictable. Optimizing maturity builds on that stability to improve and adapt.\n\nA dashboard full of numbers may be useful. It does not show that any of these descriptions is true for the whole organisation.',
      },
      {
        title: 'Check the method and organisational scope',
        text: 'A CMMI **appraisal** compares processes with the model by a method that ISACA defines. A Benchmark Appraisal can give ratings for a stated scope. An Evaluation Appraisal is a flexible kind that gives findings for improvement and no rating.\n\nTarn’s own look at a few releases is neither of these. It asks whether the records support a claim that Tarn wrote itself. The labs and tests in this course give no rating and no certificate either.',
      },
    ],
    examples: [{
      title: 'One controlled practice and a broad claim',
      text: 'Tarn can identify and reproduce several report releases. That evidence is relevant to configuration management, the work of identifying and controlling versions. It describes the sampled release work.\n\nTo interpret a supplier’s actual rating claim, ask for the rated scope, model context, appraisal type, and date or published result. A team’s success story cannot supply those facts.',
    }],
    questions: [
      { prompt: 'A report describes two Practice Areas with different capability levels in the same assessed unit. Can that be meaningful?', answer: 'Yes. A capability level concerns an individual Practice Area, so achievements can differ. Maturity refers to a predefined set of Practice Areas at the relevant organisational scope.' },
      { prompt: 'An internal release exercise gives all eight records a satisfactory finding. What can Tarn report from that exercise?', answer: 'It can report that the eight records satisfied the named internal criteria, with the scope and limits of the exercise. The result carries no CMMI rating.' },
    ],
    sources: [sources.version, sources.scope, sources.levels, sources.method, sources.appraisals],
  },
];
