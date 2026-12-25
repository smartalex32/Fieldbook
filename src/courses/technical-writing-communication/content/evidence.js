import { deadline, observationEnd, replayProcedure, timingBound } from './parkline.js';
import { sources } from './sources.js';

export const evidenceLessons = [
  {
    id: 'evidence-brief',
    title: 'What did the test actually establish?',
    summary: 'Distinguish a test record, a reported result, an interpretation and a recommendation.',
    intro: true,
    minutes: 6,
    prerequisites: ['requirements-handoff'],
    intuition: '“The shop is closed,” says a friend. Did they stand in front of the door, or did somebody tell them? What you do next depends on how they know.',
    conceptFigures: {
      'Follow the claim back to the event': 'chain-back-to-the-event',
      'Connect the finding to a decision': 'finding-to-action',
      'Give uncertainty a name': 'spread-or-blur',
    },
    concepts: [
      {
        title: 'Follow the claim back to the event',
        text: 'The Parkline team wants to know whether queued readings reach the dashboard after an outage. An observation records an event, such as which reading was acknowledged and how many seconds had elapsed.\n\nThe test record holds those observations and the conditions under which the team made them. That record is evidence when it bears on a specific claim. A result can summarise the observations, for example by counting how many readings clearly arrived by the deadline.',
      },
      {
        title: 'Connect the finding to a decision',
        text: 'An interpretation explains what the result means for the question. A recommendation proposes what to do next. A useful recommendation gives readers enough of the underlying record to check the interpretation. In a report, preserve the links to the procedure, the requirement and the run so someone else can retrace the claim.',
      },
      {
        title: 'Give uncertainty a name',
        text: 'A timing error bound describes how far a recorded time could be from the actual elapsed time under the stated method. Different runs can also give different outcomes because workload or behaviour changes. One bound describes measurement. Evidence from repeated and varied runs is needed to understand variation across runs.',
      },
    ],
    questions: [],
    sources: [sources.workshop, sources.results, sources.discussion, sources.uncertainty],
  },
  {
    id: 'evidence-diagrams',
    title: 'Draw the boundary before showing the result',
    summary: 'Use diagrams, captions and tables to show what an engineering measurement actually covers.',
    minutes: 12,
    prerequisites: ['evidence-brief', 'design-docs'],
    markdown: true,
    intuition: 'You time a friend who runs around the park. Do you stop the watch at the gate or at the bench behind it? If you do not say which, nobody can compare that time with another one.',
    figureAfter: 'Draw the event boundary',
    conceptFigures: {
      'Choose the view that answers the question': 'path-or-table',
      'Preserve the observations readers will compare': 'a-gap-that-stays-visible',
    },
    concepts: [
      {
        title: 'Choose the view that answers the question',
        text: 'A process diagram is useful when order, direction or responsibility matters. For REC-01, the Parkline requirement that each outage reading be acknowledged within 20 seconds (s), the verifier asks where timing starts and stops. A comparison table is useful when the reader needs exact values, conditions and exceptions.\n\nBegin with a sentence that the visual and its caption must support. Include the labels a reader will need to reach it without hearing your explanation.',
      },
      {
        title: 'Draw the event boundary',
        text: 'A **measurement boundary** specifies which events or parts of a system the observation covers. Here it starts at gateway-recorded restoration and stops when the service logs the dashboard acknowledgement for the ID. A gateway send is an intermediate event. The rendered chart shown to the operator lies outside the timed interval.\n\nLabel the events and name what each arrow represents. A text alternative should convey the same relationship to a reader who cannot see the figure.',
      },
      {
        title: 'Preserve the observations readers will compare',
        text: 'Name the unit, how cases were grouped and how gaps are shown. Under normal load one station replays four IDs with no competing upload. The busy run adds a competing stream at a fixed rate of five messages per second in the classroom harness.\n\nLeave the absent observation visible and state when the record ended. Critical information needs a word, distinct shape or label alongside any use of colour.',
      },
    ],
    examples: [{
      title: 'V-01 observation ledger for REC-01',
      context: `**Reader task.** A verifier needs to compare the matched normal-load runs and find the busy-load exception. Each time is elapsed from gateway-recorded link restoration to the recorded dashboard acknowledgement. The acknowledgement log remained operational through ${observationEnd} s.`,
      comparison: [
        { title: 'Weak caption', text: `“Sync time by ID.”` },
        { title: 'Revised caption', text: `“Dashboard acknowledgement elapsed time for four expected outage IDs. B1 and Q1 use the same normal-load scenario. Q2 introduces a competing stream and has no acknowledgement for ID 44 by ${observationEnd} s.”` },
      ],
      text: `Read the observation ledger after the timing diagram. B1 is the baseline, the current design used for comparison. The harness automatically re-sent the four staged IDs when the gateway recorded restoration. Q1 and Q2 use the queue's own restoration handling to start replay. The table preserves what was recorded and lets a reader distinguish the normal pair from the additional busy run.`,
    }],
    lab: 'draw-the-missing-time',
    labPrompt: 'ID 44 has been left out, and the run looks complete. Try the other three choices and watch the average. Which one would you defend in front of a verifier?',
    labModelNote: 'The times are run Q2. You can change the time of ID 43 to see how much a single value moves the average.',
    questions: [
      {
        prompt: 'A process diagram stops the timer at “gateway sends ID”. Which event and label should replace that stop for REC-01?',
        answer: 'Stop at “dashboard service logs acknowledgement for ID”. A send is only the next system action. The measured endpoint is the service-side event that can be matched to the expected ID.',
      },
      {
        prompt: 'The busy run lacks an acknowledgement for ID 44 by 30 s, with the log operating through that time. What should its table cell say?',
        answer: '“No acknowledgement by 30 s.” The cell preserves an observed absence and the observation window. No elapsed duration was recorded for that ID.',
      },
    ],
    sources: [sources.figure, sources.illustrating, sources.meche],
  },
  {
    id: 'reports-and-uncertainty',
    title: 'Report what happened and what it supports',
    summary: 'Write a bench report whose findings preserve the measurement boundary, missing evidence and uncertainty.',
    minutes: 15,
    prerequisites: ['evidence-diagrams'],
    markdown: true,
    relevance: 'This report uses a supplied timing bound. [Separate repeatability from measurement uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty) gives a fuller treatment of variation and its effect on comparisons.',
    intuition: 'A kitchen scale shows 200 g, and it can be wrong by 5 g. If a recipe allows no more than 200 g, you cannot be sure that you kept to it. A reading of 190 g would leave no doubt.',
    figureAfter: 'Compare the full interval with the limit',
    conceptFigures: {
      'Make the report inspectable': 'trace-the-total',
      'Name the reason the claim could change': 'limits-or-coverage',
    },
    concepts: [
      {
        title: 'Make the report inspectable',
        text: 'Lead with the test question and a summary that states the main finding and its reach. In the body give the method, results, interpretation and limitations. A method supplies the configuration, input, timing endpoints and decision rule.\n\nKeep raw times by run or link an identified record, then report any derived totals. This lets a second reader check a claim without relying on your interpretation.',
      },
      {
        title: 'Compare the full interval with the limit',
        text: `The case sets an agreed elapsed-time error bound of ±${timingBound} s for each observed time, measured against one bench time reference. A displayed 15 s therefore means an interval from 14 s to 16 s. Confirm arrival by the inclusive ${deadline} s deadline when the upper end is at or below ${deadline} s.

Call it definitely late when the lower end exceeds ${deadline} s. When the interval crosses the deadline, classify the timing as unresolved. An operational log with no acknowledgement by ${observationEnd} s supplies an observed absence, which prevents confirming the four-ID criterion.`,
      },
      {
        title: 'Name the reason the claim could change',
        text: 'Distinguish measurement limits from test coverage. The timing bound applies to the elapsed-time method and gives no probability for a particular interval. One run per configuration provides little evidence about variation. The busier candidate run probes a different workload and lacks a matched baseline.\n\nKeep these qualifications near the relevant claim. Then propose the smallest useful test of the unresolved point, such as repeating both designs under the same competing upload.',
      },
    ],
    examples: [{
      title: 'Bench report BR-01',
      context: 'The verification engineer needs to decide what the normal-load bench comparison establishes and which conditions still need evidence.',
      comparison: [
        { title: 'Original summary', text: `“The queue fixed recovery. All observed results were on time.”` },
        { title: 'Question and revised summary', text: `Does the queue candidate support REC-01 in the normal-load bench exercise? Under the V-01 replay procedures, the candidate confirmed all four normal-load acknowledgements by 20 s. The current design confirmed two. Wider load coverage remains open.` },
      ],
      text: `**Method.** Apply [V-01](#course/technical-writing-communication/requirements-handoff) to IDs 41–44. ${replayProcedure} Time from gateway-recorded restoration to the service's recorded acknowledgement for each ID, using one bench time reference and the agreed ±1 s elapsed-time bound. Observe through 30 s. B1 and Q1 use the same station, outage fixture and inputs with no competing uploads. Q2 adds a five-message-per-second competing stream for the candidate only.

**Raw result.** Q1 recorded 8 s, 11 s, 13 s and 15 s in ID order. Q2 recorded 12 s, 17 s, 20 s and no acknowledgement for ID 44 by 30 s. B1, Q1 and Q2 remain available in the V-01 ledger.

**Derived result.** The largest Q1 reading, 15 s, has an upper bound of 16 s. All four Q1 readings are confirmed timely. B1 has two confirmed timely readings and two definitely late. In Q2, 20 s spans 19–21 s, leaving ID 43 unresolved. ID 44 is absent from the operating log through 30 s. The other two Q2 readings are confirmed timely.

**Interpretation and action.** Q1 meets the four-ID criterion in this bench run. The normal pair compares elapsed time from restoration through acknowledgement under the two replay procedures, including replay initiation. Isolating the queue's effect would require a controlled test that aligns replay initiation. Q2 documents a busy-load concern with no matched baseline to investigate the gap. Repeat both configurations under the same busy load and inspect per-ID records before proposing broader use.`,
    }],
    lab: 'cross-the-deadline',
    labPrompt: 'The recorded time is 19.5 s and the answer is still “cannot tell”. Find the latest recorded time that is safely in time. Then make the clock error smaller and try again.',
    labModelNote: 'The bound is a fixed limit on the error in both directions, as in the Parkline case. It is not a probability.',
    questions: [
      {
        prompt: 'A verifier records 19 s with a ±1 s error bound for an inclusive 20 s requirement. How should they classify the timing?',
        answer: 'The elapsed-time interval is 18–20 s. Its upper end is 20 s, so it is confirmed timely under the stated decision rule.',
      },
      {
        prompt: 'An author writes “three of three observed IDs recovered in the busy run.” There were four expected IDs, and ID 44 is absent through 30 s. Rewrite the result so the denominator is clear.',
        answer: '“Three of four expected IDs had recorded dashboard acknowledgements by 30 s. ID 44 had no acknowledgement by the end of the operational log.” The count refers to observed acknowledgements. Confirming arrival by 20 s requires applying the timing rule to the three observed times.',
      },
      {
        prompt: 'Which part of “The candidate recorded a missing ID under busy load, so the queue caused the loss” goes beyond the evidence?',
        answer: 'The causal explanation goes beyond the result. The case observed an absent acknowledgement under busy load. Diagnose the cause from event logs and matched or controlled tests. The case also gives no evidence of eventual loss after the observation window.',
      },
    ],
    sources: [sources.results, sources.discussion, sources.assignments, sources.uncertainty],
  },
  {
    id: 'revision-lab',
    title: 'Revise a claim when the evidence changes',
    summary: 'Choose defensible wording for the available evidence and audience, then inspect its limitations.',
    minutes: 16,
    prerequisites: ['reports-and-uncertainty'],
    markdown: true,
    lab: 'parkline-revision',
    labPrompt: 'Start with the two matched normal-load runs. Choose a revision for the verification engineer and check its wording. Add the busy-load run and identify the exact observations that change what you can say. Then switch to the sponsor and revise the action.',
    labModelNote: 'The three runs are fixed synthetic records. Changing the evidence set reveals an additional record and changes the interpretation task. The model does not simulate network behaviour or estimate reliability.',
    intuition: 'You tell a friend that a restaurant is good. Then you eat there again and wait an hour for your food. You do not have to take back the first meal. You do have to change what you say.',
    conceptFigures: {
      'Keep the evidence while changing the message': 'same-evidence-two-messages',
      'Rewrite the implication when the scope changes': 'stretch-the-claim',
    },
    concepts: [
      {
        title: 'Keep the evidence while changing the message',
        text: 'Start the revision with the available run records. Preserve the timing boundary and denominator. Then identify the audience and the next action.\n\nThe verification engineer needs reproducible conditions and the strongest test verdict. The sponsor needs an approval request with the evidence and its limiting condition close by. Both need to know when an observation is absent or a deadline is unresolved.',
      },
      {
        title: 'Rewrite the implication when the scope changes',
        text: 'Adding a stress run changes what you must report about the candidate and what you can responsibly recommend. Check whether it adds the same comparison as before or a different operating condition. After reviewing an example revision, explain which words set the limits of the evidence and which words request an action.',
      },
    ],
    questions: [
      {
        prompt: 'With Q2 visible, write an engineering note for ID 43. The elapsed time is 20 s, the agreed bound is ±1 s and the deadline is inclusive at 20 s.',
        answer: '“Q2 ID 43 was recorded at 20 s from restoration to dashboard acknowledgement. With the ±1 s elapsed-time bound, timing spans 19–21 s and its deadline verdict is unresolved.” The interval and the verdict are both available for review.',
      },
      {
        prompt: 'With Q2 visible, write a one-sentence sponsor recommendation that preserves the consequence of missing ID 44.',
        answer: '“Approve matched busy-load bench tests, keeping wider deployment on hold while recovery of all four IDs remains unverified under competing uploads.” This gives the sponsor a reversible action and a reason tied to the evidence.',
      },
    ],
    sources: [sources.editing, sources.discussion, sources.uncertainty],
  },
];
