import { capstoneCapacity } from './case.js';

export const ownershipAssessment = {
  id: 'technical-ownership-review',
  title: 'Review technical ownership',
  description: 'Route a new decision and preserve the conditions that make it valid.',
  questions: [
    {
      id: 'route-the-contract',
      lessonId: 'map-decision-rights',
      prompt: 'A new format changes a required archive field. Who approves the contract change under the Alder charter?',
      choices: ['Mara, who owns the design choice.', 'Ivo, who owns the archive contract.', 'Nadia, who owns the live operating window.'],
      correct: 1,
      explanation: 'Ivo has the specific authority to change the archive contract. The technical design and live operating decisions still each need their owners.',
    },
    {
      id: 'hold-an-unknown',
      lessonId: 'frame-a-technical-decision',
      prompt: 'A proposed build is the easiest to maintain. Its newer dashboard passes, and the older archive was unavailable for testing. What should the decision record say?',
      choices: ['Archive evidence is missing. Hold technical entry pending the required replay.', 'Archive failure is measured. Remove the build from all testing.', 'Archive success is inferred. Approve entry based on the dashboard.'],
      correct: 0,
      explanation: 'The newer dashboard run supplies no direct archive evidence. Ease of maintenance is compared among eligible options. The archive check remains open.',
    },
    {
      id: 'assign-staffing',
      lessonId: 'map-decision-rights',
      prompt: 'Two pilot tasks now need Sol in the same time block. What should Mara do about the commitment?',
      choices: ['Ask Ivo to pick which assignment Sol should leave.', 'Have Sol confirm both tasks and queue the second one.', 'Explain the trade-off and ask Leena to confirm availability.'],
      correct: 2,
      explanation: 'Leena owns staffing. Mara provides the engineering effects and can propose a scope or timing change once availability is known.',
    },
  ],
};

export const architectureAssessment = {
  id: 'architecture-coordination-review',
  title: 'Review the interface and pilot',
  description: 'Move from a versioned receipt to a review disposition and operating handoff.',
  questions: [
    {
      id: 'reconcile-an-archive',
      lessonId: 'read-the-interface-evidence',
      prompt: 'An archive reports 200 entries for the expected 200. One ID appears twice and another is missing. What is the integrity result?',
      choices: ['Pass because the receipt count equals the expected count.', 'Fail because the individual IDs do not reconcile.', 'Unknown because the replay duration is unavailable.'],
      correct: 1,
      explanation: 'The matching requirement checks each expected identifier once and preserves its fields. Matching totals can hide missing and repeated entries.',
    },
    {
      id: 'record-the-limit',
      lessonId: 'lead-the-design-review',
      prompt: 'A new packet records 200 matching readings on both receivers in exactly 15 min and a successful rehearsal on the same combination. What does it support?',
      choices: ['Live activation in the reserved slot before the operating decision.', 'A technical hold until replay is strictly under 15 min.', 'Technical entry for the tested one-gallery configuration.'],
      correct: 2,
      explanation: 'The gate is inclusive and the evidence covers the scoped configuration. Nadia still decides live activation.',
    },
    {
      id: 'match-versions',
      lessonId: 'coordinate-the-pilot',
      prompt: 'Ivo announces a different archive build for the reserved window after E-17 passes. Which handoff action is justified?',
      choices: ['Reopen A-04 and obtain evidence on the intended combined build.', 'Reuse E-17 and record the new version after activation.', 'Reuse the archive result if the dashboard version is unchanged.'],
      correct: 0,
      explanation: 'The changed importer is a recorded review trigger. A known-good receiver elsewhere cannot establish how this new archive build behaves.',
    },
  ],
};

