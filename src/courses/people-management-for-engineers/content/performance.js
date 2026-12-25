import { authority, handoffs, report, starter } from './alder.js';
import { sources } from './sources.js';

export const performanceLessons = [
  {
    id: 'when-a-concern-needs-a-process',
    title: 'When a concern needs a process',
    summary: 'Recognise the difference between routine work support and a concern that needs a designated route.',
    minutes: 6,
    intro: true,
    prerequisites: ['write-observable-feedback', 'respond-to-a-raised-risk'],
    intuition: 'If your neighbour’s music is loud, you knock on the door. If you see someone breaking their window, you call the police. Both are about the same house, but they need different doors.',
    figureAfter: 'Find out which question you have',
    conceptFigures: {
      'Work with the authority you have': 'reach-of-a-manager',
      'Use the appropriate channel at the right pace': 'three-speeds',
    },
    concepts: [
      { title: 'Find out which question you have', text: 'Two handoffs are missing links. Mira can check the expectation and help restore access. In a different conversation a colleague reports possible retaliation, meaning harm done to someone because they raised a concern. At Alder this can include a threat of penalties for speaking up. Any legal protection depends on the activity, facts and jurisdiction. The report needs its own route even if a technical review is underway.' },
      { title: 'Work with the authority you have', text: 'Performance management is the ongoing work of agreeing expectations, reviewing evidence, supporting development and evaluating work under the local process. A formal process is an organisation’s approved procedure for consequential decisions and concerns. It defines who can act and what steps they follow. Ask the People partner or approved alternate if the appropriate route is unclear.' },
      { title: 'Use the appropriate channel at the right pace', text: 'A routine conversation can clarify an unclear handoff and repair support. Immediate harm or urgent operational risk can require the site’s urgent route. A sensitive report or possible formal action can require a designated channel with restricted access. The next lessons show how evidence and authority guide the choice of conversation.' },
    ],
    questions: [],
    sources: [sources.performance, sources.people, sources.conversations],
  },
  {
    id: 'review-performance-evidence',
    title: 'Review performance evidence in context',
    summary: 'Build a proportionate performance record with an expectation, evidence, work conditions and a review date.',
    minutes: 15,
    prerequisites: ['when-a-concern-needs-a-process', 'write-observable-feedback', 'delegate-with-guardrails', 'rebalance-a-workload'],
    intuition: 'You could make anyone look like a bad cook by showing two burnt dinners. To be fair you would also need to see the good ones, and to know whether the oven worked.\n\nAlder’s review is approaching. Mira has two handoffs with absent links and a log that shows one access issue. The records support different claims about each event.',
    figureAfter: 'Start with a known expectation and representative examples',
    conceptFigures: {
      'Check work conditions and ask for the person’s account': 'what-is-known',
      'Support, check again and consult the process owner': 'support-then-decide',
    },
    concepts: [
      { title: 'Start with a known expectation and representative examples', text: 'Check when the expectation was communicated, what counted as meeting it and whether the colleague could act on it. Use more than one work sample when judging a pattern. Look for positive and contrary evidence across the relevant period. A count of commits, the saved code changes, or of tickets may omit review, support and the difficulty of assignments. Connect evidence to the specific criterion.' },
      { title: 'Check work conditions and ask for the person’s account', text: 'Distinguish a missing result, a result that cannot yet be verified and a difference in where evidence was recorded. Check tools, feedback, time, workload and prior support. Give the colleague a chance to supply context or correct the record. Document what you verified and what is still open. Keep the record available only to authorised roles.' },
      { title: 'Support, check again and consult the process owner', text: 'For a routine issue, agree the expected work, support, date and evidence for a follow-up. A continuing or serious concern may call for a formal route under local policy. Before acting, check who owns it, what evidence to supply and what procedural support applies.\n\nThe U.S. Office of Personnel Management’s federal cycle illustrates planning, monitoring, development, ratings and recognition. Alder uses its own decision rights and keeps routine feedback distinct from a formal rating. Mira judges the work from week to week and supplies evidence to that rating. The people named in Alder’s process decide it.' },
    ],
    examples: [{
      title: 'Review Handoffs A and B before the day-6 update',
      context: handoffs.expectation + ' ' + handoffs.first + ' ' + handoffs.second,
      comparison: [
        { title: 'An account the records cannot support', text: '“Jules failed twice to verify a release.” The statement assumes that missing links show the underlying checks were skipped.' },
        { title: 'A bounded review record', text: '“The usual link was absent in both handoffs. Access was unavailable for A. The verification record for B is still unknown. Mira will fix the access route and ask Jules and Inez where B’s evidence might be. At the next rehearsal the reviewer will check the usual link or approved alternate path.”' },
      ],
      text: 'A successful next sample would show the current path works under the new conditions. It would leave the historical evidence questions to their own records.',
    }],
    lab: 'choose-the-sample',
    labPrompt: 'Move the three-handoff frame along the log. Find a place that makes the work look careless and one that makes it look perfect. Then widen the frame to the whole period and show what is known about each gap.',
    labModelNote: 'Twelve invented handoffs. The share describes records. It is not a score for a person, and it says nothing about why a link is missing until somebody asks.',
    questions: [
      { prompt: 'A report cites two missing links but overlooks four accepted handoffs using the same requirement. What is the most useful first correction?', answer: 'Include the four accepted handoffs and their conditions. Compare the whole sample against the requirement. Remaining misses may still matter, and the broader record narrows any claim about their frequency.' },
      { prompt: 'The next two rehearsals still miss the expected evidence after access is restored and coaching is provided. Which action respects Alder’s authority boundary?', answer: 'Check the new work samples and context with Jules, keep the factual record and consult Rowan on the appropriate local route if the concern continues. Leave formal employment decisions with their authorised owners.' },
    ],
    sources: [sources.performance, sources.feedback, sources.evidence],
  },
  {
    id: 'choose-a-difficult-conversation',
    title: 'Choose the right difficult conversation',
    summary: 'Prepare a difficult conversation and route a sensitive concern to someone authorised to handle it.',
    minutes: 15,
    prerequisites: ['review-performance-evidence', 'respond-to-a-raised-risk'],
    intuition: 'You owe a friend money and the longer you wait, the harder the call becomes. A plain first sentence helps. So does leaving time for them to answer.\n\nMira is ready to discuss a work handoff. Before the meeting, a different colleague raises possible retaliation for reporting a build-status concern. Each conversation needs a purpose and route.',
    figureAfter: 'Open plainly and leave time to listen',
    conceptFigures: {
      'Choose the purpose and check the route first': 'before-you-open-the-door',
      'Close on ownership and a way back': 'two-notes-two-readers',
    },
    concepts: [
      { title: 'Choose the purpose and check the route first', text: 'A difficult conversation carries meaningful stakes or emotion for the people involved. For routine work, prepare one concrete observation, a question and the support you can offer. For an allegation or a potentially formal concern, check who can receive it and what notice, support or limits apply locally. If safety could be immediately at risk, use the approved urgent route.' },
      { title: 'Open plainly and leave time to listen', text: 'State what you want the meeting to accomplish and which facts you have. Give the other person room to speak, then check your understanding. If your evidence changes, acknowledge and record the correction. If someone reports a concern that needs a different process, explain why you need to pause and who may need the minimum necessary information. Confidentiality has limits under the applicable process.' },
      { title: 'Close on ownership and a way back', text: 'In a routine case, confirm the next action, available support, evidence and follow-up date. For a sensitive report, confirm the designated contact and give a realistic update about next steps without promising an outcome. The designated owner determines how to handle it. Use the approved recording location and avoid an informal search for corroboration.' },
    ],
    examples: [{
      title: 'Use two distinct routes at Alder',
      context: handoffs.second + ' ' + report,
      comparison: [
        { title: 'Routine work feedback to Jules', text: '“Review paused while we looked for the link. What evidence could the reviewers use? I can help get the right path in the template. Let’s check it in Friday’s rehearsal.” Listen, check Inez’s evidence, agree the change and revisit it.' },
        { title: 'Sensitive concern from the reporting colleague', text: '“Thanks for telling me. I’ll use Alder’s restricted route to send the minimum required account to Rowan today and tell you how you can follow up. What immediate work or safety concern needs handling now?” Mira keeps the operational question with Inez.' },
      ],
      text: 'The two notes have different audiences. A rehearsal objective can belong in the team plan. Mira preserves the dated account and any supplied record under the restricted process and keeps it out of the team tracker. The designated alternate receives concerns involving Mira. Alder’s procedure operates alongside any applicable reporting, preservation or external disclosure duties.',
    }],
    questions: [
      { prompt: 'An engineer asks Mira to promise that nobody else will hear a sensitive work concern. How can Mira respond honestly?', answer: 'Explain the limits of confidentiality and the roles that may need the information under the approved process. Offer the designated alternate route and clarify the next step before soliciting further detail.' },
      { prompt: 'Mira hears a credible indication of immediate operational danger during a routine meeting. Which decision comes first?', answer: 'Pause the routine conversation and use the approved urgent operational or safety route. The authorised responders address the immediate issue. Return to the routine concern when appropriate.' },
    ],
    sources: [sources.conversations, sources.people, sources.conflict],
  },
  {
    id: 'reconcile-a-people-decision',
    title: 'Reconcile a people decision after new evidence',
    summary: 'Revise a claim, rebalance protected work and preserve separate decision routes as the case changes.',
    minutes: 17,
    prerequisites: ['choose-a-difficult-conversation', 'rebalance-a-workload', 'onboard-through-supported-work'],
    markdown: true,
    intuition: 'Halfway to the coast you hear that the road ahead is closed. You do not go back and pretend you always knew. You say what has changed, choose another road and ring the people who are waiting.\n\nMira prepares for a review and practice session. Inez supplies a missing record, incident work grows and a separate report arrives. The team needs a revised plan whose reasons survive the meeting.',
    figureAfter: 'Preserve what you knew when you acted',
    conceptFigures: {
      'Check what each owner can change': 'four-levers',
      'Replan the work and name what would reopen it': 'find-the-last-two',
    },
    concepts: [
      { title: 'Preserve what you knew when you acted', text: 'Write the evidence available at the first decision and mark which inferences were provisional. When a record arrives, revise the claim and keep its timing clear. A remaining review delay can justify improving a handoff even when verification was complete. Apply the revised account in later conversations so an old attribution does not keep circulating.' },
      { title: 'Check what each owner can change', text: authority + '\n\nA documented alternate evidence path can settle a technical question. A planning choice still needs qualified time, and formal reports still have their own channels.' },
      { title: 'Replan the work and name what would reopen it', text: 'Compare what the team owes with who can do it and when. Note any conditional decision, the person who checks it and the time or evidence that brings it back. Treat protected onboarding as part of the work. Ask the shared commitment owner to resolve any remainder after the team exercises its authority.' },
    ],
    examples: [
      { title: 'E1 · Handoff records at the first review', text: handoffs.expectation + ' ' + handoffs.first + ' ' + handoffs.second },
      { title: 'E2 · Day-6 handoff update', text: handoffs.update },
      { title: 'E3 · Workload and onboarding records', text: 'After fixed work, Alder has 24 person-hours available from experienced staff. The baseline contains 12 h release, 6 h support, 4 h of Devon’s protected onboarding time and 6 h dashboard polish. Niko’s learning time is scheduled separately. Later, 4 h of incident recovery arrives. Mira can defer polish, and Ari must approve a shared scope change or borrowed staffing. ' + starter },
      { title: 'E4 · Separate report after a technical concern', text: report },
      {
        title: 'Worked handoff after the update',
        text: `**Handoff.** E1 and E2 support an access follow-up for A and a discoverability fix for B. Mira corrects the record for B, asks Jules to surface the alternate path and asks Inez to confirm that reviewers can use it at the next handoff.

**Workload.** E3 starts at 28 h against 24 h. Deferring 6 h leaves 2 h of headroom before recovery. Adding 4 h of recovery leaves a 2 h shortage. Mira asks Ari to approve a shared scope change or qualified cover. Devon checks availability at the incident and rehearsal times. Revisit when Ari and Devon confirm cover, or sooner if demand or availability changes.

**Readiness.** Mira identifies the runbook maintainer, who repairs the link, and protects a new sandbox slot. Devon can pair first. In the independent rehearsal Niko uses the repaired path, identifies the stop condition and names who can authorise the action. When that sample is available, Inez reviews it against the local checklist and decides whether readiness changes. Keep qualified cover until then.

**Separate concern.** Mira routes E4 through the restricted channel. Inez receives the evidence for the stale-signal check. Keep the personnel report out of the release tracker.`,
      },
    ],
    lab: 'claim-by-day',
    labPrompt: 'On day 5, test whether anyone can say that B was never checked. Move to day 6 and test it again. Then try the claims about A.',
    labModelNote: 'The days and records are the Alder case from the worked examples E1 and E2.',
    questions: [
      { prompt: 'E2 confirms the alternate path for B. Which issue from E1 still needs a follow-up for A?', answer: 'A’s access problem remains. Fix the access and check authorised alternate evidence or the next comparable attempt. E2 concerns B and cannot establish that A was verified.' },
      { prompt: 'After deferring dashboard polish and adding 4 h recovery, what must happen before the revised schedule can be called feasible?', answer: 'Ari must approve a plan that covers at least the remaining 2 h shortage, with qualified timing and coverage checked. Mira keeps onboarding visible and communicates the new plan after approval.' },
    ],
    sources: [sources.evidence, sources.performance, sources.demands, sources.conversations],
  },
];
