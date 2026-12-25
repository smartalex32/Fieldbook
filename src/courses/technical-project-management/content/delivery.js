import { compressionSource, nasaSource, scheduleSource, scrumSource, technicalPlanning } from './sources.js';

export const deliveryLessons = [
  {
    id: 'why-releases-need-evidence',
    title: 'What makes a pilot ready to release?',
    summary: 'Distinguish a useful engineering increment from an authorised release to the pilot site.',
    outcome: 'Explain what evidence the operator needs to make the release decision.',
    intro: true,
    minutes: 7,
    prerequisites: ['forecast-cost-to-complete'],
    intuition: 'You can taste the soup while it is cooking, and that is the best time to add salt. Putting it on the table for guests with allergies is a different step. Then you need to know everything that is in it.',
    figureAfter: 'Ask what is ready for the operator',
    conceptFigures: {
      'Make the next decision visible': 'fork-in-the-days',
    },
    concepts: [
      { title: 'Ask what is ready for the operator', text: 'A developer can show a useful export before the integrated trial is complete. That demonstration lets the operator improve the proposed export while changes are cheap. The site release also needs evidence about the complete installation, the operator handoff and the owner who can approve the change.' },
      { title: 'Make the next decision visible', text: 'The Birch team has a day-13 forecast against its day-12 baseline. The sponsor can assess a recovery option. The operator will still need to see the trial and handoff records before approving release. You will plan the work cadence, expose the dependencies at the release gate, and make a dated recovery recommendation.' },
    ],
    questions: [],
    sources: [technicalPlanning, scrumSource],
  },
  {
    id: 'choose-a-delivery-approach',
    title: 'Choose predictive and adaptive controls',
    summary: 'Use forecasts and short feedback cycles where each helps the Birch team make a decision.',
    outcome: 'Select a delivery approach for a workstream based on uncertainty and dependencies.',
    minutes: 12,
    prerequisites: ['why-releases-need-evidence'],
    intuition: 'For a wedding you book the hall a year ahead, because the hall cannot move. You try the cake in small pieces until you like it. One party needs both ways of working.',
    figureAfter: 'Use adaptive cycles for work that benefits from feedback',
    conceptFigures: {
      'Plan stable, difficult-to-move work predictively': 'book-early',
      'Connect both through an explicit interface': 'loops-meet-the-plan',
    },
    concepts: [
      { title: 'Plan stable, difficult-to-move work predictively', text: 'A predictive approach establishes agreed scope, expected activity dates, resource commitments and change authority early. Use it where inputs and outputs are understood and coordination comes at a cost. Birch should reserve its trial station and independent witness using dates and versioned dependencies. The team still updates the forecast when evidence changes.' },
      { title: 'Use adaptive cycles for work that benefits from feedback', text: 'An adaptive approach delivers and inspects small usable increments and updates the order of remaining work as the team learns. For the export workflow, agree on a user goal, implement a small version, inspect it with an operator and reprioritise.\n\nScrum is a widely used adaptive framework that works in short fixed cycles called Sprints. Its Product Backlog is the ordered list of remaining work. An Increment is a usable piece of product that meets the Definition of Done, the agreed quality measures. The Sprint Review is the meeting at the end of a Sprint where the team and stakeholders inspect the result and adapt the plan. A usable increment can be delivered before that review.\n\nBirch borrows short feedback cycles and keeps its site-specific release authority.' },
      { title: 'Connect both through an explicit interface', text: 'The adaptive team needs a date and contract for the artefact delivered to the trial workstream. The predictive plan includes that handoff, acceptance criteria, a named receiver and an escalation rule. Keep release scope and cost traceable to the baseline. Reorder equivalent in-scope work as the team learns, and route changed acceptance conditions or added scope through the decision authority.' },
    ],
    examples: [{
      title: 'Keep the experiment off the acceptance path',
      text: 'The team shows two export column orders using sample data while fixture work proceeds. The operator prefers timestamps first. The engineers keep the agreed export version and timestamp semantics for the trial, update the user instructions, and record any new desired fields as proposed changes. The trial owner can book the same window because the schedule handoff and criteria still hold.',
    }],
    lab: 'show-it-more-often',
    labPrompt: 'The team shows its work once, at the end. Show it more often until the extra days stop falling. Then make each showing slower to prepare and look for the new best interval.',
    labModelNote: 'The model spreads wrong guesses evenly over the 20 days. It leaves out ideas that only come up because somebody saw the work.',
    questions: [
      { prompt: 'The operator is unsure which export view is easiest to reconcile with a shift log. What action best reduces that uncertainty before integrated trial?', answer: 'Demonstrate a small usable export using representative shift data. Ask the operator to reconcile it with the log, observe the difficulty and update the ordering of export work before handing over the agreed version.' },
      { prompt: 'Only one independent witness can attend the integrated trial. Why put the witness into the predictive plan?', answer: 'The trial depends on an externally constrained booking. Assign the owner, earliest required attendance and confirmation deadline so the forecast shows whether the planned window can actually be used.' },
    ],
    sources: [scrumSource, nasaSource('§§2.1–2.5 and 5.8', 4), technicalPlanning],
  },
  {
    id: 'build-a-release-gate',
    title: 'Build a release gate from dependencies',
    summary: 'Track the artefact version, receipt, evidence and approver for every release dependency.',
    outcome: 'Make a hold or release decision from a versioned handoff ledger.',
    minutes: 12,
    prerequisites: ['choose-a-delivery-approach'],
    markdown: true,
    intuition: 'Before a plane leaves, somebody checks a list: fuel, doors, crew, papers. Three out of four is not nearly ready. It is not ready.',
    figureAfter: 'Separate planned, received and accepted states',
    conceptFigures: {
      'Write a supplier and receiver for each handoff': 'wrong-version',
      'Retain a safe operational fallback': 'old-way-still-works',
    },
    concepts: [
      { title: 'Write a supplier and receiver for each handoff', text: 'A release dependency is an input or decision needed before a release can proceed. Record who provides it, who accepts it, what version or booking is required, the need-by boundary and what counts as receipt.\n\nExternal dependencies include a witness and trial station as well as components. Confirm access before the booked shift and model any waiting time if a booking is uncertain.' },
      { title: 'Separate planned, received and accepted states', text: 'A release gate is a decision that consumes evidence. Receipt says the input arrived. Acceptance requires that the receiver checked that its version, conditions and verdict match the trial.\n\nGive the authorised person a release checklist with the tested configuration, signed results, operating instructions and fallback arrangements. Hold the gate if a required record, witness or matched version is missing.' },
      { title: 'Retain a safe operational fallback', text: 'Birch keeps the existing alarms and manual temperature checks. If the logger’s export fails during handoff, operators can continue that routine and keep the pilot out of service while the team investigates. If work is rescheduled, verify bookings, rerun affected checks and record the change to the release forecast and sign-off window.' },
    ],
    examples: [{
      title: 'Inspect the Birch readiness packet',
      text: `| Input | From → to | Needed | Receipt and acceptance |
| --- | --- | --- | --- |
| Accepted interface v1 | Lead → build teams | A finish | Signed version used by both builds |
| Firmware v1 bench record | Firmware lead → trial lead | F start | D passes for the firmware actually installed |
| Fixture v1 qualification | Fixture lead → trial lead | F start | E passes for both fixture configurations |
| Station and independent witness | Site owner → trial lead | F start | Written booking covers the forecast window |
| Signed 24 h trial | Test lead → operator | G start | F evidence matches the installed versions and all scoped checks |
| Export handoff and fallback | Project lead → operator | G finish | Operator demonstrates the export procedure, confirms the pre-pilot routine and signs site acceptance |
| Signed site-acceptance record | Operator → sponsor | G finish | Sponsor receives the accepted handoff |

The trial lead clears entry to F after matching the technical records to the installed setup and confirming the station and independent witness. The test lead signs the F results. The operator uses those results and the export demonstration to sign site acceptance during G. The sponsor authorises recovery expenditure and receives the signed handoff.

If the fixture record names v1 but the installed fixture is v2, the trial lead requests qualified v2 evidence or confirms the installation can use the qualified v1 configuration. A date or successful firmware test alone cannot authorise the release.`,
    }],
    lab: 'open-the-gate',
    labPrompt: 'Two inputs are missing. Fix them one at a time and see when the gate opens. Then put firmware v2 on site after everything else is ready.',
    labModelNote: 'The gate asks for all four inputs and does not weigh them against each other. Accepting v2 would need new evidence, which this lab does not model.',
    questions: [
      { prompt: 'F is due today and both technical results pass. The independent witness has not confirmed attendance. What should the trial lead record?', answer: 'Record the unconfirmed booking as an open dependency and hold the trial until the witness is confirmed. Obtain the next available authorised window and revise F and G to reflect it.' },
      { prompt: 'An approved firmware version is replaced after trial. What does the operator need before using the signed trial as release evidence?', answer: 'Request an impact assessment with the tested and proposed versions. Obtain any repeated verification and trial checks required to show that the release version meets the scoped conditions. Keep the gate open until the evidence and approval apply to that version.' },
    ],
    sources: [technicalPlanning, nasaSource('§§2.3–2.5, external and internal schedule coordination', 9), scheduleSource('Practice 2, Sequencing All Activities, pp. 27–46', 27)],
  },
  {
    id: 'manage-risk-and-plan-recovery',
    title: 'Manage risks and choose a recovery plan',
    summary: 'Turn a slip into a dated decision with independent constraints, costs, owners and a fallback.',
    outcome: 'Compare feasible recovery choices and write the decision and the next observable trigger.',
    minutes: 14,
    prerequisites: ['build-a-release-gate', 'forecast-cost-to-complete'],
    markdown: true,
    intuition: 'You are late for a dinner across town. A faster taxi helps only if the traffic is the problem. If you are waiting for a friend to get dressed, the taxi changes nothing.',
    figureAfter: 'Compress only work that can respond',
    conceptFigures: {
      'Separate future risk from the current issue': 'already-and-maybe',
      'Communicate a conditional recommendation': 'cost-against-day',
    },
    concepts: [
      { title: 'Separate future risk from the current issue', text: 'An issue has already happened. At day 6, Birch has found the alignment problem and estimates one day to finish C. A risk describes a future uncertain event and its consequence, such as a second station failing to free up in time, which could prevent recovery.\n\nLog the condition, event, consequence, likelihood basis, owner, response and observable trigger.\n\nCheck other dependencies that could change when you take the response. In the risk register, mark exposure as unresolved until the station owner issues the day-7 booking. The station owner’s availability check provides the likelihood basis. No past booking count is assumed. Treat the one-day effect on the project as conditional on the other trial resources remaining available.' },
      { title: 'Compress only work that can respond', text: 'Compression shortens the schedule. Crashing buys shorter duration by adding cost or capacity. Fast-tracking overlaps work after establishing a usable partial handoff and can introduce rework.\n\nAt Birch, one qualification operator normally spends one day on each independent fixture configuration. A second station and prequalified operator can run the two checks in parallel. Trial F still waits for both signed results. Recheck the path after compression because another branch can become limiting.' },
      { title: 'Communicate a conditional recommendation', text: 'Compare timing and cost against the required day, the decision ceiling and the acceptance evidence. The decision ceiling is the highest forecast cost the sponsor has agreed to accept without a new decision.\n\nAsk who can approve the change and by when. Keep a live risk and issue record, update the forecast after the trigger, and keep the approved baseline available for variance. Document the version, changes, rationale and actual outcome for future estimates.' },
    ],
    examples: [{
      title: 'Choose between the day-13 forecast and conditional recovery',
      text: 'At day 6 the uncompressed forecast is day 13 at €51k, assuming F can start on day 9 and the remaining costs stay as estimated. With an approved second station and prequalified operator on day 7–8, E takes one day instead of two. D and E then finish together on day 8, leading to F finishing day 11 and G signing off day 12. Add €2k to the estimate to complete (ETC) for an estimate at completion (EAC) of €53k, under the sponsor’s €54k decision ceiling. Ask the fixture lead to confirm the additional station and operator by day 7 and the trial lead to confirm its day-8 booking. Request conditional approval now. If either confirmation misses the trigger, escalate the conditional day-13 forecast. Confirm a station and witness for day 9 before relying on it. If the next authorised window is later, recompute F and G, add any rebooking costs to ETC and seek approval for the revised plan.',
    }],
    lab: 'choose-a-recovery',
    labPrompt: 'Overtime on the firmware is already on. Read the finish day. Then add the second station, and take the overtime away again. Which choice buys the day?',
    labModelNote: 'C needs its last day in every plan. The ceiling is €54k and the required day is 12. The lab assumes that every booking is confirmed.',
    questions: [
      { prompt: 'A firmware overtime option finishes D on day 7 instead of 8. The team leaves E at day 9. What finish does this option buy?', answer: 'F still waits until day 9 for E. F and G add four working days, giving day 13. A shorter D leaves the controlling fixture handoff unchanged.' },
      { prompt: 'The added station and operator now cost €4k, giving EAC €55k. What should the project lead seek before booking them?', answer: 'Seek a new approval from the sponsor because the proposal exceeds the €54k decision ceiling. Keep the uncompressed forecast visible with its day-9 booking assumption and report any effect of waiting on the day-7 trigger.' },
    ],
    relevance: 'Optional refresher on conditions, events and consequences in [Risk Management & Decision Analysis](#course/risk-management-decision-analysis/identify-and-record-risks).',
    sources: [scheduleSource('Practices 8–10, Schedule Risk, Status and Baseline', 99), nasaSource('§§7.9–7.10 and 8.3–8.6, pp. 69–79', 69), compressionSource],
  },
];
