import { sources } from './sources.js';

export const advanced = [
  {
    id: 'defensive-architecture',
    title: 'Protect decisions at trust boundaries',
    summary: 'Follow who asks, which permissions apply and where each access decision is enforced.',
    outcome: 'Place and test an authorisation decision for a reservation operation at the enforcing boundary.',
    minutes: 14,
    prerequisites: ['api-communication', 'state-and-invariants', 'observability'],
    figureAfter: 'Mark where trust changes',
    intuition: 'Librarians can cancel bookings at their own branch. The website hides controls for other branches. A privacy review asks where the decision is actually enforced, including work sent by the staff importer.',
    concepts: [
      {
        title: 'Mark where trust changes',
        text: 'A trust boundary marks an exchange where assumptions about identity, privilege or control change. Map who submits a booking or cancellation, where credentials are verified, where policy is checked and which service may write. Authentication verifies who is acting. Authorisation checks whether that identity can perform this action on this specific record in the current context. The booking authority applies the same rule for web and importer requests. Treat a caller’s claimed branch as input and check the branch of the authoritative record.',
      },
      {
        title: 'Reduce access and data exposure',
        text: 'Least privilege grants an identity only the rights needed for its job. A reminder worker can claim delivery intents and report delivery outcomes without the power to cancel bookings. Use service identities for internal requests and protect data in transit and at rest according to the trust model. Data minimisation retains and shares only information needed for a defined purpose. The reporting view can use branch and room identifiers for counts, so reader names can stay within the booking and delivery boundaries.',
      },
      {
        title: 'Choose safe failure and assess it',
        text: 'If the booking authority cannot establish eligibility for a privileged operation, prevent the write and report the appropriate failure. A separate public view may remain available under its own policy. Record the actor, requested action, target and policy outcome in restricted audit records. Define a defensive verification matrix covering permitted and denied operations, alternate entry points, absent credentials and temporary policy-service loss. Compare stored booking state as well as responses. Review access to audit records and test retention.',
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
    labPrompt: 'At the 48-connection ceiling, compare the options at 50% and 80% isolation weight and find the tie. Lower the ceiling to 39 to screen out the independent service, then to 31 to screen out both.',
    labModelNote: 'The connection estimates and ratings are synthetic. The scores rank only eligible options for the stated preferences.',
    intuition: 'The library has one operations team. It needs to isolate reminder faults without exhausting a database connection allowance. The team can choose either a jointly released delivery worker or an independent reminder service.',
    concepts: [
      {
        title: 'Screen options before ranking preferences',
        text: 'A trade study compares viable designs against objectives under stated assumptions. Carry forward mandatory system constraints, such as one booking authority and a database connection ceiling. Compare each candidate using the same demand, fault and evidence standard. A design that needs more than the allowed connections must be revised or ruled out for this configuration. A favourable score cannot pay for a mandatory violation. Record the reason when an option is ineligible or when feasibility remains unverified.',
      },
      {
        title: 'Recognise sensitivity and tradeoff points',
        text: 'The Architecture Tradeoff Analysis Method (ATAM) examines how architectural approaches support prioritised quality scenarios. A sensitivity point is a decision or parameter that strongly affects a quality response. A tradeoff point affects several qualities, potentially in different directions. A larger reminder pool may drain outstanding work faster but raise database contention and jeopardise timely confirmation. An evaluation walks a concrete failure or change through each design and records risks, assumptions and evidence needed. This lesson’s short scoring exercise complements scenario analysis without trying to reproduce the full method.',
      },
      {
        title: 'Vary assumptions and inspect the crossing',
        text: String.raw`Use two anchored criteria rated from 0 (least preferred) to 5 (most preferred). For isolation, a 5 supports independent deployment and runtime isolation in the modelled fault, while 3 offers runtime isolation with a coordinated release. For operational simplicity, a 5 reuses the existing release and on-call workflow and a 2 requires a separate release, compatibility management and alert ownership. \[S = wi + (1-w)m\] Here \(S\) is the weighted score on the 0–5 scale, \(w\) is the dimensionless isolation weight between 0 and 1, and \(i\) and \(m\) are isolation and simplicity ratings on the same scale. These ratings encode stakeholder preferences. Probe the effect of different weights and ratings rather than treating the number as evidence of an outcome.`,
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
    intuition: 'Six months after choosing joint release, a new developer sees a worker in a separate process. They cannot tell why a service split was postponed or whether the same rationale still applies.',
    concepts: [
      {
        title: 'Preserve why a decision was made',
        text: 'An architecture decision record (ADR) describes one significant decision. Give it a date, title, context and status. Name the choice and alternatives, the relevant evidence, and the consequences of making the change. Link to constraints, quality scenarios, tested configurations and diagrams. Include both the burden the team accepts and the benefits it expects. The record should be small enough that a future reader can recover the reason for the choice without reconstructing a meeting.',
      },
      {
        title: 'Make an evidence gap actionable',
        text: 'For each uncertainty, name who will check it, what they will measure and what result would make the team revisit the decision. “May not scale” gives the team little to investigate. “Operations will compare the weekly maximum delivery workload against the joint worker’s tested drain rate and revisit after two consecutive weeks outside that envelope” specifies what to observe. A trigger opens an evaluation. The team still needs to compare alternatives and examine whether the environment or assumptions changed.',
      },
      {
        title: 'Keep history while making the current choice clear',
        text: 'Proposed, accepted, deprecated and superseded are useful statuses. When circumstances change, make a successor that links to the prior record, and update the earlier record’s status and pointer. Link the current ADR from the deployment and ownership views. Capture both the intended design and the configuration that actually ran in a test. A clean document alone provides no evidence that the current software follows it.',
      },
    ],
    examples: [{
      title: 'Brookfield ADR-007',
      text: 'Accepted. Deploy Reminders in a separate process as part of the same release. Q1 needs confirmation under a reminder outage. A separate release was considered and exceeds the present 39-connection allowance in the evaluated configuration. Consequences include a shared release schedule, an outbox relay to operate and a requirement to alert on intent age. Link the 32-connection estimate and fault-test protocol. Operations will reopen when two consecutive approved peak-load runs exceed the backlog drain target or the connection ceiling changes.',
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
    intuition: 'The municipal recycling calendar has an old diagram that gives one application ownership of collection dates. Support sees updates at midnight even when the web process is offline.',
    concepts: [
      {
        title: 'Reconstruct a path from multiple artefacts',
        text: 'Architecture recovery is the reconstruction of existing structures and decisions from evidence. Begin with one user operation and trace repository entry points and imports, runtime routes and identities, deployment settings, scheduled jobs and storage. The source tree suggests possible paths. Configuration determines which of many paths is deployed. A trace or audit record shows some observed behaviour under a particular configuration. Label each confirmed edge by source, time and scenario.',
      },
      {
        title: 'Distinguish observed behaviour from inference',
        text: 'A midnight update could be a job, a user or a replication process. Trace the update to its writer identity and compare the schedule, deployment configuration and audit timestamps. Where a sampling gap leaves little evidence, mark the edge as unverified and revisit during the relevant period. Check after-hours and exception workflows. Ask operators what they do during outages, as a manual import may be a critical writer despite rare use.',
      },
      {
        title: 'Pin the behaviour before changing the seam',
        text: 'A seam is a boundary where behaviour can be substituted or observed with limited change. A characterisation test captures representative existing behaviour to reveal what a later change affects. Include known exceptions and distinguish behaviour stakeholders need from incidental quirks. Start with a read path where output can be compared with the old system. A write-path migration requires a complete inventory of paths which can mutate the agreed authority.',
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
    figureAfter: 'Move a slice and compare',
    intuition: 'The recycling calendar can be replaced branch by branch. A legacy importer still changes dates. Sending half the writes to a new system would let the two systems disagree on which dates are authoritative.',
    concepts: [
      {
        title: 'Expand compatibility before redirecting work',
        text: 'The expand–migrate–contract pattern adds support for old and new callers, moves callers in controlled steps, then removes the old path once evidence supports retirement. For a new region field, add it alongside the old zone field and define how both representations agree. Backfill, meaning populate historical records with the new field, using restartable work. Validate exceptional dates and old consumers, then stop depending on the old field before removing it.',
      },
      {
        title: 'Move a slice and compare',
        text: 'A strangler fig migration diverts selected operations through an intercepting boundary to a replacement while the legacy software continues to serve the rest. Start with a read path. Use a shadow comparison, sending the same read to the new implementation without serving its result to users, then compare outputs and latency. A canary exposes a small, controlled audience or workload to the new path. Require agreed mismatch and freshness limits before expanding. Suppress external effects during shadow testing for any path that could write or send a message.',
      },
      {
        title: 'Separate traffic rollback from state rollback',
        text: 'Keep legacy as the only writer while the new reader is compared. When the new service takes write authority, stop or fence old writers first, meaning prevent them from accepting further writes, and reconcile records through the cutover point. Record compatible fallback options and practise them. Reconcile acknowledged records, unexpired request outcomes, pending delivery intents and evidence of completed deliveries before restoring the old writer. Retry a request whose reply was lost and check that the original receipt is returned. Check that its intent is delivered once or remains safely pending. Pause or fence writers throughout reconciliation. A forward fix can preserve accepted facts when the old system cannot represent them.',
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
    intuition: 'A reviewer asks whether the booking service can honestly promise prompt confirmation through a delivery outage. The proposal contains a diagram and a benchmark with every dependency healthy.',
    concepts: [
      {
        title: 'State the claim and walk its scenario',
        text: 'Start with a requirement ID, the user’s operation and operating condition. Walk the runtime view using a representative request. Name the write authority, success point and shared dependencies. Show the degraded outcome from the user’s perspective. Ask what happens if the response is lost, an old writer remains live or an isolation assumption fails. Record the counterexample and which condition or design decision it challenges.',
      },
      {
        title: 'Reproduce the comparison',
        text: 'State the input workload, fault, version or configuration, sample size and measurement method. Publish both outcome numerator and denominator. Keep predicted and measured results labelled. A model run can check arithmetic and reveal sensitivity. A controlled scenario test can establish behaviour for one configuration. Neither establishes operation outside the tested or modelled envelope. Make exclusions explicit so reviewers can challenge them.',
      },
      {
        title: 'Give every unresolved risk a disposition',
        text: 'Name the person who owns the next piece of evidence and what decision it can change. Record whether the team accepts the risk in a stated scope, will revise and retest the design, or will decide after gathering more evidence. Preserve a link from the decision to the views, tests and open risks. Track a rollback or recovery demonstration alongside release eligibility when state changes authority. Reviewers should be able to reproduce the decision under the stated inputs and identify where a changed assumption affects it.',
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
