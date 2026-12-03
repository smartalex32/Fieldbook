function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

const lessonQuestions = [
  question('authority', 'digital-engineering', 'A released manual and a design report show different deadlines. What should resolve the difference?',
    ['The file with the later modification time', 'The designated requirements source and relevant release', 'The number that appears more often'],
    1, 'Authority and applicability come from ownership and release context. File timestamps and repeated values do not establish approval.'),
  question('scope', 'model-abstraction', 'Which detail is essential when estimating the wait from a crossing to the next sample?',
    ['The sampling schedule', 'The enclosure dimensions', 'The station label typeface'],
    0, 'Sampling determines the waiting time. The other details serve different decisions.'),
  question('boundary', 'system-context', 'For the ST-01 boundary, where does the durable acknowledgement originate?',
    ['The modem inside ST-01', 'The level sensor inside ST-01', 'The external operations service'],
    2, 'The service owns durable persistence and sends the acknowledgement back over IF-02.'),
  question('meaning', 'requirements-and-traceability', 'A design element satisfies R-17 in the model. What does this relationship record?',
    ['A planned claim about how the design meets the requirement', 'The observed time of the latest verification run', 'The decision that all operator needs are met'],
    0, 'Satisfy states a design claim. A verification case and its executed result carry other information.'),
  question('usage', 'sysml-versions', 'In the v2 declaration part controller : Controller, what is controller?',
    ['A language profile', 'A part role using the Controller definition', 'A serial number identifying an installed unit'],
    1, 'The usage declares a role in context and refers to the definition for its type.'),
  question('contract', 'structure-and-interfaces', 'What information must be added to a line from the controller to the service to support duplicate handling?',
    ['A thicker stroke', 'An extra containment relationship', 'Stable record identity and sender/receiver obligations'],
    2, 'The design relies on a stable identity and a service rule to acknowledge repeats without duplicate persistence.'),
  question('flow', 'functions-and-activities', 'Which relation best describes a timestamped observation moving from Acquire to Qualify?',
    ['An object flow', 'A state transition guard', 'A composition relation'],
    0, 'Object flows carry data between actions. A control flow communicates ordering without identifying that observation.'),
  question('guard', 'state-machines', 'The station awaits M-1 and receives acknowledgement M-2. What happens?',
    ['It clears M-1', 'It keeps M-1 pending', 'It creates a pending M-2'],
    1, 'The matching-ID guard prevents the clear effect.'),
  question('view', 'sequence-and-viewpoints', 'Which artifact sets conventions for exposing receipt timing to operations staff?',
    ['A controller part definition', 'The operations sequence for one report', 'The operations viewpoint'],
    2, 'The viewpoint sets conventions for addressing the concern. The sequence can appear in a view applying those conventions.'),
  question('budget', 'constraints-and-budgets', 'With 6 J per cycle, 20 s sampling and 0.80 W idle power, what is average draw?',
    ['1.10 W', '0.30 W', '1.20 W'],
    0, 'The cycle adds 6 J / 20 s = 0.30 W above the 0.80 W idle draw.'),
  question('screen', 'trade-studies', 'At a 20 s deadline and 6 J per cycle, what does a 15 s period achieve?',
    ['It passes both timing and power', 'It passes timing and fails power', 'It passes power and fails timing'],
    1, 'The nominal bound is 20 s and the nominal draw is 1.20 W, above the 1.15 W budget.'),
  question('sync', 'digital-thread-and-twins', 'Which information lets an operator judge a twin value that may be stale?',
    ['The drawing scale', 'The count of linked design documents', 'The source observation time and the applicable freshness rule'],
    2, 'A freshness decision depends on the source timestamp and the age allowed for the intended use.'),
  question('exchange', 'model-exchange', 'An export displays a period of 15 with its unit omitted. How should a release importer handle it?',
    ['Report the missing unit as a contract error', 'Treat it as milliseconds', 'Treat it as seconds because the value looks familiar'],
    0, 'The contract requires the unit. Guessing can lead to a thousandfold configuration error.'),
  question('claim', 'verification-and-validation', 'Which evidence directly addresses whether operators can interpret a station report in time?',
    ['A firmware unit test for conversion', 'An operator exercise under representative operating conditions', 'A syntax check of the system model'],
    1, 'An operator exercise addresses intended use. The other checks concern specific implementations or model form.'),
  question('change', 'adoption-and-change', 'A changed period has a recorded dependency on power analysis. What conclusion follows?',
    ['Power is already known to pass', 'Every power artifact must be rewritten', 'The power owner should review whether the analysis or evidence needs updating'],
    2, 'An impact edge requests review. The owner determines the required disposition.'),
];

