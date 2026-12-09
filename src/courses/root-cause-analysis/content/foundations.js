import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { asq, doe, sre } from './sources.js';

export const framing = [
  reading('from-symptom-to-question', 'Turn a symptom into an investigation', 'Use a difference between an expected and observed outcome to define the work.', [
    ['Start with the output that surprised you', 'The Cedar water report displayed 23 for two stations. Repeated readings are possible. The surprising result is that a station input and its report disagree. Compare the two before choosing an explanation.'],
    ['Follow the evidence across a boundary', 'A record can change between the sensor export and the public report. An investigation follows that passage and seeks a reproducible difference. Each additional system joins the boundary when its behavior could alter the result.'],
    ['Arrange the work around decisions', 'First establish the discrepancy and preserve what happened. Then compare accounts of how it arose. The final decision will use evidence about a proposed change and its effect.'],
  ]),
  practice({
    id: 'define-the-discrepancy', title: 'Define the discrepancy and affected population', minutes: 19,
    prerequisites: ['from-symptom-to-question'], illustration: true,
    summary: 'Specify the expected result, observed result, conditions, impact and unresolved scope.',
    concepts: [
      ['Anchor the expectation', 'Record the requirement, reliable reference or prior behavior that defines the expectation. Include its version and conditions. A real improvement may make the previous baseline obsolete. An independently checked input can provide a stronger expectation than a historical mean.'],
      ['Specifically bound the affected records', 'Capture the entity, version, time range and unit. Use a comparable unaffected case to narrow the boundary. Distinguish confirmed affected, examined and unaffected, and still unknown. An impact estimate needs the denominator and its selection rule.'],
      ['Use language you could test', 'Replace a label such as data pipeline defect with two observable statements and request a comparison. Track which component produced each observation. If changing the suspected component cannot affect the discrepancy, the investigation question needs revision.'],
    ],
    examples: [['Frame the Cedar output', 'For the 09:00 daily report on fixture version 4, station B’s accepted input is 31 µg/L, but the published station B row is 23 µg/L. Station A matches its 23 µg/L input. Two station rows have been checked. Earlier days and other runs are unexamined.']],
    questions: [['What makes “the parser failed” a poor first discrepancy statement?', 'It commits to a particular mechanism before showing a testable difference. The source input and report output define the discrepancy independently.'], ['A sample of 50 reports includes 3 wrong values, all from runs selected by an alarm. How should impact be stated?', 'Three of 50 investigated alarm-selected reports differ. Explain that the selection limits extrapolation to reports without alarms.']],
    knowledgeCheck: checks.frame,
    sources: [doe('§§4 and 5.1 · Data collection and problem definition, pp. 4–5 and 8', 4), asq('Problem solving', 'problem-solving')],
  }),
  practice({
    id: 'contain-and-preserve', title: 'Contain impact and preserve evidence', minutes: 17,
    prerequisites: ['define-the-discrepancy'],
    summary: 'Separate immediate operational response from diagnosis and keep enough context to reconstruct the incident.',
    concepts: [
      ['Name the immediate objective', 'An interim response can protect the next decision by warning users or withholding affected outputs. Identify which decision and population the action protects, who authorizes it, and how normal service will resume. Continuing to observe a discrepancy has a cost whenever others act on the result.'],
      ['Preserve evidence that recovery could erase', 'A restart may clear a cache and change the result. Subject to operating and privacy rules, preserve relevant state, version and records before modifying the environment. Record any evidence lost during urgent recovery. Take a reproducible copy for experiments and keep original observations distinct from derived extracts.'],
      ['Update the boundary as evidence improves', 'A provisional decision can change as affected runs are confirmed. Track the reason and time of each boundary change. Keep answers to three questions separate in the record: Which output is in doubt? Which users need an update? Which observation would narrow the investigation next?'],
    ],
    examples: [['Preserve the comparison during recovery', 'The team suspends publishing the disputed Cedar report, retains the accepted inputs and version manifest, and reruns the known version on a copy. A temporary corrected export reinstates the service. The preserved output lets the team reproduce the defect independently.']],
    questions: [['When should an investigator record that no state snapshot was taken?', 'Record it as soon as the gap is identified, together with the recovery action, time and consequence for the causal claims.'], ['Would restoring an earlier version identify which of two simultaneous changes mattered?', 'A successful rollback links restoration to the changed bundle under those conditions. Separate comparisons are needed to distinguish the two changes.']],
    sources: [doe('§4 · Data collection, pp. 4–5', 4), doe('§6 · Corrective action, pp. 14–15', 14), sre],
  }),
];

