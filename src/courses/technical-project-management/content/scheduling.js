import { costSource, nasaSource, pertSource, scheduleSource } from './sources.js';

export const schedulingLessons = [
  {
    id: 'why-dates-move',
    title: 'Why a delivery date moves',
    summary: 'Follow the work that has to arrive before the pilot trial can start.',
    outcome: 'Explain how a missing handoff or a shared role can move a project finish.',
    intro: true,
    minutes: 7,
    prerequisites: ['estimate-effort-and-duration'],
    intuition: 'Four friends meet at the station to catch one train. Three are early. The train they can catch depends on the fourth.',
    figureAfter: 'Look at what the trial waits for',
    conceptFigures: {
      'Check what the schedule asks of people': 'one-bench-two-jobs',
    },
    concepts: [
      { title: 'Look at what the trial waits for', text: 'The trial lead needs verified firmware and a qualified fixture. The two teams can work in parallel after the interface and test plan are ready. The trial waits for whichever required handoff arrives last. Finishing the first branch sooner leaves the trial waiting for the other branch.' },
      { title: 'Check what the schedule asks of people', text: 'Both build activities need specialist time. Their owners might be ready on the same day and need the same hours from the same person. A useful plan makes that conflict visible. You will follow the handoffs to find the earliest finish and then check that the people can carry out the proposed work.' },
    ],
    questions: [],
    sources: [scheduleSource('Practices 2–3, pp. 27–61', 27)],
  },
  {
    id: 'read-a-network',
    title: 'Read activity arrows and day boundaries',
    summary: 'Interpret a fork, a join and a named finish at working-day boundaries.',
    outcome: 'Read a dependency diagram and identify the arrival that controls a join.',
    intro: true,
    minutes: 9,
    prerequisites: ['why-dates-move'],
    intuition: 'You can boil the pasta and make the sauce at the same time, but you cannot serve until both are ready. A recipe is already a small network of things that wait for each other.',
    figureAfter: 'Read arrows from giver to receiver',
    conceptFigures: {
      'Read a working day as an interval': 'fence-posts',
      'Choose the latest arrival or the tightest limit': 'later-and-earlier',
    },
    concepts: [
      { title: 'Read arrows from giver to receiver', text: 'An activity network is a diagram of the work. It draws each activity as a box, called a node, and each dependency as an arrow.\n\nIn a finish-to-start dependency, the receiving activity can start as soon as the giving activity finishes. A predecessor supplies an input. A successor depends on that input. In the simplified Birch network, every direct arrow has zero lag, so there is no required waiting time between finish and start along that arrow.' },
      { title: 'Read a working day as an interval', text: 'Day 0 is a boundary at the start of work. An activity from day 2 to day 6 occupies four working-day intervals, starting at boundaries 2, 3, 4 and 5. The finish boundary is available to the next activity. A milestone marks an event at a boundary and has zero duration. The timing model uses one work calendar, so a sponsor would convert boundaries to dated shifts before committing a real appointment.' },
      { title: 'Choose the latest arrival or the tightest limit', text: 'When two inputs are required, the later finish controls the earliest start. That is the maximum of the two finishes. When one output feeds two upcoming activities and you must meet both of their start limits, the earlier limit controls the latest finish. That is the minimum of those starts. You will use these two comparisons when traversing the network in opposite directions.' },
    ],
    questions: [],
    sources: [scheduleSource('Practice 2, pp. 27–46', 27), nasaSource('§5.4, pp. 33–37', 33)],
  },
  {
    id: 'three-point-estimates-and-pert',
    title: 'Use three-point estimates and PERT',
    summary: 'Compare a plausible range, a most likely duration and a weighted estimate under one set of assumptions.',
    outcome: 'Calculate and interpret a classical PERT activity estimate and use it for a schedule sensitivity check.',
    minutes: 14,
    prerequisites: ['why-dates-move', 'estimate-effort-and-duration'],
    lab: 'fixture-estimate',
    labPrompt: 'Keep the optimistic and most likely durations at 2 and 3 working days. Raise the pessimistic duration from 4 to 10 working days and watch the balance point. How far did it move, and how far did the last weight move?',
    labModelNote: 'Carry the new 4-day estimate into the next schedule as a scenario. Its precision describes the stated inputs and weighting rule. A project completion probability requires more assumptions about the joint behaviour of the activities.',
    intuition: 'How long is your trip to work? “Twenty minutes” is the honest usual answer. It can be fifteen on a holiday, and once it was an hour in the snow. One number hides all of that.',
    figureAfter: 'Give the central estimate four shares',
    conceptFigures: {
      'Elicit comparable scenarios': 'three-stories',
      'Carry the result with its limits': 'the-later-of-two',
    },
    concepts: [
      { title: 'Elicit comparable scenarios', text: 'Ask the owner for three durations for the same job. Use the same scope, resource assumptions and calendar at all three points.\n\nThe optimistic duration O describes favourable plausible conditions, the most likely duration M describes the most plausible case, and the pessimistic duration P describes adverse plausible conditions. Record what changes between scenarios, such as how many times alignment has to be repeated.' },
      { title: 'Give the central estimate four shares', text: 'The classical Program Evaluation and Review Technique, or PERT, uses one share each for O and P and four shares for M. Divide by six shares in total. \\[t_e=\\frac{O+4M+P}{6}\\] A standard deviation describes how widely the actual duration might spread around that estimate. The same model convention gives \\(s\\approx(P-O)/6\\). Here expected duration \\(t_e\\) and approximate standard deviation \\(s\\) are in working days. The range divided by six is the classical approximation when O and P are treated as the model’s lower and upper bounds. If the extremes are percentiles or you use a different duration distribution, derive the spread from those assumptions.' },
      { title: 'Carry the result with its limits', text: 'The expected finish of several parallel branches depends on the last one to arrive on each possible run. On some runs the firmware is late and on others the fixture is late, and the trial always waits for the later one. Taking the maximum of the branches’ mean durations can therefore underestimate that expected finish.\n\nA missed supplier delivery can also delay more than one activity. Credible deadline probabilities require a network and estimated joint uncertainty, including common causes and paths that can change.' },
    ],
    equationNotation: {
      't_e': 'Classical PERT estimate of mean activity duration, in working days.',
      O: 'Optimistic activity duration, in working days.',
      M: 'Most likely activity duration, in working days.',
      P: 'Pessimistic activity duration, in working days.',
      s: 'Approximate activity standard deviation under the classical PERT heuristic, in working days.',
    },
    examples: [{
      title: 'Compare plausible fixture outcomes',
      text: 'Birch elicits 2, 3 and 4 working days for C. The weighted estimate is (2 + 12 + 4)/6 = 3 working days, with spread (4 − 2)/6 = ⅓ working day. If repeated alignment raises only the pessimistic duration to 10 days, the estimate becomes (2 + 12 + 10)/6 = 4 working days and the spread rises to 8/6 ≈ 1.33 working days.',
    }],
    questions: [
      { prompt: 'The three fixture durations are 2, 4 and 12 working days. What is the classical PERT duration estimate?', answer: 'Use (2 + 4 × 4 + 12)/6 = 30/6 = 5 working days. The most likely case contributes four shares of the six-share average.' },
      { prompt: 'Two teams model a shared supplier delay in both their pessimistic estimates. Why should a project forecast keep the shared cause visible?', answer: 'Both branches could be late together. A completion probability calculated as if their delays were independent would use a different joint model from the one implied by the supplier event.' },
    ],
    sources: [pertSource, nasaSource('§5.5.4, p. 40', 40), scheduleSource('Practice 8, Schedule Risk Analysis', 99)],
  },
  {
    id: 'build-a-dependency-schedule',
    title: 'Build a dependency schedule',
    summary: 'Trace handoffs through the Birch activity ledger and compute earliest working-day starts and finishes.',
    outcome: 'Create a forward-pass schedule and validate its links against the engineering handoffs.',
    minutes: 17,
    prerequisites: ['read-a-network', 'three-point-estimates-and-pert'],
    markdown: true,
    intuition: 'Getting dressed has an order. Socks come before shoes, but a hat can go on at any time. If you write down only the orders that matter, the earliest time you can leave follows by itself.',
    figureAfter: 'Pass forward from the start',
    conceptFigures: {
      'Write a logic ledger': 'going-in-a-circle',
      'Represent different dependency types deliberately': 'three-kinds-of-link',
    },
    concepts: [
      { title: 'Write a logic ledger', text: 'For each activity, record its work breakdown structure (WBS) package, owner, output, working duration, immediate predecessors and calendar. Tie external receipts, trials and approval events to visible entries. A schedule with no missing links should give every in-scope activity a route from a valid start to the finish it supports.\n\nCheck for a cycle by walking the arrows. If A waits for B and B waits for A, ask the owners to split the handoff into independently deliverable evidence.' },
      { title: 'Pass forward from the start', text: 'Early start is the earliest boundary the activity may start under the stated logic. For a zero-lag finish-to-start network, start at the latest early finish of its predecessors, or day 0 for a starting activity. Early finish is early start plus duration.\n\nRepeat in predecessor order. A Gantt chart draws each activity as a horizontal bar against time. Plot the resulting intervals in one when the team needs to compare dates visually.' },
      { title: 'Represent different dependency types deliberately', text: 'Finish-to-start is the Birch default. Start-to-start constrains the successor start using the predecessor start. Finish-to-finish constrains the successor finish using the predecessor finish.\n\nWhen teams overlap work, write down the partial output that makes overlap legitimate, then model it explicitly. Lead time is the wait between ordering something and receiving it.\n\nAdd an activity for material lead time or a booking requirement when its owner or dates can change. Anchor a required finish as a comparison with the computed result and surface the gap.' },
    ],
    examples: [{
      title: 'Schedule the Birch pilot from day 0',
      text: `A finishes at day 2. B and C start then, so their finishes are day 6 and day 5. D and E add two working days to those finishes, giving day 8 and day 7. F starts at the later of those dates, day 8. F then finishes day 11. Allow three working days for trial setup, the continuous 24 h observation and review of the recorded results. G finishes day 12.

| ID | Output activity | After | Duration (working days) | Early start | Early finish |
| --- | --- | --- | ---: | ---: | ---: |
| A | Accept interface and test plan | Start | 2 | 0 | 2 |
| B | Build firmware | A | 4 | 2 | 6 |
| C | Build fixture | A | 3 | 2 | 5 |
| D | Verify firmware | B | 2 | 6 | 8 |
| E | Qualify fixture | C | 2 | 5 | 7 |
| F | Run integrated trial | D, E | 3 | 8 | 11 |
| G | Handoff and sign off | F | 1 | 11 | 12 |

This is a logic-only forecast. It becomes a candidate for approval after the team checks the bookings, available roles, cost and external commitments.`,
    }],
    lab: 'move-the-handoffs',
    labPrompt: 'The firmware comes last at first. Shorten B until something else holds up the trial. Then find out how late the borrowed instrument may come without moving the finish.',
    labModelNote: 'Every activity starts when its last input is ready. Durations that have no control stay at their planned length.',
    questions: [
      { prompt: 'With its other durations unchanged, Birch now estimates 5 working days for C. At which boundary can F start?', answer: 'C starts at day 2 and finishes day 7. E then finishes day 9. D still finishes day 8. F waits for both, so its early start is day 9.' },
      { prompt: 'The clinic that owns the reference instrument gives Birch a fixed day-9 arrival, and the trial uses that instrument from its start. How should the plan show it?', answer: 'Add the day-9 instrument receipt as a visible prerequisite of F. With D and E finishing on days 8 and 7, F starts at max(8, 7, 9) = day 9. The schedule exposes why the original day-8 start is infeasible.' },
    ],
    sources: [scheduleSource('Practices 1–2, pp. 11–46', 11), scheduleSource('Practice 5, Schedule Traceability', 71), nasaSource('§§5.3–5.5, pp. 27–40', 27)],
  },
  {
    id: 'critical-path-and-float',
    title: 'Find the critical path and calculate float',
    summary: 'Run a backward pass, compare free and total float, and track both critical paths when branch durations tie.',
    outcome: 'Compute early and late times and identify every driving branch in the Birch network.',
    minutes: 17,
    prerequisites: ['build-a-dependency-schedule'],
    lab: 'dependency-schedule',
    labPrompt: 'Set C to 4 working days and watch the spare time disappear. Then set it to 5 and compare the finish with the required day. Which row now has time to spare?',
    labModelNote: 'The float in the ledger is measured from the calculated finish. The required day is a separate comparison and does not change the float.',
    intuition: 'The rice needs twenty minutes and the salad needs five. If the salad starts ten minutes late, nobody notices. If the rice starts ten minutes late, dinner is late.',
    figureAfter: 'Find what governs the finish',
    conceptFigures: {
      'Pass backward from the finish': 'walking-back',
      'Interpret delay and deadlines': 'shared-slack',
    },
    concepts: [
      { title: 'Find what governs the finish', text: 'The critical path is the chain of activities that sets the project finish. Delay any activity on it and the finish moves. Total float is how far an activity can slip before the finish moves, and the backward pass below shows how to compute it.\n\nUnder Birch’s common calendar and zero-lag logic, it is a longest-duration route from the start to sign-off. Its activities have zero total float when the backward pass uses the computed finish.\n\nStarting with G, follow each predecessor whose finish equals its successor’s early start. At a tie, trace both routes to the start.' },
      { title: 'Pass backward from the finish', text: 'Set the final activity’s late finish to the earliest project finish. Its late start is late finish minus duration. For any preceding activity, choose the minimum late start of its successors as its late finish, and subtract its duration.\n\nTotal float is late start minus early start. Free float is the smallest early start of its successors minus its own early finish. For a terminal activity use the finish milestone in place of an immediate successor.' },
      { title: 'Interpret delay and deadlines', text: 'Activities on a path can share total float. Consuming it on one activity leaves less for the others. A near-critical path has little remaining flexibility. Track the threshold at which an uncertain duration would make it a driver.\n\nFree float measures how much local delay fits before an immediate successor moves.\n\nWhen a scheduling method anchors the backward pass to an earlier required finish, it can report negative float. Birch instead compares the requirement to the logic finish. With multiple calendars, hard constraints or non-finish-to-start links, verify actual driving relationships before equating low float with the finish driver.' },
    ],
    examples: [{
      title: 'Read both sides of the merge',
      text: 'At baseline F needs to start at day 8. E can finish no later than day 8, so E late start is 8 − 2 = day 6. Its early start is 5, so both total and free float are one day. C late finish is E late start, day 6. C late start is 6 − 3 = day 3 and total float is 3 − 2 = one day. Its free float is E early start minus C early finish, 5 − 5 = zero. C and E share the same day of flexibility. The firmware route takes 2 + 4 + 2 + 3 + 1 = 12 days. If C grows to four days, both routes take 12 and each governs the finish.',
    }],
    questions: [
      { prompt: 'C has already increased to 4 working days, so both paths tie at day 12. D alone is shortened from 2 to 1 day. What is the resulting finish?', answer: 'Day 12. The firmware branch arrives at day 7 after shortening D, while E still arrives at day 8. F starts day 8 and G finishes day 12.' },
      { prompt: 'C grows to 5 working days and the sponsor requires day 12. What shortfall should be reported?', answer: 'The fixture branch reaches F at day 9. F and G add 4 working days, so the computed finish is day 13. Report a one-working-day shortfall and investigate a feasible change on the fixture path.' },
    ],
    sources: [scheduleSource('Practices 6–7, pp. 75–96', 75), nasaSource('§7.4, pp. 59–61', 59)],
  },
  {
    id: 'level-capacity-and-reforecast',
    title: 'Level capacity and reforecast the finish',
    summary: 'Read a role loading ledger, move work within float and evaluate a capacity-bound finish.',
    outcome: 'Check per-day demand against effective capacity and find a feasible schedule under a stated move.',
    minutes: 17,
    prerequisites: ['critical-path-and-float'],
    lab: 'bench-capacity',
    labPrompt: 'At 8 h per day, move the fixture by 1 working day and check the finish. Then switch to 4 h per day. How far must the fixture move before the hours fit, and what does that do to sign-off?',
    labModelNote: 'The exercise moves one unsplit activity. Duration, effort, logic and the rest of the calendar are fixed. More resources may affect rates, supervision time or setup in a real project.',
    intuition: 'Two recipes both need the oven at six o’clock, at different temperatures. On paper each one is easy. You still have only one oven.',
    figureAfter: 'Time-phase the role demand',
    conceptFigures: {
      'Move work and propagate the handoffs': 'two-ways-to-level',
      'Compare executable plans': 'three-ways-out',
    },
    concepts: [
      { title: 'Time-phase the role demand', text: 'Resource loading assigns each activity’s demand to dates. Read scheduled hours for the same role and the same working day, then add them. Effective capacity is the portion of the shift available after other commitments. A weekly average can hide an overload on the day two builds both need the shared bench specialist.' },
      { title: 'Move work and propagate the handoffs', text: 'Resource levelling changes timing to respect available resources. Try moving work whose free float can preserve downstream dates, then examine moves within total float. When work must move beyond that flexibility, recompute every affected successor and surface the new finish. A calculation with overloads gives a timing candidate that the team cannot execute at the stated capacity.' },
      { title: 'Compare executable plans', text: 'Assign time by role, station and calendar. Check whether adding a skilled person, moving a booking, splitting a task or using an alternative fixture changes the relevant constraint. Compare costs and longer-term risks. A documented resource choice explains why actual starts may differ from the dependency-only early starts and lets the owner update the forecast later.' },
    ],
    examples: [{
      title: 'Resolve the shared bench overlap',
      text: 'The notation [2, 6) means the working days that start at boundaries 2 through 5, ending at boundary 6. B occupies [2, 6) and C occupies [2, 5). During intervals starting on days 2, 3 and 4, each needs 4 h/day, or 8 h/day combined. With 8 h/day available, moving C by one day makes E finish day 8, matching D, and sign-off remains day 12. With just 4 h/day, starting C on day 6 after B gives [6, 9), E finishes day 11, and F and G finish at day 15.',
    }],
    questions: [
      { prompt: 'At 4 h/day, the team starts C at day 5 while B still runs until day 6. How large is the conflict at day 5?', answer: 'Both activities need 4 h in the interval [5, 6), giving 8 h demand against 4 h available. The overload is 4 h on that day. The candidate is infeasible until the overlap or capacity changes.' },
      { prompt: 'At 8 h/day, the team moves C from day 2 to day 3. What happens to E and sign-off?', answer: 'C finishes at day 6, and E finishes at day 8, one day later than before. D already finishes at day 8, so F still starts day 8 and sign-off is day 12. C used the one day of shared total float and moved E because C had zero free float.' },
    ],
    sources: [scheduleSource('Practice 3, Assigning Resources, pp. 49–61', 49), nasaSource('§5.6, pp. 40–45', 40), costSource('ch. 8, Ground Rules and Assumptions, pp. 71–79', 71)],
  },
];
