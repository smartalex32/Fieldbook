import { scored } from './lesson.js';

export const elicitationReview = {
  id: 'req-elicitation-review',
  title: 'From a report to a need',
  description: 'Use stakeholder evidence and an operating scenario to justify an obligation.',
  questions: [
    scored('outcome', 'An operator requests a flashing row after confusing cached data with current conditions. Which statement preserves the needed outcome?',
      ['The workspace shall display a flashing red row.', 'The workspace shall refresh once per second.', 'The operator needs to distinguish current and stale observations at handoff.'], 2,
      'The need records the decision the operator must make. The effect of alternative cues can then be compared.', 'req-needs-vs-requirements'),
    scored('method', 'Which approach best reveals why an operator checks a second display during interruptions?',
      ['Observe a handover and interview the operator about the decision and cues.', 'Hold a vote among developers for a new dashboard layout.', 'Ask the maintainer how often the backend refreshes.'], 0,
      'Observation locates the workaround and the follow-up interview tests why the operator uses it.', 'req-stakeholder-analysis-elicitation'),
    scored('recovery', 'What postcondition should a recovery path establish when a newer valid observation arrives?',
      ['The use case begins again with different participants.', 'The selected station shows the newer observation and its correct state.', 'The earlier outage becomes permanent history without a display change.'], 1,
      'Recovery establishes an observable result in the current task.', 'req-conops-operational-scenarios'),
  ],
};

export const authoringReview = {
  id: 'req-authoring-review',
  title: 'Review a requirement set',
  description: 'Find boundary conflicts, choose a trigger pattern and define reproducible evidence.',
  questions: [
    scored('boundary', 'One line says Current up to and including 120 seconds. Another says Stale at age 120 seconds or greater. What finding belongs in the review?',
      ['The boundary is inconsistent because the same age requires two states.', 'The boundary is complete because the words cover every age.', 'The boundary is ambiguous because the text omits the unit.'], 0,
      'Individually explicit statements can conflict at equality. Resolve the set with its owner.', 'req-iso29148-gtwr-quality'),
    scored('trigger', 'Which clause describes a one-time response to receipt of a new valid observation?',
      ['Where exports are enabled', 'While the observation remains stale', 'When a new valid observation is accepted'], 2,
      'When defines the event that starts the response.', 'req-ears-syntax-patterns'),
    scored('misses', 'A frozen 200-trial plan requires 190 on-time results. The run has 189 on-time results, 6 late results and 5 timeouts. What do you report?',
      ['Pass with 189 successes out of 195 completed trials.', 'Fail with 189 successes out of 200 scheduled trials.', 'Pending until timeouts are replaced with successful reruns.'], 1,
      'The protocol includes every scheduled trial. There is one fewer success than required.', 'req-nonfunctional-quality-attributes'),
  ],
};

export const architectureReview = {
  id: 'req-architecture-review',
  title: 'Allocate and trace obligations',
  description: 'Check the effect of shared timing boundaries, versions and evidence links.',
  questions: [
    scored('reserve', 'On a serial path with a 2.0-second limit, stages need 0.4, 0.6 and 0.9 seconds. How much reserve remains?',
      ['0.1 seconds', '0.2 seconds', '0.4 seconds'], 0,
      'The stage sum is 1.9 seconds, leaving 0.1 seconds if the boundaries cover the whole path.', 'req-decomposition-allocation-icds'),
    scored('recovery', 'A display design is linked to an approved requirement but the requirement has no path to an approved need or source. What does the link review find?',
      ['Passed verification, because the design exists.', 'A missing rationale chain, independent of the design link.', 'A missing program task to release the existing design.'], 1,
      'An implementation link does not establish why a requirement belongs in the approved set.', 'req-bidirectional-traceability-rtm'),
    scored('record', 'A shared data definition changes. How can two teams avoid conflicting interpretations in their generated views?',
      ['Freeze both independent copies until the next milestone.', 'Replace the definition with a link to a test name only.', 'Maintain a common versioned definition and regenerate both views.'], 2,
      'One authoritative definition and identifiable reference versions make consistency checkable.', 'req-specification-structures'),
  ],
};

export const decisionReview = {
  id: 'req-decision-review',
  title: 'Evidence for a controlled change',
  description: 'Select feasible scope and decide which old and new evidence applies.',
  questions: [
    scored('capacity', 'Binding work costs 5 person-days. The available capacity is 4. Which result should the plan report?',
      ['Fit the highest-ranked optional feature and postpone the binding work.', 'Fit the largest binding item and silently omit the other.', 'Escalate the infeasible binding scope to its decision owner.'], 2,
      'Ranking discretionary items cannot make an infeasible set of commitments feasible.', 'req-prioritization-tradeoffs'),
    scored('evidence', 'The software marks North 07 Stale as specified, but participants submit it as current. What needs more evidence?',
      ['Intended-use validation of the handoff task.', 'Revision numbering of the baseline alone.', 'The equality check for the timestamp threshold alone.'], 0,
      'The observed failure is in task performance despite a passing behavior check.', 'req-verification-validation-acceptance'),
    scored('revision', 'The cutoff changes from 120 to 90 seconds. Which action supports a controlled release?',
      ['Overwrite the prior test result with the new cutoff.', 'Confirm the approved revision, rerun affected checks and preserve old results with their versions.', 'Keep the prior result because the test name still matches.'], 1,
      'Approval and evidence need explicit versions to establish which behavior was governed and checked.', 'req-baselines-change-control'),
  ],
};

