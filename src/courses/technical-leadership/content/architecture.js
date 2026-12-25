import { evidenceLine, pilotOptions, reviewPackets } from './case.js';
import { sources } from './sources.js';

const { adapter, direct } = reviewPackets.bench.outcomes;

export const architectureLessons = [
  {
    id: 'what-changes-at-a-boundary',
    title: 'What changes at a team boundary?',
    summary: 'Trace a museum observation through the recorder, archive and dashboard to see where teams need to agree.',
    outcome: 'Describe the promise carried by a shared interface and identify its two sides.',
    minutes: 5,
    intro: true,
    prerequisites: ['frame-a-technical-decision'],
    intuition: 'You write “see you at 7” to a friend. You mean the evening. Your friend, who gets up early, sets an alarm. The message arrived without a mistake, and you still did not agree.',
    figureAfter: 'Follow one record to its readers',
    conceptFigures: {
      'Agree on what crosses the boundary': 'same-number-other-meaning',
      'Lead the change across both sides': 'plug-and-adapter',
    },
    concepts: [
      {
        title: 'Follow one record to its readers',
        text: 'A gallery recorder stores a timestamped humidity reading during a network outage. When the network returns, it sends the waiting record. Collections Data needs it in the archive so staff can inspect historical measurements. Gallery Operations needs it in the dashboard so operators can tell whether the stream has recovered. Even though both read the same measurement, their software may interpret incoming records in different ways.',
      },
      {
        title: 'Agree on what crosses the boundary',
        text: 'An interface is where two parts of a system exchange something. An interface contract says what crosses that boundary and how each side will interpret it. Here it includes which identifier belongs to a reading, which unit the value uses, and what receiving a record means.\n\nAn update on the recorder side can change what the receivers see. If the teams release on different days, the change needs a way to work during the overlap or a coordinated changeover.',
      },
      {
        title: 'Lead the change across both sides',
        text: 'Architecture leadership keeps the overall structure and promises coherent as teams make local choices. Mara can ask whether an adapter, a part that translates between versions, lets the older archive keep its existing contract. If the design changes the contract, she brings Ivo into that choice. The two teams need explicit evidence that the sending and receiving parts agree. Nadia brings the view of the people who will operate and recover the system.',
      },
    ],
    questions: [],
    sources: [sources.interfaces, sources.judgement],
  },
  {
    id: 'read-the-interface-evidence',
    title: 'Read a versioned evidence packet',
    summary: 'Prepare for the design review by checking what a replay record measures and which version it supports.',
    outcome: 'Explain which facts in a replay packet support timing, record integrity and recovery.',
    minutes: 7,
    intro: true,
    markdown: true,
    prerequisites: ['what-changes-at-a-boundary'],
    relevance: 'Optional refresher: [Interface contracts](#course/systems-engineering/interface-contracts) explains how to define an exchange across separately owned parts.',
    intuition: 'You packed five bags for a trip and five bags come off the bus. Then you see that one of them belongs to a stranger. Counting was quick, but the names on the bags would have told you more.',
    figureAfter: 'Check that the same records arrived',
    conceptFigures: {
      'Read the boundary of a test': 'test-window',
      'Initial replay evidence': 'two-runs',
    },
    concepts: [
      {
        title: 'Check that the same records arrived',
        text: 'A stable identifier follows a reading every time it is sent. A test team can reconcile, or compare and account for, the expected list against the contents of each receiver. A match requires one occurrence for each expected identifier and the original timestamp, value and unit.\n\nA count of 200 alone could hide a duplicate and a missing reading. Each row in this case reports matched records after reconciliation and also checks for unexpected entries. The fictional runs in this case report no unexpected entries.',
      },
      {
        title: 'Read the boundary of a test',
        text: 'The test envelope is the set of conditions a run covers. At Alder it includes one gallery, one 200-record backlog, a restored network and the named build combination.\n\nThe measured window starts at network restoration and ends when sending finishes, including any unsuccessful delivery. The 15 min gate requires both that the sending window is short enough and that both receipts reconcile. A rollback rehearsal separately checks that restoring the previous configuration retains waiting records. Speed, correctness and recoverability need distinct observations.',
      },
      {
        title: 'Initial replay evidence',
        text: [evidenceLine(reviewPackets.bench, adapter), evidenceLine(reviewPackets.bench, direct),
          'These fictional records use the current archive importer and dashboard. E-17 tests the adapter build. E-18 tests the direct build. The combination lists the recorder-side build, archive importer and dashboard in order. In E-18 the older importer failed to interpret 18 records. The missing rollback result means no rehearsal evidence is available for that build combination. The records describe this bench setup and say nothing about a different importer version or a larger backlog.',
        ].join('\n\n'),
      },
    ],
    questions: [],
    sources: [sources.interfaces, sources.assessment],
  },
  {
    id: 'lead-the-design-review',
    title: 'Lead a review that can make a decision',
    summary: 'Turn architecture evidence and reviewer challenge into a disposition with an owner, action and review trigger.',
    outcome: 'Recommend a versioned design for a bounded pilot and write a finding that can be closed.',
    minutes: 16,
    markdown: true,
    prerequisites: ['what-changes-at-a-boundary', 'read-the-interface-evidence'],
    relevance: 'Optional refreshers: [Keep a decision record that can be revisited](#course/software-architecture-system-design/architecture-decisions) and [Constructive review](#course/technical-writing-communication/constructive-review).',
    intuition: 'Before a car can go on the road, somebody checks its brakes, its lights and its tyres. Good brakes do not make up for a broken light. Each check has its own answer, and each fault has its own repair.\n\nE-18 has the shorter replay time. Ivo asks to see the archive reconciliation while Nadia asks what happens if the change must be reversed. The review needs an answer to each before it can recommend live work.',
    figureAfter: 'Turn a challenge into a finding',
    conceptFigures: {
      'Set the decision and review criteria in advance': 'target-first',
      'Keep the disposition and residual risk visible': 'records-in-a-chain',
    },
    concepts: [
      {
        title: 'Set the decision and review criteria in advance',
        text: 'A technical review is a structured examination of a proposed design or result. Name the question for the meeting and the evidence people should receive before it. For Alder, entry needs the exact build combination, the expected replay set and both receipts. Success depends on the 200-record integrity requirement, the 15 min limit and a recorded rollback rehearsal. Reviewers can triage an incomplete submission, sorting what is missing by urgency, and identify missing work before the decision meeting.',
      },
      {
        title: 'Turn a challenge into a finding',
        text: 'A finding records what the evidence shows about a criterion. Ask each affected team to identify an assumption the others might miss. Ivo checks the older importer and Nadia checks the recovery procedure.\n\nWhere a required condition fails, capture the observed result and ask for a changed design, test or scope decision. Where evidence is missing, record the owner, check and need-by point. Someone verifies the result against the original criterion before closing the finding.',
      },
      {
        title: 'Keep the disposition and residual risk visible',
        text: 'A disposition is the review’s decision about the proposed next step. Mara records evidence, eligible scope, remaining exposure, owner and trigger. The record can permit bench work on a revised design while holding its live entry. An architecture decision record preserves the significant engineering choice and its alternatives over time.\n\nKeep the original with its evidence and link to a successor if a revision changes the decision. An operating permission comes from Nadia after the technical entry and other required approvals.',
      },
    ],
    examples: [{
      title: 'Two readings of the same review',
      context: 'Mara has the initial bench packet. The required outcome covers both receivers, elapsed replay and a rehearsed rollback. The papers sent out before the meeting, called the pre-read, contain the build combination and the receipts.',
      comparison: [
        { title: 'Meeting note', text: '“The direct build is faster. Ship if the operations team is comfortable.”' },
        {
          title: 'Decision record A-04',
          text: `E-17 supports technical entry for the tested adapter in one gallery. ${evidenceLine(reviewPackets.bench, adapter)} ${evidenceLine(reviewPackets.bench, direct)} Hold the direct build. Sol owns a changed direct build and a fresh reconciliation. Nadia retains live activation authority.`,
        },
      ],
      text: 'The paired records show why timing alone cannot settle the choice. For example, Sol can point to expected reading G018, recorded at 09:13 with a value of 49 percent relative humidity. The E-18 dashboard matches it, and the archive has no G018 entry. The adapter adds a mapping surface to maintain. Mara reopens A-04 on a changed receiver build, a result over 15 min or any integrity or recovery failure. Nadia checks closure of the operating prerequisites for the exact combination at handoff.',
    }],
    lab: 'alder-design-review',
    labPrompt: 'Start with the initial packet for the adapter. Select the direct build to separate a measured failure from missing rollback evidence. Then compare the new build and follow-up packets. Identify what changes technical entry and what approval is still needed.',
    labModelNote: 'The fixed records apply to one 200-record replay. A result exactly at 15 min meets the time criterion. The model checks technical evidence for one option at a time. Human reviewers still judge alternative trade-offs, residual risk and local permissions.',
    questions: [
      { prompt: 'An acceptable replay meets time and integrity on both receivers. The only rollback record applies to the old build. What finding should remain open?', answer: 'Recovery evidence is missing for the proposed combination. Ask Nadia to confirm a rehearsal of restoring prior operation while retaining queued records on that combination, with Sol supplying the build and run evidence. Hold technical entry pending closure.' },
      { prompt: 'A review records all 200 readings in 15 min and a passing rollback for a one-gallery test. A sponsor asks to activate all galleries. What does the technical evidence support?', answer: 'It supports technical entry within the tested one-gallery envelope. Take any larger proposal to Ruth for scope approval and check new loads and affected receivers with their owners. Nadia still authorises live activation.' },
    ],
    sources: [sources.assessment, sources.decision, sources.conflict],
  },
  {
    id: 'coordinate-the-pilot',
    title: 'Coordinate a pilot across teams',
    summary: 'Connect the reviewed release combination to named receipts, operating permission and a known recovery action.',
    outcome: 'Write a handoff that a receiving team can accept or hold using observable evidence.',
    minutes: 13,
    markdown: true,
    prerequisites: ['lead-the-design-review'],
    relevance: 'Optional refresher: [Build a release gate from dependencies](#course/technical-project-management/build-a-release-gate) shows how to track version, receipt and approval in a ledger.',
    intuition: 'In a relay race, the runners practise the moment when the baton changes hands. Both have to be there, and the first runner lets go only when the second one has it.\n\nThe gallery team reserves a weekday slot, and Collections Data plans an importer change. The adapter bench pass only helps if the operating window uses the same release combination.',
    figureAfter: 'Give a dependency two sides',
    conceptFigures: {
      'A-04 handoff for the one-gallery pilot': 'one-piece-differs',
      'Use the smallest cross-team meeting that closes the gap': 'write-or-meet',
    },
    concepts: [
      {
        title: 'Give a dependency two sides',
        text: 'A dependency is work, evidence or a decision another team needs before it can proceed. Record a provider and a receiver, the exact item exchanged, the latest useful receipt point and what counts as acceptance. Use a specific answer such as “Ivo accepts the unchanged archive contract on the named importer” or “Sol will test the new combination by the rehearsal”. Keep the unresolved item visible to everyone relying on it.',
      },
      {
        title: 'A-04 handoff for the one-gallery pilot',
        text: `- **Engineering:** Sol supplies Adapter 2.1, Import 1.4 and View 2.0 with E-17. Mara confirms technical entry only for that tested combination.
- **Collections Data:** Ivo confirms the existing archive contract still applies for this window. An importer change reopens A-04 and requires new joint evidence. Ivo approves any contract change.
- **Gallery Operations:** Nadia confirms the rehearsal and operating window, reviews both reconciliation outputs and makes the live decision. Operations holds activation if a required receipt is missing.
- **After activation:** On missing, duplicate or altered records, or a replay beyond 15 min under the agreed conditions, Nadia calls the hold and restores prior configuration with the queued records preserved. Sol records the observed combination and Mara reopens A-04 before any rerun.`,
      },
      {
        title: 'Use the smallest cross-team meeting that closes the gap',
        text: 'Confirm each commitment directly with its owner. A shared written ledger works when everyone agrees on the interface and evidence. Use a joint conversation when the teams disagree over the meaning of a receipt or face incompatible release windows. Record who will confirm what, by the point at which Operations would otherwise act. A reservation keeps the option open. The release only proceeds once the required owners have accepted their parts.',
      },
    ],
    examples: [{
      title: 'An importer change before the reserved window',
      text: 'Ivo warns that the scheduled version differs from the one in E-17. Mara reopens A-04. Sol and Ivo agree on the exact new combination and both receiver checks. Nadia holds activation and decides whether the reservation can remain provisional. The team can ask Ruth for a later window or propose retaining the old combination, with the version commitment recorded and confirmed by Ivo.',
    }],
    lab: 'ready-by-the-booking',
    labPrompt: 'Move “Version confirmed after” to 5 days and read how late the packet is. Then run the replay and the rehearsal in one shared slot. Is the packet ready before the gallery opens?',
    labModelNote: 'The version comes first because both checks need the exact builds. The lab counts whole days and leaves out approvals, which also need time.',
    questions: [
      { prompt: 'Nadia has reserved Tuesday. Sol provides a run ID without the receiver versions. What receipt remains open?', answer: 'The evidence-to-version receipt remains open. Sol supplies the exact tested combination and Ivo confirms the archive side. Mara verifies that A-04 covers the intended configuration. The reservation stays provisional while Nadia waits for the evidence.' },
      { prompt: 'After activation on the agreed build and load, the archive reports a missing record. Who acts first and what happens to A-04?', answer: 'Under the case charter Nadia calls the hold and restores prior configuration with the waiting records retained. Sol captures the evidence and Mara reopens A-04. Keep the old decision and link any successor.' },
    ],
    sources: [sources.interfaces, sources.assessment, sources.planning],
  },
];
