import { starter } from './alder.js';
import { sources } from './sources.js';

export const staffingLessons = [
  {
    id: 'from-a-staffing-need-to-a-first-task',
    title: 'From a staffing need to a first task',
    summary: 'Connect a real staffing need to comparable selection evidence and a supported first assignment.',
    minutes: 5,
    intro: true,
    prerequisites: ['delegate-with-guardrails'],
    intuition: 'If you ask three plumbers three different questions, you cannot tell who would do the best job. If you show all three the same leak, you can start to compare.',
    figureAfter: 'Plan comparable evidence before meeting candidates',
    conceptFigures: {
      'Start with the work the team needs covered': 'gap-in-the-cover',
      'Plan the conditions a new starter will need': 'first-task-path',
    },
    concepts: [
      { title: 'Start with the work the team needs covered', text: 'Alder needs someone who can diagnose a build-status incident and explain when to stop and ask for help. First confirm the gap and authorised staffing plan. A selection criterion describes observable work a candidate needs to demonstrate, such as explaining the evidence for a safe next step.' },
      { title: 'Plan comparable evidence before meeting candidates', text: 'A structured interview asks comparable job-related questions and uses a common scoring guide. The approved hiring authority decides which selection process applies. The manager helps define the work need and the panel records evidence under that process.' },
      { title: 'Plan the conditions a new starter will need', text: 'Onboarding is the process of learning a new role and how the team works. Access, guidance, relationships and supported practice help a starter show which tasks they can take on. The next lessons build the hiring guide and a rehearsal for the first operational task.' },
    ],
    questions: [],
    sources: [sources.interview, sources.induction, sources.people],
  },
  {
    id: 'build-a-structured-interview',
    title: 'Build a structured interview',
    summary: 'Design comparable interview evidence for one engineering skill and reconcile panel ratings.',
    minutes: 16,
    prerequisites: ['from-a-staffing-need-to-a-first-task'],
    markdown: true,
    intuition: 'A driving examiner has a list before the car starts. Did the driver check the mirror? Did they stop at the line? Good conversation on the way does not add a tick.\n\nAlder needs coverage for stale build-status signals. The panel has limited time and wants to assess how applicants decide whether a recovery action is safe.',
    figureAfter: 'Write anchors before seeing responses',
    conceptFigures: {
      'Trace the question back to a job task': 'from-task-to-question',
      'Compare independent ratings to the evidence': 'write-then-talk',
    },
    concepts: [
      { title: 'Trace the question back to a job task', text: 'Job analysis identifies real tasks and the skills they require. A competency is a capability the person can show, such as explaining the evidence and authority for a recovery step. Identify what must be present on entry and what can be taught. Ask the same prompt and use neutral follow-up prompts that ask for comparable detail. Use an approved accessibility route if a candidate needs a different delivery format.' },
      { title: 'Write anchors before seeing responses', text: 'A behavioural anchor describes the work evidence that supports a rating. Plan what counts as partial or stronger evidence, and how to handle a response with too little evidence to rate. Rehearse the question and rubric, the written scoring guide, with the panel to see whether each interviewer interprets the same sample similarly. Keep candidate notes tied to criteria and limit access through the approved system.' },
      { title: 'Compare independent ratings to the evidence', text: 'Record reasons independently before discussion so each panel member brings their own evidence to the debrief, the panel meeting after the interview. In the debrief, locate the evidence that explains any difference. A gap in the interview may need an authorised, comparable follow-up. The approved hiring authority acts on the full selection process.\n\nThe U.S. Office of Personnel Management’s guidance describes U.S. federal practice. The example borrows the structure and uses Alder’s own fictional criteria.' },
    ],
    examples: [{
      title: 'Rate one response using pre-written anchors',
      text: `The job task is to decide whether to act on a stale status signal. Ask every candidate, “How would you check the signal and decide your next step?” Use “What would make you stop and involve the owner?” as the common probe, the follow-up question every candidate hears.

| Case rating | Observable response |
| --- | --- |
| 1 · Limited | Completes the answer without a specific evidence check or condition for stopping and contacting the owner. |
| 2 · Partial | Supplies at least one specific evidence check or a clear stop and escalation condition, and leaves one or more of the rating 3 elements missing. |
| 3 · Meets this criterion | Uses a freshness check and a corroborating source, and describes when to stop and contact the authorised owner. |

Use the common probe before rating a completed response. “I’d check the last timestamp and stop and call the owner if I couldn’t establish freshness” earns 2 because it lacks a corroborating source. “I’d stop and call the owner” alone earns 1 after the common probe because it supplies no trigger or check. A missing, interrupted or unusable interview record receives **Insufficient evidence**. Document the gap and ask the hiring authority to arrange a comparable follow-up under the approved process. Calibrate the panel on these mixed and incomplete cases before interviewing.

Candidate R says, “I’d check the last event timestamp and compare it with the build log. If the log and dashboard disagree and I can’t tell which is stale, I’d stop and call the service owner.” A panel member initially gives 2 because there was no proposed fix. Another gives 3. They point to the timestamp, log and stop condition and agree on 3 for this criterion. The anchor asks for sound action boundaries. It gives no extra credit for a fix. Record the reason and pass the evidence into the approved hiring process.`,
    }],
    lab: 'rate-one-answer',
    labPrompt: 'Take away one point at a time and watch the marker. Then add a fix and see whether the rating changes. Last, mark the record as incomplete.',
    labModelNote: 'The three ratings follow the anchors in the worked example. A real panel also needs an approved process and practice with mixed answers.',
    questions: [
      { prompt: 'One panel member wants to add “polished delivery” to the score after hearing a fluent candidate. How should the panel handle it?', answer: 'Use the pre-agreed job-related anchors. If an essential criterion was genuinely missed in the design, pause and consult the approved selection owner about a consistent way to assess it for all candidates.' },
      { prompt: 'Candidate S says they would check the timestamp and describes no stop condition after the common probe. Which fictional anchor applies?', answer: 'Rating 2 applies. The freshness check meets the partial anchor, and the record lacks the corroborating evidence and stop or escalation condition required for rating 3.' },
    ],
    sources: [sources.interview, sources.personnel],
  },
  {
    id: 'onboard-through-supported-work',
    title: 'Onboard through supported work',
    summary: 'Sequence access, rehearsal and a readiness check for a new engineer’s first operational responsibility.',
    minutes: 13,
    prerequisites: ['build-a-structured-interview', 'delegate-with-guardrails'],
    intuition: 'On your first day in a new kitchen you do not know where the pans are. That says nothing about whether you can cook. Somebody has to show you the cupboards first.\n\nNiko joins Alder separately from the sample interview. On the first week’s rehearsal, the link to the runbook, the step-by-step operating instructions, fails. The team needs to learn what Niko can do when preparation is in place.',
    figureAfter: 'Choose milestones someone can show',
    conceptFigures: {
      'Plan entry conditions before the first assignment': 'before-day-one',
      'Read the evidence alongside its conditions': 'blocked-attempt',
    },
    concepts: [
      { title: 'Plan entry conditions before the first assignment', text: 'Name the tools, trusted instructions, people and access to request through approved channels. A buddy is a named colleague who helps someone find their way through the team’s work. Mira protects Devon’s time to pair. Start with a small safe task so the buddy can observe how the starter reasons and where the team’s instructions let them down.' },
      { title: 'Choose milestones someone can show', text: 'A learning milestone is an observable demonstration, such as finding a stop rule and identifying the owner in a sandbox. Plan a demonstration, a supported attempt and an independent rehearsal when appropriate. The technical readiness owner can compare the evidence against the local checklist before approving operational access or responsibility.' },
      { title: 'Read the evidence alongside its conditions', text: 'A blocked permission or broken runbook link changes what the attempt can show. Record the condition and what the new starter did with it. Fix the dependency and give a comparable opportunity to try again. Ask newcomers what was difficult to find and use it to improve the next onboarding plan.' },
    ],
    examples: [{
      title: 'Plan Niko’s first recovery rehearsal',
      text: 'Before the start, Mira requests the training account and reserves four hours of Devon’s time in the experienced-staff capacity pool. Niko’s learning time goes in a separate plan. Devon demonstrates finding a stop condition. Niko next rehearses in the sandbox and explains who can authorise the action. ' + starter + ' Mira owns finding the link maintainer and protecting the next session. The team keeps qualified operational cover while Inez awaits evidence.',
    }],
    lab: 'plan-the-first-week',
    labPrompt: 'The practice on day 4 happens before the account is ready. Ask for the account earlier until it is ready in time. Then repair the guide link. What does the practice show each time?',
    labModelNote: 'Times are in working days and are invented. The lab checks only two conditions. Niko also needs Devon’s time and a safe copy of the system.',
    questions: [
      { prompt: 'Niko completes the reading checklist and has not rehearsed an independent stop decision. What can Mira schedule next?', answer: 'Schedule an authorised independent sandbox rehearsal with clear evidence and support boundaries, then give Inez the result for the local readiness decision. Retain qualified cover in the meantime.' },
      { prompt: 'The training account arrives after the scheduled rehearsal. What does the evidence say about Niko’s readiness?', answer: 'The planned task could not be observed under those conditions. Confirm access, schedule a new opportunity and track readiness separately from the access delay.' },
    ],
    sources: [sources.induction, sources.performance],
  },
];
