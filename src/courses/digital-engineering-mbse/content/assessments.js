function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

const lessonQuestions = [
  question('authority', 'digital-engineering', 'A released manual and a design report show different deadlines. What should resolve the difference?',
    ['The file with the later modification time', 'The designated requirements source and relevant release', 'The number that appears more often'],
    1, 'Authority and applicability come from ownership and release context. File timestamps and repeated values do not establish approval.'),
  question('scope', 'model-abstraction', 'Which detail is essential when estimating the wait from a crossing to the next sample?',
    ['The sampling schedule', 'The level sensor tolerance', 'The modem transmission time'],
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
    ['Message size and link bandwidth', 'Firmware version and modem type', 'Record identity and receipt rules'],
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
    ['The dashboard refresh time and report period', 'The installed build and its release timestamp', 'The observation timestamp and allowed age'],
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
      ['It presents the values from an identified approved version', 'It presents current design values from the working branch', 'It approves its values independently of the system model'],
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
      ['Qualifying crossing to matching storage acknowledgement', 'Controller send to matching storage acknowledgement', 'First qualifying sample to matching storage acknowledgement'],
      0, 'R-17 includes sampling wait, processing, durable storage and acknowledgement.'),
  ],
};

export const architectureCheck = {
  id: 'station-architecture-assessment',
  title: 'Reconcile the station views',
  questions: [
    question('allocation', 'functions-and-activities', 'Which change records that the controller qualifies crossings?',
      ['Type the observation with a crossing flag', 'Allocate Qualify crossing to the controller role', 'Put the controller and sensor in one package'],
      1, 'Allocation ties the action to the responsible part.'),
    question('persist', 'sequence-and-viewpoints', 'A sequence puts acknowledgement before durable storage. Which evidence exposes the inconsistency most directly?',
      ['The nominal throughput budget', 'The interface media type', 'The acknowledgement contract'],
      2, 'The contract specifies when the service may acknowledge.'),
    question('migration', 'sysml-versions', 'When migrating the structural model, what should the reviewer check beyond diagram appearance?',
      ['Part roles, units and typed links match', 'Names and visible connectors match', 'Import succeeds and element counts match'],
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
    question('coverage', 'trade-studies', 'The 15 s and 3 J design barely passes nominal R-17. Which evidence best supports VC-17 before recommending it?',
      ['Integrated time from a just-missed sample crossing to durable acknowledgement', 'Average modem send time at the nominal reporting cadence', 'Recomputed power draw with the controller at its idle setting'],
      0, 'VC-17 measures the requirement start and end. A crossing just after a tick helps exercise the largest sampling wait.'),
    question('recommend', 'trade-studies', 'With 3 J per cycle, both 10 s and 15 s pass all stated constraints. Which has lower modelled draw?',
      ['10 s', '15 s', 'Both are the same'],
      1, 'The same extra energy is spent less often at 15 s. The choice still depends on timing margin and other criteria.'),
  ],
};

export const lifecycleCheck = {
  id: 'lifecycle-information-assessment',
  title: 'Review lifecycle information handoffs',
  questions: [
    question('capabilities', 'digital-thread-and-twins', 'How should the team classify an outage replay, a requirement-to-build link and a state record synchronised with installed ST-01?',
      ['Twin, simulation and verification case', 'Simulation, digital thread link and twin update', 'Model exchange, verification result and simulation'],
      1, 'The replay runs rules, the thread links lifecycle records, and the twin update reflects an identified station.'),
    question('installed', 'digital-thread-and-twins', 'Where should the team look for the version actually installed at ST-01?',
      ['The deployment or maintenance record for that installed unit', 'The requirement draft', 'The latest model branch regardless of deployment'],
      0, 'The deployment or maintenance authority relates a physical unit to the configuration put in service.'),
    question('versions', 'model-exchange', 'What combination identifies which period fed a release build?',
      ['Element label, active model branch and build date', 'Model path, export format and display unit', 'Source project, commit, element ID and mapping revision'],
      2, 'These identifiers locate the exact value and the transformation used to generate the build input.'),
  ],
};

export const changeCheck = {
  id: 'evidence-and-change-assessment',
  title: 'Decide what must be reviewed again',
  questions: [
    question('use', 'verification-and-validation', 'A 19 s bench run meets the 20 s criterion on candidate B-15. What else must be reviewed before release?',
      ['Simulation repeatability and the timing result alone', 'Timing coverage, uncertainty, power and operator use', 'Timing margin and historical approval of baseline A'],
      1, 'One aligned nominal timing result supports a limited claim. Other acceptance and use questions remain.'),
    question('pilot', 'adoption-and-change', 'Which outcome best tests whether the pilot improved change review?',
      ['Reviewers locate affected owners and stale evidence sooner', 'Authors produce more views for the same number of components', 'The repository stores all diagrams in one format'],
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
    'The exchange record names the source model revision, mapping and generated configuration.',
    'The verification plan covers timing and its uncertainty separately from average power.',
    'The validation plan identifies an operator exercise and what it must demonstrate.',
    'The release decision names the installed version and the conditions for recovery.',
  ],
  questions: [
    question('authority-and-scope', 'digital-engineering', 'A draft dashboard says 20 s is approved and a timing model assumes a clear link. What should the board review first?',
      ['The dashboard timestamp and how often the model runs', 'The approved requirement version and the model’s intended use', 'The installed firmware name and last field observation'],
      1, 'The designated source gives the approved deadline. The stated use and assumptions determine what the screening model can support.'),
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
