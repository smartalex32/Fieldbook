import { dodi, mit, nasa, sysml2 } from './sources.js';

export const workingWithModels = [
  {
    id: 'digital-engineering',
    figureAfter: 'Engineering information across the lifecycle', conceptFigures: { 'Documents and models organise work differently': 'copies-or-links', 'Where systems modelling fits': 'model-inside-practice' },
    title: 'Digital engineering in practice',
    summary: 'Compare document-led and model-led workflows across an engineering lifecycle.',
    outcome: 'Identify which engineering artifacts carry authority and how a decision reaches the people who use them.',
    minutes: 12,
    intuition: 'A municipal water-level and weather station reports stream level and rainfall. Its operator asks for faster notice of a rising stream. The requirement, controller settings and acceptance report live in three places. Which record should a reviewer trust?',
    concepts: [
      {
        title: 'Engineering information across the lifecycle',
        text: 'Digital engineering uses digital records and models that stay up to date throughout a system’s life. The team can follow a change from the first design through the installed equipment and its retirement.\n\nA model is a purposeful representation of part of a system. The station team can connect the reporting deadline, the approved controller setting and the test result so a maintainer can see why the setting exists and which build was tested.\n\nAn authoritative source is the record designated to govern a value. A release identifies an approved version of information or software for use.',
      },
      {
        title: 'Documents and models organise work differently',
        text: 'In a document-led workflow, the signed specification may carry the deadline and the design report may repeat it. A reviewer follows references and checks the copies.\n\nIn a model-led workflow, the deadline has an identity and related design and test entries refer to it. A signed report can still be issued as a release record. State whether the report owns the value or presents a copy, and record which release it presents.',
      },
      {
        title: 'Where systems modelling fits',
        text: 'Model-based systems engineering (MBSE) uses a maintained model to connect requirements, design, calculations and checks. A reviewer can follow a station deadline to the design that is meant to meet it and the result that tests it.\n\nDigital engineering also covers connected engineering information beyond the system model, such as software releases, test logs and maintenance records. A station can practise MBSE before it has a live connection to an installed unit.\n\nThe U.S. Department of Defense Instruction 5000.97 describes policy for its own organisations. A municipality chooses its own roles and approvals.',
      },
    ],
    examples: [{
      title: 'One deadline, two audiences',
      text: 'The approved requirements repository owns the 35 s reporting requirement, which the team identifies as R-17. The field manual displays a copy for technicians and names the requirements release. The controller design links to R-17 by identifier. When an engineer proposes a new deadline, the team can find the design link and regenerate the manual after approval.',
    }],
    questions: [
      { prompt: 'The signed specification says 35 s, but a project dashboard says 20 s. What do you check first?', answer: 'Check which source owns the approved deadline and which version of the station design each value refers to. The dashboard may be showing a proposal. Until the authority approves it, the proposed value cannot replace the approved value.' },
      { prompt: 'Can the team use MBSE while technicians still receive a PDF?', answer: 'Yes. The system model can govern engineering relationships and support reviews. The document can deliver a snapshot, with its origin and release identified.' },
    ],
    takeaways: 'Give each important value an owner and a way for downstream users to find the applicable version.',
    sources: [dodi('§§1.1–1.2, 3.1–3.2 and glossary'), mit],
  },
  {
    id: 'model-abstraction',
    figureAfter: 'Abstraction for a decision', conceptFigures: { 'Different models answer different questions': 'three-kinds-of-model', 'Increase fidelity where it can change the result': 'detail-that-matters' },
    title: 'Choose what a model represents',
    summary: 'Set a model purpose, boundary and level of detail before using it to make a decision.',
    outcome: 'Describe the intended use, assumptions and omissions of a station model.',
    minutes: 12,
    prerequisites: ['digital-engineering'],
    intuition: 'A bus map leaves out the trees and the shops because they do not help you catch a bus. The station team also needs a simplified picture. It wants to screen sample periods, the time between two readings, before buying hardware. A detailed drawing of the rain gauge would tell them little about the wait for the next water-level sample.',
    concepts: [
      {
        title: 'Abstraction for a decision',
        text: '**Abstraction** means keeping the details that matter to a question and leaving others out. A model boundary specifies what is inside the representation and what is treated as an input or external influence.\n\nFor screening station timing, include the sampling clock and an allowance for all work after the sample. Treat stream-level change as an input. Omit waterproofing details unless they affect the decision.',
      },
      {
        title: 'Different models answer different questions',
        text: 'A descriptive model says what elements and relationships exist.\n\nAn analytical model relates quantities, such as cycle energy and sample period.\n\nA simulation runs rules for selected inputs or scenarios to observe their consequences. Running a simulated storm can explore backlog, the pile of reports waiting to be sent. A descriptive model can show who owns the backlog. Record the intended use, the exact decision the output will inform, and the conditions for that use.',
      },
      {
        title: 'Increase fidelity where it can change the result',
        text: 'Fidelity is how closely a model matches the features that matter for a question. Start with a rough upper limit on time under normal conditions.\n\nIf two candidate periods are separated by less than the likely variation in transmission time, measure that variation and refine the downstream estimate. More geometric detail would add effort while leaving that uncertainty in place. Revisit the model as the station design and the question change.',
      },
    ],
    examples: [{
      title: 'Decide what to leave out',
      text: 'Use a clock and fixed processing allowance to reject clearly slow sample periods during design screening. State that the clock runs periodically and the link stays nominal. Save antenna placement, network loss and storage queue effects for studies in which they can affect the result.',
    }],
    questions: [
      { prompt: 'What would you add to study reports arriving immediately after a 10-minute outage?', answer: 'Represent where messages wait locally, how quickly they can be sent when the link returns, and how the receiver confirms each message. Record when the outage starts and ends. A fixed nominal transmission allowance leaves out the accumulation and drain of records.' },
      { prompt: 'Can an accurate enclosure geometry establish that reports arrive within 35 s?', answer: 'The geometry can answer fit and packaging questions. A timing claim needs event times, a model of the delivery path, or direct measurements of the integrated system under specified conditions.' },
    ],
    takeaways: 'Name the decision and operating conditions before adding detail or interpreting a result.',
    sources: [mit, nasa('§4.4, Design Solution Definition')],
  },
];

