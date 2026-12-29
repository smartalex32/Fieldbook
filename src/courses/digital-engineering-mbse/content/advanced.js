import { dodi, mit, nasa, sysml2 } from './sources.js';

export const lifecycleInformation = [
  {
    id: 'digital-thread-and-twins',
    figureAfter: 'From design baseline to station in service', conceptFigures: { 'Authority can be distributed': 'who-owns-which', 'A twin represents a real counterpart': 'twin-and-simulation' },
    title: 'Digital thread, twins and authority',
    summary: 'Distinguish linked lifecycle information, simulation and a synchronised representation of an installed station.',
    outcome: 'Choose which artifacts to link or synchronise and name an authority for each.',
    minutes: 14,
    prerequisites: ['trade-studies', 'sequence-and-viewpoints'],
    intuition: 'When a boiler fails, the repairer wants to know which model was fitted, what was changed since and what the gauge says now. Those answers often sit in different places. A service ticket reports that ST-01 is slow. The team needs the installed configuration, the most recent observed state and a way to rehearse an outage.',
    concepts: [
      {
        title: 'From design baseline to station in service',
        text: 'A digital thread links records from different stages of a system’s life, so you can follow the same requirement or part from design to operation. For ST-01 the thread links R-17 to the controller parameter, firmware build, installation record and run result.\n\nA baseline is an approved snapshot or set of referenced versions used for comparison or release. Keep as-designed, as-built and as-maintained configurations distinguishable.\n\nAn operations ticket can then identify which installed controller and release were in service at the time of a report.',
      },
      {
        title: 'Authority can be distributed',
        text: 'An authoritative source is the record designated to govern a stated type of information.\n\nThe requirements register owns approved deadlines. The design model owns allocated parameters. The deployment record owns which version was installed.\n\nA federated model brings together references or mapped data from several sources. Record stable IDs, source versions, owners and provenance, the history of where a value came from and how it changed.\n\nUse explicit access and conflict resolution rules. A cached dashboard may be useful while an approved source governs changes.',
      },
      {
        title: 'A twin represents a real counterpart',
        text: 'The National Institute of Standards and Technology (NIST) describes digital twins as electronic representations of real-world entities. For the station exercise, we add a synchronisation criterion to this broad description.\n\nThe twin represents a named installed unit and has a defined process for synchronising relevant state with that unit. Specify station identity, tracked variables, update cadence, timestamps, data quality and stale-state handling.\n\nLetting the twin control the real station is an optional design choice.\n\nA simulation executes model rules for a scenario and may be entirely disconnected. A twin can include simulation, but the design-period timing sweep and a dashboard fed by cached results answer different questions.',
      },
    ],
    examples: [{
      title: 'Classify the station capabilities',
      text: '| Capability | Station example |\n| --- | --- |\n| Model-based systems engineering | Model the station boundary, link R-17 to the delivery design and allocate sampling to the controller. |\n| Digital engineering | Govern and connect the approved requirement, model, firmware build, verification report and maintenance record across their lifecycles. The digital thread carries the links and revisions. |\n| Simulation | Replay a synthetic outage against delivery rules to explore what happens to pending records. |\n| Digital twin | Synchronise the observed state of installed ST-01 to a representation and mark stale observations for the operator. |',
    }, {
      title: 'Handle stale state',
      text: 'The installed station’s state entry shows 10:00 Coordinated Universal Time (UTC) and a quality flag. At 10:06 the operations display needs to know whether that age exceeds the purpose-specific freshness limit. If the local limit is 5 minutes, flag the representation as stale and retain the source timestamp so the operator can interpret it. Check that maintenance records still identify the hardware that sent the reading.',
    }],
    questions: [
      { prompt: 'Is a synthetic outage simulation a twin of ST-01?', answer: 'It is a simulation of chosen delivery rules. For the course’s twin use, identify a particular installed counterpart and define how its observed state updates the representation.' },
      { prompt: 'The requirements export disagrees with the deployment record about the sampling period. Where do you check?', answer: 'Use the requirements or design authority for what should be used, and the deployment authority and configuration readback for what is running. Record and investigate the discrepancy before treating these records as interchangeable.' },
    ],
    takeaways: 'Treat lifecycle traceability, model execution and synchronisation as distinct capabilities with explicit owners.',
    sources: [
      dodi('§§3.1–3.2 and 3.5, models and authoritative data'),
      { label: 'NIST IR 8356 (final), §§2–3 and 9 · Digital twins, simulation and trust', url: 'https://csrc.nist.gov/pubs/ir/8356/final' },
    ],
  },
  {
    id: 'model-exchange',
    figureAfter: 'Follow a period out and back', conceptFigures: { 'Keep version and element identity distinct': 'same-element-two-versions', 'Check semantics in the receiving tool': 'fifteen-of-what', 'Test representative exchange failures': 'swapped-ends' }, lab: 'unit-exchange',
    labPrompt: 'The model sends a bare 15 and the importer assumes milliseconds. See how far the firmware ends up from the model. Then make the importer use the unit it is given, and send 15 without a unit, 15 s and 15000 ms in turn.',
    labModelNote: 'One value and one conversion. A real exchange also has to carry names, versions and links.',
    title: 'Integrate and exchange models',
    summary: 'Pass model information to software and analysis with versioned contracts and semantic checks.',
    outcome: 'Design a model exchange test that checks identities, values, units and relationships.',
    minutes: 14,
    prerequisites: ['digital-thread-and-twins', 'sysml-versions'],
    intuition: 'Firmware receives a value of 15 from the model. If the importer uses milliseconds and the model uses seconds, a valid number can become a thousandfold error.',
    concepts: [
      {
        title: 'Follow a period out and back',
        text: 'Candidate B changes P-03 from 30 s to 15 s. Export four things together: (P-03, revision B, 15, s). The firmware consumes (P-03, revision B, 15000, ms).\n\nA readback converts 15000 ms back to 15 s and checks the same P-03 and revision B. The setting survives the round trip because the test compares both the converted value and its identity.\n\nA report serves human review, while a versioned parameter table can feed a build. Pin the source revision and mapping for release.',
        details: 'SysML v2 references KerML interchange. A .kpar package can contain model files, project metadata and dependency references. A linked service can supply model data on demand. The OMG Systems Modeling API and Services v1.0 defines platform-independent services, plus REST over HTTP and OSLC models. Check which services a provider supports.',
      },
      {
        title: 'Keep version and element identity distinct',
        text: 'A version identifies which state of the project you used. An element ID lets a client track a record across versions. Record project, commit, element ID and units, along with any schema or library version needed to interpret the data.',
      },
      {
        title: 'Check semantics in the receiving tool',
        text: 'An exchange contract tells both tools how to read the same model data.\n\nAgree how identifiers map, which kinds of element and units are allowed, which way each link points, and which libraries are required. Say which source governs a value, how to handle errors, and who can change the mapping.\n\nA pipeline can export P-03 from a pinned model revision, validate it as positive seconds, and compile it into the controller configuration. Have the build record both the source model and generated artifact revisions.\n\nA physical model, a software repository and a station model may evolve independently, so surface unsupported fields and define who resolves discrepancies.',
      },
      {
        title: 'Test representative exchange failures',
        text: 'Create a small fixture with a requirement, a typed period, a verification link and an external endpoint.\n\nOn import or round trip, check numeric value and dimension, unique identity, relation endpoints and the meaning of unknown or missing fields. Run downstream contract checks and confirm the correct behaviour in a scenario.\n\nGeometry transfer and simulation-model transfer need additional checks for their own semantics.',
      },
    ],
    examples: [{
      title: 'Review a software configuration mapping',
      text: 'The design specifies a sample period of 15 s, while the firmware configuration expects samplePeriodMs. The mapping emits 15000 ms, records P-03 and the source commit, and compares a readback to 15 s. Reject a payload with an unknown unit or an absent source commit. A telemetry schema for IF-02 has its own version and rollout decision.',
    }],
    questions: [
      { prompt: 'How do you make a build traceable if the integration normally reads the latest branch?', answer: 'Resolve the branch for a release and record the exact commit and dependency revisions. Build or replay from those revisions and attach the mapping version and generated configuration to the build.' },
      { prompt: 'A round-trip test keeps the link count but swaps verify-link endpoints. Should it pass?', answer: 'No. Relationship kind, direction and identities of both ends carry meaning. Assert each deliberately in the fixture.' },
    ],
    takeaways: 'A standard service provides access. Demonstrate that the meaning your workflow needs survives exchange.',
    sources: [
      { label: 'OMG Systems Modeling API and Services v1.0 · March 2026 PDF, §§7–8', url: 'https://www.omg.org/spec/SystemsModelingAPI/1.0/PDF' },
      { label: 'OMG KerML v1.0 · §§10.2–10.3, interchange projects and packages', url: 'https://www.omg.org/spec/KerML/1.0/PDF' },
      { label: 'OMG SysML v2.0 · edition record and machine-readable libraries', url: 'https://www.omg.org/spec/SysML/2.0/' },
      mit,
    ],
  },
];