export const mentoringAssessment = {
  id: 'technical-team-review',
  title: 'Review delegation and mentoring',
  description: 'Choose where to give autonomy, where to keep an approval and how to develop judgment.',
  questions: [
    {
      id: 'choose-discretion',
      lessonId: 'delegate-an-engineering-outcome',
      prompt: 'Which decision can Sol make independently under the agreed test assignment?',
      choices: ['Change the field required by the archive contract.', 'Choose how to compare the expected and observed IDs.', 'Authorise pilot activation if the replay finishes early.'],
      correct: 1,
      explanation: 'The comparison method sits within the bench assignment. Ivo and Nadia retain the contract and activation decisions.',
    },
    {
      id: 'pick-a-checkpoint',
      lessonId: 'delegate-an-engineering-outcome',
      prompt: 'Sol is new to judging whether two receipts match. Where should Mara set the first checkpoint?',
      choices: ['After live activation, when the largest sample is available.', 'Before every action in the bench environment.', 'After the first reconciliation, with a decision about a mismatch.'],
      correct: 2,
      explanation: 'An early representative result shows what Sol understands and leaves time to correct the approach before a pilot.',
    },
    {
      id: 'check-mentoring-transfer',
      lessonId: 'mentor-through-a-review',
      prompt: 'Sol explains why one duplicate can hide a missing ID. Which follow-up best tests transfer to a fresh integrity problem?',
      choices: ['Ask Sol to flag a changed unit when all IDs match.', 'Have Sol copy the original duplicate-ID explanation.', 'Ask Sol to confirm the exact total again.'],
      correct: 0,
      explanation: 'Comparing a changed unit exercises field integrity with the identifiers held constant. It tests whether Sol can apply the requirement beyond the example.',
    },
  ],
};

export const directionAssessment = {
  id: 'engineering-direction-review',
  title: 'Review standards, debt and disagreement',
  description: 'Preserve a requirement, compare feasible work and route a disputed decision.',
  questions: [
    {
      id: 'bound-the-exception',
      lessonId: 'set-an-engineering-standard',
      prompt: 'The shared evidence store is offline. Which S-02 exception preserves the agreed gate?',
      choices: [
        'Approve deployment from an internal screenshot and replace it at the next pilot.',
        'Omit the reconciliation in this packet and carry it to the next review.',
        'Use an identified readable copy with an owner, expiry and verified return.',
      ],
      correct: 2,
      explanation: 'The exception can change storage for one review. Both reviewers need access to the same traceable evidence and a verified permanent copy.',
    },
    {
      id: 'compare-the-pilot-plans',
      lessonId: 'prioritise-technical-debt',
      prompt: 'In the pilot month there are 16 h for debt work. Mappings cost 10 h and project 2 h avoided, fixture 6 h and 5 h avoided, and archive links 8 h and 3 h avoided. Which feasible plan maximises projected hours avoided?',
      choices: ['Mappings and fixture.', 'Fixture and archive links.', 'Mappings and archive links.'],
      correct: 1,
      explanation: 'Fixture and links cost 14 h and avoid 8 h. Mappings and fixture cost 16 h and avoid 7 h. Mappings and links cost 18 h and exceed capacity.',
    },
    {
      id: 'test-the-disagreement',
      lessonId: 'work-through-disagreement',
      prompt: 'The archive team disputes whether an export changes units. Both teams agree the original unit must be preserved. Which next action resolves this disagreement?',
      choices: ['Compare the same test records and archive fields on the proposed combination.', 'Ask the sponsor to select the preferred unit based on the schedule.', 'Use the faster run and record the archive concern as a preference.'],
      correct: 0,
      explanation: 'The disagreement concerns observable behaviour under a shared requirement. A joint comparison can answer it before the owner makes a disposition.',
    },
  ],
};

