const courseRoute = '#course/people-management-for-engineers/';

export const roleAssessment = {
  id: 'role-transition-check',
  title: 'Route support and acceptance',
  questions: [
    {
      id: 'review-cover',
      prompt: 'Alder has a qualified reviewer available and a test result with an unresolved discrepancy. What should Mira do?',
      choices: ['Approve the change and ask the reviewer to document it later.', 'Arrange the reviewer’s time and let Inez’s technical route handle the discrepancy.', 'Give the test result to Ari to decide whether it is valid.'],
      correct: 1,
      explanation: 'Mira can arrange qualified review time. Inez’s route decides what the discrepancy means for acceptance.',
      lessonId: 'map-decision-authority',
    },
    {
      id: 'handoff-check',
      prompt: 'Mira hands a queue to a former peer. What first check shows the handoff is usable?',
      choices: ['The peer can locate the next item, act within their authority and route an exception.', 'The queue has no outstanding requests.', 'Mira sees a name change on the queue.'],
      correct: 0,
      explanation: 'The check follows an actual item and verifies access, usable authority and a route for an exception.',
      lessonId: 'reset-your-first-week',
    },
  ],
};

export const conversationAssessment = {
  id: 'everyday-conversations-check',
  title: 'Choose support and close the conversation',
  questions: [
    {
      id: 'specific-feedback',
      prompt: 'The expected link is absent and a reviewer paused. Which opening gives the colleague room to add evidence?',
      choices: ['“You keep skipping your checks. Can you try harder?”', '“The expected link is missing and review paused. Where could we find the check?”', '“The team agrees the work was careless. What is your response?”'],
      correct: 1,
      explanation: 'The opening states an observable event and effect, then asks a question that can change the account.',
      lessonId: 'write-observable-feedback',
    },
    {
      id: 'choose-instruction',
      prompt: 'An engineer is about to use a production action that requires prior approval. What belongs first in the conversation?',
      choices: ['Ask which approval rules the engineer would like to try.', 'Assign a longer career mentoring programme.', 'State the required stop and name the approval route.'],
      correct: 2,
      explanation: 'A clear requirement needs a direct instruction. Coaching can follow when the engineer has a genuine choice to practise.',
      lessonId: 'coach-with-a-next-check',
    },
    {
      id: 'access-owner',
      prompt: 'Jules cannot use the rehearsal workspace without a new approval. Which close is usable?',
      choices: ['Mira checks for an approver by Thursday. If access is pending, Mira confirms the approved sandbox with Devon for Friday.', 'Jules will get faster at gaining access by next week.', 'Keep access on the list for future discussion.'],
      correct: 0,
      explanation: 'This agreement names the owner, date and backup and provides a visible way to check progress.',
      lessonId: 'run-a-one-on-one',
    },
  ],
};

export const developmentAssessment = {
  id: 'delegation-and-growth-check',
  title: 'Give authority, support and useful practice',
  questions: [
    {
      id: 'authority-and-support',
      prompt: 'Jules owns a sandbox redesign and can alter the layout. What should the agreement say if Jules wants to vary an evidence requirement?',
      choices: ['Mira can approve the technical requirement because she delegated the task.', 'Jules already owns all related decisions.', 'Jules can propose the change and take it to Inez while continuing layout practice.'],
      correct: 2,
      explanation: 'The agreement gives Jules room to practise and leaves technical approval with Inez.',
      lessonId: 'delegate-with-guardrails',
    },
    {
      id: 'visible-opportunity',
      prompt: 'Only engineers on one shift can lead a review. Which approach expands access and preserves useful evidence?',
      choices: ['Offer an equivalent review slot with support and use the same performance criteria.', 'Give those engineers automatically stronger career ratings.', 'Ask the other shift to watch recordings after hours.'],
      correct: 0,
      explanation: 'An equivalent supported opportunity lets people demonstrate the same skill under comparable conditions.',
      lessonId: 'design-a-growth-experiment',
    },
  ],
};