export const evidenceAndChange = [
  {
    id: 'verification-and-validation',
    figureAfter: 'Specify the subject and the claim', conceptFigures: { 'Check the model and its adequacy': 'model-against-station', 'Configuration determines applicability': 'result-belongs-to-build' },
    title: 'Evidence for the system and its models',
    summary: 'Write a verification case, judge the scope of its result, and plan validation with independent observations.',
    outcome: 'Distinguish system and model verification and validation, and evaluate whether evidence applies.',
    minutes: 15,
    prerequisites: ['model-exchange', 'trade-studies'],
    intuition: 'The bench report shows 19 s against the new 20 s limit. Before release, check which build ran, what the instrument measured and what the operators still need to demonstrate.',
    lab: 'evidence-fit',
    labPrompt: 'Review RUN-17A for baseline A, then select the bench fixture RUN-17B for candidate B-15. Change only the review target to B-10 and see whether the result carries over.',
    labModelNote: 'The lab checks configuration, method scope and the elapsed-time criterion. A matching fixture is still one example of evidence, with limited coverage.',
    concepts: [
      {
        title: 'Specify the subject and the claim',
        text: 'System verification checks whether the built system meets its written requirements. System validation checks whether it works well enough for the people and conditions it was built for.\n\nFor R-17, verification measures time from a qualifying crossing to a matching durable acknowledgement under defined nominal conditions.\n\nTo validate the station’s intended use, exercise realistic reporting with operators and ask whether they can recognise, interpret and respond to the information in time.\n\nA fast receipt covers one part of that broader use.',
      },
      {
        title: 'Check the model and its adequacy',
        text: 'Model verification checks that the representation or computation implements its specified rules. Test period and unit conversion, and compare the timing calculation with a hand result.\n\nModel validation asks whether the model adequately represents relevant reality for a stated use. Test the 5 s downstream bound against independent integrated station measurements over the intended nominal envelope.\n\nA simulator helps explore edge cases. A bench can test integrated timing and failure behaviour. Field work can expose installation and operator effects.\n\nWhen choosing observations for the independent check, consult [Compare predictions with independent observations](#course/verification-validation-accreditation/statistical-validation). Use [acceptance and traceability](#course/verification-validation-accreditation/acceptance-and-traceability) to record which requirement and review decision the observations support.',
      },
      {
        title: 'Configuration determines applicability',
        text: 'A verification case spells out subject, method, inputs, conditions and acceptance criterion. Store results with the model and software versions, equipment, time reference and measurements.\n\nVC-17 compares time stamps on a comparable clock, confirms persistence and checks the inclusive deadline. An early crossing just after a sampling tick probes the largest waiting time.\n\nRUN-17A on baseline A can remain a valid historical result while the new period and requirement require new evidence for candidate B.',
      },
    ],
    examples: [{
      title: 'Separate the verdict from the role of a result',
      text: 'RUN-17A reports a synthetic 33 s timing result on baseline A with a 35 s criterion. The 18 s simulation and the 19 s bench fixture both describe candidate B-15, with a 15 s period, a 3 J cycle and build FW-17.1 with configuration CFG-B.15. The simulation screens that design. The bench fixture represents one nominal test. Candidate B-10 shares the 20 s deadline but needs evidence for its own configuration. For release, cover the nominal conditions, evaluate timing margin and uncertainty, verify average power and validate operator use.',
    }],
    questions: [
      { prompt: 'A parser test verifies that 15 s becomes 15000 ms. Which claim can it support?', answer: 'It supports verification of the configuration mapping. It supplies no observation of integrated nominal delay, and the intended-use check still needs operator and field evidence.' },
      { prompt: 'A new test records exactly 20 s with an uncertainty of ±1 s. Is the deadline established?', answer: 'Its observed value equals the inclusive threshold, but uncertainty spans values beyond it. Use the decision rule and uncertainty allowance agreed before testing, or improve the measurement and collect suitable repeat evidence.' },
    ],
    takeaways: 'Bind evidence to its configuration, method, conditions and intended decision.',
    sources: [nasa('§§5.3–5.4, Product Verification and Product Validation'), sysml2('§7.24, Verification Cases'), mit],
  },
  {
    id: 'adoption-and-change',
    figureAfter: 'Compare a proposal with an approved baseline', conceptFigures: { 'Interpret what a link traversal tells you': 'missing-link' },
    title: 'Change control and adoption',
    summary: 'Use a proposed deadline change to plan impact review, evidence refresh and a useful adoption pilot.',
    outcome: 'Produce a change review that identifies affected artifacts, assigns action owners and names release evidence.',
    minutes: 15,
    prerequisites: ['verification-and-validation', 'digital-thread-and-twins'],
    intuition: 'A pilot update to the sampling period looks like a one-line change. The reviewer needs to identify affected service owners and decide which prior results can still support the release.',
    lab: 'change-impact',
    labPrompt: 'Start at R-17. Follow the review paths to power and prior evidence, then hide the sampling-to-power dependency. Change the starting point to P-03 and explain the difference.',
    labModelNote: 'Review links are curated directions used for change exploration. Missing links can hide real dependencies, and reachable artifacts need human disposition.',
    concepts: [
      {
        title: 'Compare a proposal with an approved baseline',
        text: 'Configuration management identifies controlled items, baselines, changes and their status. Record the approved 35 s deadline and 30 s period as baseline A. Open a proposal for 20 s and retain its rationale. Follow the 30 s → 15 s change to P-03 into TIME-17 and POWER-01.\n\nWith 6 J per cycle, timing improves from 35 s to 20 s, while power rises from 1.00 W to 1.20 W and exceeds the 1.15 W limit.\n\nIf the P-03 → POWER-01 link is omitted, the queue misses the power owner and the review may carry the old 0.15 W margin forward. Trace the controller, IF-02, verification and prior evidence too.\n\nAssign each owner an update, rerun, or a supported judgment that the artifact can remain as is. Review consistency before approving and releasing candidate B.',
      },
      {
        title: 'Interpret what a link traversal tells you',
        text: 'A directed dependency is an arrow that tells you which item to review after another changes. A traversal follows successive review directions and handles shared dependencies without listing them twice.\n\nA design structure matrix is a table of such dependencies among design elements. A process matrix can instead describe task dependencies.\n\nConfirm the meaning and direction of each edge. Check beyond the model for missing links, supplier obligations and coupled risks.\n\nUpdate the field configuration record at deployment, retain baseline A for historical reference, and define rollback and retirement records.',
      },
      {
        title: 'Adopt around an actual decision',
        text: 'Start the pilot with one deadline change. Assign an owner to each authoritative item, choose a minimal set of views, and agree on the evidence that reviewers will consume. Measure how long the team takes to find owners, whether old evidence is caught, and how many dependencies are discovered outside the model.\n\nA diagram-only pilot produces attractive snapshots with stale data. An overbuilt model costs effort without informing a review. An unowned authoritative source creates competing values. Use the failure evidence to adjust scope and training. Organisations choose their approval roles, release gates and tools.',
      },
    ],
    examples: [{
      title: 'Write a release recommendation',
      text: 'Keep baseline A in service while the team evaluates a 15 s schedule and a 3 J cycle. Have the controller owner update P-03, the network and service owners review the 5 s bound at the higher report cadence, and the hardware and test owners measure power and rerun VC-17. Record that RUN-17A is historical and require a decision with new evidence before installing B.',
    }],
    questions: [
      { prompt: 'The station\'s P-03 sample period changes to 12 s and downstream handling remains 5 s. What should the TIME-17 timing review report?', answer: 'The nominal bound is 12 s + 5 s = 17 s. Update its trace to the revised P-03 configuration and review the timing evidence for the new setting.' },
      { prompt: 'The station\'s P-03 sample period changes to 12 s and extra energy becomes 3 J per cycle, with idle power remaining 0.80 W. What should the POWER-01 review report?', answer: 'The average is 0.80 W + 3 J / 12 s = 1.05 W. Update its trace to the revised P-03 configuration and review the power evidence for that setting.' },
      { prompt: 'Removing one dependency leaves the power model out of the review queue. Can its owner skip review?', answer: 'The formula uses P-03 directly, so the dependency exists even if the link is missing. Restore it and recompute power for the proposed interval.' },
      { prompt: 'A manager proposes measuring model-based systems engineering (MBSE) adoption by diagram count. What alternative would measure this pilot’s purpose?', answer: 'Measure time to trace a change to owners and evidence, and record dependencies missed at the first review. Those metrics tell the team whether the model improves a real release decision.' },
    ],
    takeaways: 'Use trace results to prepare a review, and keep the approved, proposed and installed configurations identifiable.',
    sources: [dodi('§§3.3–3.5, training, implementation and maintenance of authoritative sources'), nasa('§6.5, Configuration Management'), mit],
  },
];