export const lessonChecks = Object.fromEntries(lessonQuestions.map(item => [
  item.lessonId,
  { id: item.lessonId + '-check', title: 'Check your understanding', questions: [item] },
]));

export const workingCheck = {
  id: 'working-with-models-assessment',
  title: 'Review a station model proposal',
  description: 'Check how to choose an authority and scope a model for a decision.',
  questions: [
    question('manual', 'digital-engineering', 'How can a PDF manual coexist with a model-led release?',
      ['It may show a versioned, attributable view of approved information', 'Every manual number must independently govern the design', 'The manual and model need separate approval criteria for the same value'],
      0, 'A released document remains useful when its relationship to authoritative information is explicit.'),
    question('fidelity', 'model-abstraction', 'Transmission variability could reverse a decision between two nearly tied periods. What refinement best serves the decision?',
      ['More detail in the rain gauge drawing', 'A better estimate of downstream delay under the intended conditions', 'A full map of unrelated municipal assets'],
      1, 'Refine the uncertainty capable of changing the comparison.'),
  ],
};

export const intentCheck = {
  id: 'design-intent-assessment',
  title: 'Check boundary and trace intent',
  questions: [
    question('scope', 'system-context', 'The operations service is moved inside the scope of a wider municipal system. What happens to IF-02?',
      ['It has no endpoints', 'It stops needing a contract', 'It becomes an internal interface of that wider system'],
      2, 'The same exchange has a different classification under the enlarged boundary.'),
    question('criterion', 'requirements-and-traceability', 'Which timing measurement addresses nominal R-17?',
      ['Physical qualifying crossing to matching acknowledgement of durable storage', 'Controller send to packet arrival', 'Last calibration to the next sample'],
      0, 'R-17 includes sampling wait, processing, durable storage and acknowledgement.'),
  ],
};

export const architectureCheck = {
  id: 'station-architecture-assessment',
  title: 'Reconcile the station views',
  questions: [
    question('allocation', 'functions-and-activities', 'Which change records that the controller qualifies crossings?',
      ['Nest the controller definition under a timestep value', 'Allocate Qualify crossing to the controller role', 'Change the multiplier on the power budget'],
      1, 'Allocation ties the action to the responsible part.'),
    question('persist', 'sequence-and-viewpoints', 'A sequence puts acknowledgement before durable storage. Which evidence exposes the inconsistency most directly?',
      ['The controller serial number', 'The package name', 'The IF-02 acknowledgement contract'],
      2, 'The contract specifies when the service may acknowledge.'),
    question('migration', 'sysml-versions', 'When migrating the structural model, what should the reviewer check beyond diagram appearance?',
      ['Part types and roles, units and typed relationships', 'Only the diagram dimensions', 'Only the original export file name'],
      0, 'Review the model facts that downstream users depend on.'),
  ],
};

export const analysisCheck = {
  id: 'analysis-and-decisions-assessment',
  title: 'Screen a timeliness proposal',
  questions: [
    question('latency', 'constraints-and-budgets', 'The revised downstream bound is 6 s and the period remains 15 s. What is the latency bound?',
      ['15 s', '20 s', '21 s'],
      2, 'The crossing can wait up to one period plus 6 s downstream, so the 20 s proposal fails this bound.'),
    question('recommend', 'trade-studies', 'With 3 J per cycle, both 10 s and 15 s pass all stated constraints. Which has lower modelled draw?',
      ['10 s', '15 s', 'Both are the same'],
      1, 'The same extra energy is spent less often at 15 s. The choice still depends on timing margin and other criteria.'),
  ],
};

