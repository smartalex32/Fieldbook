export const writingCheck = {
  id: 'writing-review-check',
  title: 'Check audience and revision',
  description: 'Choose the revision that preserves the facts and helps the reader decide what to do.',
  questions: [
    {
      id: 'operator-lead',
      lessonId: 'audience-and-explanations',
      prompt: 'The dashboard shows live readings, but outage ID 42 has no recorded acknowledgement. Which lead helps an operator decide what to include in the daily summary?',
      choices: [
        'Report the outage window now and ask support to confirm ID 42 later.',
        'Leave the outage window out until support confirms ID 42.',
        'Inspect the link restoration log to verify when live readings resumed.',
      ],
      correct: 1,
      explanation: 'The operator needs a summary decision. New readings do not establish that outage ID 42 is available.',
    },
    {
      id: 'review-severity',
      lessonId: 'constructive-review',
      prompt: 'A note asks operators to use the outage window and claims “all readings recovered”. The log has no acknowledgement for ID 42. Which review comment advances the decision?',
      choices: [
        'Suggestion. Use “all data recovered” to shorten the explanation.',
        'Question. Did the link restore before the displayed readings arrived?',
        'Blocking. The summary depends on ID 42. Add its acknowledgement evidence or qualify the claim.',
      ],
      correct: 2,
      explanation: 'This explains the consequence, points to the missing evidence and gives the author a specific repair.',
    },
  ],
};

export const handoffCheck = {
  id: 'handoff-check',
  title: 'Check the engineering handoff',
  description: 'Follow an obligation into a reviewable design and forward to a durable decision.',
  questions: [
    {
      id: 'verification-boundary',
      lessonId: 'requirements-handoff',
      prompt: 'Which record would let the test team check Parkline REC-01?',
      choices: [
        'Per-ID times from the gateway restoration record to dashboard acknowledgement, including missing IDs.',
        'Per-ID times from the first gateway upload to dashboard acknowledgement, including missing IDs.',
        'Per-ID times from the gateway restoration record to first send, including missing IDs.',
      ],
      correct: 0,
      explanation: 'REC-01 times each expected ID from recorded restoration to a matching dashboard acknowledgement.',
    },
    {
      id: 'option-evidence',
      lessonId: 'design-docs',
      prompt: 'A reviewer is deciding whether replay should take priority over new readings during busy load. Which comparison helps?',
      choices: [
        'Use the same busy load with both policies and compare recovery and live freshness.',
        'Use normal load for replay priority and busy load for live priority, measuring both outcomes.',
        'Use the same busy load with both policies and compare recovery times only.',
      ],
      correct: 0,
      explanation: 'The same input isolates the policy comparison. Both affected behaviours matter to the decision.',
    },
    {
      id: 'retained-rationale',
      lessonId: 'decision-records',
      prompt: 'New evidence leads the team to replace ADR-07. What should the updated records contain?',
      choices: [
        'An edited ADR-07 decision and the original status, so old links still work.',
        'A new ADR with rationale and a supersession link in ADR-07, which remains available.',
        'A new ADR and deletion of ADR-07, so readers find only the current decision.',
      ],
      correct: 1,
      explanation: 'A supersession link connects old evidence with the decision made at that time and directs readers to the current one.',
    },
  ],
};