export const staffingAssessment = {
  id: 'hiring-and-onboarding-check',
  title: 'Check selection evidence and readiness',
  questions: [
    {
      id: 'panel-disagreement',
      prompt: 'Candidate R named a timestamp, a corroborating log and when to stop and contact the owner. What reconciles ratings of 2 and 3 under Alder’s rubric?',
      choices: ['Use 2 because the candidate provided no fix.', 'Use 3 for this task and record the evidence that matches the anchor.', 'Average to 2.5 and treat it as a selection decision.'],
      correct: 1,
      explanation: 'All three described behaviours match anchor 3. The rating covers this criterion and contributes to the approved selection process.',
      lessonId: 'build-a-structured-interview',
    },
    {
      id: 'readiness-evidence',
      prompt: 'Niko’s independent rehearsal is blocked by a broken runbook link. What action preserves a meaningful readiness check?',
      choices: ['Advance Niko to unpaired support based on attendance.', 'Record the failed link as a skill failure.', 'Fix the link, protect a repeat rehearsal and give the new evidence to Inez.'],
      correct: 2,
      explanation: 'Restoring the input gives Niko a chance to demonstrate the skill. Inez owns the readiness decision.',
      lessonId: 'onboard-through-supported-work',
    },
  ],
};

export const teamAssessment = {
  id: 'team-conditions-check',
  title: 'Protect voice and work capacity',
  questions: [
    {
      id: 'invite-and-check',
      prompt: 'A colleague reports a disagreement between the dashboard and latest build log. What response supports speaking up and technical accountability?',
      choices: ['Thank them and ask Inez to compare the records before relying on the dashboard.', 'Declare the dashboard invalid based on the report alone.', 'Ask people to speak only when they can already prove a fault.'],
      correct: 0,
      explanation: 'The response recognises the report and gives an authorised person a concrete technical check.',
      lessonId: 'respond-to-a-raised-risk',
    },
    {
      id: 'headroom',
      prompt: 'Alder has 24 h after fixed duties. After deferring polish, release, support and onboarding take 22 h. Recovery needs 4 h. What remains?',
      choices: ['2 h of open capacity, enough to add a new task.', '2 h of uncovered demand, plus a check of qualified coverage.', '4 h of uncovered demand, resolved by unassigning the onboarding buddy.'],
      correct: 1,
      explanation: 'Adding recovery gives 26 h, so 26 − 24 = 2 h are uncovered. Total time and qualified coverage are separate checks.',
      lessonId: 'rebalance-a-workload',
    },
    {
      id: 'shift-voice',
      prompt: 'One shift raises objections in writing and the other shift decides in a call. Which agreement connects the two?',
      choices: ['Close comments at the start of the first shift.', 'Have the call go ahead and ask everyone to read the decision later.', 'Give comments a named reader and deadline, and make the decision visible in the same thread.'],
      correct: 2,
      explanation: 'The written input has a route into the decision, and both shifts can see how the decision was handled.',
      lessonId: 'repair-a-team-working-agreement',
    },
  ],
};

export const performanceAssessment = {
  id: 'performance-and-process-check',
  title: 'Choose the supported process',
  questions: [
    {
      id: 'evidence-boundary',
      prompt: 'Two handoffs omit the requested link. A has a recorded access failure. B has no explanation at the time of review. Which record is supported?',
      choices: ['Two verification steps were skipped.', 'Two links were missing. The records have different context and verification still needs to be checked.', 'The access failure explains both handoffs.'],
      correct: 1,
      explanation: 'The visible omissions have different contexts. A link omission alone cannot establish the underlying verification result.',
      lessonId: 'review-performance-evidence',
    },
    {
      id: 'sensitive-route',
      prompt: 'Alder receives a separate report that speaking up may cost someone an assignment. What does Mira do?',
      choices: ['Use the approved restricted route or alternate, explain information boundaries and keep the technical issue with Inez.', 'Ask both colleagues to settle it in a joint meeting before contacting anyone.', 'Promise complete secrecy and put the concern in the general project tracker.'],
      correct: 0,
      explanation: 'The allegation needs an authorised route and appropriate access controls. Inez can address the technical risk separately.',
      lessonId: 'choose-a-difficult-conversation',
    },
  ],
};