export const capstone = {
  id: 'alder-pilot-decision',
  revision: 2,
  title: 'Capstone · Decide the next Alder pilot step',
  description: 'Build a decision packet a peer could use to reproduce your technical finding and check the next action. The scored questions check discrete decisions. Use the criteria to review your written packet.',
  task: `The museum wants the one-gallery pilot to proceed in the reserved window. Use the **new receiver build packet** E-19 and E-20. The follow-up rehearsal is a separate what-if packet in the lesson. The programme sponsor can move the slot if the evidence cannot be ready.

1. **Write the disposition.** Cite the limit and both results in the [updated replay evidence](#course/technical-leadership/work-through-disagreement). Compare them with [the old decision and its review trigger](#course/technical-leadership/lead-the-design-review) and the [original test envelope](#course/technical-leadership/read-the-interface-evidence). Name which new observation could change each option’s status, who can record technical entry for the exact build combination, and which permissions would still be needed.
2. **Send a bounded request and draft the handoff.** Use the [pilot charter](#course/technical-leadership/map-decision-rights) and [A-04 handoff](#course/technical-leadership/coordinate-the-pilot) to write a request to a peer outside your authority. Specify when to hold, who receives and verifies the artefact, and which decision Ruth would need to make if the window slips. Set a checkpoint for Sol using the [delegation example](#course/technical-leadership/delegate-an-engineering-outcome). Use the [mentoring example](#course/technical-leadership/mentor-through-a-review) to ask a question that checks Sol’s reasoning about record integrity.
3. **Address the standard.** The shared store is offline. Use [S-02](#course/technical-leadership/set-an-engineering-standard) to propose a storage exception for the current packet, with the evidence conditions still in force.
4. **Recommend an adjacent debt plan.** ${capstoneCapacity} Use the [debt and capacity ledger](#course/technical-leadership/prioritise-technical-debt) to compare at least two feasible choices under one stated objective. The mapping estimate assumes the adapter remains in use for all five onboardings. Name uncertainty and a trigger for review.

Keep both IDs on the packet so a reader can tell which observations led to each holding decision. Write one paragraph reconsidering your recommendation under the optional E-21 and E-22 follow-up, with the approvals that would still apply. If the chosen path retires the adapter, drop mappings from the debt comparison and recompute the plan.`,
  criteria: [
    'Cites E-19’s 16 min result and E-20’s missing rollback separately. Holds both on the updated packet and names a qualifying replay or build-specific rehearsal before technical entry.',
    'Keeps A-04 and its tested version in the history. Names Mara as the owner who can record technical entry for the exact build combination once its evidence qualifies. Names Ivo for any changed archive contract, Nadia for live activation, Ruth for scope or schedule and Leena for capacity.',
    'Names a peer’s constraint, asks for one verifiable commitment and includes an explicit fallback if the receipt misses the decision window. Gives Sol a bounded assignment and a follow-up question about one observable record mismatch.',
    'Limits the S-02 exception to storage for one review. States readable access, packet identity, receipt, expiry and who restores the approved copy.',
    'Protects 8 h, computes the 10 h allowance and compares feasible costs and projected savings with units. Ties the mapping savings to continued adapter use and names a checkpoint for checking the activity forecast.',
    'Recognises that the optional follow-up makes both designs technically eligible within the tested envelope. Connects the choice to a preference and the required approvals. Rechecks debt costs and savings without mappings if the chosen path retires the adapter.',
  ],
  questions: [
    {
      id: 'choose-current-disposition',
      lessonId: 'work-through-disagreement',
      prompt: 'E-19 matches both receivers in 16 min with a rehearsal. E-20 matches both in 9 min without a rehearsal. What is the technical disposition on this evidence?',
      choices: ['Proceed with the adapter based on the prior decision.', 'Proceed with the direct build based on the timing and integrity.', 'Hold both and seek evidence to close the specific gaps.'],
      correct: 2,
      explanation: 'The adapter exceeded the 15 min limit. The direct build lacks recovery evidence. The earlier test covers another combination.',
    },
    {
      id: 'name-authority-for-recovery',
      lessonId: 'coordinate-the-pilot',
      prompt: 'Mara has reviewed the complete evidence and recorded technical entry for this exact build combination. The proposed build changes the archive contract. What does live activation still require?',
      choices: ['Ivo’s contract approval and Nadia’s activation permission.', 'Leena’s performance approval and Sol’s release permission.', 'Ruth’s technical recommendation and Mara’s operating approval.'],
      correct: 0,
      explanation: 'Mara has already approved technical entry for the tested combination. Ivo must approve the changed archive contract, and Nadia must authorise live activation.',
    },
    {
      id: 'allocate-reduced-capacity',
      lessonId: 'prioritise-technical-debt',
      prompt: 'In the reduced branch-expansion window, 8 of 18 h are protected and the adapter stays in use for all five onboardings. Mappings cost 10 h and project 10 h avoided, fixture costs 6 h and projects 3 h avoided, and archive links cost 8 h and project 3 h avoided. Which plan maximises projected hours avoided?',
      choices: ['Fixture and archive links.', 'Mappings only.', 'Mappings and fixture.'],
      correct: 1,
      explanation: 'There are 10 h available. Each pair exceeds capacity. With the adapter in use, mappings alone uses 10 h and projects 10 h avoided versus 3 h from either other item.',
    },
    {
      id: 'preserve-the-standard',
      lessonId: 'set-an-engineering-standard',
      prompt: 'S-02’s shared store remains offline. What can Mara approve without changing the release requirements?',
      choices: ['A copy with the replay and recovery evidence removed for one review.', 'A change to the time limit for the duration of the outage.', 'A readable alternate copy with a time limit and named follow-up.'],
      correct: 2,
      explanation: 'The standard’s exception is for evidence location. It preserves the required content and the other decision and approval boundaries.',
    },
  ],
};
