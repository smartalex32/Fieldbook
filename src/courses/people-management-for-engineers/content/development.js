import { sources } from './sources.js';

export const developmentLessons = [
  {
    id: 'why-an-assignment-needs-an-agreement',
    title: 'Why an assignment needs an agreement',
    summary: 'Explain why an assignment needs shared expectations and usable authority.',
    minutes: 5,
    intro: true,
    prerequisites: ['map-decision-authority'],
    intuition: 'You ask a friend to look after your garden for two weeks. Do they water it, or may they also cut the hedge? If nobody says, you may both be surprised.',
    figureAfter: 'Give someone room to decide and help to succeed',
    conceptFigures: {
      'A name on a ticket leaves choices open': 'one-ticket-two-pictures',
      'Make the next check useful': 'rehearse-first',
    },
    concepts: [
      { title: 'A name on a ticket leaves choices open', text: 'Mira asks Jules to improve a handoff. The team still needs to know when the work is done and who can change the verification requirement.' },
      { title: 'Give someone room to decide and help to succeed', text: 'Delegation means agreeing that someone else will own an outcome and have room to make specified decisions. A guardrail is a limit on that freedom, such as needing a reviewer’s approval to change a required step. The manager still owns the support and priority decisions they agreed to provide.' },
      { title: 'Make the next check useful', text: 'Mira can ask Jules to show a rehearsal handoff to a reviewer before using it on a release. This gives both people a way to see whether the assignment is ready and where it needs help. The next lesson makes those expectations concrete.' },
    ],
    questions: [],
    sources: [sources.management, sources.managers],
  },
  {
    id: 'delegate-with-guardrails',
    title: 'Delegate with clear guardrails',
    summary: 'Write a work agreement that names the outcome, decision space, support and trigger for review.',
    minutes: 14,
    prerequisites: ['why-an-assignment-needs-an-agreement'],
    intuition: 'Somebody offers to cook for your party. You tell them the budget and that one guest cannot eat nuts. After that, the menu is theirs.\n\nJules can improve how evidence is presented, but a layout change could hide an approval. Mira and Jules need an agreement that gives Jules real discretion and preserves Inez’s authority.',
    figureAfter: 'Write the decision space and its edges',
    conceptFigures: {
      'Describe what someone can inspect': 'inspectable-result',
      'Give the work space in the plan': 'make-room',
    },
    concepts: [
      { title: 'Describe what someone can inspect', text: 'Name the audience, outcome and acceptable evidence. “A reviewer can find the verification and who can undo the change on one page without asking the author” is something Jules and Devon can check. Agree where and when they will try it.' },
      { title: 'Write the decision space and its edges', text: 'Say what the colleague decides, what they may recommend and what needs approval before action. At Alder, Jules chooses the layout and may propose a new verification path. Inez decides whether the path is technically acceptable. Clarify how the colleague should raise a blocked decision and what they can do while waiting.' },
      { title: 'Give the work space in the plan', text: 'Check time, access and dependencies with the person taking the assignment. Move a lower-priority obligation if needed. A checkpoint is a dated review of evidence and support, with a decision about how to continue. Set an earlier trigger, such as a missed access date or a change in release risk.' },
    ],
    examples: [{
      title: 'Agree the handoff redesign',
      context: 'Jules has 4 h this week. Devon has agreed to serve as the rehearsal reviewer. Inez remains responsible for approving the evidence path.',
      comparison: [
        { title: 'Original instruction', text: '“Own the new handoff by Friday. Keep me copied on everything.” Jules still has to infer scope, support and approval.' },
        { title: 'Revised agreement', text: '“By Friday show Devon a sandbox handoff where they can find the verification and who can undo the change, unaided. Choose the layout. Ask Inez before changing an evidence requirement. Mira will free 4 h and confirm access by Thursday. If access fails, use the approved sandbox with Devon and tell Mira that day.”' },
      ],
      text: 'At Friday’s checkpoint, Jules brings the sample and Devon’s observations. Mira checks the support agreement. Inez reviews any proposed technical change under the normal route.',
    }],
    lab: 'who-settles-it',
    labPrompt: 'Go through the four changes and see which ones leave the fence. Then send Inez away and find the changes that still go ahead.',
    labModelNote: 'These are Alder’s invented decision rights. Your own organisation may draw the fence somewhere else.',
    questions: [
      { prompt: 'The authorised reviewer is away and Jules has a mock-up ready. What useful work can continue under the agreement?', answer: 'Jules can rehearse the layout with Devon in the sandbox. A proposed verification requirement change waits for Inez or a locally authorised alternate.' },
      { prompt: 'A new assignment says “run next week’s review” but the engineer already has cover duty at that hour. What commitment needs a named owner?', answer: 'The manager should confirm qualified cover or move the review and tell the affected team. Agree which obligation changes before expecting the engineer to run the review.' },
    ],
    sources: [sources.management, sources.managers],
  },
  {
    id: 'design-a-growth-experiment',
    title: 'Design a career growth experiment',
    summary: 'Connect a colleague’s career interest to supported practice, visible evidence and a fair opportunity.',
    minutes: 13,
    prerequisites: ['delegate-with-guardrails', 'coach-with-a-next-check'],
    intuition: 'You do not find out whether you like sailing by reading about it. Somebody takes you out on a calm afternoon and lets you hold the rudder. But they have to invite you first.\n\nJules enjoys engineering reviews and wants more technical scope. The team’s design meetings usually go to whoever is already working near Inez.',
    figureAfter: 'Offer a supported trial with fair access',
    conceptFigures: {
      'Separate the person’s interests from an available task': 'two-paths',
      'Use evidence to choose the next opportunity': 'one-piece-of-evidence',
    },
    concepts: [
      { title: 'Separate the person’s interests from an available task', text: 'Ask which work the colleague wants to learn and what trade-offs they value. A role criterion describes the kind of work or evidence expected for a role. Check the local technical or management criteria with the colleague. More technical scope may mean owning a decision across modules. Managing people involves a different set of responsibilities.' },
      { title: 'Offer a supported trial with fair access', text: 'A growth experiment is a small assignment that lets someone practise and inspect a skill. Explain how people can express interest and what preparation the assignment needs. Consider who gets access to high-visibility work or daytime rehearsal slots. Make the support and review opportunity part of the assignment, including for colleagues outside the usual meeting hours.' },
      { title: 'Use evidence to choose the next opportunity', text: 'Save a work sample or a short account of what the person did and learned, with their input. Compare it to the agreed criterion and decide what to practise next. Where a formal promotion process exists, explain who decides and what evidence it requests. Treat the trial as development with a local decision still ahead.' },
    ],
    examples: [{
      title: 'Practise leading one review',
      text: 'Jules wants to practise leading technical discussions. Mira and Jules choose one change in the next two weeks and agree that Jules will state the alternatives, invite a reviewer’s concern and record what Inez decided. Devon pairs on the agenda. A review note and a short conversation supply evidence. When the first review records a decision but omits a concern raised in writing outside the meeting, Jules adds a written input period for the next trial. Mira protects prep time and shares a way for teammates to volunteer for future trials.',
    }],
    lab: 'who-can-attend',
    labPrompt: 'The review starts at 10:00. See who is left out. Try to reach everyone with a second review, then with written input. Which people still cannot lead a review?',
    labModelNote: 'Three invented shifts of eight hours with five, four and three people. A review takes one hour, and nobody is asked to come outside their shift.',
    questions: [
      { prompt: 'Only colleagues on one shift can attend a visible review. What change would expand access while preserving the practice goal?', answer: 'Offer an equivalent review with suitable coverage or give people a written input window and the chance to lead a later review. Use the same criteria for what they demonstrate.' },
      { prompt: 'Jules runs a good rehearsal and asks whether it guarantees promotion. How should Mira describe the evidence?', answer: 'Name the skill the rehearsal shows, agree where to practise it with more scope, and explain how the authorised review assesses broader evidence. The rehearsal adds a work sample to that process.' },
    ],
    sources: [sources.coaching, sources.performance, sources.people],
  },
];
