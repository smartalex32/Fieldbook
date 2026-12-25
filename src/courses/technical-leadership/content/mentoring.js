import { sources } from './sources.js';

export const mentoringLessons = [
  {
    id: 'how-ownership-spreads',
    title: 'How ownership spreads across a team',
    summary: 'See how to give a colleague space to exercise judgment while keeping a shared decision accountable.',
    outcome: 'Explain what an engineer can own inside a decision made by someone else.',
    minutes: 5,
    intro: true,
    prerequisites: ['coordinate-the-pilot'],
    intuition: 'If only one person in the house can cook, dinner waits whenever that person is late. Teaching somebody else takes a few evenings. After that, dinner no longer depends on one train.',
    figureAfter: 'Make more room for judgment',
    conceptFigures: {
      'Make the support explicit': 'early-look',
    },
    concepts: [
      {
        title: 'Make more room for judgment',
        text: 'Mara has been writing every replay plan at Alder. When she is away, Sol can run the scripts but waits for someone else to decide what a result means. Delegation gives someone an outcome and room to decide how to reach it within agreed limits. Sol could own the evidence packet and decide how to investigate disagreements between receipts. Mara would still own the decision to approve technical entry.',
      },
      {
        title: 'Make the support explicit',
        text: 'A checkpoint is an agreed moment or condition for an interim look at the work. It gives Sol a way to surface uncertainties while they can still be resolved. Mentoring helps someone build judgment through explanation, practice and feedback. Mara might ask Sol to explain how a missing identifier differs from a repeated one, then let Sol design the next check. Work feedback addresses the engineering evidence. Leena handles formal performance and staffing matters.',
      },
    ],
    questions: [],
    sources: [sources.teamwork, sources.ownership],
  },
  {
    id: 'delegate-an-engineering-outcome',
    title: 'Delegate an engineering outcome',
    summary: 'Agree on a deliverable, the decisions an engineer can make, and the conditions that bring an issue back.',
    outcome: 'Give a colleague a bounded outcome with a checkpoint and a clear route for decisions beyond it.',
    minutes: 12,
    prerequisites: ['how-ownership-spreads', 'coordinate-the-pilot'],
    intuition: 'You ask a neighbour to look after your plants. They can choose when to come and how much water to give. You also say which door stays locked, and when to call you.\n\nSol has enough bench time to check the next build. “Own the test” leaves Sol guessing what is due and which decisions are theirs.',
    figureAfter: 'State the decisions inside the boundary',
    conceptFigures: {
      'Specify completion and available support': 'own-the-test',
      'Match the checkpoint to the risk': 'cost-of-turning-back',
    },
    concepts: [
      {
        title: 'Specify completion and available support',
        text: 'Start with what another team will be able to do when the work is ready. Name the deliverable, expected evidence, constraints, needed access and receiver. Confirm that the engineer has time and authority for the commitment. Sol needs both receiver outputs and Ivo’s example of an accepted archive record. If the delegated work competes with another commitment, Mara brings the trade-off to Leena.',
      },
      {
        title: 'State the decisions inside the boundary',
        text: 'Discretion is the room to choose how to perform the work. Sol can choose checks, test order and how to investigate a mismatch in the bench environment. Changing the release requirement, archive format or live pilot configuration needs the named authority. Clear limits let Sol make progress without asking Mara about each implementation choice. Keep a route open to widen the assignment when the work justifies it.',
      },
      {
        title: 'Match the checkpoint to the risk',
        text: 'Put an early check before an expensive or hard-to-reverse action. Ask for interim evidence and a proposed next step.\n\nIf Sol understands the test mechanics but is new to interpreting receipts, review the first reconciliation. As Sol gains reliable judgment in repeat work, move the checkpoint later so it tests independent reasoning. If a required receiver becomes unavailable, Sol brings the options and effect on the decision back promptly.',
      },
    ],
    examples: [{
      title: 'Sol’s assignment for the next build',
      text: 'By the review pre-read, the papers circulated before the meeting, send Mara and Ivo a versioned replay packet for both receivers. Include expected and observed identifiers, field comparisons, elapsed replay and a record of the rehearsal to be confirmed by Nadia. Sol may choose the comparison method and bench test order. Meet after the first reconciliation to examine one unexpected record. Stop and bring the evidence back if either receiver changes versions, a record fails integrity, or Operations cannot confirm the rehearsal.',
    }],
    lab: 'place-the-checkpoint',
    labPrompt: 'The first checkpoint comes late. Move it earlier until the wrong turn is seen before the archive starts to use the format. Then move the wrong turn and see whether your checkpoint still helps.',
    labModelNote: 'Work done after a wrong turn is counted as work to redo until somebody sees it. A checkpoint before the wrong turn sees nothing, so the fault waits until day 10.',
    questions: [
      { prompt: 'The assigned bench slot stays open, but Ivo cannot provide the older importer output before the review pre-read. What should Sol bring to Mara?', answer: 'Report the missing receiver evidence and the time it can be obtained. Bring the available result and propose partial review, a new run date or an agreed equivalent test with Ivo. Keep technical entry pending until the required evidence is available and confirmed.' },
      { prompt: 'Sol has delivered three observed, reproducible reconciliations. What change could give Sol more autonomy while keeping the review accountable?', answer: 'Move the checkpoint from the first reconciliation to a review of Sol’s finished, versioned packet and recommendation. Keep the prior approval boundaries and early escalation for mismatches or new versions.' },
    ],
    sources: [sources.teamwork, sources.planning],
  },
  {
    id: 'mentor-through-a-review',
    title: 'Mentor through a technical review',
    summary: 'Use a real piece of work to ask about reasoning, practise a correction and check independent application.',
    outcome: 'Write a review conversation that leads to an observable follow-up skill.',
    minutes: 12,
    prerequisites: ['delegate-an-engineering-outcome'],
    intuition: 'A child gets a sum wrong. You can write in the right number, or you can ask, “How did you get that?” The first is faster. The second helps with tomorrow’s sum.\n\nSol’s draft says “200 received, therefore reconciled”. Mara could silently fix the sentence. She wants Sol to recognise a count that conceals the wrong records on the next build.',
    figureAfter: 'Ask for reasoning and practise the skill',
    conceptFigures: {
      'Begin with a specific observation': 'point-at-the-line',
      'Keep ownership and follow-up visible': 'help-fades-gate-stays',
    },
    concepts: [
      {
        title: 'Begin with a specific observation',
        text: 'Quote or point to something in the work that both people can inspect. Explain the effect on the engineering decision and invite their explanation. Sol may have already checked identities and left out a link, or may be treating a count as proof.\n\nThe right support depends on which gap exists. Speak privately when the conversation calls for personal feedback. Keep the technical finding visible to the reviewers who need it.',
      },
      {
        title: 'Ask for reasoning and practise the skill',
        text: 'A learner can repeat an instruction without understanding the reason. Ask Sol to build a two-record example where N17 appears twice and N18 is absent, then show which check exposes the problem. Offer one worked comparison if Sol is stuck.\n\nHave Sol apply it under a fresh condition and explain how the evidence would change the decision. Give timely feedback on that performance.',
      },
      {
        title: 'Keep ownership and follow-up visible',
        text: 'Agree how Sol will demonstrate the skill on the next packet. Sol owns the corrected evidence and shares the method with reviewers. Mara can reduce support once the skill transfers, while keeping the same approval boundary. If workload or a pattern of performance concerns needs formal handling, Leena owns that process. An early conversation about the technical work still helps resolve the immediate evidence gap.',
      },
    ],
    examples: [{
      title: 'Review comments on Sol’s reconciliation',
      context: 'Sol’s summary reports 200 archived entries. Mara needs evidence that the expected set is present exactly once and the fields agree.',
      comparison: [
        { title: 'Original comment', text: '“Be more rigorous with the numbers.”' },
        { title: 'Coaching comment', text: '“The receipt shows a count of 200. What could keep that count at 200 while losing a reading? Walk me through how your comparison would find that case. Add the matched-ID and field check to the packet, then explain the result on the next build before review.”' },
      ],
      text: 'The second comment names an observable gap, invites Sol’s reasoning, and asks for a check the review can reproduce. At the follow-up Mara asks Sol to explain a case with a correct identifier and an altered unit, so the practice extends beyond counts.',
    }],
    lab: 'fool-the-check',
    labPrompt: 'The count passes although one reading is lost. Change the check until it fails. Then choose the wrong unit and find the only check that notices.',
    labModelNote: 'The comparison uses the identifier, value and unit of each reading. The full Alder check also compares the time.',
    questions: [
      { prompt: 'Sol shows the team a correct identity check for an archive replay. What fresh condition would test whether Sol understands the full integrity criterion?', answer: 'Use a replay where the identifiers all match but one timestamp, value or unit changes. Ask Sol to find the difference and explain why the record does not match. That tests field integrity independently of identifier reconciliation.' },
      { prompt: 'A review comment says “Sol is careless”. Rewrite its first sentence so it can start a technical mentoring conversation.', answer: 'For example, “The archive section of the draft replay report cites the entry count but gives no matched-identifier or field comparison.” The sentence points to the observed gap and creates a question about what Sol checked.' },
    ],
    sources: [sources.teamwork, sources.conflict],
  },
];