export const evidence = [
  reading('what-the-record-can-show', 'Ask what each record establishes', 'Inspect observations and the uncertainty around their source and order.', [
    ['A timeline starts with particular records', 'A report writer logs what it tried to publish. A reader detects what it received. Both can report accurately while describing different points in the same process.'],
    ['Clocks add a second uncertainty', 'Two controllers might disagree about when a request started. An accurate-looking timestamp preserves its number of digits even when the underlying clock is displaced.'],
    ['Use bounded comparisons', 'Record the uncertainty and compare cases drawn from the same conditions. The next lessons turn provenance, time intervals and matched baselines into checks you can repeat.'],
  ], ['define-the-discrepancy']),
  practice({
    id: 'preserve-evidence', title: 'Record provenance and missing observations', minutes: 18,
    prerequisites: ['what-the-record-can-show'],
    summary: 'Build a ledger that distinguishes source evidence, derived observations, inferences and missing information.',
    concepts: [
      ['Record where the observation came from', 'Capture a record identifier, acquisition time, producer, software or calibration version, selection rule and versioned artifact reference. Include the request or entity identifier that lets another investigator join records. Keep a copy of the filter or query used to create any excerpt.'],
      ['Separate recorded events from inferred ones', 'Code can log a prepared status before the write commits. An alert log may record the detector time instead of the fault time. Describe which event instrumentation actually covers. Then make the inferential step explicit and give a corroborating observation if available.'],
      ['Evaluate a missing observation against coverage', 'Absence from logs can be informative only when the relevant producer was active, covered the event and retained the record. Sampling, overwrites, retries and filters create missingness. State how each missing item constrains alternatives and what witness could recover it.'],
    ],
    examples: [['Distinguish three Cedar observations', 'Input manifest C14 gives the two accepted source readings. Worker record W27 reports a cache hit and names a date, with no station field. An archived report artifact shows B’s 23 µg/L. The cache hit gives a lead. A trace with key and value provenance is needed to link it to that row.']],
    questions: [['A run’s publish log is absent while collection was disabled. What does its absence establish?', 'It establishes a gap in available evidence. Check an independent sink receipt or read-back before asserting the publication was absent.'], ['What would let another engineer reproduce a report excerpt?', 'Preserve the artifact version, entity and time filters, tool or query, and units, and retain the immutable source reference.']],
    sources: [doe('§4 · Data collection, pp. 4–5', 4), sre],
  }),
  practice({
    id: 'bound-event-order', title: 'Order events with uncertain clocks', minutes: 21,
    prerequisites: ['preserve-evidence'],
    summary: 'Use interval bounds to separate known event order from possible order.',
    lab: 'event-timeline',
    labPrompt: 'Start at an error bound of 4 s. Inspect where ingress and worker intervals overlap. Move to 1 s and then 2 s. Explain the order in all three cases, including endpoints.',
    labModelNote: 'Each event can occur anywhere within its own stated clock bound. The lab applies the same bound size to each clock, with no joint offset constraint.',
    concepts: [
      ['Assign each record an interval', String.raw`A recorded time \(t\) with a clock error no larger than \(b\) gives \([t-b,t+b]\) at that timestamp’s resolution. Timing precision and offset accuracy are separate inputs. A missing bound leaves the timeline uncertain unless another reliable ordering witness is available.`],
      ['Compare the nearest interval endpoints', 'If the latest possible time of A precedes the earliest possible time of B, A happened first. Every feasible A then falls before every feasible B. When the endpoints meet, choosing the shared endpoint for both clocks gives a concrete simultaneous witness. A within-clock sequence number or a trustworthy request-to-response relation can add information that independent intervals lack.'],
      ['Order is one test of a causal account', 'A causal input must precede the resulting effect in the process under study. Two preceding alerts may share an upstream change, and a measured time can describe observation rather than onset. Record mechanism evidence before promoting an ordered pair to a causal link.'],
    ],
    examples: [['Order independently clocked ingress and worker records', 'The ingress timestamp is 12 s and the worker timestamp is 16 s. At ±4 s the intervals are [8,16] and [12,20]. Each ordering and simultaneous occurrence are possible. At ±1 s the intervals are [11,13] and [15,17], so ingress occurred first.']],
    questions: [['At ±2 s, what can you assert about the same pair?', 'Ingress cannot be later, because its latest possible time and the worker’s earliest possible time are both 14 s. Strict precedence remains unverified.'], ['What new evidence would let you tighten the ordering without recalibrating the clocks?', 'Look for a shared message identifier and a verified send–receive relationship or a trustworthy sequence from one monotonic source.']],
    knowledgeCheck: checks.clock,
    equationNotation: { t: 'Reported event time on the study’s reference scale.', b: 'Nonnegative bound on the timing error.' },
    sources: [doe('§5.2.1 · Events and causal factors, p. 9', 9)],
  }),
  practice({
    id: 'compare-with-a-baseline', title: 'Choose a baseline that can answer the question', minutes: 21,
    prerequisites: ['bound-event-order'],
    summary: 'Match conditions and compare expected outcomes with observed changes.',
    concepts: [
      ['Specify the comparison question first', 'A similar healthy run makes a useful contrast when it holds fixed inputs relevant to the mechanism. To test whether a release caused a difference, compare the old and new versions on the same fixture, configuration and execution conditions where possible. To establish impact, compare affected and unaffected cohorts defined without looking for only convenient outcomes.'],
      ['Write down coupled changes', 'New data, configuration, code, hardware and observation can all change in one deployment. Assemble a change ledger and choose a comparison that separates plausible effects. If production load cannot be held fixed, record the limitation and seek a repeatable smaller case.'],
      ['Compare across the operating range', 'A passing test on station A is a useful negative control, but a single station cannot reveal interference between stations. Include a case which should differ under the proposed mechanism, then add a control which should remain stable. Keep the denominator from both cases.'],
    ],
    examples: [['Detect a batch-specific discrepancy', 'Run the old and new report writers with both stations in the same execution. Running one station at a time has no competition for a shared key and can pass under both versions. Keep the order and input values constant before repeating with a reversed order.']],
    questions: [['A night shift comparison also changed software version and workload. What can you conclude?', 'The combined conditions coincide with a different outcome. Collect a fixed-workload comparison or separate cohorts before attributing the difference to software.'], ['What makes an unaffected station a useful control in the Cedar case?', 'It shares the report generation and fixture, but its position means the cache may still store its own reading. That predicted asymmetry tests a specific mechanism.']],
    sources: [doe('§5.2.2 and Appendix E · Change analysis, p. 13', 13), asq('Problem solving', 'problem-solving')],
  }),
];
