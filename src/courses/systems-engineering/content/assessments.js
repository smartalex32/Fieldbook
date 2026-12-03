const item = (id, lessonId, prompt, choices, correct, explanation) => ({
  id, lessonId, prompt, choices, correct, explanation,
});

export const traceCheck = {
  id: 'trace-check',
  title: 'Check the strength of a trace',
  questions: [
    item('link-to-result', 'measurable-requirements', 'R2 links to an approved outage test procedure. What can the project claim now?', [
      'The procedure establishes readiness to retire R2.',
      'The link identifies planned evidence for R2.',
      'The queue allocation establishes compliance with R2.',
    ], 1, 'A procedure defines how to collect evidence. Compliance calls for applicable observations and a decision against the requirement.'),
  ],
};

export const definitionAssessment = {
  id: 'definition-review',
  title: 'Review purpose, needs and requirements',
  description: 'Use the outage scenario to connect the service boundary, stakeholder outcomes and measurable claims.',
  questions: [
    item('external-owner', 'system-lifecycle', 'The catalogue stays outside the Alder service boundary. How should the project handle a return that crosses it?', [
      'Move all catalogue operations into the project scope.',
      'Keep the existing label and test the station in isolation.',
      'Agree the exchange and recovery behaviour with its owner.',
    ], 2, 'The catalogue remains separately owned. The project must still understand how both elements interact, including during an outage.'),
    item('need-first', 'stakeholder-needs', 'A patron asks for an after-hours printer because they fear being charged for a returned book. What need should guide design?', [
      'The patron can keep accessible proof of library custody.',
      'The patron can choose a replacement printer cartridge.',
      'The patron receives the catalogue’s raw error response.',
    ], 0, 'Recognising the need for usable proof leaves room to explore alternatives and check them in the intended scenario.'),
    item('qualifying-r2', 'measurable-requirements', 'The branch accepts 120 books while staff remove 30 midway through the outage. How should this be recorded against R2?', [
      'As proof that the defined outage capacity is 150 books.',
      'As evidence for a run with removal outside the R2 conditions.',
      'As proof that the queue can produce 120 catalogue updates.',
    ], 1, 'R2 requires an empty start and no staff removal during the defined outage. Record the result, then exercise the specified conditions.'),
  ],
};

export const designAssessment = {
  id: 'design-review',
  title: 'Review architecture, trades and risk',
  description: 'Connect allocated responsibilities and interface behaviour to a decision under changing assumptions.',
  questions: [
    item('logical-owner', 'architecture-views', 'What belongs in the logical view of preserving accepted returns?', [
      'The approved serial numbers of kiosk storage devices.',
      'The queue responsibility and its interaction with the synchroniser.',
      'The negotiated purchase price for all branch appliances.',
    ], 1, 'The logical view identifies responsibilities and interactions. The physical view identifies their deployed realisation.'),
    item('retry-rule', 'interface-contracts', 'The kiosk still has E17 pending after its first send times out. What should a retry use?', [
      'A new event identifier for the same book identifier.',
      'A free event identifier from an abandoned return.',
      'The original event identifier with the same event data.',
    ], 2, 'Keeping the stable identity lets the catalogue recognise a repeated submission of the same event.'),
    item('weight-uncertainty', 'trade-studies', 'The plausible recovery weight spans 50% to 75%. What should the trade record say?', [
      'Preference switches near the 60% tie under the assumed ratings.',
      'Kiosk storage wins throughout because its recovery rating is higher.',
      'Branch storage wins throughout because its outage capacity is higher.',
    ], 0, 'Both concepts pass the outage capacity screen. Maintenance favours branch storage and recovery favours kiosk storage, so the weights affect the ordering.'),
    item('risk-trigger', 'technical-risk', 'Which entry describes a trigger the branch operations lead could act on?', [
      'The consequence of a closure is loss of after-hours access.',
      'Call for collection when occupancy reaches 120 places.',
      'The pilot has not yet recorded a long closure.',
    ], 1, 'The observed occupancy threshold is the trigger, and the collection is the associated response.'),
  ],
};

export const deliveryAssessment = {
  id: 'delivery-review',
  title: 'Review delivery and service life',
  description: 'Use configuration and operating context to decide what evidence supports the next stage.',
  questions: [
    item('representative-pair', 'integration', 'The kiosk passes a lost-reply check against a stand-in. What check targets the remaining catalogue behaviour?', [
      'Repeat the kiosk-only check with more copies of its trace.',
      'Inspect the new display while the station is disconnected.',
      'Run a paired check and inspect the catalogue’s posted records.',
    ], 2, 'The stand-in makes it possible to isolate kiosk behaviour. The connected test exercises how the catalogue handles the same identity.'),
    item('outage-study', 'verification-validation', 'Which observation directly addresses the need for understandable queued status in realistic use?', [
      'Patrons in an outage trial correctly explain what queued means.',
      'The queue can preserve exactly 120 durable event records.',
      'The kiosk acknowledges a retry within its timing allowance.',
    ], 0, 'The outage scenario observes whether users understand the service outcome in its intended context.'),
    item('review-before-reuse', 'configuration-change', 'The queue implementation changed after it passed outage testing. How should the release team treat the previous result?', [
      'Carry it forward automatically because R2 is unchanged.',
      'Review the affected behaviour and gather evidence for the changed configuration.',
      'Discard all previous evidence regardless of the dependency.',
    ], 1, 'Requirement text can stay constant while the tested configuration changes. Check which claims need repeat evidence and record the case for any reuse.'),
    item('normal-offboarding', 'operations-retirement', 'What should the branch confirm before removing the last station?', [
      'Every event has a posted record or an authorised, owned exception.',
      'The account dashboard shows that no new requests arrive.',
      'Every patron has had a chance to see a posted confirmation.',
    ], 0, 'Physical custody and any outstanding return records need an accountable resolution, including after the equipment leaves service.'),
  ],
};

