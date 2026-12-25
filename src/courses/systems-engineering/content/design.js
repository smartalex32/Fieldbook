import { lesson, nasa, sebok } from './lesson.js';

export const designLessons = [
  lesson({
    id: 'architecture-views',
    figureAfter: 'Use each view to answer a different question', conceptFigures: { 'Follow inputs and outputs': 'four-jobs-in-order', 'Keep service-level obligations visible': 'time-budget' },
    title: 'Functional, logical and physical views',
    summary: 'Describe the same service through its behaviour, responsibilities and deployed elements.',
    outcome: 'Allocate a service function to logical responsibilities and compare two ways to realise them.',
    minutes: 12,
    prerequisites: ['measurable-requirements'],
    intuition: 'Alder needs to preserve a return during a catalogue outage. The team can describe this job before deciding where the record will live.',
    concepts: [
      ['Follow inputs and outputs', 'A **functional view** describes what the system does and how functions transform inputs into outputs. For Alder, detect a deposit, record custody, forward a return event and communicate its status.\n\nFollow a return through those functions in order for one scenario.\n\nA **state** is a relevant condition that persists between events. A return can be queued, then posted following a confirmed catalogue update. Key behaviour includes what happens when a response is missing.'],
      ['Use each view to answer a different question', 'A **logical view** shows which parts are responsible for each job and what they need from each other. The intake controller creates a return event, a durable queue preserves it and a synchroniser, the part that keeps the station and the catalogue in step, repeats a pending request when needed.\n\n**Allocation** assigns behaviour or requirements to the elements responsible for them.\n\nA **physical view** shows what actually realises those responsibilities and where it runs, including hardware, deployed software and assigned human roles. A kiosk computer can host the intake controller and synchroniser. Storage can live on that computer or on a separate branch appliance, a small dedicated computer in the back office.\n\nThese views should agree about who provides durable custody records.'],
      ['Keep service-level obligations visible', 'A function can span several deployed elements. At Alder, reporting a posted return involves the intake display, synchroniser and external catalogue. R1 applies to elapsed time across the whole path.\n\nGiving individual steps time allowances helps teams design the pieces. Check the combined service under the defined conditions because extra waiting can arise between pieces.'],
    ],
    examples: [{
      title: 'Allocate a serial timing budget',
      text: 'For one proposed normal path, allocate 0.4 s to detection-to-record, 2.0 s to transmit and receive the catalogue acknowledgement, and 0.3 s to show the confirmation. With the three steps sequential and with all waits included, the budget sums to 2.7 s, leaving 0.3 s of design margin against R1. These are allowances. Measure the integrated path to obtain evidence.',
    }],
    practice: [
      ['Move the durable returns queue from the kiosk to a branch appliance. What does the functional view show after this move?', 'The function still preserves accepted return events during an outage.'],
      ['Move the durable returns queue from the kiosk to a branch appliance. What does the logical view show after this move?', 'The same logical queue owns durable event preservation.'],
      ['Move the durable returns queue from the kiosk to a branch appliance. What changes in the physical deployment view?', 'The queue runs on the branch appliance, introducing a kiosk-to-appliance link whose loss must be considered before promising acceptance.'],
      ['The acknowledgement allowance grows from 2.0 s to 2.4 s. With the other allocations fixed, how much margin remains?', 'The sequential budget becomes 0.4 s + 2.4 s + 0.3 s = 3.1 s. Against 3.0 s, the budget margin is −0.1 s. Reallocate time or revise the design before claiming feasible timing.'],
    ],
    sources: [nasa(4, '§§4.3–4.4, pp. 62–76'), sebok('System_Architecture_Design_Definition', 'System Architecture Design Definition')],
  }),
  lesson({
    id: 'interface-contracts',
    figureAfter: 'Give errors and timing a meaning', conceptFigures: { 'Agree what crosses the boundary': 'event-between-owners', 'Treat the contract as shared work': 'retries-inside-memory' }, lab: 'lost-reply', labPrompt: 'The lab opens after the first reply is lost. Step on to the end and count the posted returns. Then choose a new identifier for the second try, step to the end again and compare.', labModelNote: 'Only the first try can fail here. A real contract also covers repeated failures, a restart in the middle and an identifier that arrives after the catalogue has forgotten it.',
    title: 'Interfaces between owners',
    summary: 'Agree what crosses a boundary and how both sides interpret success, delay and retry.',
    outcome: 'Write an interface contract with an owner on each side and explicit handling of a lost acknowledgement.',
    minutes: 13,
    prerequisites: ['architecture-views'],
    intuition: 'The catalogue posts a return, but its reply never reaches the kiosk. From the kiosk’s point of view this looks just like a request the catalogue never received.',
    concepts: [
      ['Agree what crosses the boundary', 'An **interface** is a boundary across which elements interact. An **interface contract** states what can cross, what it means, who owns it on each side and what each party promises.\n\nA return event carries an event identifier and book identifier. Branch intake creates the event. The catalogue posts the event against the borrowing record.\n\nThe owners agree which fields are required, allowed versions, and the meaning of a successful **acknowledgement**, the reply that says the request was handled.'],
      ['Give errors and timing a meaning', 'A **timeout** ends a wait without establishing what happened on the other side.\n\nKeep the return pending and reuse the event identifier when retrying the same event. The catalogue treats a repeated identifier for the same event as the original return and reports the existing result. It flags a reused identifier with inconsistent data for resolution.\n\nThis intended repeat behaviour is **idempotency**.\n\nThe catalogue must coordinate durable recording of the identifier with the return update, including when an interruption occurs between processing and replying. Confirm the repeat rule with the catalogue owner.'],
      ['Treat the contract as shared work', 'Managing an interface means agreeing on the rules, checking that both sides follow them and coordinating changes between owners. Agree response meanings, units, how far back repeated identifiers can be recognised, and what happens outside the supported retry window.\n\nInclude physical and human exchanges. The book size and deposit signal matter at the intake. The pending-return list needs a clear handover owner.'],
    ],
    examples: [{
      title: 'Recover one return after a lost reply',
      text: `Follow E17, the identifier for the return of book B6. A durable record can be recovered after a restart.

| Step | Kiosk’s durable evidence | Catalogue’s durable evidence |
| --- | --- | --- |
| Kiosk accepts the book and sends E17 | Pending E17 in its local queue | None |
| Catalogue receives the request | Pending E17 | None yet. Receipt alone may only put the request in memory. |
| Catalogue records the return and E17 together, then replies | Pending E17. The reply is lost. | Posted return and recorded outcome for E17 |
| Kiosk retries E17 within the agreed window | Pending E17 until the reply arrives | Same posted return. The catalogue reads the saved outcome and sends it again. |
| Kiosk records the successful reply | E17 marked posted | Same posted return and outcome for E17 |

Capture both records for the recovery check. The catalogue's durable record explains why the retry can return the original result.`,
    }],
    practice: [
      ['A kiosk has a durable pending record for return E23. A trace shows the catalogue received its request and restarted before saving anything. What can the kiosk establish about E23?', 'The pending record establishes local acceptance. Under the contract, the kiosk can retry with the original ID.'],
      ['A kiosk has a durable pending record for return E23. A trace shows the catalogue received its request and restarted before saving anything. What durable outcome can the catalogue establish for E23?', 'None. The trace establishes receipt, but the catalogue has no durable posting or saved result for that request.'],
      ['A retry sends the same book identifier with a new event identifier. What obligation has changed?', 'The catalogue now sees a different event identity. The repeat rule applies to repeated submissions of the same event identifier. Preserve the original identity across a retry and check catalogue behaviour with a lost reply.'],
      ['One team proposes a 24 h recognition window and the other proposes retrying for 48 h. What should they resolve?', 'The teams need one compatible supported recovery window or an agreed way to resolve older events without blind replay. A replay after 24 h can fall outside the catalogue’s recognition window under these proposals. Record the shared decision and exercise the boundary case.'],
    ],
    sources: [nasa(6, '§6.3, pp. 135–138'), nasa(5, '§5.2, pp. 83–88')],
  }),
  lesson({
    id: 'trade-studies',
    figureAfter: 'Explain ratings and weights', conceptFigures: { 'Screen before scoring': 'capacity-screen' },
    title: 'Trade studies and sensitivity',
    summary: 'Screen alternatives against a requirement, then see how stakeholder priorities can change a preference.',
    outcome: 'Screen out an infeasible option and explain a ranking reversal between eligible concepts.',
    minutes: 15,
    prerequisites: ['interface-contracts'],
    intuition: 'Two designs clear the capacity requirement. Branch staff prefer easier recovery, but the maintenance team would rather service one appliance. Find how strongly each priority must count to change the choice.',
    lab: 'return-service-trade',
    labPrompt: 'Start at 50% recovery weight. Move it to 60% and then 75%. Compare the preferred concept at each weight and check what happens to the direct-posting option.',
    labModelNote: 'The capacity estimates screen concepts under R2’s assumptions. Eligible designs still need integrated testing. Fixed ratings and a single weight sweep illustrate sensitivity to preferences.',
    concepts: [
      ['Screen before scoring', 'A **trade study** compares options using agreed rules. First check which options meet the requirements, then compare the strengths of those left.\n\nThe Alder team estimates usable outage capacity by considering both room for books and durable records. Direct posting can accept 0 returns in the specified outage, kiosk storage can accept up to an estimated 150 and branch storage can accept up to an estimated 180. The branch connection is assumed available during this catalogue outage. Only concepts estimated to reach 120 enter this preference ranking.\n\nCapacity is one feasibility screen. R1 and R3 still need review.'],
      ['Explain ratings and weights', String.raw`For the two eligible designs, assign ratings from 0 to 5, higher being better, with anchors agreed before scoring. An anchor is a written example of what each number means, such as “5: one person can recover the queue in ten minutes”.

Recovery ease covers the expected staff effort to locate and replay queued records. Maintainability covers routine service effort and storage replacement.

The team gives kiosk storage 4 for recovery and 2 for maintainability because staff can reconcile at the station but must service each station individually. Branch storage gets 2 and 5 because recovery adds a handoff and maintenance can focus on one appliance.

$$S = w r + (1 - w)m$$

Here $S$ is a dimensionless weighted score on the 0–5 scale, $w$ is the dimensionless recovery weight from 0 to 1, $r$ is the recovery rating and $m$ is the maintainability rating, both dimensionless. The complementary weights sum to 1. This additive model treats the ratings as comparable and allows compensation across preference criteria.`],
      ['Find where the recommendation changes', '**Sensitivity analysis** asks how a decision changes when an assumption changes. At 50% recovery weight the branch design wins.\n\nSet the scores equal: 4w + 2(1 − w) = 2w + 5(1 − w). This gives 5w = 3, so w = 0.60. At that weight both score 3.2.\n\nAt higher weights kiosk storage leads under these fixed ratings. If the plausible range of priorities spans 60%, report the recommendation as conditional and check whether better evidence about the scores could settle it.\n\nRecord the decision owner, assumptions and evidence that would reopen the decision.'],
    ],
    examples: [{
      title: 'Compare equal weights',
      text: 'At 50% recovery weight, kiosk storage scores 0.50 × 4 + 0.50 × 2 = 3.0. Branch storage scores 0.50 × 2 + 0.50 × 5 = 3.5. Branch storage leads by 0.5 points among the two eligible concepts.',
    }],
    practice: [
      ['At 75% recovery weight, the kiosk storage concept scores 3.50 and branch storage scores 2.75. What is the margin of the leading concept?', 'Kiosk storage leads by 3.50 − 2.75 = 0.75 points under the assumed ratings.'],
      ['A site survey reduces branch storage’s usable capacity to 119 under R2 conditions. What happens at 50% recovery weight?', 'Branch storage falls below the 120-return screen and leaves the ranking. Kiosk storage is the only ranked option. Review the remaining assumptions and requirements before recommending procurement.'],
    ],
    sources: [
      nasa(6, '§6.8, pp. 160–170'),
      { label: 'MIT 16.842, Session 5, Tradespace Exploration and Concept Selection', url: 'https://ocw.mit.edu/courses/16-842-fundamentals-of-systems-engineering-fall-2015/resources/mit16_842f15_ses_5_design/' },
    ],
  }),
  lesson({
    id: 'technical-risk',
    figureAfter: 'Evaluate and name a response', conceptFigures: { 'Distinguish a possible event from a current issue': 'risk-or-issue', 'Decide who accepts what remains': 'what-remains' }, lab: 'bin-headroom', labPrompt: 'Start with 15 returns per hour, an alert at 120 books and a response of 1.5 h. Raise the rate to 30 and see whether staff still arrive in time. Then move the alert earlier until they do.', labModelNote: 'The rates and response times are example values. The lab tests one planned response. It does not say how likely a busy evening is.',
    title: 'Technical risk and response',
    summary: 'Describe an uncertain event, its consequence, and the signal that should prompt action.',
    outcome: 'Write a risk entry with an accountable owner, a trigger and a plan for residual risk.',
    minutes: 11,
    prerequisites: ['trade-studies'],
    intuition: 'The kiosk concept clears the capacity screen. A pilot branch predicts more returns after a holiday than on an ordinary evening.',
    concepts: [
      ['Distinguish a possible event from a current issue', 'A **technical risk** is a potential event or condition with consequences for technical objectives. If the number of accepted books approaches usable bin capacity before staff can clear it, more patrons may arrive than the service can accept.\n\nState the condition, event and consequence.\n\nA jam that already stopped intake is an **issue** needing immediate handling. It can also inform risk estimates for future service.'],
      ['Evaluate and name a response', 'Assess likelihood and consequence over a named setting and time, using measured or elicited information where available.\n\nRecord important uncertainty. A label such as “high” is meaningful only with agreed criteria.\n\nA **mitigation** reduces the likelihood or consequence of the event. Alder can add a fill alert and schedule an extra holiday collection.\n\nA **trigger** is an observed condition that initiates an action. The branch operations lead owns the alert response and records when it was exercised.'],
      ['Decide who accepts what remains', 'The **residual risk** is the chance and consequence of a problem that remain after taking steps to reduce it.\n\nAlerts may arrive after staff have left, so design the service to announce that intake is unavailable before taking custody of another book.\n\nAssign authority for accepting the remaining closure risk. Review capacity and alert records at agreed intervals and reopen the decision if the pilot assumptions stop holding.'],
    ],
    examples: [{
      title: 'Use a trigger with an explicit assumption',
      text: 'With 150 places available and an alert at 120 occupied, there are 30 places left. At an assumed arrival rate of 15 accepted returns per hour, that is 2 h of headroom if nobody empties the bin and arrivals follow that rate. A burst can use it sooner. The owner should compare actual response times and peak arrivals with that assumption.',
    }],
    practice: [
      ['At 30 returns per hour, how much headroom does the same trigger leave under the steady-rate assumption?', 'Divide 30 remaining places by 30 returns per hour to get 1 h. If staff need longer than an hour, the team can move the trigger earlier or arrange a faster response.'],
      ['The alert has passed a demonstration. What remains for the risk owner to check?', 'Check whether staff receive and act on alerts under real staffing conditions, whether the closure message appears before custody, and whether the residual disruption is acceptable. A working alert establishes one part of the response.'],
    ],
    sources: [nasa(6, '§§6.4.1–6.4.2, pp. 138–143')],
  }),
];
