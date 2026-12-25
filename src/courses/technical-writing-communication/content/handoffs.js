import { replayProcedure } from './parkline.js';
import { sources } from './sources.js';

export const handoffLessons = [
  {
    id: 'engineering-handoffs',
    title: 'What must the next team know?',
    summary: 'Follow an operational need through a requirement, design document and decision record.',
    intro: true,
    minutes: 5,
    prerequisites: ['audience-and-explanations'],
    intuition: 'You order a cake by phone and say, “Something nice for Saturday.” The baker needs more than that. How many people will eat it? At what time? Is there anything they must not eat?',
    conceptFigures: {
      'The teams have different questions': 'need-to-obligation',
      'Keep the reasons for the design': ['hold-until-confirmed', 'choice-and-reason'],
    },
    concepts: [
      {
        title: 'The teams have different questions',
        text: 'Parkline operators need the outage readings before they can complete a daily summary. A requirement turns that need into an agreed obligation a test team can check. At Parkline, it names which readings must reach the dashboard, under what conditions and by when. The need explains why the obligation matters.',
      },
      {
        title: 'Keep the reasons for the design',
        text: 'A design document proposes how the system will meet the requirement, including alternatives and their trade-offs. A queue is a holding area for items waiting to be sent. Replay means sending stored readings again.\n\nThe Parkline team can review a design that holds readings in a queue until the dashboard acknowledges them. Once the team makes a significant architectural choice, an architecture decision record, or ADR, captures the choice, why it was made and what follows from it.',
      },
    ],
    questions: [],
    sources: [sources.requirement, sources.design, sources.adr],
  },
  {
    id: 'requirements-handoff',
    title: 'Write a requirement someone can verify',
    summary: 'Hand off a measurable obligation with a trigger, completion event and linked test evidence.',
    minutes: 13,
    prerequisites: ['engineering-handoffs'],
    markdown: true,
    relevance: 'The handoff reading introduces the requirement and design document. For a fuller treatment of requirement quality, see [Writing measurable, verifiable requirements](#course/requirements-engineering/req-iso29148-gtwr-quality).',
    intuition: '“Come early” means ten minutes to one person and an hour to another. “Be at the door by 8:45” means the same to everybody, and anyone with a watch can check it.',
    figureAfter: 'Make two readers test the same thing',
    conceptFigures: {
      'Give the obligation an address': 'follow-the-id',
      'Describe what the tester will observe': 'four-verdicts',
    },
    concepts: [
      {
        title: 'Make two readers test the same thing',
        text: 'A **testable requirement** gives independent readers the same basis for judging whether a system meets an obligation. A bench test exercises the system in a controlled setup. Name the responsible system, its observable behaviour, a trigger, a completion event and the operating conditions.\n\n“Within 20 seconds (s)” is an inclusive deadline here, meaning elapsed time of exactly 20 s is allowed. Say which population is covered. “Each of four readings” gives a different test from a deadline on the first or average reading.\n\nNASA’s guide to good requirements gives three words fixed jobs. **Shall** marks something that must be met and tested. **Should** marks a goal. **Will** states a fact.',
      },
      {
        title: 'Give the obligation an address',
        text: 'Give the requirement a stable ID so a design, a test and a result can point back to the same text. This is **traceability**, the ability to follow a claim or obligation to its source and downstream evidence. Record the rationale separately.\n\nWhen an operating limit is still unknown, name the owner and what must be resolved before committing to it. Keep the technical approach in the design when several solutions could satisfy the same need.',
      },
      {
        title: 'Describe what the tester will observe',
        text: 'Define a reference event and a matching method, along with how to handle missing evidence. A verifier wants to know whether each expected ID has an acknowledgement within the permitted interval.\n\nA product owner wants to know whether that behaviour meets the operational need. Those judgements can differ. A perfectly tested bench requirement can still leave a real workflow uncovered.',
      },
    ],
    examples: [{
      title: 'Parkline requirement handoff',
      context: `**Need.** Operators need outage readings before they can complete the daily soil summary.`,
      comparison: [
        { title: 'Original handoff', text: `“After reconnect, sync data quickly with a queue.”` },
        { title: 'REC-01', text: `“In the normal-load bench scenario with one station and four distinct buffered outage IDs, the Parkline system shall record a dashboard acknowledgement for each expected ID within 20 s of the gateway recording link restoration.”` },
      ],
      text: `**Rationale.** A receipt at the dashboard service is a useful proxy, a stand-in measurement, for when the reading can be made available. Display rendering and higher load need their own evidence.

**Verification record V-01.** The **harness** is the test program that plays the outage and sends the readings. The **candidate** is the new queue design, and the baseline is the current design.

Reset the bench between runs. Use the same station, four expected IDs (41–44) and contents, staging order, scripted outage and restoration, and upload workload for both configurations in a matched pair. Normal load has no competing uploads. Stage the outage readings in the harness for the baseline and in the gateway queue for the candidate.

${replayProcedure}

Use the gateway restoration event as time zero and the dashboard service's recorded acknowledgement for the matching ID as the endpoint. Use one bench time reference and observe through 30 s. Preserve the elapsed times, the agreed ±1 s timing error bound and any missing acknowledgements in the run record. Judge each ID against the inclusive 20 s limit. The timed interval includes each configuration's replay initiation, so the result compares the full paths under these procedures.

The revised handoff lets a tester identify the denominator, meaning the four expected IDs that every verdict counts against, the two timing events and the verdict rule. It leaves design choices to the review.`,
    }],
    lab: 'stop-the-clock',
    labPrompt: 'The first wording passes this run. Change where the clock stops, and then change which readings are judged. Which wording is REC-01, and what does it say about the run?',
    labModelNote: 'The service times come from a recorded run of the current design, called B1 later in the course. The sending times are invented for this lab.',
    questions: [
      {
        prompt: 'The gateway sent four IDs within 15 s of restoration. The dashboard acknowledged three IDs in that time. What does V-01 still require?',
        answer: 'V-01 needs distinct dashboard acknowledgements for all four expected IDs by 20 s from recorded restoration, under the declared measurement rule. A gateway send occurs at a different point in the path.',
      },
      {
        prompt: 'A sponsor requests the same deadline under busy load but cannot yet define busy. What should the handoff record?',
        answer: 'Record a pending operating condition, an owner and the evidence needed to resolve it, for example a competing-upload rate and burst pattern agreed by operations. Keep the committed normal-load wording and its record traceable.',
      },
    ],
    sources: [sources.requirement],
  },
  {
    id: 'design-docs',
    title: 'Make a design reviewable',
    summary: 'Describe the system boundary and use a common criterion to compare two designs.',
    minutes: 14,
    prerequisites: ['requirements-handoff', 'constructive-review'],
    markdown: true,
    intuition: 'Before you pay for a new kitchen, you look at the drawing. Moving a sink on paper takes a minute. Moving it after the pipes are in costs a week.',
    figureAfter: 'Draw the path that review depends on',
    conceptFigures: {
      'State what the review can change': 'inside-the-review',
      'Compare alternatives on the same job': 'same-four-readings',
      'Draw the path that review depends on': 'repeated-id',
    },
    concepts: [
      {
        title: 'State what the review can change',
        text: 'Lead with the problem, goal and review request. State what this design covers and which nearby problems are outside its scope. Link the requirement or evidence so reviewers can check the starting point. Order the sections so a reader can first understand the problem, then follow the proposed path, compare alternatives and respond to the open question.',
      },
      {
        title: 'Draw the path that review depends on',
        text: 'The figure follows a reading ID from the station through the gateway and forward link to the dashboard service. In the candidate path, the gateway holds a local copy until a matching acknowledgement arrives.\n\nThe service can record an acknowledgement and send it back. A missing return acknowledgement can cause another send, so reviewers need to ask how the service recognises a repeated ID.',
      },
      {
        title: 'Compare alternatives on the same job',
        text: 'Use one workload and one criterion per comparison. A **trade-off** is a gain bought with a cost or consequence. Immediate upload uses little local storage and provides no replay path for missing readings in the current design.\n\nA local queue provides a replay path and needs retention, retry rules and handling of duplicate arrivals. State what evidence could overturn the recommendation, such as replay preventing new readings from arriving on time.',
      },
    ],
    examples: [{
      title: 'Design note DD-04 for review',
      text: `**Context and goal.** Outage readings can remain missing after live uploads resume. Support REC-01 for a normal-load replay at one station. Dashboard display changes and busy-load qualification are outside this design review.

**Current design.** Send readings directly. The current gateway has no automatic local replay. In V-01, the harness automatically re-sends the staged IDs at gateway-recorded link restoration, with no human response delay.

**Candidate.** Hold each reading locally, retry after restoration and remove it when the gateway receives its matching dashboard acknowledgement. Use the unique reading ID to avoid counting a repeated arrival twice. Bound the queue and record when it fills. The added local state must remain inspectable.

**Open review decision.** Should new live readings get priority over replayed readings when both are waiting? Live freshness is how soon a reading generated after restoration is acknowledged, measured from its generation at the station to the dashboard service's recorded acknowledgement for that ID. Compare outage recovery and live freshness under the same mixed workload before authorising wider use.

This is a proposal with a precise review question. V-01 will supply evidence about the normal-load criterion. A separate mixed-load run can expose a risk and guide the next design review.`,
    }],
    lab: 'share-the-link',
    labPrompt: 'With outage readings first, read the longest time a new reading takes from ready to arrived. Switch to new readings first. What happens to the 20 s limit? Then look for traffic that suits both.',
    labModelNote: 'A simple queue with a steady rhythm. It leaves out lost messages, repeated sends and the time a confirmation needs.',
    questions: [
      {
        prompt: 'What should a reviewer ask about removing a queued reading immediately after the first send?',
        answer: 'Ask how the gateway would recover when the dashboard never acknowledged that ID. Deletion on send would lose the replay copy before the system observes the completion event tied to REC-01.',
      },
      {
        prompt: 'The candidate is faster in a four-reading bench run. A reviewer claims it will still be faster during peak upload traffic. What evidence should the design doc request?',
        answer: 'Request a busy-load comparison with the same expected IDs, competing-upload pattern and timing endpoints for both alternatives. Preserve missing readings and compare live freshness as well as replay if live priority is at issue.',
      },
    ],
    sources: [sources.design, sources.illustrating],
  },
  {
    id: 'decision-records',
    title: 'Record why the team chose a design',
    summary: 'Write a small architecture decision record that future teams can interpret and supersede.',
    minutes: 11,
    prerequisites: ['design-docs'],
    markdown: true,
    intuition: 'There is an odd little shelf behind a door in your new home. Nobody knows why it is there, so nobody dares to remove it. A short note from the person who built it would have settled the matter.',
    figureAfter: 'Record a choice at a useful scale',
    conceptFigures: {
      'Tell a future reader when to reconsider': 'old-record-stays',
    },
    concepts: [
      {
        title: 'Record a choice at a useful scale',
        text: 'An **architecture decision record** captures one significant choice affecting an interface, a dependency or an important system property. Record a title or ID, the circumstances and constraints, the decision, its status and its consequences. A design document can hold several open proposals. A decision record gives a reader the disposition of a particular choice and points to the analysis.',
      },
      {
        title: 'Tell a future reader when to reconsider',
        text: 'Keep the decision scoped to what was agreed. Include the downside and a condition that would prompt review. **Supersession** means a later record replaces the decision while the original remains available as history. Link the old and new records and update the old status so references still explain what happened at the time.',
      },
    ],
    examples: [{
      title: 'From meeting note to ADR-07',
      text: `**Meeting note.** “Everyone liked the queue. Go ahead.”

**Status.** Accepted for the bench candidate.

**Context.** The current design has no automatic replay for outage readings. REC-01 sets a dashboard acknowledgement deadline in the normal-load bench scenario. DD-04 compares direct send and a gateway queue.

**Decision.** Keep a local copy in the candidate until the gateway receives the matching dashboard acknowledgement.

**Consequences.** The gateway can attempt replay after reconnection. The team must bound local state and account for repeated arrivals. Use V-01 for bench evidence. If repeated busy-load runs leave queued IDs missing, reopen the choice before expanding the pilot.

Recording acceptance for the bench candidate gives implementers permission to build and evaluate it. The decision has a future review trigger and a link to the criteria.`,
    }],
    questions: [
      {
        prompt: 'After new evidence the team accepts a queue saved to disk at the gateway instead. How should it record the change?',
        answer: 'Create a new ADR naming the new way to store the queue, the evidence and consequences. Mark ADR-07 superseded and link the new record. Readers of earlier tests can still see why the first queue was chosen.',
      },
      {
        prompt: 'Which sentence belongs in the consequences of ADR-07, so a future engineer can review the design responsibly?',
        answer: '“The gateway must retain each ID across retries, and the dashboard must handle repeated arrivals of the same ID.” It records work and risk introduced by the choice.',
      },
    ],
    sources: [sources.adr, sources.design],
  },
];