export const capstone = {
  id: 'alder-release-review',
  title: 'Capstone · Alder release review',
  description: 'Prepare a release decision for the branch lead and catalogue owner. The scored questions cover decisions from the packet. Use the rubric to review your own evidence brief.',
  task: `## Decision packet

Alder selected kiosk storage for pilot release **A2**. Use the library returns case and requirements **R1**, **R2** and **R3** from the course. The pilot team used a 75% recovery weight and the lesson ratings, with a 120-return capacity constraint.

- **Normal latency.** Procedure T1 uses the agreed visible-confirmation and eligible-deposit events. Two representative A2 runs yielded 2.7 s and 3.1 s. The justified absolute bound is 0.2 s for each run.
- **Outage intake.** A2 accepted 120 of 120 eligible books in the defined 4 h outage. Station power was available, intake started empty, books were presented every 2 min from outage onset, and staff removed no books. After the last intake, inspectors restarted the intake station before reconnection and matched 120 books in custody to 120 durable return records.
- **Recovery.** After reconnection, the first acknowledgement for E73 was suppressed. The kiosk submitted the same E73 payload again within the agreed retry window. An inspection found two authoritative posted returns bearing E73.
- **Intended use.** In a realistic outage trial, three of five patrons explained both custody and pending posting. The agreed pilot criterion was at least four of five.
- **Change proposal.** Add clearer queued wording and correct recovery coordination with the catalogue. A2 is the tested configuration. A3 is the proposed revision.

## Deliver a one-page evidence brief

1. Draw the service boundary. State one patron need and write an ordinary and a lost-reply scenario. Specify the station-to-catalogue exchange, its owners, acknowledgement and retry rule.
2. Show a trace for R1, R2 and R3 from needs through methods, A2 observations, decision and limitations. Include your calculations for T1. Reproduce the 75% trade scores and state when their ranking reverses.
3. Recommend whether to proceed with full rollout. Give each open item an owner, a closure criterion and evidence to collect on A3. Draft one measurable follow-up requirement for complete replay and link it to its need and planned test. Record one risk with a trigger and a response, such as storage nearing capacity before staff can intervene.
4. Define a handover rehearsal and a later retirement gate. Explain who will own exceptions and how the branch would reconcile them.`,
  criteria: [
    'Boundary and behaviour · State the patron need and both operational scenarios. Record both owners, a queued state, the original event identity on retry and the meaning of a successful reply.',
    'Trace and reproducibility · Link each need, claim, method, test condition, A2 observation and conclusion. Show enough arithmetic to reproduce the 75% scores and latency intervals.',
    'Evidence and decision · Treat the second timing run as inconclusive and overall R1 as unverified, R2 as supported for the recorded outage, R3 as failed on A2 and the usability trial as below its criterion. Explain the release decision at those scopes.',
    'Change and closure · Name owners and exit evidence for the revised interface behaviour, timing and patron wording. Trace a measurable replay-completeness requirement. Include the risk owner, observed trigger and response. State how you will decide whether outage evidence carries forward to A3.',
    'Service lifecycle · Specify an operator rehearsal, a named exception owner and a retirement record that accounts for accepted events and equipment.',
  ],
  questions: [
    item('pilot-trade', 'trade-studies', 'At the documented 75% recovery weight, how do the eligible options rank?', [
      'Branch storage leads 3.50 to 2.75.',
      'Kiosk storage leads 3.50 to 2.75.',
      'Both options tie at 3.20 points.',
    ], 1, 'Kiosk storage earns 0.75 × 4 + 0.25 × 2 = 3.50 and branch storage earns 0.75 × 2 + 0.25 × 5 = 2.75. Both pass the capacity screen.'),
    item('second-timing-run', 'verification-validation', 'What does A2’s 3.1 s timing run establish under the agreed rule?', [
      'The run passes because the lower end is 2.9 s.',
      'The run fails because the observation exceeds 3.0 s.',
      'The run is inconclusive because its interval spans 3.0 s.',
    ], 2, 'The feasible interval is 2.9 s to 3.3 s, including times on both sides of the inclusive limit.'),
    item('repeated-post', 'verification-validation', 'What does the E73 inspection establish about A2 under the stated recovery conditions?', [
      'R3 fails for that run because one event caused two posts.',
      'R3 passes for that run because both sends used E73.',
      'R3 is still untested because the first reply was suppressed.',
    ], 0, 'A retry with the same event identifier is expected. The two authoritative posts violate the at-most-one claim.'),
    item('full-rollout', 'verification-validation', 'Given the A2 packet, what decision best fits a release gate requiring resolved evidence and an acceptable outage trial?', [
      'Proceed using the completed R2 evidence and monitor other claims.',
      'Hold full rollout pending recovery, timing and patron-use evidence.',
      'Approve the proposed A3 using A2’s completed test procedures.',
    ], 1, 'The tested release has a failed recovery claim, unresolved latency evidence and a below-criterion patron trial. Closure calls for applicable evidence on the release under consideration.'),
    item('wording-change', 'configuration-change', 'What evidence directly checks whether A3’s new queued wording serves the patron need?', [
      'The existence of one authoritative record per repeated event.',
      'The approved version of the revised wording in the baseline.',
      'A realistic outage trial that checks the patrons’ interpretation.',
    ], 2, 'The baseline identifies the variant, and the trial tests comprehension in the intended scenario.'),
  ],
};