export const evidenceCheck = {
  id: 'evidence-check',
  title: 'Check the evidence and interpretation',
  description: 'Trace an observed result to the judgement it supports under the stated conditions.',
  questions: [
    {
      id: 'missing-observation',
      lessonId: 'evidence-diagrams',
      prompt: 'The operational log ends at 30 s. The fourth expected ID has no recorded acknowledgement. How should the result be shown?',
      choices: [
        'Set the elapsed time to 30 s so the chart can show the reading.',
        'Remove the ID and restate the denominator as three measured IDs.',
        'Keep the ID and label it “No acknowledgement by 30 s”.',
      ],
      correct: 2,
      explanation: 'The ID remains part of the expected set. The log supplies the end of observation and no numeric receipt time for that ID.',
    },
    {
      id: 'deadline',
      lessonId: 'reports-and-uncertainty',
      prompt: 'A receipt time of 21 s has a ±1 s timing bound, with an inclusive 20 s deadline. How should it be classified?',
      choices: ['Confirmed timely', 'Unresolved timing', 'Definitely late'],
      correct: 1,
      explanation: 'The interval is 20–22 s. It includes 20 s, which is allowed, and values beyond the deadline.',
    },
    {
      id: 'claim-scope',
      lessonId: 'revision-lab',
      prompt: 'B1 and Q1 ran under normal load. Only the candidate ran in Q2 under busy load, with one missing ID. Which interpretation follows?',
      choices: [
        'The candidate performed better in the normal-load comparison. The busy run exposes an open question.',
        'The candidate performed better under busy load because Q1 recorded fewer late IDs than B1.',
        'The queue caused the missing acknowledgement because B1 observed every ID by 30 s.',
      ],
      correct: 0,
      explanation: 'Only the normal-load comparison is matched. Q2 shows an exception under a changed workload without identifying the cause.',
    },
  ],
};

export const briefingCheck = {
  id: 'briefing-check',
  title: 'Check the request and briefing',
  description: 'Keep the decision, evidence and limits intact through a sponsor conversation.',
  questions: [
    {
      id: 'bounded-ask',
      lessonId: 'pilot-proposal',
      prompt: 'Q1 confirms four of four normal-load receipts. In Q2, one deadline is unresolved and one ID is absent. Which sponsor request gives the team a bounded next step?',
      choices: [
        'Approve field rollout at one station and use field incidents to diagnose the missing ID.',
        'Approve the queue as the busy-load baseline, with a reliability statement to follow.',
        'Reserve bench time for matched busy-load runs and reconsider the pilot based on their evidence.',
      ],
      correct: 2,
      explanation: 'A matched bench test addresses the current gap while limiting the commitment. Pilot approval remains a separate decision.',
    },
    {
      id: 'briefing-answer',
      lessonId: 'decision-presentation',
      prompt: 'A sponsor asks why Q2 missed an ID. What should the presenter say?',
      choices: [
        'The queue failed because normal runs recorded acknowledgements for all IDs.',
        'The record shows the missing acknowledgement. A paired run and per-ID records can help diagnose it.',
        'The dashboard lost the reading permanently because the log ends without an acknowledgement.',
      ],
      correct: 1,
      explanation: 'The observation identifies a gap through the end of the log. Cause and eventual arrival need other evidence.',
    },
  ],
};

const parklineRoute = '#course/technical-writing-communication/';

