import { report, workload } from './alder.js';
import { sources } from './sources.js';

export const teamLessons = [
  {
    id: 'when-a-team-goes-quiet',
    title: 'When a team goes quiet',
    summary: 'Identify ways the work design and the team’s reactions can affect who speaks and what gets done.',
    minutes: 6,
    intro: true,
    prerequisites: ['map-decision-authority'],
    intuition: 'You ask a table of friends whether the soup is all right and nobody answers. Perhaps it is fine. Perhaps they have not tried it, or do not want to upset the cook.',
    figureAfter: 'Compare planned demand with available time',
    conceptFigures: {
      'A quiet meeting leaves several explanations open': 'quiet-room',
      'Look at the conditions people work in': 'chopped-day',
    },
    concepts: [
      { title: 'A quiet meeting leaves several explanations open', text: 'The build dashboard looks current during a meeting and nobody interrupts. On the later shift, Devon finds it was stale. The team may have missed the warning, lacked time to check or expected a poor response to raising it. Team dynamics are recurring patterns in how people interact, such as whose questions get answered.' },
      { title: 'Look at the conditions people work in', text: 'Work design describes how tasks, roles, decisions and support are arranged. The UK Health and Safety Executive, the national workplace health regulator, publishes a framework that uses six areas to consider, including demands, control, support, relationships, role and change. In Alder, ask about interruption load, who can change priorities and where someone gets coverage. These questions can identify practical changes to test.' },
      { title: 'Compare planned demand with available time', text: 'Workload is the work people must do within a period. In a weekly plan, available hours are the hours left after fixed duties. Add the hours of work proposed for that same period. Headroom is available time left after planned demand. A shortage is the amount demand exceeds available time. The later lab uses these quantities to show which priority choices need an owner.' },
    ],
    questions: [],
    sources: [sources.teams, sources.safety, sources.demands],
  },
  {
    id: 'respond-to-a-raised-risk',
    title: 'Respond when someone raises a risk',
    summary: 'Invite a specific concern, protect the route for raising it and keep the technical evidence standard.',
    minutes: 13,
    prerequisites: ['when-a-team-goes-quiet', 'map-decision-authority'],
    intuition: 'A passenger tells the driver that a tyre looks flat. If the driver sighs, that passenger will say nothing next time. If the driver pulls over to look, everyone in the car learns that speaking up is worth it.\n\nAn engineer says the build dashboard might still show last week’s status. The meeting is almost over, and only a few people have seen the relevant log.',
    figureAfter: 'Pair a welcome with a technical check',
    conceptFigures: {
      'Make raising a concern usable': 'three-ways-in',
      'Recognise a report that needs a separate route': 'split-the-report',
    },
    concepts: [
      { title: 'Make raising a concern usable', text: 'Psychological safety is a shared expectation that people can ask questions, admit uncertainty or raise a concern without being punished or humiliated for speaking. Researcher Amy Edmondson’s study of 51 teams in a manufacturing company associated psychological safety with learning behaviour. A prediction about a particular meeting or intervention requires evidence from that setting.\n\nAsk for a specific uncertainty and give people more than one way to surface it.' },
      { title: 'Pair a welcome with a technical check', text: 'Thank the person for making the issue visible. Ask what they observed and confirm the next step and owner. A report can be incomplete and still be worth checking. Inez continues to apply the same engineering standard and records why the evidence supports the decision. Later, Mira closes the loop with what can appropriately be shared.' },
      { title: 'Recognise a report that needs a separate route', text: 'Under Alder’s process, an allegation that raising a concern could cost someone work belongs with Rowan or the designated alternate route. Mira listens, explains who may need to receive the concern and follows the approved reporting path. Inez can continue checking the stale signal through the operational process.' },
    ],
    examples: [{
      title: 'Respond to the warning before wrapping the meeting',
      context: 'An engineer saw the displayed status disagree with the latest build log and raises it before go-live.',
      comparison: [
        { title: 'Dismiss the concern', text: '“Please bring proof next time. We need to ship.” The team leaves with no owner to compare the two records.' },
        { title: 'Make the check possible', text: '“Thanks for flagging the discrepancy. Which run and timestamp did you see? Inez, can you compare them before we rely on that signal? If anyone has evidence after this meeting, put it in the approved review thread.”' },
      ],
      text: 'Inez records which signal can be trusted for the release decision. Mira checks whether people on both shifts know where to report a similar discrepancy and whether the responses reach them.',
    }],
    questions: [
      { prompt: 'A week later there are twice as many concerns raised. What can Mira conclude from the count alone?', answer: 'More concerns used the observed route. Ask whether the number of problems, access to reporting, or expectations about the response changed. Inspect how reports were handled before drawing a conclusion about team climate.' },
      { prompt: report + ' What should happen to the personnel concern while Inez checks the dashboard?', answer: 'Use the designated People or alternate reporting route, share only what the process requires and avoid a finding about the allegation. Keep the operational check with Inez.' },
    ],
    sources: [sources.safety, sources.teams, sources.conversations],
  },
  {
    id: 'rebalance-a-workload',
    title: 'Rebalance workload with the team',
    summary: 'Reconcile competing work against available hours and identify which change needs approval.',
    minutes: 15,
    prerequisites: ['when-a-team-goes-quiet', 'delegate-with-guardrails'],
    lab: 'weekly-workload',
    labPrompt: 'At zero incident recovery, defer dashboard polish and check the headroom. Increase incident recovery to 4 h. Identify the remaining shortage and the owner of a change to release scope or staffing.',
    labModelNote: 'The hours are weekly planning quantities. A balanced total still requires the right skills and coverage when work happens.',
    intuition: 'A suitcase holds what it holds. If you want to add boots, something else comes out. Sitting on the lid only hides the problem until the zip breaks.\n\nAlder has a busy release week. Mira wants to keep operational coverage and a supported onboarding slot while making a dashboard improvement.',
    figureAfter: 'Use the same planning period on both sides',
    conceptFigures: {
      'Change the plan where it is possible to act': 'who-can-move-it',
      'Revisit the estimate after actual work': 'twice-at-once',
    },
    concepts: [
      { title: 'Use the same planning period on both sides', text: 'Start with available time after fixed obligations, then add the work proposed in the same period. Count each commitment once. Protected work is a commitment the current planner must keep in the plan, such as a booked onboarding session. Flag the hours that need a specific skill or a particular time of day. A combined team total can hide a shortage of the only qualified reviewer.' },
      { title: 'Change the plan where it is possible to act', text: 'Ask what can move, shrink or change owners. Keep fixed support and learning commitments visible. Mira can defer routine polish in this case. A shared release date or borrowed staffing needs Ari’s decision. Once someone approves a change, update the work agreement and tell the people who rely on that work.' },
      { title: 'Revisit the estimate after actual work', text: 'Compare the plan with interruptions, queue delays and earlier work the team had to carry over. Ask about demands and support without inferring an individual’s health or effort from a time ledger. Recheck after a changed incident forecast, unexpected leave or a loss of qualified coverage. Check when the revised work has to happen, especially around an on-call duty.' },
    ],
    examples: [{
      title: 'Protect the onboarding slot in a 24 h plan',
      text: `Alder has ${workload.available} person-hours from experienced staff after fixed duties. Devon’s onboarding time is charged to that pool. Niko’s learning time is planned separately. The plan contains ${workload.release} h release work, ${workload.support} h support, ${workload.onboarding} h protected onboarding and ${workload.dashboard} h dashboard polish. Add 12 + 6 + 4 + 6 to get 28 h. The shortage is 28 − 24 = 4 h. Deferring 6 h of polish reduces demand to 22 h and leaves 2 h of headroom. Adding 4 h of incident recovery brings demand to 26 h, so 2 h are still uncovered. Mira keeps the onboarding rehearsal in the plan and asks Ari to decide on release scope or time from a qualified person. Devon confirms when a qualified person can cover the incident and the rehearsal.`,
    }],
    questions: [
      { prompt: 'After dashboard polish moves, recovery takes 2 h. How much headroom remains in the 24 h plan?', answer: 'Release, support and onboarding take 12 + 6 + 4 = 22 h. With 2 h of recovery, planned demand is 24 h and headroom is 0 h. Check time-specific cover because the arithmetic has no slack.' },
      { prompt: 'The model fits with 2 h of headroom and Devon is the only authorised reviewer during a clash. What remains to resolve?', answer: 'A role and timing constraint. Find qualified cover or move one activity. The total describes how much time is available across the week and cannot establish that the reviewer is available when needed.' },
    ],
    sources: [sources.demands, sources.managers],
  },
  {
    id: 'repair-a-team-working-agreement',
    title: 'Repair a team working agreement',
    summary: 'Change a recurring team interaction and agree how to check whether the change helps.',
    minutes: 13,
    prerequisites: ['respond-to-a-raised-risk', 'rebalance-a-workload'],
    intuition: 'Two people share a kitchen. One leaves notes on the fridge. The other never looks at the fridge and sends messages instead. Both think that the other one does not listen.\n\nOne shift leaves questions in the review thread. The next shift makes decisions in a call and misses several questions. People start attributing the missed messages to bad faith.',
    figureAfter: 'Agree how people will take part',
    conceptFigures: {
      'Describe the repeated interaction': 'loop-of-blame',
      'Test the change and follow up on exceptions': 'count-the-lost',
    },
    concepts: [
      { title: 'Describe the repeated interaction', text: 'A task disagreement concerns the work, evidence or trade-off. Personal friction concerns how people interact and can make the task harder to discuss. Describe the event and what it did to the work. Hear from both shifts. Check whether the tools, hours or decision path explain a pattern before drawing conclusions about intent.' },
      { title: 'Agree how people will take part', text: 'A working agreement describes how the team will handle a recurring situation. Choose an observable trigger and a response, including who owns it. Make participation possible for people outside the main meeting through written input or an equivalent route. Agree how an urgent case moves ahead and how the decision is made visible afterwards.' },
      { title: 'Test the change and follow up on exceptions', text: 'Compare recent handoffs for lost concerns or unexplained decisions. Use those examples to ask whether the agreement helps. When a concern involves inappropriate conduct or there is a serious power imbalance, check the approved process before convening a joint conversation.' },
    ],
    examples: [{
      title: 'Make the next-shift decision visible',
      text: 'Alder tries one week with a review thread that lists open questions, the technical decision owner and the time for a decision. Inez reads unresolved comments before the call and posts the decision and rationale in the same thread. Urgent incidents use the current incident route, followed by a note in the thread. Mira moves a low-priority item to create time for the outgoing shift’s handoff. On Friday they inspect whether two handoffs retained each open question and whether both shifts could see the outcome.',
    }],
    lab: 'read-before-deciding',
    labPrompt: 'Tick “Read the thread first”. Are all the questions answered? Move the call until they are. What does the later call cost somebody who is waiting for the decision?',
    labModelNote: 'Each question takes the same time, and one person reads them in order. An urgent incident would not wait for the call.',
    questions: [
      { prompt: 'The new thread retains all the questions, but urgent incidents still wait too long for someone to respond. What change can the team test?', answer: 'Clarify the trigger and owner for the approved immediate incident route. Preserve the thread for recording the result. At the next review check both response timing and whether the outcome reached the other shift.' },
      { prompt: 'Someone says a teammate threatened to punish speech during these meetings. Why would Mira check the reporting route before setting up a joint conversation?', answer: 'A joint meeting could expose the reporting person to further pressure or interfere with the approved response. Mira should route the concern under the local process and change the routine workflow separately when safe to do so.' },
    ],
    sources: [sources.teams, sources.conflict, sources.safety],
  },
];
