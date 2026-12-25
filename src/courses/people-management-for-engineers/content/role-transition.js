import { authority } from './alder.js';
import { sources } from './sources.js';

export const roleLessons = [
  {
    id: 'from-engineer-to-manager',
    title: 'From engineer to manager',
    summary: 'Distinguish a new manager’s responsibilities from a technical lead’s decisions.',
    minutes: 5,
    intro: true,
    intuition: 'The best player in a football team becomes its coach. They still love the ball, but now they stand at the side. Their job is to get eleven other people playing well.',
    figureAfter: 'One missed review presents two decisions',
    conceptFigures: {
      'Your work now includes the conditions for other people’s work': 'room-for-others',
      'Learn where decisions go': 'decision-routes',
    },
    concepts: [
      { title: 'One missed review presents two decisions', text: 'Alder is a fictional team that maintains an internal build-status service. On her first day as manager, Mira sees a change waiting for an engineering review. Inez, the technical lead, can decide if the change is sound. Mira can make sure a qualified reviewer has time. Both decisions matter to the same handoff.' },
      { title: 'Your work now includes the conditions for other people’s work', text: 'People management means taking responsibility for work agreements, support, staffing and development within the authority your organisation gives you. Technical leadership means guiding engineering decisions and standards. One person can hold both roles. Naming the role in use makes it easier to see what evidence it needs and who can challenge it.' },
      { title: 'Learn where decisions go', text: 'Decision authority is permission to make a specific choice. Escalation means taking a decision or concern to a role or channel that can handle it. In the Alder case this distinction keeps Mira from approving her own shortcut when the team needs a reviewer. The next lesson uses this split to work out who acts when a routine problem crosses a team boundary.' },
    ],
    questions: [],
    sources: [sources.management, sources.managers],
  },
  {
    id: 'map-decision-authority',
    title: 'Map the authority for each decision',
    summary: 'Route a work decision by naming the evidence, the owner and when to escalate.',
    minutes: 11,
    prerequisites: ['from-engineer-to-manager'],
    markdown: true,
    intuition: 'In a restaurant the waiter can offer you a different table. Only the cook can say whether the sauce is safe for your allergy. A good waiter knows which question to carry to the kitchen.\n\nAlder has a test result and a customer-facing date. Mira is asked to approve both while a reviewer is away. She needs to find out which decision each piece of evidence supports.',
    figureAfter: 'Check how the authority fits the situation',
    conceptFigures: {
      'Give each decision a verb and an owner': 'ship-it-splits',
      'Write a decision someone can revisit': 'way-back-in',
    },
    concepts: [
      { title: 'Give each decision a verb and an owner', text: '“Ship it” hides separate decisions. A reviewer accepts the technical evidence. A manager schedules a qualified reviewer. A commitment owner agrees to a changed date. Ask who recommends, who decides and who carries the decision out. A person with useful expertise can contribute without having the final decision.' },
      { title: 'Check how the authority fits the situation', text: authority + '\n\nIn another organisation, consult the local instructions and ask who can approve a departure. If the missing reviewer would force a shared date change, Mira takes that trade-off to Ari with options and timing.' },
      { title: 'Write a decision someone can revisit', text: 'Record what was observed, the action, its owner and what would bring the decision back. For a technical review, the evidence may be a test result linked to the exact change. For staffing, it may be the available reviewer slot. Keep personnel details in the approved restricted system where relevant.' },
    ],
    examples: [{
      title: 'Two owners resolve the same wait',
      context: 'The primary reviewer is absent. Another qualified reviewer may be free at 14:00. A review after 15:00 would affect a commitment Ari owns.',
      comparison: [
        { title: 'Technical acceptance', text: 'Inez confirms the backup is authorised and accepts or rejects the evidence under the team’s standards. If the evidence is incomplete, Inez records the gap.' },
        { title: 'Work support', text: 'Mira confirms the 14:00 slot. If coverage falls through or the review passes 15:00, she sends Ari the updated forecast and asks for a revised shared commitment.' },
      ],
      text: 'The available slot supports a staffing decision. It leaves the technical result open until the review occurs.',
    }],
    questions: [
      { prompt: 'Inez accepts the change but the shared date will still slip. What decision does Mira take to Ari?', answer: 'Mira brings the scope and timing impact and asks Ari to approve a revised commitment. The technical acceptance evidence remains part of the release record.' },
      { prompt: 'A backup reviewer is available but has no approval authority. What is Mira’s next action?', answer: 'Ask Inez which qualified and authorised route can accept the change, then arrange coverage or raise the schedule impact with Ari.' },
    ],
    sources: [sources.management, sources.people],
  },
  {
    id: 'reset-your-first-week',
    title: 'Reset your first week',
    summary: 'Turn a change of title into a handoff, a visible support commitment and a request for help.',
    minutes: 10,
    prerequisites: ['map-decision-authority'],
    intuition: 'You move into a new flat before you have left the old one. For a while you pay two rents and look after two sets of keys. Life gets easier only when somebody else takes over the old place.\n\nMira still owns the queue she used to run as an engineer. Former peers also need time to discuss blocked work and expectations. Both demands now compete for the same week.',
    figureAfter: 'Leave a usable handoff for your old work',
    conceptFigures: {
      'Say what changed with former peers': 'same-door',
      'Make room and ask for support': 'first-week',
    },
    concepts: [
      { title: 'Leave a usable handoff for your old work', text: 'List the work waiting on you and name the decision or action someone else must take. Confirm the recipient has access, time and decision authority. Handing over a queue means showing how to handle the next item, where a hard case goes and when you will review the arrangement.' },
      { title: 'Say what changed with former peers', text: 'Explain what you now own and how people can raise a work concern. Ask where current agreements are unclear. Use the same access to routine support across the team, including colleagues who worked outside your old circle. Share work decisions where useful and respect the limits on personal information.' },
      { title: 'Make room and ask for support', text: 'Book time for individual and team conversations, check priority conflicts with your manager and learn the local support channels before you need them. The Chartered Institute of Personnel and Development’s evidence review connects effective people management to both manager skills and organisational support. A first-week calendar is a starting point to review with the team.' },
    ],
    examples: [{
      title: 'Move the build-review queue',
      text: 'Mira and Devon walk through the next routine triage item together. Devon agrees to check the queue on Thursday and route acceptance questions to Inez. Mira gives Devon time by moving one lower-priority item and uses the recovered slot to meet the team. At Friday’s check, they confirm who took the scheduled review and where the next unusual request goes.',
    }],
    questions: [
      { prompt: 'A former peer asks to skip the cover rota, the schedule of who covers reviews, because Mira has always approved their changes directly. What should Mira clarify?', answer: 'Explain the current engineering review and cover routes, ask what the established route is missing, and agree a visible next handoff. Direct friendship provides no evidence that an exception is warranted.' },
      { prompt: 'What would show that Mira’s queue handoff is working on Thursday?', answer: 'Devon can identify and route the next item with the required access and a named person for an acceptance question. If Devon lacks capacity, Mira reprioritises or seeks support instead of leaving a hidden obligation.' },
    ],
    sources: [sources.management, sources.managers],
  },
];