export const governanceReview = {
  id: 'req-governance-review',
  title: 'Review the release evidence',
  description: 'Diagnose misleading metrics and check iterative delivery against controlled commitments.',
  questions: [
    scored('coverage', 'A review has a planned check mapped to every one of 32 distinct applicable requirement revisions, but only 28 revisions have passing evidence for this build. Which report is accurate?',
      ['32 of 32 planned and 28 of 32 with passing evidence.', '28 of 32 planned and 32 of 32 with passing evidence.', '32 of 32 planned and 32 of 32 with passing evidence.'], 0,
      'Planned checks and version-scoped passing evidence count different things.', 'req-quality-metrics-reviews'),
    scored('baseline', 'When can an exploratory backlog story become an approved change to an interface obligation?',
      ['As soon as the story is discussed at a review.', 'As soon as the prototype builds in isolation.', 'When the applicable decision authority approves the versioned revision.'], 2,
      'A prototype and backlog discussion are inputs. The governing agreement controls the revision.', 'req-agile-regulated-workflows'),
    scored('report', 'Which release record shows the boundary rule was verified for the promoted candidate?',
      ['The latest green job with no build identity.', 'The requirement revision and named check result linked to the promoted artifact.', 'The merge request title and the number of test lines.'], 1,
      'The release needs a chain to the exact obligation and candidate verified.', 'req-testing-ci-cd-evidence'),
  ],
};

export const modelingReview = {
  id: 'req-modeling-review',
  title: 'Read the model and its evidence',
  description: 'Interpret a relationship and connect it to the right release record.',
  questions: [
    scored('objective', 'A SysML v2 verification case objective names a requirement with verify. What conclusion is supported?',
      ['The verification case has a declared target.', 'The hardware or software candidate has passed.', 'The requirement has been approved for deployment.'], 0,
      'The objective identifies what the case addresses. Execution and decision records establish other conclusions.', 'req-mbse-sysmlv2-integration'),
    scored('identity', 'A model element and a test report use the same label in two tools. What makes their link auditable?',
      ['Matching labels and timestamps rounded to the day.', 'Stable identities, revisions and an explicit relationship to the build and result.', 'Using the same visual color for both items.'], 1,
      'Names can collide and drift. Stable identifiers and versions record exactly which artifacts are connected.', 'req-mbse-sysmlv2-integration'),
  ],
};

export const capstone = {
  id: 'req-opensky-capstone',
  title: 'OpenSky freshness specification and change package',
  description: 'Build a traceable requirements package for a synthetic atmospheric-observation workspace. The score covers the closed decisions. Use the criteria to review your project artifacts.',
  task: `Prepare a one-release OpenSky package in Markdown, a spreadsheet or an equivalent versioned format. Start with North 07 and OS-NEED-01. Keep the acquisition timestamp and time basis visible. Use Current through 120 seconds inclusive, Stale past that boundary, and Unknown when age cannot be established.

1. Record operator, analyst, maintainer and release-owner interests. Document one source, an unresolved premise and the evidence needed to confirm it. Write a short concept of operations with normal, interrupted and recovery paths.
2. Draft at least eight identifiable obligations covering system and software behavior, a quality scenario, an interface and a binding constraint. For each, give its source, rationale, owner and criterion. Show one derived allocation and how it contributes to the parent.
3. Build a trace view linking approved sources, obligations, design elements and verification cases. Walk it in both directions and resolve an intentionally omitted link.
4. Specify the test, demonstration, inspection or analysis method appropriate to each obligation. Execute T-01 or supply a reproducible equivalent. Record actual results against the fixture and revision. Write the independent North 07 operator-task plan with the 45-second unassisted handoff criterion. Mark unrun checks as planned.
5. Prepare a change proposal for a 90-second cutoff in a specified mode. Identify affected records, alternatives and approval ownership. Show how the model’s obligation, planned verification and actual verdict connect to your release decision. State which evidence can be retained and which should be renewed.`,
  criteria: [
    'Sources, scope, actors and the three scenario paths justify the stated obligations.',
    'Each obligation has a defined subject and criterion. Boundary and unknown cases agree across the specification, contract and evidence plan.',
    'The matrix or model supports a reproducible forward and backward walk and distinguishes design, verification and intended-use validation.',
    'At least one executable or reproducible check identifies its inputs, expected and actual results, revision and limitations.',
    'The change proposal names the decision authority, impact, versioned artifacts and disposition of evidence.',
  ],
  questions: [
    scored('boundary', 'At 120 seconds under the approved original policy, what should the workspace report for a valid acquisition?',
      ['Current', 'Stale', 'Unknown'], 0,
      'The original upper boundary is inclusive. Unknown applies when age cannot be established.', 'req-specification-structures'),
    scored('task', 'Which result belongs in V-01 for the scripted North 07 scenario?',
      ['The formatter renders acquisition time in UTC.', 'The operator submits the correct handoff within 45 seconds without help.', 'The classifier passes its equality regression.'], 1,
      'V-01 evaluates the operator’s intended use. The other checks verify specific product behavior.', 'req-verification-validation-acceptance'),
    scored('change', 'After approval of a mode-specific 90-second limit, what should be checked?',
      ['Only ages less than 90 seconds in every configuration.', 'Only the original 120-second test because its ID is stable.', 'Both mode boundaries and their transition, with the correct versioned requirement and candidate.'], 2,
      'The change introduces another boundary and a mode condition while preserving the original rule where it still applies.', 'req-baselines-change-control'),
    scored('verdict', 'A case in the model addresses the new cutoff. What provides the executed verdict?',
      ['The candidate’s recorded check result tied to the specified inputs and revision.', 'The presence of the verify keyword in the case objective.', 'The open work item for implementing the cutoff.'], 0,
      'Planning and model links describe intent. A scoped result records the observation and verdict.', 'req-mbse-sysmlv2-integration'),
  ],
};
