import { replayProcedure } from './parkline.js';
import { sources } from './sources.js';

export const briefingLessons = [
  {
    id: 'decisions-in-practice',
    title: 'What should we ask the sponsor to approve?',
    summary: 'Distinguish a report of completed work from a proposal and a live decision briefing.',
    intro: true,
    minutes: 5,
    prerequisites: ['reports-and-uncertainty'],
    intuition: 'Telling somebody that the roof leaks is a report. Asking them for the money to mend it by Friday is a request. If you want the roof mended, you need both.',
    conceptFigures: {
      'Move from a result to a request': 'back-and-forward',
      'Use speaking time for the decision': 'minutes-for-the-decision',
    },
    concepts: [
      {
        title: 'Move from a result to a request',
        text: 'The Parkline report explains what the bench team observed. The sponsor can now authorise a small experiment that resolves an open question. A proposal is a request for resources or permission to do future work. It names the decision, the work, the person responsible and what the work will produce.',
      },
      {
        title: 'Use speaking time for the decision',
        text: 'A briefing is a short presentation that prepares people for an action or decision. Put the request where people will hear it and lead them through the most relevant evidence. Keep details available for questions. The evidence in the report, proposal and briefing should support the same bounded claim.',
      },
    ],
    questions: [],
    sources: [sources.assignments, sources.proposal, sources.presentation],
  },
  {
    id: 'pilot-proposal',
    title: 'Propose a bounded next step',
    summary: 'Turn a result into a resourced request with an owner, success criterion and stop condition.',
    minutes: 11,
    prerequisites: ['decisions-in-practice', 'revision-lab', 'decision-records'],
    markdown: true,
    intuition: 'You are not sure about a new paint colour, so you paint one square on the wall and look at it for a day. You also decide beforehand what would make you say no.',
    figureAfter: 'Specify what the work will establish',
    conceptFigures: {
      'Give the decision maker a choice': 'cost-of-each-choice',
    },
    concepts: [
      {
        title: 'Give the decision maker a choice',
        text: 'Name the action, authority, resources and date at the top. Link the evidence that makes the work worth doing and explain the cost of waiting.\n\nA reasonable alternative could be keeping the current design while diagnosing the gap. Compare alternatives using the relevant consequence and acknowledge costs such as staff time, disturbance to operations or delay.',
      },
      {
        title: 'Specify what the work will establish',
        text: 'A **pilot** is a limited trial designed to learn before a wider commitment. Name its question, method, owner and deliverable. State a measurable criterion for the next decision and a **stop condition**, the evidence or event that pauses the work. Choose criteria before observing the new data.\n\nKeep bench performance and deployment approval as distinct decisions, each with its own evidence needs.',
      },
    ],
    examples: [{
      title: 'Proposal P-02 to the operations sponsor',
      context: 'The operations sponsor needs to decide whether to reserve staff and bench time for the next comparison.',
      comparison: [
        { title: 'Original request', text: `“Approve the queue rollout because data recovery is faster.”` },
        { title: 'Decision requested', text: `Reserve one half-day of bench time and one test engineer to run a matched busy-load comparison this week. Keep field configuration unchanged during the test.` },
      ],
      text: `**Evidence and alternatives.** Bench report BR-01 confirmed four of four normal-load acknowledgements for the queue candidate and two of four for the current design. In a candidate-only busy run one ID was unresolved at the deadline and another was absent through 30 s. Waiting avoids the bench cost and leaves the cause and workload limit open.

**Recovery check.** The test engineer will repeat matched runs with the same V-01 inputs and the same five-message-per-second competing stream on both configurations. ${replayProcedure} Use the V-01 restoration-to-acknowledgement interval and inclusive 20 s criterion as a provisional busy bench screen.

**Separate live-freshness check.** Include identifiable new readings in the competing stream from restoration so the observation covers the period when live uploads compete with outage replay. On each configuration, the test engineer logs when the station generates each expected live ID and when the dashboard service records its matching acknowledgement, using the same bench time reference. Before testing, the operations sponsor and test engineer agree and record the inclusive maximum delay, the timing bound for this method, the number of paired runs, the generation window relative to restoration and the expected live IDs on the same schedule. Keep the log running through the last agreed deadline.

**Deliverable and next decision.** The sponsor reviews the BR-01 follow-up with the agreed test plan, run conditions, per-ID logs and separate verdicts for recovery and live freshness. Review a supervised one-station field pilot only when every candidate run confirms all four outage IDs by 20 s and the upper end of every expected live ID's timing interval is within the agreed limit. Pause advancement and investigate any missing, unresolved or late candidate reading, incomplete planned coverage or invalid log on either configuration.

The request commits time and a learning objective. A clean set of bench runs would support reviewing a pilot, with field conditions and risks still to be considered.`,
    }],
    lab: 'open-the-gate',
    labPrompt: 'One result keeps the gate shut. Find it and repair it, but first decide what you may change. Is it fair to raise the limit after you have seen the result?',
    labModelNote: 'P-02 also stops when a log is invalid or a reading is missing. The lab leaves those two cases out.',
    questions: [
      {
        prompt: 'In the first matched busy-load run, one candidate ID has a 20 s reading with a ±1 s bound. What should the test engineer do under P-02?',
        answer: 'Pause advancement and investigate. The interval is 19–21 s, so the deadline is unresolved. Preserve the actual reading and measurement bound in the report and identify what evidence can resolve it.',
      },
      {
        prompt: 'The sponsor says “approved” in response to P-02. What work has the sponsor approved?',
        answer: 'The half-day matched busy-load bench comparison and its written report. The proposal leaves a supervised field pilot for a separate decision after reviewing the new evidence.',
      },
    ],
    sources: [sources.assignments, sources.proposal],
  },
  {
    id: 'decision-presentation',
    title: 'Brief the decision and answer questions',
    summary: 'Build a short decision briefing that preserves the evidence limits when people ask questions.',
    minutes: 12,
    prerequisites: ['pilot-proposal', 'evidence-diagrams'],
    markdown: true,
    intuition: 'You catch the bus driver at a stop with one question. You ask, “Do you go to the station?” You do not start with your whole journey, because the doors are about to close.',
    figureAfter: 'Build a through-line for the meeting',
    conceptFigures: {
      'Answer within the evidence': 'answer-inside-the-fence',
    },
    concepts: [
      {
        title: 'Build a through-line for the meeting',
        text: 'A **through-line** is the sequence of claims that takes the audience from its question to a decision. Start with what people should decide. Use each slide to make one relevant step. Write a sentence heading stating the point and show the visual or fact that supports it.\n\nMove the full ledger and method to a backup slide with references. Keep enough source and context on the main slide that a reader can tell what the numbers measure.',
      },
      {
        title: 'Answer within the evidence',
        text: 'Restate the decision-relevant part of a question, give the shortest supported answer and explain what evidence would extend it. Treat “Will it work in the field?” as a question about scope. State the evidence for the tested condition and the unknown in the new condition. Close by repeating the decision and identifying who will record it.',
      },
    ],
    examples: [{
      title: 'Brief P-02 in three steps',
      context: 'The sponsor needs to hear the decision request before reviewing the bench evidence.',
      comparison: [
        { title: 'Original sequence', text: `“Queue overview → firmware log → test table → future work.” The sponsor has to infer what is up for approval.` },
        { title: 'Revised sequence', text: `1. **We request one half-day to compare both designs under busy load.** Say who will run the test and when the result comes back.
2. **The queue met the criterion in one normal-load run.** Show B1 and Q1 as two of four and four of four confirmed by 20 s from restoration to dashboard acknowledgement. Add the candidate-only busy result and its two exceptions beside the comparison. Point to BR-01 for the raw records and the ±1 s timing rule.
3. **Review a field pilot only after both bench checks pass.** Ask the sponsor for bench time and agreement with the test engineer on the live-freshness limit and coverage before testing. The engineer will report per-ID outage recovery and the separate generation-to-acknowledgement times for new readings. Ask the sponsor to review the BR-01 follow-up and hold advancement if any candidate result is missing, unresolved or late, or the planned observations are incomplete or invalid.` },
      ],
      text: `**Question.** “Did the queue cause the busy-load gap?”

**Spoken answer.** “We observed an absent acknowledgement for one ID in Q2. We have no matched busy-load baseline or diagnosis. The paired test and per-ID records will give us a way to investigate.”

The briefing preserves the same case boundary as the report and ends with the decision the sponsor can actually make.`,
    }],
    lab: 'four-of-four',
    labPrompt: 'Four successes in a row look perfect. Read how low the true rate could still be. Then find how many successes in a row you would need before you could speak of 95%.',
    labModelNote: 'This assumes separate trials under the same conditions. Four readings in one run share that run, so they say even less.',
    questions: [
      {
        prompt: 'A proposed slide heading reads “Results”. Write a sentence heading for the sponsor based on Q1, which confirmed all four expected acknowledgements by 20 s in one normal-load run.',
        answer: '“The queue met the 20 s criterion in one normal-load run.” The title names a decision-relevant result and its scope. The slide can supply the four-ID denominator and explain what the interval measures.',
      },
      {
        prompt: 'The sponsor asks “Can we count on a 95% success rate?” Write the short answer you would give in the meeting.',
        answer: '“We confirmed four of four acknowledgement timings in one normal-load bench run. That describes this run. To estimate a field success rate, we would need repeated trials on a defined population of conditions and an analysis designed for that question.”',
      },
    ],
    sources: [sources.presentation, sources.workshop, sources.assignments],
  },
];
