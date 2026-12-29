import { lesson, nasa, sebok } from './lesson.js';

export const deliveryLessons = [
  lesson({
    id: 'integration',
    figureAfter: 'Increase fidelity as you combine elements', conceptFigures: { 'Make the first failure easy to locate': 'stand-in-loses-reply', 'Record enough to reproduce a failure': 'two-logs-tell-which' },
    title: 'Integrating in stages',
    summary: 'Join elements in an order that exposes interface problems and records which configuration was exercised.',
    outcome: 'Plan integration stages with representative inputs, exit evidence and a way to isolate failures.',
    minutes: 12,
    prerequisites: ['interface-contracts', 'technical-risk'],
    intuition: 'The kiosk and catalogue teams each pass their component checks. When connected, a delayed acknowledgement exposes a disagreement about whether to post again.',
    concepts: [
      ['Make the first failure easy to locate', 'Product implementation means building or obtaining the parts the design calls for. Integration then connects the parts and checks that they work together. Alder might configure a purchased station and implement the event queue, then check each against its specification.\n\n**Integration** combines elements into a working system and checks their interactions. Begin with a small slice whose boundaries and expected behaviour are understood.\n\nTest an element against a **stand-in**, a substitute that reproduces selected behaviours of another element. A catalogue stand-in can deliberately suppress an acknowledgement to check whether the kiosk preserves the event identity.\n\nA later test with the real catalogue is needed to see how it handles that identity.'],
      ['Increase fidelity as you combine elements', '**Fidelity** means how closely a test matches real use. **Entry criteria** describe what must be in place to start a stage. **Exit criteria** describe the evidence required to finish it.\n\nFor the kiosk stage, record the station version and intended field contract, then exercise normal, timeout and repeated-send paths. Use the known risks to give outage recovery and duplicate records early test slots.\n\nFor a pair stage, connect a representative catalogue with the intended contract and check both records after a lost reply. For the service trial, add actual intake hardware and branch staff, and exercise a whole return from deposit to reconciliation.'],
      ['Record enough to reproduce a failure', 'An **end-to-end test** exercises a path through the relevant elements and boundaries. Capture inputs, expected results, observed results, environment, procedure version and the **configuration**, the versions and settings present in the test.\n\nLogs from both sides can distinguish “the event was never sent” from “the event posted and the reply was lost”.\n\nSet unexplained results, or **anomalies**, aside for investigation and rerun affected scenarios after changes.\n\nAt each technical review, show which priority scenarios passed, failed or remain open and whose action is needed. A completion count helps the lead track progress. The exit criteria still govern whether to proceed.'],
    ],
    examples: [{
      title: 'Use a stand-in to isolate retry behaviour',
      text: 'Suppress the first reply for E17. The kiosk should keep E17 pending and send E17 again. Exit the kiosk-stage check when its trace shows those actions. At the pair stage, also inspect the catalogue record. A repeated send is expected and a duplicate posted return would fail R3 for that run.',
    }],
    practice: [
      ['The stand-in passes, but the representative catalogue creates two records for E17. Where do you inspect first?', 'Compare the expected repeat rule with the actual request IDs, payload and catalogue records. Confirm the versions match the agreed contract. If both requests carried the same E17, the failing path warrants investigation at the catalogue boundary and its record-handling logic.'],
      ['A test report says “recovery worked” and gives no configuration or log. What should be added?', 'Record the versions, settings, expected result, injected interruption, event IDs and actual observations at each boundary. Link the evidence to R3 and preserve the data needed to repeat the run.'],
    ],
    sources: [nasa(5, '§§5.1–5.2, pp. 78–88'), nasa(6, '§6.7, pp. 155–160'), sebok('System_Integration', 'System Integration')],
  }),
  lesson({
    id: 'verification-validation',
    figureAfter: 'Ask two evidence questions', conceptFigures: { 'Choose a method that supports the claim': 'four-methods', 'Treat borderline results as unresolved': 'intervals-against-limit' },
    title: 'Verification and validation',
    summary: 'Distinguish conformance to a requirement from suitability for intended use, and judge what evidence supports each claim.',
    outcome: 'Classify a timing result and design a separate validation scenario for a stakeholder need.',
    minutes: 15,
    prerequisites: ['measurable-requirements', 'integration'],
    intuition: 'A run measured 3.1 s against a 3.0 s limit. The timestamp is uncertain by 0.2 s. What should the reviewer conclude for the run and for the release?',
    lab: 'latency-evidence',
    labPrompt: 'Keep the 0.2 s bound at first. Compare elapsed times of 2.7 s, 2.9 s and 3.3 s. Then return to 2.9 s and reduce the bound to 0.1 s to see what changes at the limit.',
    labModelNote: 'The interval decision assumes a justified absolute bound and a single observation from the event pair in R1. Time the right events, check applicable conditions and separately plan which runs can support the full claim.',
    concepts: [
      ['Ask two evidence questions', '**Product verification** checks whether the built service meets its written requirements. For R1, time from deposit detection to visible posted confirmation in the agreed normal conditions.\n\n**Product validation** checks whether the realised service serves its intended use in the intended context. Ask patrons in a realistic after-hours outage trial to explain the queued confirmation and how to seek help. The station can meet R1 and still leave users confused during an outage.\n\nTeams can also review whether requirements represent needs before they build the service. That activity is often called requirements validation.'],
      ['Choose a method that supports the claim', 'Verification methods commonly include **test** (observe a controlled stimulus and measured response), **analysis** (reason from justified calculations and inputs), **inspection** (examine an item or record) and **demonstration** (show a capability in use).\n\nCombine methods where needed. R2 calls for an outage test that observes custody and durable records. For R3, replay the same event after a lost reply and inspect authoritative catalogue records.\n\nLink the procedure and results to the requirement, tested configuration, conditions and limits.'],
      ['Treat borderline results as unresolved', String.raw`For this exercise, suppose the true elapsed time lies in an interval around the observed value. The lower end is floored at zero.

$$[L,U] = [\max(0,t-u),t+u]$$

Here $L$ and $U$ are the lower and upper feasible elapsed times, $t$ is the observed elapsed time and $u$ is a justified symmetric absolute error bound, all in seconds. Compare the interval with R1’s inclusive limit of 3.0 s. An upper end at or below 3.0 s supports a pass for this run. A lower end above 3.0 s supports a fail for this run.

An interval that contains both permitted and prohibited times leaves the result inconclusive. A pass for one run covers only its tested conditions.

Agree which book types, catalogue loads and installations to exercise and resolve inconclusive runs before closing R1. A finite sample alone cannot establish an every-deposit claim. The bound should cover relevant capture errors such as clock alignment and determining when the message becomes visible.`],
    ],
    examples: [{
      title: 'Interpret a passing time and a failed usability trial',
      text: 'An R1 run of 2.7 s with a bound of 0.2 s gives [2.5 s, 2.9 s], supporting a pass for that run. In a separate outage scenario the library set a trial criterion that at least four of five recruited patrons should explain that accepted queued books are in library custody and the catalogue update is pending. Three of five did so. Revise the wording and repeat the trial. This small scenario assesses the agreed trial criterion and provides limited evidence about the wider patron population.',
    }],
    practice: [
      ['An R1 run measures 3.2 s with a 0.2 s bound. Is failure established?', 'The interval is [3.0 s, 3.4 s]. Because 3.0 s is allowed, the interval includes both compliant and non-compliant times. The result is inconclusive.'],
      ['The same test records a kiosk log “message sent” at 2.6 s. Can it replace the visible-confirmation timestamp?', 'Use the visible-confirmation event in R1. A send timestamp can help diagnose delay, but shows only that a message was sent. If a proxy is needed, first establish a justified bound linking it to actual display time.'],
    ],
    applications: 'Transfer the method to a district water pumping station. Verify measured transfer time when the duty pump fails, then validate that operators can identify an unresolved transfer and follow their procedure during a realistic shift. A timing result and an operator exercise support different claims.',
    takeaways: 'State the claim, evidence method, conditions and decision rule before running the check. Report failures and inconclusive results at the scope the evidence supports.',
    sources: [nasa(2, '§2.4, p. 11'), nasa(5, '§§5.3–5.4, pp. 88–106')],
  }),
  lesson({
    id: 'configuration-change',
    figureAfter: 'Follow the change across the service', conceptFigures: { 'Identify what was agreed and what was built': 'agreed-and-installed', 'Repeat evidence with a reason': 'repeat-or-reuse' },
    title: 'Configuration and change control',
    summary: 'Trace a proposed revision through interfaces, procedures and the evidence needed to release it.',
    outcome: 'Identify what a change affects and justify which prior evidence remains applicable.',
    minutes: 12,
    prerequisites: ['verification-validation'],
    intuition: 'Alder wants clearer queued wording and a different retry policy after the pilot. Two stations in the branch currently run different settings.',
    concepts: [
      ['Identify what was agreed and what was built', 'A **configuration item** is an item whose identity and change the team controls, such as a software release, interface contract or test procedure.\n\nA **baseline** is an approved reference set for future changes. Alder’s baseline names approved requirements, contracts, versions and operating instructions.\n\nThe as-built or as-deployed record identifies what is actually installed at each station. Compare those records before interpreting evidence or proposing a rollout.'],
      ['Follow the change across the service', '**Change control** records a proposal, checks what it would affect, and asks the responsible owners to decide. It tracks the approved change until the work is finished.\n\nFollow links from the proposed retry interval to the catalogue recognition window, pending displays, staff follow-up, queue growth and relevant evidence.\n\nRecord the reason, decision owner, approved versions and rollout or recovery instructions. Preserve history so later reviewers can connect evidence to the correct release.'],
      ['Repeat evidence with a reason', '**Regression testing** checks whether behaviour that worked before a change still works.\n\nFor revised queued wording, rerun the outage-use validation scenario and check the displayed states. For a revised retry policy, repeat the relevant paired recovery cases and review whether normal timing and queue capacity are affected.\n\nPrior evidence can remain applicable if the team records why the tested behaviour, conditions and dependencies remain equivalent.'],
    ],
    examples: [{
      title: 'Assess a change to the retry window',
      text: 'The kiosk used to stop automatic replay after 12 h. A proposal extends that to 36 h while the catalogue recognises an event for 24 h from its first successful posting. In a lost-reply case, automatic replay at 36 h can exceed recognition by 12 h. Agree a compatible window or route older events for reconciliation. Record R3 and recovery tests among the affected items.',
    }],
    practice: [
      ['Which evidence should travel with the installation of a revised queue implementation?', 'Link the approved versions and configuration to the affected requirements, updated procedures, outage and replay results, anomalies and release decision. Record versions actually installed and what to do if deployment must be reversed.'],
      ['Does a new receipt layout automatically invalidate the test that the queue holds 120 durable records?', 'Review dependencies first. A layout change might leave the queue behaviour equivalent. Revisit presentation and validation evidence directly, and record why queue capacity evidence remains applicable if the relevant implementation, environment and procedure still match.'],
    ],
    sources: [nasa(6, '§§6.2 and 6.5–6.6, pp. 130–135, 143–155')],
  }),
  lesson({
    id: 'operations-retirement',
    figureAfter: 'Sustain the outcome over time', conceptFigures: { 'Hand over a supported service': 'handover', 'Retire the service with an exit condition': 'final-batch' },
    title: 'Operations, sustainment and retirement',
    summary: 'Plan the handover to operators, detect declining service and close out the system responsibly.',
    outcome: 'Set conditions for handover and retirement and identify the evidence each decision needs.',
    minutes: 12,
    prerequisites: ['configuration-change'],
    intuition: 'The station is ready for a limited launch. The branch still needs staff procedures, support coverage and a plan for the books that may be left queued when the last station is removed.',
    concepts: [
      ['Hand over a supported service', '**Transition** transfers responsibility for a realised service to its operators. **Commissioning** puts it into use and confirms readiness in the installed setting.\n\nAgree the approved release, known issues, open risks, training, maintenance, support owners and fallback procedures.\n\nAt Alder, operators practise identifying pending returns and reconciling them with the catalogue. The operations lead reviews trial evidence and decides whether to begin a limited rollout.'],
      ['Sustain the outcome over time', '**Sustainment** keeps the service fit for use through maintenance, support and controlled improvement.\n\nMonitor signals such as oldest queued-event age, unresolved custody records, unplanned closures and patron feedback. Each signal needs a source, action and accountable owner.\n\nIf the catalogue changes its **schema**, the agreed layout of its records, use configuration and change control and repeat affected checks before updating stations.'],
      ['Retire the service with an exit condition', '**Retirement** means taking a service out of use and finishing the work it still owes to its users. Plan the end state during design.\n\nAt Alder, publish the replacement return route, close intake, reconcile each accepted return or transfer named exceptions, and remove the station’s catalogue access.\n\nHandle records under the library’s approved retention and disposal rules and document equipment transfer or disposal. The branch and catalogue owners jointly confirm handover of any remaining work.'],
    ],
    examples: [{
      title: 'Reconcile the final batch',
      text: 'The final log lists 40 accepted return events. Staff can match 38 to posted records, and two exceptions are each assigned to an owner with the book in custody. The accounting total is 38 + 2 = 40. A retirement gate that permits owned exceptions can accept the handover once the two owners acknowledge their tasks. A gate requiring all events posted remains open.',
    }],
    practice: [
      ['The catalogue dashboard shows zero queued events after the station is disconnected. What record should the retirement team reconcile?', 'Reconcile the station’s list of accepted events and physical custody records to posted records or authorised open exceptions. The empty catalogue queue does not show whether events remained local to the disconnected station.'],
      ['A scheduled closure and an unexpected closure each last 2 h. What should the operations record preserve?', 'Preserve the cause, timing, impact on patrons, notices and fallback availability for each event. The equal duration is useful for tallying time. The causes support different actions and should remain distinguishable.'],
    ],
    sources: [
      nasa(3, '§§3.8–3.9, pp. 31–33'),
      nasa(5, '§5.5, pp. 106–112'),
      sebok('Operation_of_the_System', 'System Operation'),
      sebok('System_Disposal_and_Retirement', 'System Disposal and Retirement'),
    ],
  }),
];
