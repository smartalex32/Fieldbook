import { sources } from './sources.js';

export const advanced = [
  {
    id: 'defensive-architecture',
    title: 'Protect decisions at trust boundaries',
    summary: 'Follow who asks, which permissions apply and where each access decision is enforced.',
    outcome: 'Place and test an authorisation decision for a reservation operation at the enforcing boundary.',
    minutes: 14,
    prerequisites: ['api-communication', 'state-and-invariants', 'observability'],
    intuition: 'Staff may cancel bookings of their own branch. The web page hides the Cancel button for other branches, and everyone is satisfied. Then someone notices that the staff importer can cancel anything. It has no buttons. A hidden button is a courtesy, not a lock.',
    markdown: true,
    lab: 'access-check',
    labPrompt: 'The web page checks the rule, and the booking belongs to Branch B. Send the same request through the importer. Then try the other two places for the check. In which one can a false message change nothing?',
    labModelNote: 'The person is already signed in. The lab leaves out missing sign-ins and a rules service that is down.',
    figureAfter: 'Mark where trust changes',
    conceptFigures: { 'Reduce access and data exposure': 'only-the-keys-you-need', 'Choose safe failure and assess it': 'say-no-when-unsure' },
    concepts: [
      {
        title: 'Mark where trust changes',
        text: 'A trust boundary is a line between two sides that cannot simply believe each other. Between the web page and Bookings there is such a line, because a message can say anything.\n\nTwo questions have to be answered at this line. Authentication asks who this is. Authorisation asks whether this person may do this particular thing to this particular record.\n\nBookings has to answer the second question itself, for every way in: the web page, the importer, and whatever comes later. A message that says “I am from Branch A” is only a claim. The branch of the signed-in person comes from the sign-in, and the branch of the booking comes from the stored record.',
      },
      {
        title: 'Reduce access and data exposure',
        text: 'Least privilege means that each person and each program gets only the rights that its job needs. The reminder worker may fetch messages to send and report that they were sent. It cannot cancel a booking, and so a stolen password for the worker cannot either.\n\nGive each program an identity of its own, so that rights can be set for each one. Protect data on the way and in storage, normally by encrypting it.\n\nData minimisation means that you collect, pass on and keep only what a stated purpose needs. Reporting counts bookings per branch and room. For that it does not need the names of the readers, so do not send them.',
      },
      {
        title: 'Choose safe failure and assess it',
        text: 'Sometimes the service that knows the rules cannot be reached. Then Bookings cannot tell whether a cancellation is allowed. The safe answer is to refuse and to say why. A public page that only shows how many rooms are free can stay open, because it follows another rule.\n\nWrite a record of each such decision, with who asked, what for, which booking, and the answer. Limit who can read these records.\n\nThen test more than the normal case. Try allowed and forbidden actions, every way in, a missing sign-in, and a rules service that is down. After each test, look at the stored booking and not only at the reply on the screen.',
      },
    ],
    examples: [{
      title: 'Scope a cancellation permission',
      text: 'The authenticated actor operates Branch A. A request names booking R401, whose stored branch is B. Bookings evaluates the cancellation against Branch B and denies it, even if the request payload claims Branch A. Verification repeats the case through web and importer, checks R401 is still active, and verifies a correlated denied-action entry without reader contact information.',
    }],
    questions: [
      { prompt: 'Reports need daily booking counts by branch. Which identity and fields should the report reader receive?', answer: 'Use a read-only identity for its projection and supply branch ID, reporting date and count. Reader contact data and write access are unnecessary for that operation. Confirm that changing the report cannot change the booking record.' },
      { prompt: 'The policy service is unreachable and a privileged cancellation arrives. What should the application do?', answer: 'Deny the cancellation when it cannot establish the required permission and audit the denial.' },
      { prompt: 'The policy service is unreachable but a sufficiently fresh projection of public room counts is available. Can that projection remain readable?', answer: 'Yes, if the count remains public under its own independently enforceable policy.' },
    ],
    sources: [sources.trust, sources.monitoring],
  },
  {
    id: 'evaluating-tradeoffs',
    title: 'Evaluate a design with scenarios and evidence',
    summary: 'Rule out designs that fail a requirement, then see what evidence or priorities could change your choice.',
    outcome: 'Explain a change in ranking and distinguish a model preference from validated feasibility.',
    minutes: 14,
    prerequisites: ['capacity-and-bottlenecks', 'defensive-architecture'],
    lab: 'design-decision',
    labPrompt: 'With a ceiling of 48 connections, compare the designs at an isolation weight of 50% and 80%, and find the weight at which they tie. Then lower the ceiling to 39 and to 31. What can the weight still change?',
    labModelNote: 'The connection counts and ratings are invented. A score only orders designs that already fit.',
    intuition: 'You are choosing a flat. One is above your budget. However lovely the balcony is, that flat is out. Among those that you can afford, you compare the rest: quiet or central, large or new. Designs are compared in the same order. First ask what is possible at all, and only then what you like better.',
    markdown: true,
    figureAfter: 'Screen options before ranking preferences',
    conceptFigures: { 'Recognise sensitivity and tradeoff points': 'one-knob-two-effects', 'Vary assumptions and inspect the crossing': 'weigh-the-ratings' },
    concepts: [
      {
        title: 'Screen options before ranking preferences',
        text: 'A trade study compares possible designs against the same goals and under the same assumptions.\n\nBegin with the conditions that must be met. At Brookfield there may be only one authority for bookings, and the database allows a limited number of connections. A design that needs more than the limit is out, or has to be changed. A good score elsewhere cannot make up for it.\n\nTest each candidate with the same load, the same fault and the same kind of evidence. Write down why a design was ruled out. If you could not check a condition yet, write that down too. “Not checked” is something else than “fits”.',
      },
      {
        title: 'Recognise sensitivity and tradeoff points',
        text: 'Some decisions have a much larger effect than others. A sensitivity point is a decision or a number that strongly affects one quality. A tradeoff point affects several qualities, often in opposite directions.\n\nThe division of database connections is a tradeoff point. If the reminder worker gets more of them, it catches up faster after an outage. But fewer are left for bookings, and readers wait longer.\n\nThe Architecture Tradeoff Analysis Method (ATAM) is a full procedure for finding such points. People walk through concrete scenarios, such as a fault or a change, for each design, and record the risks and the open questions. The scoring in this lesson is a much smaller exercise, and it does not replace that conversation.',
      },
      {
        title: 'Vary assumptions and inspect the crossing',
        text: 'Among the designs that fit, a simple score can show how your preferences play out. Rate each design from 0 to 5 on two points.\n\nFor isolation, 5 means that the reminders have their own process and their own release. The value 3 means their own process but a shared release. For simplicity, 5 means that today’s release and on-call routine is enough. The value 2 means that a second release, compatible versions and another set of alerts must be looked after.\n\n$$S = wi + (1-w)m$$\n\nHere $S$ is the score from 0 to 5, $w$ is the weight of isolation between 0 and 1, $i$ is the isolation rating and $m$ is the simplicity rating. If isolation gets a weight of 0.6, simplicity gets the remaining 0.4.\n\nThe ratings express what people prefer. They are not measurements. So change the weight and the ratings a little, and see when the order flips. If a small change is enough, the score has not decided the matter.',
      },
    ],
    examples: [{
      title: 'Find the conditions under which the choice flips',
      text: 'Both options budget 2 booking processes with 12 connections each. The joint release adds one worker with 8 connections, totalling 32. The independent service runs two 8-connection instances, totalling 40. The joint release scores 3 for isolation and 5 for simplicity. The independent service scores 5 and 2. At a ceiling of 48 both are eligible. At weight 50%, the scores are 4.0 and 3.5. At 60%, both score 3.8. At 80%, the scores are 3.4 and 4.4 and the independent service leads. At a ceiling of 39 only the joint release is eligible. Measure peak connection counts and test reminder and shared-store failures before adopting the result.',
    }],
    questions: [
      { prompt: 'A design review sets an upper limit of 39 connections and gives isolation an 80% weight. Which of its candidates passes the initial screen if joint release estimates 32 connections and independent service estimates 40?', answer: 'The joint release is provisionally eligible at 32. Independent deployment fails the mandatory connection screen regardless of preference weight.' },
      { prompt: 'What evidence should the provisionally eligible joint release gather before design acceptance?', answer: 'Exercise the specified fault and highest expected load. Measure pool use and booking success against their requirements.' },
      { prompt: 'The independent service’s simplicity score improves from 2 to 3 and both designs are eligible. Recalculate their scores at 50% isolation weight.', answer: 'The joint release scores 0.5 × 3 + 0.5 × 5 = 4.0. The independent service scores 0.5 × 5 + 0.5 × 3 = 4.0. The original lead vanishes. Ask what operational change justifies the new rating and whether it is observable.' },
    ],
    sources: [sources.evaluation, sources.quality],
  },
  {
    id: 'architecture-decisions',
    title: 'Keep a decision record that can be revisited',
    summary: 'Write an architecture decision record that preserves context, consequences and the evidence behind a choice.',
    outcome: 'Write a decision record with a testable review trigger and links to scenarios and views.',
    minutes: 14,
    prerequisites: ['evaluating-tradeoffs', 'communicating-views'],
    intuition: 'You find a strange detour in the code. Was it a clever answer to a problem that still exists, or did someone just run out of time? The person who knew left half a year ago. A few lines written on the day of the decision would have told you.',
    markdown: true,
    figureAfter: 'Preserve why a decision was made',
    conceptFigures: { 'Make an evidence gap actionable': 'two-weeks-in-a-row', 'Keep history while making the current choice clear': 'new-record-points-back' },
    concepts: [
      {
        title: 'Preserve why a decision was made',
        text: 'An architecture decision record (ADR) is a short text about one important decision. It has a title, a date and a status. It says what forced a choice, what was chosen, what else was considered and what follows from it.\n\nInclude the drawbacks. Every choice costs something, and the next reader should see that you knew it.\n\nLink the evidence: the limit, the scenario, the test and the diagram. Keep the record so short that people really read it. A page is usually enough. The aim is that someone can understand the reason without having been in the meeting.',
      },
      {
        title: 'Make an evidence gap actionable',
        text: 'At the moment of a decision, some things are not known. Do not write “may not scale”, because nobody can act on that.\n\nWrite who will check, what they measure, and which result would make the team look at the decision again. For example: “Every week, Operations compares the busiest second of reminders with the tested rate of 50 a second. If it is higher in two weeks in a row, or if the connection limit changes, we reopen the decision.”\n\nThis is a review trigger. It starts a new comparison. It does not say how that comparison ends, because other things may have changed in the meantime.',
      },
      {
        title: 'Keep history while making the current choice clear',
        text: 'A record has a status. Proposed means that it is still under discussion. Accepted means that it applies. Deprecated means that it should no longer be followed. Superseded means that a newer record has replaced it.\n\nWhen a decision changes, do not rewrite the old record. Write a new one, link the two in both directions, and set the old one to superseded. In this way the history stays readable, and it is clear what applies today.\n\nLink the current record from the diagrams it explains. And keep in mind that a record describes an intention. Whether the running system follows it is a separate question, and only a look at the system can answer it.',
      },
    ],
    examples: [{
      title: 'Brookfield ADR-007',
      text: 'Accepted. Deploy Reminders in a separate process as part of the same release. Q1 needs confirmation under a reminder outage. A separate release was considered and exceeds the present 39-connection allowance in the evaluated configuration. Consequences include a shared release schedule, an outbox relay to operate and a requirement to alert on intent age. Link the 32-connection estimate and fault-test protocol. Reopen if the connection limit changes, or if the busiest second is above 50 reminders/s two weeks in a row.',
    }],
    questions: [
      { prompt: 'A release increases the permitted ceiling to 48 connections. What should the team do with ADR-007?', answer: 'Reopen the evaluation because a constraint changed. Compare the feasible options against current isolation and simplicity preferences and test their workload. Keep ADR-007 as accepted until the team makes a new decision. If it changes, mark the old record superseded and link the replacement.' },
      { prompt: 'An ADR says only “use a separate worker to improve scaling”. Name the minimum evidence a future reviewer would need.', answer: 'They need the constrained workload or fault, the user outcome, expected isolation and capacity, alternatives and their relevant costs, an evidence method or result, and a trigger and owner for review. Link the deployment and dynamic views of the chosen path.' },
    ],
    sources: [sources.decisions, sources.evaluation],
  },
  {
    id: 'recovering-legacy-architecture',
    title: 'Recover the architecture that actually runs',
    summary: 'Use code, configuration and observed behaviour to work out what runs, who writes the data and which parts depend on each other.',
    outcome: 'Build an as-is view with confirmed edges, open questions and the first safe migration boundary.',
    minutes: 14,
    prerequisites: ['communicating-views', 'observability'],
    intuition: 'The town’s recycling calendar has an old diagram. It says that only the web page changes the collection dates. Yet dates change at midnight, when the web page is switched off. Either the diagram is wrong, or there is a ghost. How do you find out who is really writing?',
    markdown: true,
    figureAfter: 'Reconstruct a path from multiple artefacts',
    conceptFigures: { 'Distinguish observed behaviour from inference': 'who-writes-at-midnight', 'Pin the behaviour before changing the seam': 'pin-the-holiday' },
    concepts: [
      {
        title: 'Reconstruct a path from multiple artefacts',
        text: 'Architecture recovery means working out how an existing system is built, from the evidence that it leaves.\n\nStart with one thing that users do, or one record that changes, and follow it. Three sources tell you different things. The source code shows what is possible. The settings on the server show which of these possibilities are switched on. Logs and traces show what really happened, at one time and under one set of settings.\n\nNo source is enough on its own. Code that writes a date may be switched off. A diagram may show a wish from years ago. For each connection that you confirm, note where you saw it, when, and in which situation.',
      },
      {
        title: 'Distinguish observed behaviour from inference',
        text: 'A change at midnight could come from a scheduled job, a person, or a copy from another system. You can guess, or you can compare. Which identity wrote the record? Which job was due at that time? Do the timestamps fit?\n\nBe careful with silence. If you watched for one hour in the morning, you know nothing about the night. Mark such a connection as not verified, and look again when the thing could happen.\n\nAsk the people who operate the system what they do when it breaks. A manual import that is used twice a year can be the most important writer of all.',
      },
      {
        title: 'Pin the behaviour before changing the seam',
        text: 'A seam is a place where you can exchange a part, or look at what passes, without changing much else. The call from the web page to the calendar is a seam.\n\nBefore you change anything there, record what the old system does. A characterisation test stores real inputs and the results they give today. It does not say that the results are right. It only shows you when they change.\n\nInclude the odd cases, such as a week with a public holiday. Then ask which oddities people rely on and which are accidents.\n\nStart with reading, because you can compare the answers of the old and the new system without risk. Before you move writing, you must know every program that writes.',
      },
    ],
    examples: [{
      title: 'Investigate a calendar change',
      text: 'A scheduled job configuration runs the route importer every night. An audit record ties its service identity to a collection-date write at 00:00. A staff tool also contains a write path, but its deployment setting is disabled in the observed revision. Mark the importer edge confirmed and the staff route inactive for that configuration. Ask operations whether it can be enabled during recovery. Add a test for a holiday schedule before moving the calendar read path.',
    }],
    questions: [
      { prompt: 'One hour of traces contains no staff calendar updates. What would support a claim that staff can no longer change dates?', answer: 'Inspect deployed routes and permissions for staff identities, check configuration under incident and normal operation, and verify a controlled attempt leaves the authoritative record unchanged. Short sampling cannot exclude a rare maintenance path.' },
      { prompt: 'A recovered edge links a report directly to an internal date table. What should change before that table’s representation changes?', answer: 'Establish a supported read contract and migrate the report to it. Compare representative old and new report outputs including holiday exceptions. Keep the current dependency documented until evidence shows the old path is removed.' },
    ],
    sources: [sources.views, sources.modules, sources.monitoring],
  },
  {
    id: 'incremental-modernisation',
    title: 'Replace a legacy path without losing authority',
    summary: 'Move one part of a service at a time, keeping old and new code compatible and naming who may write each record.',
    outcome: 'Plan staged cutover with evidence gates, a single write path and a state-aware fallback.',
    minutes: 14,
    prerequisites: ['recovering-legacy-architecture', 'state-and-invariants', 'architecture-decisions'],
    intuition: 'A bridge has to be replaced, but the traffic cannot stop. So the new lanes are built beside the old ones, a few cars are sent across, and only then does the rest follow. For software there is an extra difficulty. If both bridges sell tickets, who has the right list?',
    markdown: true,
    lab: 'writer-cutover',
    labPrompt: 'For a few minutes both writers are open. Move the two sliders until there is one writer at a time. Then choose “Go back” and see which changes are missing. What has to happen first?',
    labModelNote: 'Each change is copied without a fault. The lab leaves out changes to the same date and messages that are still waiting to be sent.',
    figureAfter: 'Move a slice and compare',
    conceptFigures: { 'Expand compatibility before redirecting work': 'add-move-remove', 'Separate traffic rollback from state rollback': 'one-writer-at-a-time' },
    concepts: [
      {
        title: 'Expand compatibility before redirecting work',
        text: 'Suppose that the old calendar stores a zone, and the new one needs a region. If you replace the field in one step, every program that still reads the zone breaks.\n\nThe expand–migrate–contract pattern takes three steps. First, add the new field beside the old one, and define how the two fit together. Then move the callers, one after another. Finally remove the old field, when nothing uses it any more.\n\nRecords that already exist also need the new field. Filling it in for them is called a backfill. Write it so that it can stop and continue, and check the special dates by hand.',
      },
      {
        title: 'Move a slice and compare',
        text: 'In a strangler fig migration, a switch stands in front of the old system and sends some operations to the new one. Over time it sends more and more, until the old system has nothing left to do. The name comes from a plant that grows around a tree.\n\nBegin with reading. In a shadow comparison, each request also goes to the new system, but the user only sees the old answer. You compare the two answers and lose nothing if the new one is wrong. Make sure that the shadow copy cannot send letters or change records.\n\nAfter that comes a canary. A small group really uses the new system. Agree beforehand how many differences and how much delay you accept, and go on only if the result stays inside those limits.',
      },
      {
        title: 'Separate traffic rollback from state rollback',
        text: 'Sending readers back to the old system is easy. Records are harder.\n\nWhile you compare reading, the old system stays the only writer. When the new one takes over, first stop the old writer. This is called fencing: the old writer is prevented from accepting anything more. Then check that all records up to this moment have arrived, and only then let the new writer start.\n\nSuppose that you have to go back after the new system has accepted three changes. The old store does not know them. Stop the new writer, bring the three changes back, check them, and only then start the old writer. Look also at requests that were never answered and at messages that were still waiting to be sent, so that nothing is lost or sent twice.\n\nSometimes the old system has no place for the new data. Then repairing the new system is safer than going back.',
      },
    ],
    examples: [{
      title: 'Pilot one region with a reversible read',
      text: 'Compare 200 pairs of reads that include holiday exceptions. If 2 differ, the observed mismatch rate is 2/200 = 1%. A requirement of at most 0.5% allows 1 mismatch, so the pilot does not expand. Inspect whether the mismatch is lag or a wrong business rule, rerun with the same evidence protocol, and keep write authority with the importer until the write cutover plan is approved.',
    }],
    questions: [
      { prompt: 'At cutover, three updates were acknowledged by the new writer and are missing from the old store. What needs to happen before restoring the old writer?', answer: 'Pause or fence new writes, reconcile the three accepted changes with the old store and verify the resulting state, or keep the new authority and repair forward. A traffic redirect alone would expose stale dates and risk losing confirmed updates.' },
      { prompt: 'When should the old route and legacy date field be removed?', answer: 'After evidence shows all supported clients, batch and recovery workflows use the replacement, the new invariant holds through a rollback drill, and the retirement owner approves removal. Keep enough audit evidence to explain discrepancies discovered later.' },
    ],
    sources: [sources.parallel, sources.displacement, sources.transactions],
  },
  {
    id: 'architecture-review',
    title: 'Defend an architecture with reproducible evidence',
    summary: 'Walk someone else through a software proposal and show what would invalidate it.',
    outcome: 'Assemble a traceable claim, a reproducible comparison and a counterexample with a disposition.',
    minutes: 14,
    prerequisites: ['incremental-modernisation', 'reliability-and-resilience', 'evaluating-tradeoffs'],
    intuition: 'A reviewer asks a simple question: “Will readers still get their confirmation while the reminders are down?” The team shows a neat diagram and a speed test. In that test, nothing was broken. Both are fine pieces of work, and neither answers the question.',
    markdown: true,
    figureAfter: 'State the claim and walk its scenario',
    conceptFigures: { 'Reproduce the comparison': 'count-the-timeouts', 'Give every unresolved risk a disposition': 'map-of-the-evidence' },
    concepts: [
      {
        title: 'State the claim and walk its scenario',
        text: 'Begin with one claim, and name the requirement it belongs to, the operation, and the conditions. Then walk through it with one real request. Who may write? When is the booking safe? What do several parts share?\n\nA good reviewer looks for a counterexample, which is a case in which the claim fails. What if the reply is lost? What if an old writer is still running? What if the store itself stops?\n\nA counterexample does not always sink the design. Often it shows where the claim ends. Write it down, together with the condition or decision that it touches.',
      },
      {
        title: 'Reproduce the comparison',
        text: 'Someone else should be able to repeat your test and get the same picture. State the load, the fault, the version, the settings, the number of requests and how you measured.\n\nGive both numbers behind each percentage. “100%” sounds perfect. “100 of 100, and we left out four that never answered” does not.\n\nKeep apart what a model predicted and what a test measured. A model can check your arithmetic. A test shows how one configuration behaved once. Neither says anything about conditions that you did not try, so name what you left out.',
      },
      {
        title: 'Give every unresolved risk a disposition',
        text: 'Some questions will stay open. A disposition says what happens with each of them.\n\nThere are three honest answers. The team accepts the risk, within stated limits. It changes the design and tests again. Or it waits for more evidence, with a name and a date.\n\nConnect the decision to the views, the tests and the open risks. If the change moves records to a new writer, practise the way back as well, before the release is approved.\n\nA reviewer who repeats your steps with the same inputs should reach the same decision. And they should be able to say which change in the assumptions would lead to another one.',
      },
    ],
    examples: [{
      title: 'Review a scoped booking claim',
      text: 'Run 100 eligible requests at 20 requests/s during a controlled reminder-process outage with the store healthy. The booking probe confirms 99 within 0.40 s, all 100 writes are present and one reply arrives late. This run meets the stated 99-of-100 timely threshold. Record the workload and configuration. A simultaneous database outage remains an open scenario. Assign a store-recovery probe to Operations with a requirement to identify any lost acknowledgements.',
    }],
    questions: [
      { prompt: 'An experiment reports 100 timely responses after omitting 4 timed-out eligible requests. Does it meet a 99% target?', answer: 'Use the actual denominator of 104. Timely success is 100/104 ≈ 96.2%, below 99%. Trace the timeouts and keep the failed run so the review can reproduce why the design was revised.' },
      { prompt: 'A diagram claims independent recovery but the two applications run on one host. What evidence would adjudicate that claim?', answer: 'Clarify which fault the claim covers. Stop one process and verify the other still provides the required operation. Then test loss of the shared host separately. Document the different failure domains and any additional deployment needed for the host-loss requirement.' },
    ],
    sources: [sources.evaluation, sources.objectives, sources.decisions],
  },
];