export const lifecycleCheck = {
  id: 'lifecycle-information-assessment',
  title: 'Review lifecycle information handoffs',
  questions: [
    question('installed', 'digital-thread-and-twins', 'Where should the team look for the version actually installed at ST-01?',
      ['The deployment or maintenance record for that installed unit', 'The requirement draft', 'The latest model branch regardless of deployment'],
      0, 'The deployment or maintenance authority relates a physical unit to the configuration put in service.'),
    question('versions', 'model-exchange', 'What combination identifies which period fed a release build?',
      ['The period display name alone', 'The diagram file path and current date', 'The source project, commit, element ID and relevant mapping revision'],
      2, 'These identifiers locate the exact value and the transformation used to generate the build input.'),
  ],
};

export const changeCheck = {
  id: 'evidence-and-change-assessment',
  title: 'Decide what must be reviewed again',
  questions: [
    question('use', 'verification-and-validation', 'A 19 s bench run meets the 20 s criterion on candidate B-15. What else must be reviewed before release?',
      ['Only the name of the report', 'Coverage, uncertainty, power and the evidence for intended use', 'Only the score on the lesson check'],
      1, 'One aligned nominal timing result supports a limited claim. Other acceptance and use questions remain.'),
    question('pilot', 'adoption-and-change', 'Which outcome best tests whether the pilot improved change review?',
      ['Reviewers locate affected owners and stale evidence sooner on a comparable change', 'The repository has more view files', 'The team uses a common colour scheme for diagrams'],
      0, 'Finding the right owners and evidence sooner directly serves the purpose of the pilot.'),
  ],
};

export const capstone = {
  id: 'station-deadline-change',
  title: 'Review the ST-01 deadline change',
  description: 'The scored questions check selected interpretation and calculation skills. Use the project criteria to review your change package separately.',
  task: 'The operator proposes changing R-17 from 35 s to 20 s. Prepare a concise change package for the station review board.\n\n1. State the intent, system boundary, conditions and measurable criterion. Retain baseline A and identify your candidate by sample period, cycle energy, build and configuration revision.\n2. Sketch a structure view and a recovery sequence in which the acknowledgement is lost when the link drops, then the station reconnects. Trace the proposal through P-03, IF-02, the power and timing analyses, VC-17 and RUN-17A. Explain and assign each impact disposition.\n3. Screen 6 J and 3 J cycles at 10 s, 15 s and 30 s. State your recommendation, assumptions and the consequence of a 6 s downstream bound.\n4. Specify the software exchange and evidence needed before release, including how to recognise the deployed version and handle an unsuccessful rollout. Explain whether RUN-17B applies to your candidate.',
  criteria: [
    'R-17 names the qualifying crossing, end event, conditions and new limit. Baseline A and the candidate have comparable, specific identities.',
    'Both sketches agree on roles, stable record identity and acknowledgement after durable storage.',
    'The trace chain identifies owners and separates review, design claims, planned cases and results. Prior evidence receives a justified disposition.',
    'Calculations use seconds, joules and watts. Hard constraints precede ranking and the revised downstream bound receives a sensitivity check.',
    'The recommendation identifies the pinned exchange, timing coverage and uncertainty, average-power verification, operator validation, deployment record and rollback criteria.',
  ],
  questions: [
    question('contract', 'structure-and-interfaces', 'Which IF-02 behaviour preserves records through a lost acknowledgement?',
      ['Set a new ID on each retry', 'Resend with the original ID and acknowledge again after checking durable storage', 'Clear the record when the modem starts sending'],
      1, 'The stable identity lets the service deduplicate and lets the controller match the reply.'),
    question('trade', 'trade-studies', 'What can you conclude about a 15 s period and 3 J under the proposed deadline?',
      ['Both nominal limits pass, with zero timing margin', 'Power is 1.20 W', 'Timing has 5 s margin'],
      0, 'The 20 s bound exactly matches the deadline and modelled power is 1.00 W.'),
    question('evidence', 'verification-and-validation', 'How should the board use RUN-17A for candidate B?',
      ['Approve B because A passed', 'Delete A’s run so it cannot be misread', 'Keep it pinned to A and require evidence for B'],
      2, 'A’s historical result remains traceable while B needs evidence scoped to its own configuration and criterion.'),
    question('release', 'adoption-and-change', 'What should identify the installed candidate after an approved rollout?',
      ['The requirements proposal alone', 'The installation record linking unit identity and deployed versions', 'The mutable name of the default branch'],
      1, 'The deployment record connects the physical unit to the delivered software and configuration.'),
  ],
};