export const capstone = {
  id: 'alder-management-handoff',
  title: 'Produce and revise an Alder management handoff',
  description: 'The score checks closed decisions from a fictional case. Use the criteria to review the work agreement, conversation and evidence record you produce independently of the score.',
  task: `Use only the fictional [Alder evidence packet](${courseRoute}reconcile-a-people-decision). Its worked examples contain E1 (day-1 expectation and Handoffs A and B), E2 (day-6 update), E3 (workload and onboarding) and E4 (separate report). The lesson also names the roles and decision authorities.

1. Reconstruct the review before day 6. Use E1 to draft a short opening for a routine conversation with Jules. Include a stated expectation, one observation, a question, support and a check. Write an initial workload calculation from E3 with recovery at 0 h. Use the [feedback case](${courseRoute}write-observable-feedback) and [weekly workload case](${courseRoute}rebalance-a-workload) to check the default evidence and hours.
2. Add E2, then replay E3 with dashboard polish deferred and recovery at 4 h. Write a revised decision record with separate lines for the evidence, action, owner and review trigger. Check the rehearsal conditions with the [onboarding case](${courseRoute}onboard-through-supported-work).
3. Add E4. Write a one-sentence routing action with its authority and information boundary. Keep the operational decision and this concern separate. Check the [parallel conversation examples](${courseRoute}choose-a-difficult-conversation).
4. Compare your record with the packet’s “Worked handoff after the update”. Name one new piece of evidence that could change the work plan and one that could change the readiness decision. Keep your response offline and use only the supplied fictional material.`,
  criteria: [
    'The initial conversation cites E1 and distinguishes missing links from the results of verification. It asks about context, gives Mira a support action and sets a next check.',
    'The revision cites E2, records that B’s alternate was approved, preserves A’s access issue and puts the evidence path where reviewers can find it and keeps technical approval with Inez.',
    'The arithmetic shows 28 h against 24 h, 22 h after deferral and 26 h after recovery. The plan protects 4 h of onboarding and takes the 2 h shortage to Ari with a qualified coverage check.',
    'The work agreement names who fixes the runbook link, who can pair again, what the new rehearsal must show and who decides when Niko is ready.',
    'E4 uses Rowan or the designated alternate channel without an allegation finding. The note names the restricted route and gives operational evidence to Inez.',
    'The handoff includes dated evidence and a concrete trigger for revisiting both the workload and readiness decisions.',
  ],
  questions: [
    {
      id: 'revise-b',
      prompt: 'What revision follows from E2?',
      choices: ['Record that A and B met the requirement through the same alternate.', 'Keep a finding that B skipped verification because the standard link is absent.', 'Record that B had an approved alternate and keep a follow-up about making it discoverable.'],
      correct: 2,
      explanation: 'E2 changes the conclusion about B. It leaves the access issue and pending evidence for A open.',
      lessonId: 'reconcile-a-people-decision',
    },
    {
      id: 'escalate-shortfall',
      prompt: 'What proposal respects the workload and authority in E3 after adding recovery?',
      choices: ['Keep 4 h onboarding and ask Ari to resolve at least 2 h of demand with qualified timing and cover.', 'Require 2 h extra work from Niko before the rehearsal.', 'Count the 6 h polish deferral as 6 h remaining capacity after incident work arrives.'],
      correct: 0,
      explanation: 'The revised demand is 26 h against 24 h available. Mira’s permitted deferral leaves 2 h that need an authorised decision and feasible staffing.',
      lessonId: 'rebalance-a-workload',
    },
    {
      id: 'qualified-readiness',
      prompt: 'What would provide new evidence for the operational readiness decision?',
      choices: ['Closing Niko’s onboarding account request.', 'An independent rehearsal on the repaired path, reviewed by Inez against the local checklist.', 'Moving the rehearsal to the public release meeting.'],
      correct: 1,
      explanation: 'A valid rehearsal shows the target performance after the team restores the necessary work conditions.',
      lessonId: 'onboard-through-supported-work',
    },
    {
      id: 'report-ownership',
      prompt: 'What should the handoff say about E4?',
      choices: ['The colleague who raised a concern caused the stale signal.', 'The general release tracker will list the people involved and the allegation.', 'The designated People or alternate channel handles the reported concern, and Inez retains the operational check.'],
      correct: 2,
      explanation: 'The report has an authorised handling path and restricted audience. The signal still needs technical review.',
      lessonId: 'choose-a-difficult-conversation',
    },
  ],
};
