import { lesson, reading, explanation, practice } from './lesson.js';
import { readinessCheck } from './assessments.js';
import { maintenance, sei, strangler, overlap, deprecation } from './sources.js';

export const release = [
  reading({
    id: 'decide-before-switching',
    title: 'Decide what evidence permits a switch',
    summary: 'Explain what the operator needs to know before changing the live route.',
    minutes: 6,
    prerequisites: ['compare-behaviour', 'migrate-data-formats'],
    intuition: 'The workshop has two handlers available. The release owner must decide whether to start using the new one, what to measure and how to respond if a loan looks wrong.',
    concepts: [
      explanation('Say what the proposed release must prove', 'A release candidate is an identified version being evaluated for use. A **verification gate** says which evidence must be in hand before the team can go ahead. For example, the team might require the new fee calculator to match an agreed result before it can serve live quotes. Say what behaviours, version pairs and stored effects matter before seeing the results. Bind the observations to the candidate, input scope and conditions.'),
      explanation('Give each step its own decision', 'A cutover changes who delivers the live service or owns its records. An early comparison can observe the candidate privately. A later step can expose a small group and give it a defined observation window. Each step has an owner and a decision. Routing back is useful when the earlier path can still read and safely write the state created since the switch.'),
    ],
    sources: [maintenance, sei('chapters 3, 13 and 16'), strangler],
  }),
  lesson({
    id: 'gate-the-cutover',
    title: 'Gate a cutover on current evidence',
    summary: 'Use the release rules to decide when a small rollout can grow and when a failed or missing check must stop it.',
    minutes: 21,
    prerequisites: ['decide-before-switching', 'upgrade-the-java-runtime', 'upgrade-node-module-boundaries'],
    knowledgeCheck: readinessCheck,
    lab: 'workshop-cutover',
    labPrompt: 'Start shadowing, record the shadow window with Divergent selected, and attempt the canary. Record another window with Missing, then with Matching. Once the canary starts, try cutting over before recording a candidate cohort window. Record a divergent result for that cohort and compare the gate decision with the route share.',
    labModelNote: 'Shadow runs privately and the canary serves a fixed 10% of live requests. Each gate needs observations recorded for its own window. The supplied read/write drill result stands for current compatibility. Rehearse individual write reconciliation in the next lesson, Recover after a cutover.',
    intuition: 'Shadow comparisons agreed, and the candidate now serves a small group. One required observation from that live group has failed.',
    concepts: [
      explanation('Set gates before collecting the results', 'During a **shadow comparison**, the older version answers users while the new one runs against read-only or isolated data for comparison. During a **canary**, the new version answers a small group of live requests. Give it a stable cohort and a decision window, then compare candidate behaviour, effects and operational metrics within that cohort. Require independent checks for shape, meaning, authorisation, one writer, reconciliation and the return path. Restrict evidence to the matching candidate and run. See [Continuous integration and quality gates](#course/software-testing-quality-engineering/ci-quality-gates) for traceable review inputs.'),
      explanation('Separate failure and lack of evidence', 'A hard divergence such as `12.34` for the expected `12.35` blocks promotion. A missing result also prevents promotion under the workshop policy. Keep it visible as a separate indeterminate outcome and obtain the missing observation. Record the decision with its reason and owner. The next action may be to halt widening, stop candidate exposure, regain comparable data or enter recovery.'),
      explanation('Look at the exposed cohort itself', 'Check the error rate for requests the new version actually served. If it handles few requests, its errors can be easy to miss in the total. Also include coverage of infrequent but consequential cases. A threshold such as 0 divergences in a particular fixture set establishes a claim about those cases. A canary decision needs an observation plan for real traffic mix, elapsed time, errors, latency, integrity and feedback.'),
    ],
    examples: [
      explanation('Decide from the canary record', 'Of 100 quote attempts, 10 go to the candidate. Two of those candidate attempts return an error. The earlier path has zero errors in 90 attempts. Combined error fraction is 2/100 = 2%. The candidate fraction is 2/10 = 20%. The synthetic gate permits at most 3% candidate errors and requires all mandatory cases. Reject the cutover, record both denominators and restore the earlier route if its recovery checks allow. The fraction is an observation of this window. It does not establish the long-run rate.'),
    ],
    questions: [
      practice('The TypeScript candidate returns seven days on explicit zero, and otherwise has a successful canary health result. What is the decision?', 'Block widening. A successful health check cannot satisfy the required notice contract. Preserve the observed zero-to-seven mismatch and retest after correcting and identifying the candidate.'),
      practice('A canary has no mismatches in the five compared records. Two mandatory post-write observations are missing. What should the gate report?', 'Report five matches and two indeterminate required cases. Hold promotion, preserve the actual cohort size, and collect the missing evidence for the current artifact and state.'),
    ],
    sources: [maintenance, sei('chapters 3, 10 and 13'), strangler],
  }),
  lesson({
    id: 'recover-after-cutover',
    title: 'Recover after a cutover',
    summary: 'Use the record of successful saves to decide whether to switch back, recover data or fix the running version.',
    minutes: 19,
    prerequisites: ['gate-the-cutover', 'migrate-data-formats'],
    illustration: true,
    figureAfter: 'Choose a safe route for the current state',
    relevance: 'Review deployment and state restoration in [Choose a rollout that can recover](#course/devsecops-ci-cd/deployment-recovery).',
    intuition: 'The team wants to reverse the route. Two successful saves have arrived since the backup, and the earlier writer cannot read their values.',
    concepts: [
      explanation('Start with what the system has acknowledged', 'An acknowledged write is a change the service already reported as successful. Find the last point where you know the records agree. List later operations using identifiers that survive restarts and retries. Freeze or isolate affected writes when the procedure requires it, and distinguish confirmed records from uncertain replies. A reverted deployment still has to handle every value the new deployment saved.'),
      explanation('Choose a safe route for the current state', 'Rollback restores an earlier version or configuration. A routing reversal is safe only where the earlier path can read and safely write the current data and still enforce its contract. If compatibility has been lost, recover a compatible state without discarding acknowledged work, or apply a forward correction such as restoring an adapter. Test replay and conflicts before opening writes. A backup is a recovery input whose age and successful restore matter.'),
      explanation('Rehearse the decision and verify return to service', 'Record the stop condition, owner, fallback artifact and configuration, write handling and evidence needed to reopen. Verify client tasks, the old and new ledger values, affected jobs and one owner for further writes. Measure elapsed recovery time and distinguish attempted operations from acknowledged ones in the final ledger.'),
    ],
    examples: [
      explanation('Protect two saves after the restore point', [
        'At 09:00 there is a known-consistent backup. At 09:02 the candidate acknowledges K41 and K42 using a new representation, and K43 loses its reply. The earlier writer cannot handle that representation. Freeze the affected writer and check the authoritative ledger for all three operation IDs. A restore to 09:00 by itself would lose the acknowledged saves.',
        `| Operation | Durable evidence | Recovery action |
| --- | --- | --- |
| K41 | Acknowledged after 09:00 | Reconcile K41 into compatible state and verify one committed effect. |
| K42 | Acknowledged after 09:00 | Reconcile K42 into compatible state and verify one committed effect. |
| K43, commit found | The original ID has a committed effect despite the lost reply. | Preserve that effect and return the stored result on retry. |
| K43, no commit | The authoritative lookup establishes absence after pending writes are resolved. | Replay with the original ID through a tested compatible writer and verify one committed effect. |`,
        'Reopen only after the recovered records and their retries pass the read/write checks under a single write authority. If the earlier writer still cannot handle the recovered state, keep writes controlled and use a compatible bridge or a forward repair.',
      ].join('\n\n')),
    ],
    questions: [
      practice('A router can return traffic to the old application in a second, but the old writer updates only the retired format. What condition prevents using that switch?', 'The earlier writer is incompatible with live state. Restore a verified compatible bridge or choose state recovery or a forward correction. Keep writes controlled while resolving the discrepancy.'),
      practice('Why inspect the durable operation ledger for K43 before deciding how to replay it?', 'A lost reply can follow a successful commit. The identity and stored result show whether a replay needs to return the existing result or complete a missing operation. A verified retry rule prevents a second save.'),
    ],
    sources: [overlap, sei('chapters 8, 10, 13 and 15')],
  }),
  lesson({
    id: 'retire-the-earlier-path',
    title: 'Retire the earlier path with evidence',
    summary: 'Decide when to remove temporary routes, adapters, credentials and old stored formats.',
    minutes: 16,
    prerequisites: ['recover-after-cutover', 'evolve-api-contracts'],
    intuition: 'The candidate now answers every daytime quote request. The day-end and month-end reporting jobs have different schedules and may use older data.',
    concepts: [
      explanation('Show who has actually moved', 'Retirement removes an earlier capability and its operational obligations. Check the dependency list for jobs that run on a schedule, callers from other regions and clients that connect only occasionally. Measure both old route use and fallback use over a window that covers named cycles. A deprecation announcement tells clients a resource is or will be deprecated. Request for Comments (RFC) 9745 specifies a Deprecation response field for Hypertext Transfer Protocol (HTTP) and describes how a separate Sunset field can signal expected unavailability. Owners must still migrate and test.'),
      explanation('Treat irreversible steps as separate decisions', 'Plan when to close the compatibility window. Keep a tested recovery route through that deadline, and approve a new recovery plan for the contracted system. Freeze changes that rely on the old assumptions during the retirement check. Remove unused endpoints, flags, jobs and access in reversible stages where possible. Rehearse backups and restores before removing an earlier stored representation.'),
      explanation('Assign ownership after removal', 'Update the current architecture and runbook with the route, data owner and support expectations. Record the last consumers, their sign-off and the observed window. Preserve only records required by the organisation’s retention policy and confirm responsibility for authorised archival access or disposal. Retire credentials, schedules and alerts with the infrastructure that used them.'),
    ],
    examples: [
      explanation('Wait for the whole reporting cycle', 'The old quote route shows no traffic for nine days. An identified month-end report reads the earlier amount format and has never run with the new provider. Keep its adapter and the necessary recovery path. Exercise the report on paired data, observe a scheduled run across the agreed boundary and check both route and fallback telemetry. Then remove temporary routing and review the old representation separately.'),
    ],
    questions: [
      practice('What evidence would justify removing the legacy notice column after the newer reader reaches 100%?', 'Identify and verify every reader and writer including scheduled jobs, reconcile the replacement values, check fallback telemetry for the agreed window, confirm retention and test recovery without that column. Get the data and service owners’ signed decision.'),
      practice('Which dependency would a scanner of application source likely miss during retirement?', 'A scheduled export, manual recovery script or reporting consumer may run outside that source tree. Check job inventory, access logs, restore rehearsals and owner attestations for the defined period.'),
    ],
    sources: [maintenance, sei('chapters 13, 16 and 18'), deprecation],
  }),
];
