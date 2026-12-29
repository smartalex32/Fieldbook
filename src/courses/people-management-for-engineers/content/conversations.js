import { handoffs } from './alder.js';
import { sources } from './sources.js';

export const conversationLessons = [
  {
    id: 'what-a-one-on-one-is-for',
    title: 'What a one-on-one is for',
    summary: 'Recognise a private conversation that helps two people check work and agree support.',
    minutes: 5,
    intro: true,
    intuition: 'Some things are easy to say across a dinner table, and some need a walk with one other person. A one-on-one is that walk, with a regular place in the week.',
    figureAfter: 'Start with an observation',
    conceptFigures: {
      'Set aside time for work concerns': 'regular-and-early',
      'Agree when to return to the topic': 'talk-try-check',
    },
    concepts: [
      { title: 'Set aside time for work concerns', text: 'Jules has an access issue that is hard to explain in a daily group update. A one-on-one is a regular conversation between a manager and a colleague about work, support and development. Both can bring topics. A cadence is the interval between meetings. Agree one that suits the person’s needs and the work, and make an earlier route available when something cannot wait.' },
      { title: 'Start with an observation', text: 'An observation describes something someone could check, such as a missing link in a handoff. An inference is an explanation drawn from observations, such as assuming a colleague forgot. Feedback gives someone information about how a piece of work or an action met an expectation and what it affected. Asking about context helps test an inference before it shapes the next step.' },
      { title: 'Agree when to return to the topic', text: 'A one-on-one makes a difference when someone can act on it. Name what each person will do, what they will consider evidence of progress and when they will check again. Use another approved route for urgent or sensitive concerns. The next lessons show how to word feedback and how to help a colleague choose something to try.' },
    ],
    questions: [],
    sources: [sources.feedback, sources.managers],
  },
  {
    id: 'write-observable-feedback',
    title: 'Write feedback about observable work',
    summary: 'Pair a checkable observation with its work impact, a genuine question and a next check.',
    minutes: 13,
    prerequisites: ['what-a-one-on-one-is-for'],
    lab: 'feedback-evidence',
    labPrompt: 'Read the default opening, then choose the observation-based opening. Switch to the approved alternate record and identify which part of the original claim needs correcting.',
    labModelNote: 'The lab compares wording against fictional records. Its branches describe what the evidence supports in this case.',
    intuition: '“You never help” starts an argument. “The bins are still full, and they are collected in an hour” starts someone moving. Both may come from the same annoyance, but only the second names something you can both see.\n\nMira sees a missing verification link in a handoff. Reviewers hesitate. Before writing to Jules, she checks what the work record can establish.',
    figureAfter: 'Name the event, expectation and effect',
    conceptFigures: {
      'Keep the explanation open to correction': 'one-gap-three-causes',
      'Agree support and the next witness': 'two-promises',
    },
    concepts: [
      { title: 'Name the event, expectation and effect', text: 'Find the work item and speak about the part a colleague can check. Link it to an expectation they knew. State an observed effect or mark a possible effect as uncertain. “Review paused while Inez looked for the verification” carries more information than “You were careless.” Specific positive feedback can show which useful behaviour to repeat.' },
      { title: 'Keep the explanation open to correction', text: 'Ask what shaped the situation and make time for the answer. A missing link, an inaccessible tool and a missed verification step each suggest a different response. Where an alternate record establishes completion, correct any earlier claim about verification and address the remaining discoverability problem.' },
      { title: 'Agree support and the next witness', text: 'Decide what the manager will make possible, what the colleague will try and what the next handoff should show. Evidence reviews suggest feedback can help or harm depending on its content and context. Alder’s four-part method is a practice structure, and its usefulness depends on the conversation and follow-up.' },
    ],
    examples: [{
      title: 'Open the day-5 conversation',
      context: handoffs.expectation + ' ' + handoffs.second,
      comparison: [
        { title: 'An inference about Jules', text: '“You skipped verification again. I need you to take it seriously.” The note assigns intent and claims more than the record establishes.' },
        { title: 'A question about the handoff', text: '“The day-5 handoff has no link where the agreement asks for it, and review paused while the team looked for the evidence. Where should the reviewers look? I can help make the evidence path visible. Let’s check the next handoff together.”' },
      ],
      text: 'Mira can set a clear expectation and correct her account if Inez supplies a valid alternate. Review delays and verification results are separate observations.',
    }],
    questions: [
      { prompt: 'A rollback undoes a change. A teammate adds a readable rollback trigger, the sign that tells people to do it, and a reviewer immediately finds it. What feedback could reinforce the useful behaviour?', answer: '“In this change you put the rollback trigger next to the release steps. Inez found it without asking. Please keep that placement in the next handoff.” The praise identifies an action the teammate can repeat.' },
      { prompt: 'Jules shows an approved verification attachment for day 5. Which claim about the original record can Mira still support?', answer: 'Mira can say the usual link was absent and review paused while people searched. She can correct a claim that verification was skipped, acknowledge the approved evidence and agree how to surface it next time.' },
    ],
    takeaways: 'Use the item and the observed effect. Ask a question that allows your account to change.',
    sources: [sources.feedback, sources.evidence],
  },
  {
    id: 'coach-with-a-next-check',
    title: 'Coach towards a next check',
    summary: 'Choose a coaching question, an example or a direct instruction according to what the person needs.',
    minutes: 12,
    prerequisites: ['what-a-one-on-one-is-for', 'write-observable-feedback'],
    intuition: 'When you teach somebody to ride a bicycle, you hold the saddle at first. Later you run beside them, and at some point you let go. The help changes because the rider has changed.\n\nJules wants to lead a handoff without sending reviewers through three separate records. Mira has a template, and Jules has an idea for gathering the links automatically.',
    figureAfter: 'Choose help based on the gap',
    conceptFigures: {
      'Ask what the colleague wants to practise': 'leave-a-gap',
      'Agree how the conversation will be used': 'who-hears',
      'Check what practice changed': 'fewer-hints',
    },
    concepts: [
      { title: 'Ask what the colleague wants to practise', text: 'Coaching is a focused conversation that helps someone reason about a goal and try a way forward. Agree on the outcome and ask a question that gives the other person room to think. “What should the reviewer be able to find in the first minute?” invites a usable criterion. Leave time before offering a suggestion.' },
      { title: 'Choose help based on the gap', text: 'Mentoring brings someone’s experience to a longer development relationship. A demonstration suits a skill the person has never seen. A direct instruction tells someone what to do when an approved safety or process requirement is clear. Coaching can help a colleague choose between viable methods once the requirements and resources are in place.' },
      { title: 'Agree how the conversation will be used', text: 'Mira explains that the conversation is for rehearsal practice and says which work agreements she will record and who can see them. Jules may choose an approved independent coach when discussing difficulties with the person who evaluates their work would limit candour.\n\nA mentor outside the reporting line, the chain of who manages whom, can offer another technical or career perspective. Agree confidentiality limits before sharing sensitive details.' },
      { title: 'Check what practice changed', text: 'Agree an experiment small enough to repeat. Have the colleague explain the aim and choose a method. Set a checkpoint and a visible result. When a system permission blocks practice, the manager can arrange access or pair with an authorised colleague before asking the learner to try again.' },
    ],
    examples: [{
      title: 'Choose the intervention before writing the script',
      context: 'Alder’s next handoff has a qualified reviewer and the evidence workspace is available.',
      comparison: [
        { title: 'A choice Jules can make', text: 'Mira asks, “Which link would you put first so a reviewer can verify the build? What could we ask Devon to find without a hint?” Jules chooses to try the new ordering and check the result with Devon.' },
        { title: 'A boundary Mira can state', text: 'Mira says, “Only the authorised reviewer can approve the verification path. We’ll practise the new layout in a rehearsal before anyone relies on it.”' },
      ],
      text: 'At Friday’s check, Jules compares what Devon found unaided with the intended reading order. If Devon still needs a hint, they can move the evidence ahead of the narrative and repeat the check.',
    }],
    lab: 'first-help',
    labPrompt: 'Jules has never seen the task, so the lab says to show it. Tick that Jules has seen it done. Then lock the tool. Why does the starting point move back?',
    labModelNote: 'A simple order for one task. In real work you may need two kinds of help at once, and Jules should have a say.',
    questions: [
      { prompt: 'A new engineer has never seen a recovery checklist. Choose the first kind of help and explain what could follow it.', answer: 'Demonstrate one safe rehearsal and explain its stop conditions. When the engineer can follow those conditions, coach them to compare two plausible ways of finding the evidence in a sandbox, a safe practice copy of the system.' },
      { prompt: 'Jules agrees to “get better at reviews”. What single observable check could replace that commitment?', answer: 'Have Devon locate the verification link and who can undo the change in Jules’s next rehearsal handoff without a hint. Review what Devon found at the agreed checkpoint.' },
    ],
    sources: [sources.coaching, sources.managers],
  },
  {
    id: 'run-a-one-on-one',
    title: 'Run a one-on-one that closes the loop',
    summary: 'Agree an agenda, listen for constraints and close with a shared work commitment.',
    minutes: 12,
    prerequisites: ['coach-with-a-next-check', 'write-observable-feedback'],
    intuition: '“We must have lunch some time” rarely ends in lunch. “Thursday, one o’clock, I will book” usually does. The second version has a person and a day in it.\n\nThe past two meetings ended with “circle back on access”. Jules still cannot open the verification workspace. Mira needs a follow-up that puts the action with the person who can do it.',
    figureAfter: 'Close the loop from the prior meeting',
    conceptFigures: {
      'Make room for both agendas': 'two-agendas',
      'Keep a useful, limited record': 'what-the-board-needs',
    },
    concepts: [
      { title: 'Make room for both agendas', text: 'Ask what would make the meeting worthwhile and put a time-sensitive issue first. Offer a short topic of your own. A one-on-one can include delivery context, work support and development. Keep room for unfamiliar concerns, and offer an approved alternative route if the colleague would prefer to discuss an issue elsewhere.' },
      { title: 'Close the loop from the prior meeting', text: 'Start with the prior agreement and ask what happened. If a promised action is late, name it and take responsibility for your part. Listen for questions about workload and access. End with an owner, an action and a check date. A cancelled meeting needs a new slot or another suitable way to handle an outstanding obligation.' },
      { title: 'Keep a useful, limited record', text: 'Agree which work decisions need a note and who can see it under local practice. Record the minimum needed to follow through. Avoid private background details in project tools. Explain that some concerns may need to go through a designated route and use it when applicable.' },
    ],
    examples: [{
      title: 'Close an access issue and protect the development slot',
      text: 'Mira opens with “I was due to check access. The ticket is still waiting for an approver, and I own finding one.” Jules asks to keep Friday’s rehearsal. They agree Mira will check the approved request route by Thursday, Devon will bring an authorised sandbox, a safe practice copy of the system, as the fallback on Friday and Jules will try the handoff there if needed. At their next meeting they check whether the access ticket and rehearsal are complete.',
    }],
    lab: 'meeting-rhythm',
    labPrompt: 'A problem on day 2 needs an answer within three days. Read how late it is. Then meet every week. Last, go back to every two weeks and allow urgent topics to come early.',
    labModelNote: 'Working days only, with the first meeting on day 0. It assumes that a topic is dealt with on the day it is discussed.',
    questions: [
      { prompt: 'Mira must cancel a one-on-one with a work blocker due before the next regular meeting. What should happen to the blocker?', answer: 'Agree an earlier or alternate way to handle the blocker, record the owner and date as needed, and reschedule the longer conversation. An urgent work issue stays visible even when the meeting moves.' },
      { prompt: 'A shared progress board needs an update after a private discussion about access. Write a minimal work entry.', answer: '“Mira will confirm the verification workspace approver by Thursday. Friday rehearsal moves to the approved sandbox if access is still pending.” This records the dependency and the fallback.' },
    ],
    sources: [sources.coaching, sources.conversations, sources.managers],
  },
];
