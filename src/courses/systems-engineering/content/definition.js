import { traceCheck } from './assessments.js';
import { lesson, nasa, sebok } from './lesson.js';

export const definitionLessons = [
  lesson({
    id: 'system-lifecycle',
    figureAfter: 'A boundary establishes responsibility', conceptFigures: { 'A system provides an outcome': 'returns-service-parts', 'Match decisions to evidence': 'gates-over-a-life' },
    title: 'A system across its lifecycle',
    summary: 'Set a system boundary and decide what evidence should support the next lifecycle decision.',
    outcome: 'Draw the boundary for a proposed service and identify one decision and its required evidence.',
    minutes: 10,
    intuition: 'Alder municipal library wants patrons to return borrowed books after closing. A slot in the wall accepts a book. The service also has to tell the patron what happened and help staff reconcile the book with the borrowing record next morning. To **reconcile** two records is to compare them and settle any difference.',
    concepts: [
      ['A system provides an outcome', 'A **system** is a set of interacting elements organised to deliver an outcome. Alder’s returns service includes the intake station, its software and the library staff procedures that support it. **Systems engineering** coordinates such elements and the people who make decisions about them over the life of the system. A station that accepts a book while leaving staff unable to reconcile it illustrates why the outcome matters.\n\nAt one level, an intake station is part of the returns service. At the next, that station contains a detector, storage and a display. An **allocated requirement** is an obligation assigned to the element responsible for meeting it. For example, the station assigns the job of keeping a durable record to its local queue. A **durable** record survives a restart or a power cut. A **queue** is a waiting list that keeps items in order.\n\nTest that the queue preserves the record after a restart, then test how the detector, queue and display cooperate to confirm custody. Reliable custody confirmation is an emergent property, meaning it arises from those interactions. [Functional, logical and physical views](#course/systems-engineering/architecture-views) works through an allocation across several elements.'],
      ['A boundary establishes responsibility', 'The **system boundary** separates the system of interest from its environment. For this project, Alder’s team will design or change the intake station and branch procedures inside that boundary. Patrons and the central catalogue service sit outside. The catalogue’s separate owner still has to agree what a return record means.\n\nThe **operating environment** includes circumstances such as opening hours, available space, power and catalogue connectivity. Choose a boundary that makes responsibility clear and list what crosses it.'],
      ['Match decisions to evidence', 'The **lifecycle** is the whole life of a system, from the first idea through building it, using and maintaining it, and taking it out of service.\n\nAt a **decision gate**, an authorised group decides whether the evidence supports moving forward, revising the work or stopping. Alder might approve procurement after a trial confirms that staff can reconcile books handled in a catalogue outage. If the trial reveals confusing receipts, the team can return to the service design. Teams can deliver in increments and revisit earlier choices.\n\n**Tailoring** adjusts how much process and evidence the team uses to suit the decision and its consequences.'],
    ],
    examples: [{
      title: 'Set a gate before installation',
      text: 'Before committing to a full installation, the library asks the branch lead and catalogue owner to review the planned outage workflow. The branch demonstrates how to locate a queued return, a recorded return awaiting a catalogue update. The catalogue owner confirms who will handle disputed records. The decision record names who approves a pilot and which concerns remain open.',
    }],
    practice: [
      ['The catalogue is outside the boundary. What still belongs in the intake team’s plan?', 'Record the exchange with the catalogue, the assumptions about its availability and the behaviour when it is unreachable. Name the catalogue owner and agree how the two teams will review evidence about the exchange.'],
      ['Alder has one branch ready for a pilot and two awaiting installation. What is a useful gate for expansion?', 'Ask the branch operations lead to review evidence from normal use, an outage rehearsal and staff handover before approving the other installations. Preserve the option to revise the design based on pilot findings.'],
    ],
    takeaways: 'Name the outcome, draw the responsibility boundary and identify the evidence needed for the next decision.',
    sources: [
      nasa(2, '§§2.1–2.2, pp. 5–9'),
      nasa(3, '§§3.3–3.9 and 3.11, pp. 21–33, 34–40'),
      sebok('Systems_Engineering_and_Management', 'Life Cycle Concepts'),
    ],
  }),
  lesson({
    id: 'stakeholder-needs',
    figureAfter: 'Describe a day in service', conceptFigures: { 'Start with the person and the outcome': 'need-behind-request', 'Resolve tension in the open': 'two-facts-one-screen' },
    title: 'Stakeholder needs and use',
    summary: 'Describe who needs what and how the service should behave when normal operation is interrupted.',
    outcome: 'Write a stakeholder need and an operational scenario with an exception and a recovery step.',
    minutes: 11,
    prerequisites: ['system-lifecycle'],
    intuition: 'A patron sees “Return received” after the catalogue goes offline. They need to know whether the book is physically in library custody and whether their borrowing record has been updated.',
    concepts: [
      ['Start with the person and the outcome', 'A **stakeholder** can affect the service or be affected by it. Patrons need confidence that the library took custody. Branch staff need to locate pending returns. The catalogue owner needs to protect borrowing records from duplicate updates.\n\nA **stakeholder need** describes a necessary outcome in context. A patron asking for a printer may be expressing a need for durable proof of custody. Ask what the proof must let them do, including when they cannot use a phone.'],
      ['Describe a day in service', 'An **operational scenario** tells the story of one use. It says who is there, what conditions they start with, what happens and how it ends.\n\nA **concept of operations** describes how people and the service will work together in the intended environment. Include the usual path, a plausible disruption and a way to recover.\n\nAgree what “accepted” means. In this case a book is in library custody and its return event is durably recorded. A queued return has been accepted and still awaits posting to the central catalogue.'],
      ['Resolve tension in the open', 'Patrons value a clear confirmation. Branch staff value uninterrupted intake. The catalogue owner wants accurate records. Distinguish the two states in patron communication: accepted and queued, or accepted and posted.\n\nHuman systems integration considers the people who use, operate and maintain the service alongside the hardware and software. Walk through both states with patrons who use assistive features and with staff working an evening shift. Record whether patrons can reach the intake and read or hear the confirmation, and whether staff can reconcile a queued return without leaving custody uncertain.\n\nRecord unresolved questions, a decision owner and how the team will confirm the selected outcome.'],
    ],
    examples: [{
      title: 'Walk an outage scenario',
      text: 'After closing, a patron presents an eligible book while station power is available and the catalogue is unreachable. The station records custody and gives the patron a queued confirmation. After connectivity returns, the catalogue owner and branch staff can reconcile the record. If intake cannot safely accept another book, the patron should find out before depositing it.',
    }],
    practice: [
      ['A branch manager asks for a larger returns screen. What underlying need should the design team validate?', 'A patron may need to tell whether the library accepted their book even when the catalogue is unavailable. A larger screen is one possible response.'],
      ['What use scenario could check whether a patron understands an outage return?', 'Walk through a return during an outage with a patron using an assistive feature. Ask what happened and what they would do if the account still shows the loan.'],
      ['Who should review the queued message and the recovery procedure?', 'Include patrons for comprehension and access, branch staff for custody and follow-up, and the catalogue owner for record reconciliation. Agree which stakeholder can accept each part of the outcome.'],
    ],
    sources: [nasa(2, '§2.6, pp. 12–13'), nasa(4, '§4.1, pp. 45–54'), sebok('System_Concept_Definition', 'System Concept Definition')],
  }),
  lesson({
    id: 'measurable-requirements',
    figureAfter: 'Trace each claim in both directions', conceptFigures: { 'Trace each claim in both directions': ['smallest-part-limits'], 'Give the claim a boundary': 'requirement-anatomy', 'Give outage and recovery separate claims': 'books-during-outage' },
    title: 'Measurable requirements and traceability',
    summary: 'Turn a need into a claim with a measurable limit, operating conditions and a path to evidence.',
    outcome: 'Write a testable requirement and trace it back to the need and forward to the evidence plan.',
    minutes: 14,
    prerequisites: ['stakeholder-needs'],
    intuition: 'Two suppliers each promise a quick confirmation. The library needs a repeatable way to decide whether either station meets the same timing requirement.',
    knowledgeCheck: traceCheck,
    concepts: [
      ['Give the claim a boundary', 'A **requirement** states an outcome or constraint the system must satisfy. Give it an identifier and name who or what must meet it. State the conditions and the result someone can measure.\n\nIn **R1**, with the catalogue reachable and station ready, the returns service shall display a posted confirmation within 3.0 s of detecting an eligible book fully deposited in the intake position. The event pair starts at deposit detection and ends at the visible posted confirmation.\n\nDefine eligible items, ready state and timestamp capture in the test procedure, the written sequence used to run the check, before collecting data.'],
      ['Give outage and recovery separate claims', '**R2** requires the service to accept all 120 eligible books during a 4 h catalogue outage with station power available, empty intake at the start and no staff removal.\n\nIn the agreed scenario, patrons present one book every 2 min starting at outage onset. Acceptance means physical custody plus a durable local return record.\n\n**R3** requires that during replay after that outage, repeated submission of the same return event within the agreed retry window creates at most one posted return for that event. R3 limits duplicates. R3 does not promise that every event arrives. A separate completeness claim with explicit conditions and timing would cover whether all accepted events eventually post.'],
      ['Trace each claim in both directions', '**Traceability** records explicit links between artefacts, such as needs, requirements, design choices and evidence. Link R2 back to the branch need for outage intake. Link it forward to the queue and storage design, the outage test procedure and ultimately the result with the tested versions and settings.\n\nRead the links in either direction. A requirement without a source needs justification. A requirement with a planned test still awaits evidence.\n\nA **derived requirement** results from a design decision or analysis and needs a rationale, such as the capacity a queue must provide to support R2.'],
    ],
    examples: [{
      title: 'Allocate a capacity requirement',
      text: 'If the proposed design keeps one queue record per accepted book during the outage, allocate at least 120 usable records to the local queue. Trace this derived limit to R2 and the one-record assumption. Check physical space separately. A 150-record queue coupled to a 100-book bin has at most 100 returns of usable capacity under these exercise conditions.',
    }],
    practice: [
      ['“The returns station shall update quickly and survive an outage.” How would you review this statement?', 'Separate the timing and outage claims. Define normal timing start and stop events as in R1. Define the outage length, the available power and capacity conditions as in R2. Give each a stable ID, owner, rationale and planned evidence.'],
      ['A supplier reports that the queue held 120 records. What does the result establish for R2?', 'It can support the allocated queue-capacity claim if the records and test conditions match the design. R2 also includes physical custody and durable records over the defined outage, so obtain service-level evidence before marking R2 satisfied.'],
    ],
    takeaways: 'A stable ID anchors the requirement. Its condition and limit define the claim. Linked results support a decision only within their tested scope.',
    sources: [nasa(4, '§4.2, pp. 54–62'), nasa(6, '§6.2, pp. 130–135'), sebok('System_Requirements_Definition', 'System Requirements Definition')],
  }),
];