export const designIntent = [
  {
    id: 'system-context',
    figureAfter: 'The station and its environment', conceptFigures: { 'Describe what crosses before deciding how': 'closed-and-open-box', 'A use case describes a goal in context': 'report-use-case' },
    title: 'System boundary and use cases',
    summary: 'Decide what belongs inside the station, who uses it, and what passes between them.',
    outcome: 'Draw a context boundary and describe the normal and alternative flows of a station use case.',
    minutes: 12,
    prerequisites: ['model-abstraction'],
    intuition: 'The field team maintains the station at the stream. A separate operations team maintains the service that stores reports. Deciding where the station ends tells both teams what they must agree on.',
    concepts: [
      {
        title: 'The station and its environment',
        text: 'The system of interest is the entity whose design is in scope. ST-01 includes sensors, a controller, local storage inside the controller, a modem and a power unit.\n\nOutside ST-01 are the stream and weather, the communications network, the operations service and the operator. A context diagram names these neighbours and exchanges. IF-02 is the logical exchange between ST-01 and the operations service, carried over the network. Telemetry, which is measurements sent from a distance, goes out. A durable receipt comes back. Durable means the service has saved the record where a power cut cannot erase it.',
      },
      {
        title: 'Describe what crosses before deciding how',
        text: 'A black-box view shows what goes in and what comes out, leaving the inside closed. A white-box view shows which parts inside the station do the work.\n\nIn the black-box description, the station reports a qualifying change and receives confirmation that the record is durably stored. A white-box design can later allocate that work among sensors, controller and modem.\n\nKeep a required outcome separate from a chosen means, such as a specific modem or protocol. A protocol is a set of rules for exchanging messages.',
      },
      {
        title: 'A use case describes a goal in context',
        text: 'A use case describes how an external participant achieves a goal through the system. The operator wants a timely record of a persistent water-level crossing.\n\nThe nominal, or ordinary, path senses, reports and confirms the record. One alternative path retains the report when acknowledgement is lost and retries when connectivity returns. Rainfall is also monitored, but this use case times the water-level crossing alone.',
      },
    ],
    examples: [{
      title: 'Move the boundary deliberately',
      text: 'For a design review of the full municipal service, draw a larger boundary around ST-01 and the operations service. The operator remains outside. IF-02 now links two parts within the larger system. The endpoints still need a contract and an owner on each side.',
    }],
    questions: [
      { prompt: 'Who owns the durable acknowledgement in the ST-01 scope?', answer: 'The operations service owns producing the acknowledgement after persistence. ST-01 owns retaining and retrying the record and interpreting a matching acknowledgement. Both parties agree on the IF-02 contract.' },
      { prompt: 'Does naming a radio supplier help describe the use-case goal?', answer: 'The use-case goal is a timely durable report. Product selection belongs in a design choice unless a genuine external constraint requires that supplier.' },
    ],
    takeaways: 'Name the boundary and exchanges before assigning implementation responsibilities.',
    sources: [nasa('§§4.1 and 4.3, stakeholder expectations and logical decomposition'), sysml2('§7.25, Use Cases')],
  },
  {
    id: 'requirements-and-traceability',
    figureAfter: 'Follow intent, design and evidence', conceptFigures: { 'Define the clock and the conditions': 'when-the-clock-starts', 'A design claim and a check result have different jobs': 'claim-and-measurement' },
    title: 'Requirements and typed traces',
    summary: 'Connect stakeholder intent to a measurable requirement, its design and its evidence.',
    outcome: 'Write a measurable requirement and explain the distinct claims made by trace relationships.',
    minutes: 12,
    relevance: 'Use this trace to check that a measurable requirement has an owner and evidence.',
    prerequisites: ['system-context'],
    intuition: 'The operator asks for a faster report. A reviewer opens a design entry and a bench result to learn which one proposes a solution and which one actually measures it.',
    concepts: [
      { title: 'Prepare to read the trace', text: 'For a refresher on choosing a measurable requirement and tracing it to evidence, see [Measurable requirements and traceability](#course/systems-engineering/measurable-requirements). The station example below follows one requirement through its design and test.' },
      {
        title: 'Define the clock and the conditions',
        text: 'A requirement is a condition a subject must meet. Need N-01 asks for timely notice of a rising stream. R-17 says that under nominal connectivity ST-01 shall receive a matching durable acknowledgement within 35 s of a water-level threshold crossing that persists through the next scheduled sample.\n\nFor the teaching scope, nominal conditions exclude loss, outage and queue backlog.\n\nDefining the start, stop and qualifying conditions makes 35 s testable. The field team would still need to specify the accepted network and sensor conditions.',
      },
      {
        title: 'Follow intent, design and evidence',
        text: 'Traceability lets reviewers follow links to see why a requirement exists, which design carries it out, and which evidence checks it.\n\nA derivation explains how one requirement follows from another. A refinement adds precision. A satisfaction claim names the design intended to fulfil a requirement.\n\nA verification link identifies the planned check. Hierarchy organises requirements, and a general trace records an association whose meaning the team must explain.',
      },
      {
        title: 'A design claim and a check result have different jobs',
        text: 'The delivery design D-17 is the subject of the satisfaction claim for R-17. The controller schedule P-03 and IF-02 help implement it.\n\nVC-17 names the verification case and its timing procedure. RUN-17A is a result for a specified configuration. Keep the procedure, result, acceptance criterion and configuration separately identifiable so a reviewer can tell whether evidence applies.\n\nTrace directions in the teaching diagram show the review path. Formal notation assigns directions according to each relationship.',
      },
    ],
    examples: [{
      title: 'Write down the sampling rationale',
      text: 'The schedule uses 30 s because the station team reserves 5 s for downstream work within the 35 s deadline. Record the allocation rationale alongside R-17 and P-03. The 30 s setting is a design parameter here. The station and service owners could agree a separate 5 s nominal bound from sample to matching receipt. Record its derivation from R-17 and assign the network and service owners responsibility for their parts of that time.',
    }],
    questions: [
      { prompt: 'A test records 31 s from sensor sample to acknowledgement. Does it establish R-17?', answer: 'Its start point differs. R-17 starts at the physical crossing and includes the wait for the next sample. Collect that event time on a comparable clock and measure through the matching acknowledgement.' },
      { prompt: 'There is a verification link but the test has yet to run. What has been established?', answer: 'The model identifies a planned check. Evidence requires an executed case with recorded conditions, configuration and result.' },
    ],
    takeaways: 'Preserve why a requirement exists, how a design intends to meet it and which result supports the claim.',
    sources: [nasa('§§4.2 and 5.3, technical requirements and product verification')],
  },
];