export const capstone = {
  id: 'parkline-decision-packet',
  title: 'Capstone: Parkline decision packet',
  description: 'Prepare a revised report, a traceable decision and a sponsor briefing. The scored questions check interpretation. Use the criteria to review your own artefacts and rehearsal.',
  task: `Write a decision packet using these Parkline records.

- [Requirement REC-01 and verification method V-01](${parklineRoute}requirements-handoff). REC-01 requires all four normal-load bench acknowledgements by 20 s. V-01 starts at gateway-recorded restoration and stops at the dashboard service's logged acknowledgement for the matching ID. The current design uses a harness re-send triggered at recorded restoration and the candidate starts its own replay.
- [B1, Q1 and Q2 observation ledger](${parklineRoute}evidence-diagrams). Look for the table after the timing diagram. B1 and Q1 form the normal-load pair. Q2 is earlier candidate-only busy evidence, with one unresolved timing and one acknowledgement absent through 30 s.
- [Bench report BR-01](${parklineRoute}reports-and-uncertainty). This is the report to update with the new busy pair while retaining the earlier records.
- [Architecture decision record ADR-07](${parklineRoute}decision-records). The accepted queue decision applies to the bench candidate.
- [Proposal P-02](${parklineRoute}pilot-proposal). The request covers matched busy bench work with field configuration unchanged. Reviewing a pilot requires confirmed recovery and a separate live-freshness check, timed from generating a new reading to acknowledging it. The sponsor and test engineer agree on that limit before testing.

The team has run one matched busy-load bench pair using the V-01 replay procedures, the same five-message-per-second competing stream and expected IDs 41–44. B2 refers to the current design and Q3 to the queue candidate. Use the provisional inclusive 20 s busy screen and the stipulated ±1 s elapsed-time error bound. The acknowledgement log remained operational through 30 s.

Recorded elapsed times, in ID order 41, 42, 43 and 44.

- **B2 · Current design** — 13 s, 18 s, 21 s, 28 s.
- **Q3 · Queue candidate** — 11 s, 16 s, 19 s, 20 s.

A draft states “Every candidate reading made the deadline and the busy-load problem has been solved. Approve field deployment.” The records contain no live-freshness measurements.

- For the verifier, write a concise follow-up to BR-01 with the method reference, raw results, per-run counts and the interpretation. Retain Q2 as earlier candidate-only evidence and describe what the new end-to-end comparison adds under the two replay procedures.
- Write a constructive review comment on the draft. Link your follow-up to REC-01 and ADR-07, identifying what the busy screen and the existing requirement each cover. Propose the next decision and say whether the current ADR status needs to change on this evidence.
- Prepare a three-step sponsor briefing. Include a labelled small table or diagram, a caption or text equivalent, and a short answer to “What did the queue fix?”. End with a specific bench request and explain what separate live-freshness evidence the sponsor needs before reconsidering a pilot.`,
  criteria: [
    'The raw eight readings and their run conditions remain recoverable. Each timing class follows from the given bound and inclusive deadline.',
    'The report distinguishes the matched end-to-end busy comparison under V-01, the earlier unmatched Q2 run and the approved normal-load requirement.',
    'The review comment locates the overclaim, gives its decision consequence and asks for a repair grounded in the evidence.',
    'The recorded decision preserves the bench-only scope and explains what evidence would prompt reconsideration.',
    'The briefing can be understood from its caption or text equivalent. It names the next bench action and its owner. It holds pilot advancement until recovery is confirmed and the sponsor reviews a separate per-ID live-freshness check against the limit and coverage agreed with the test engineer before testing.',
  ],
  questions: [
    {
      id: 'q3-verdict',
      lessonId: 'reports-and-uncertainty',
      prompt: 'Using the stated bound and inclusive deadline, what does Q3 show?',
      choices: [
        'Four confirmed timely IDs, because the largest observed time is 20 s.',
        'Three confirmed timely IDs and one unresolved timing, because 20 s spans 19–21 s.',
        'Two confirmed timely IDs and two unresolved timings, because 19 s and 20 s both touch the limit.',
      ],
      correct: 1,
      explanation: 'The upper ends for the first three readings are 12 s, 17 s and 20 s. The fourth reading has an upper end of 21 s and a lower end of 19 s.',
    },
    {
      id: 'b2-verdict',
      lessonId: 'evidence-diagrams',
      prompt: 'How many B2 readings are confirmed timely, definitely late and unresolved, in that order?',
      choices: ['Two, one, one', 'Two, two, zero', 'Three, one, zero'],
      correct: 0,
      explanation: 'The first two intervals end before 20 s. The 21 s reading spans 20–22 s and is unresolved. The 28 s reading has a lower end of 27 s and is definitely late.',
    },
    {
      id: 'capstone-decision',
      lessonId: 'pilot-proposal',
      prompt: 'Which action follows from the paired result and the absence of live-freshness data?',
      choices: [
        'Advance to the field pilot because Q3 confirmed more receipts than B2.',
        'Supersede the queue ADR because Q3 has an unresolved timing.',
        'Hold pilot advancement and investigate the borderline timing and live freshness.',
      ],
      correct: 2,
      explanation: 'The matched result improves the comparison but the proposal requires every candidate timing to be confirmed and a separate live-freshness check. ADR-07 already limits acceptance to the bench candidate.',
    },
  ],
};
