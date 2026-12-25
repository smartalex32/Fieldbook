import { iso, mit, nasa, sysml1, sysml2 } from './sources.js';

export const stationArchitecture = [
  {
    id: 'sysml-versions',
    figureAfter: 'Read the same controller across views', conceptFigures: { 'Version 1 extends Unified Modeling Language': 'version-one-blocks', 'Version 2 separates definitions and usages': 'version-two-text', 'Compare meaning during migration': 'lost-in-migration' },
    title: 'Read SysML v1 and v2',
    summary: 'Recognise the modelling foundations of both versions and decide what to preserve in a migration.',
    outcome: 'Explain how a part, its usage, and a diagram of the system are represented in each generation.',
    minutes: 14,
    prerequisites: ['requirements-and-traceability'],
    intuition: 'A job title, the person doing the job and the general description of the job are three different things, although one word may cover them all. Two teams draw the same controller part. One exports a SysML v1 block diagram and the other exchanges a SysML v2 model. Check what each tool says the controller is and which station role it occupies.',
    concepts: [
      {
        title: 'Read the same controller across views',
        text: 'Controller is a kind of equipment. The role called controller inside the station describes the part it plays.\n\nThe actual unit installed in ST-01 is an instance, identified in this sketch as CTRL-01. A cabinet layout and a maintenance list can each show CTRL-01 with a different label. Check the stable ID before deciding whether those two entries refer to the same unit.\n\nA replacement fills the same role but gets its own instance ID. [Review functional, logical and physical views](#course/systems-engineering/architecture-views) if those distinctions are new.',
      },
      {
        title: 'A language for shared meanings',
        text: 'The Object Management Group (OMG) Systems Modeling Language (SysML) defines model elements and what their relationships mean. It supports a method chosen by the team.\n\nA diagram is a representation of some model elements. The same controller can appear in a structural diagram and in a requirement view while retaining its identity.',
      },
      {
        title: 'Version 1 extends Unified Modeling Language',
        text: 'Version 1 starts with an existing modelling language and adds labels with meanings for systems engineers. A «block» label, for example, tells readers that the element can describe a kind of system part.\n\nSysML v1 builds on Unified Modeling Language (UML), using a profile to extend selected UML constructs with stereotypes such as «block» and «requirement». A block defines a kind of element and can be reused as the type of a part property.\n\nA block definition diagram describes kinds and relationships such as composition, while an internal block diagram shows part roles and connections in a context.\n\nPackages group model elements. Libraries can provide reusable types.',
      },
      {
        title: 'Version 2 separates definitions and usages',
        text: 'Version 2 is founded on Kernel Modeling Language (KerML) and specifies textual and graphical notation. Definitions describe kinds, and usages declare roles in context. Parts, actions, states, requirements and constraints have corresponding definition and usage constructs.\n\nViews select model content for a purpose. OMG also publishes a separate Systems Modeling Application Programming Interface (API) and Services specification.\n\nIn v1, «deriveReqt», «satisfy» and «verify» express the derivation, satisfaction and verification links introduced earlier. In a v1 diagram these arrows point back to the requirement: from the design for «satisfy», from the test case for «verify», and from the derived requirement to its source for «deriveReqt». In v2, a verification case names a subject and an objective identifying what it verifies. An executed case can produce a pass, fail, inconclusive or error verdict.',
      },
      {
        title: 'Compare meaning during migration',
        text: 'OMG publishes a v1-to-v2 transformation. Check the resulting meaning of part roles, units, required behaviour, imported libraries and verification links.\n\nA successful import or a visually similar diagram is weak evidence of preservation. Document unsupported extensions and review the original and transformed models against the same questions.',
      },
    ],
    examples: [{
      title: 'Read one controller role both ways',
      text: 'In v1, a Controller block types the part property controller inside Station. The v2 fragment below defines that kind and uses it in Station. The role describes a part of Station. Assigning a serial number to an installed controller is a separate modelling decision.\n\n```text\npart def Controller;\npart def Station {\n    part controller : Controller;\n}\n```',
    }],
    questions: [
      { prompt: 'How do you declare the reusable Modem part definition in the example SysML v2 fragment?', answer: 'Write `part def Modem;` alongside the existing part definitions.' },
      { prompt: 'A SysML v2 fragment already defines the Modem type. What declaration gives Station a part named radio of that type?', answer: 'Write `part radio : Modem;` within the Station definition.' },
      { prompt: 'An imported model still displays the controller box but its requirement relationship is missing. What did migration preserve?', answer: 'The visible controller representation survived. The satisfaction claim is missing and must be restored or explicitly recorded as a migration gap before the imported model is used for review.' },
    ],
    takeaways: 'State the language version in reviews and verify meaning across version changes.',
    sources: [
      sysml1('Clauses 4–5, 7–8 and 16–17, architecture, conformance, structure, requirements and profiles'),
      sysml2('§§7.5–7.6 and 7.11, namespaces, definitions and usages, and parts'),
      { label: 'OMG SysML v2.0 formal edition record and normative documents', url: 'https://www.omg.org/spec/SysML/2.0/' },
      { label: 'OMG SysML v2.0 Part 2, SysML v1 to SysML v2 Transformation', url: 'https://www.omg.org/spec/SysML/2.0/Transformation/PDF' },
    ],
  },
  {
    id: 'structure-and-interfaces',
    figureAfter: 'Inside the station boundary', conceptFigures: { 'Kinds, roles and connected parts': 'kinds-and-roles', 'Agree on failure and timing semantics': 'unit-mismatch' },
    title: 'Structure and interface contracts',
    summary: 'Model station parts in context and explain what their connections promise.',
    outcome: 'Describe component roles and define the direction, data and responsibilities of an interface.',
    minutes: 14,
    prerequisites: ['sysml-versions', 'system-context'],
    intuition: 'A retry sends M-1 a second time. The controller keeps a local copy and the operations service must recognise the repeat. Draw enough internal structure to show who owns each decision.',
    concepts: [
      {
        title: 'Kinds, roles and connected parts',
        text: 'A definition describes a kind of element. A part role says which kind fills a slot in a design. A level sensor and a rain gauge are two roles in ST-01.\n\nComposition describes the station’s whole–part structure. Generalisation says that one kind is a special case of another, so both sensor kinds can be special cases of a general sensor.\n\nA property can hold a typed value, such as a sample period in seconds. A multiplicity is a count. It can state that this station has one controller.',
      },
      {
        title: 'Inside the station boundary',
        text: 'A port is a defined interaction point. A connection relates endpoints, and a flow identifies what moves across them and in which direction.\n\nThe level sensor sends a level observation in metres to the controller. The rain gauge sends a rainfall observation in millimetres. The modem carries IF-02 traffic beyond the boundary.\n\nA connection line alone leaves the data, direction, ownership and timing open.',
      },
      {
        title: 'Agree on failure and timing semantics',
        text: 'An interface contract says what each side of a connection sends, accepts and promises to do. IF-02 sends a station ID, stable record ID, sample timestamp, level value with unit and quality status.\n\nThe service acknowledges only after durable storage and repeats a matching acknowledgement for retried record IDs without storing them again. The controller releases a pending record only on a matching acknowledgement.\n\nBoth sides must agree on timestamp reference, missing-field rules and applicable schema version.',
      },
    ],
    examples: [{
      title: 'Review a unit mismatch',
      text: 'A sender supplies 720 mm, while the service schema expects a value in metres. Either reject the unsupported units or convert explicitly to 0.720 m under the contract, then preserve the provenance. A diagram can show the link as connected while a contract test detects the mismatch.',
    }],
    questions: [
      { prompt: 'Two sites use the same modem type. Should both modem roles share the same identity?', answer: 'They can share the same definition, while each role has its own contextual identity and connections. An installed serial number can identify the physical instance at each site.' },
      { prompt: 'What breaks if the service acknowledges as soon as a packet reaches memory?', answer: 'The station may delete its pending copy even though the service loses its in-memory copy before durable storage. This violates the acknowledgement contract and undermines the R-17 endpoint.' },
    ],
    takeaways: 'Check the connection and the meaning of the exchange at both endpoints.',
    sources: [sysml1('Clauses 8–9, Blocks and Ports and Flows'), sysml2('§§7.11–7.14 and 7.16, Parts, Ports, Connections, Interfaces and Flows'), nasa('§6.3, Interface Management')],
  },
  {
    id: 'functions-and-activities',
    figureAfter: 'From a sample to a confirmed report', conceptFigures: { 'Break work into actions': 'job-into-actions', 'Allocate work in a named context': 'who-does-what' },
    title: 'Functions, activities and allocations',
    summary: 'Break down the reporting function and show which parts perform each action.',
    outcome: 'Decompose a top-level function and model a nominal flow with an alternative branch.',
    minutes: 14,
    prerequisites: ['structure-and-interfaces'],
    intuition: 'A water-level sample arrives below the reporting threshold. Follow what the controller does with that sample, then change the reading and see which actions run.',
    concepts: [
      {
        title: 'Break work into actions',
        text: 'Functional decomposition breaks a big job into smaller jobs. Name each one by what it does, for example “check the sample.”\n\nDecompose report water-level crossing into acquire level, qualify crossing, retain report, deliver report and confirm delivery.\n\nA logical architecture groups responsibilities such as acquisition and delivery. The physical design assigns them to actual parts. One controller can perform several functions.',
      },
      {
        title: 'From a sample to a confirmed report',
        text: 'An activity models actions and their ordering or data dependencies.\n\nControl flow tells which action may run next. Object flow carries data such as a timestamped observation from acquire to qualify. Input and output pins can label what an action receives or produces.\n\nA decision chooses a branch based on a condition, such as whether the sample indicates a crossing, while a fork represents concurrent work. The teaching diagram focuses on the water-level path. Rainfall sampling continues independently.',
      },
      {
        title: 'Allocate work in a named context',
        text: 'An allocation says which part is responsible for a job. For example, assign checking the water level to the controller. An activity may use partitions or swimlanes to show roles. Check the model’s allocation rather than relying on placement alone.\n\nAllocate sensing to the level sensor, qualification and local retention to the controller, and transport to the modem and network. The external service performs durable storage and returns an acknowledgement.',
      },
    ],
    examples: [{
      title: 'Split a fused step',
      text: 'Replace “send and forget” with retain record → send record → check acknowledgement. The input to send is a stored record with stable ID. A timeout returns control to the retry path without destroying the stored record. Moving retention earlier makes the failure handling visible.',
    }],
    questions: [
      { prompt: 'A requirement calls for recording level changes. Must the threshold comparison be a function of the sensor?', answer: 'The requirement describes service behaviour. The team can allocate comparison to a sensor or controller if the selected design meets the timing, data and verification needs.' },
      { prompt: 'Should no crossing and confirmed delivery both enter a step that deletes the pending record?', answer: 'Only a matching confirmation for a pending record permits deletion. The no-crossing branch can end the current routine without touching any older pending report.' },
    ],
    takeaways: 'Use functions to explain why work exists and allocations to show who performs it.',
    sources: [sysml1('Clauses 11 and 15, Activities and Allocations'), sysml2('§§7.15 and 7.17, Allocations and Actions'), nasa('§4.3, Logical Decomposition')],
  },
  {
    id: 'state-machines',
    figureAfter: 'The delivery state machine', conceptFigures: { 'A state changes how an event is handled': 'same-event-three-states', 'Check state invariants and event order': 'record-kept' },
    title: 'State and event-driven behaviour',
    summary: 'Distinguish current state, event, guard and effect while simulating a lost acknowledgement.',
    outcome: 'Predict the next state and retained record from a delivered event.',
    minutes: 14,
    prerequisites: ['functions-and-activities'],
    intuition: 'The service saves M-1 just before the link drops. When the station reconnects, it needs to decide whether to clear the local record or resend it.',
    lab: 'delivery-states',
    labPrompt: 'Store and send M-1, lose the link, then restore it. Send an acknowledgement for another ID before confirming M-1. Check that M-2 leaves M-1 pending. After M-1 is acknowledged, compare two sends with one stored record and one matching receipt.',
    labModelNote: 'The lab starts with an idle, connected station and tests retry on reconnect. The activity also specifies a timeout retry when the link stays up. This lab tracks event order without a clock, so a lost receipt on a live link leaves M-1 pending.',
    concepts: [
      {
        title: 'A state changes how an event is handled',
        text: 'A state summarises which behaviour is active and which events matter now. For ST-01 delivery, Idle means no pending report, Awaiting receipt means a local record awaits confirmation, and Offline means a pending report is being retained until connectivity returns.\n\nA full model would additionally represent connectivity while idle.',
      },
      {
        title: 'The delivery state machine',
        text: 'A transition says what changes when something happens. The trigger names the event, such as receiving a receipt. The guard is a condition that must be true, such as the receipt matching the pending report. Its effect is work performed when it fires.\n\nThe trigger “acknowledgement arrived” has a guard “record ID matches pending ID”. The effect clears the record.\n\nLink loss preserves it and enters Offline.\n\nThe successful first delivery has already stored M-1 at the service. Link restoration resends that same ID and returns to Awaiting receipt.',
      },
      {
        title: 'Check state invariants and event order',
        text: 'An invariant is a property that stays true whenever its stated condition holds. While Offline with a pending report, the record remains stored.\n\nIn this fixture, a prepared test case, two transmissions produce one stored record because the service recognises the same ID. The controller separately counts one matching receipt.\n\nA late acknowledgement while Offline is ignored in this simplified model. A fuller design would specify timeouts, repeated outages, simultaneous events, queueing and acceptance rules for late messages.',
      },
    ],
    examples: [{
      title: 'Replay the lost acknowledgement',
      text: 'ID M-1 is sent and the network drops the acknowledgement. Loss changes Awaiting receipt to Offline while M-1 remains stored. After restore, ST-01 retransmits M-1. The receiver acknowledges the already stored record. That matching acknowledgement returns the controller to Idle.',
    }],
    questions: [
      { prompt: 'What happens if acknowledgement M-2 arrives while the controller awaits M-1?', answer: 'The match guard fails, so M-1 remains pending and the model stays in Awaiting receipt. The out-of-scope acknowledgement can be logged for investigation.' },
      { prompt: 'Which SysML behaviour representation answers whether acquire precedes send?', answer: 'An activity describes ordering and data prerequisites, so use it to trace the dependency from acquire to send.' },
      { prompt: 'Which SysML behaviour representation shows how a controller responds to a restore event in its current state?', answer: 'A state machine selects behaviour based on the current state and event.' },
    ],
    takeaways: 'Test both the transitions that should fire and the guards that should prevent an effect.',
    sources: [sysml1('Clause 13, State Machines'), sysml2('§7.18, States')],
  },
  {
    id: 'sequence-and-viewpoints',
    figureAfter: 'A durable receipt comes after storage', conceptFigures: { 'Report the architecture for a concern': 'two-views', 'Reconcile views with explicit rules': 'views-disagree' },
    title: 'Sequences, viewpoints and consistency',
    summary: 'Follow a scenario across roles and reconcile its messages with the rest of the design.',
    outcome: 'Identify a viewpoint and find inconsistencies between a sequence, interface and state model.',
    minutes: 14,
    prerequisites: ['state-machines', 'structure-and-interfaces'],
    intuition: 'The modem team and the service team agree that M-1 is delivered, but list different moments of acknowledgement. Walk through their messages to locate the disagreement.',
    concepts: [
      {
        title: 'A durable receipt comes after storage',
        text: 'A sequence diagram shows who sends what to whom in one scenario. Each participant has a vertical line called a lifeline. Read down the line to see the order of that participant’s actions.\n\nA synchronous call normally waits for a result before the caller proceeds along that path. An asynchronous send can let other work proceed while a separate acknowledgement remains pending.\n\nIn the station sequence, the send and matching acknowledgement are separate messages. An interaction reference can reuse a named scenario, such as reconnect and replay.',
      },
      {
        title: 'Report the architecture for a concern',
        text: 'A stakeholder is a person or group with an interest in the system. A concern is a question or interest, such as whether operators can trust the receipt time.\n\nA viewpoint establishes conventions for addressing concerns. A view applies those conventions to the station.\n\nThe architecture description expresses the architecture through such views and related information. ISO/IEC/IEEE 42010:2022 concerns descriptions and their supporting concepts and leaves tools and methods open.',
      },
      {
        title: 'Reconcile views with explicit rules',
        text: 'Confirm that each selected message has legal sender and receiver roles in the structure and matches an interface direction or delegated path.\n\nCheck whether the activity produces its payload and whether the state machine has an admissible event. Confirm names, IDs, units and versions. A scenario can be internally plausible and still contradict the interface contract.\n\nAutomated checks catch known structural rules. Reviewers still judge omitted scenarios and intended meaning.',
      },
    ],
    examples: [{
      title: 'Resolve an inconsistent receipt',
      text: 'An operations view shows the service acknowledging immediately after receiving M-1, but the interface requires durable persistence. Revise the view to put persistence before acknowledgement, check which service implements that promise and add a scenario that fails between receipt and storage.',
    }],
    questions: [
      { prompt: 'Does a single nominal sequence prove recovery after a dropped receipt?', answer: 'The nominal sequence shows one ordering. Add a recovery sequence and check it against the state machine and contract for retry and duplicate acknowledgement.' },
      { prompt: 'What should a maintenance viewpoint require a station view to show?', answer: 'Require replaceable parts, their owners and disconnect boundaries relevant to the field maintenance task.' },
      { prompt: 'A maintenance viewpoint requires replaceable parts, owners and disconnect boundaries. What would a station maintenance view show under that viewpoint?', answer: 'Apply the requirements to the station\'s level sensor, controller, modem and field connections so the maintenance team can identify each role and boundary.' },
    ],
    takeaways: 'Use a viewpoint to choose what to show and shared identities to keep views consistent.',
    sources: [iso, sysml1('Clause 12, Interactions'), sysml2('§§7.16–7.17 and 7.26, flows and messages, actions, views and viewpoints')],
  },
];

export const analysisAndDecisions = [
  {
    id: 'constraints-and-budgets',
    figureAfter: 'Bind one period into two analyses', conceptFigures: { 'Bound nominal latency': 'wait-for-sample', 'Calculate average power': 'energy-each-cycle' }, lab: 'crossing-wait',
    labPrompt: 'The water crosses just after a sample, which is the longest wait. Move the crossing later and watch the wait shrink. Then choose a 15 s sample period and see what happens to the time and to the power.',
    labModelNote: 'A connected station with one crossing, 6 J of extra energy per cycle and a fixed 5 s after each sample.',
    title: 'Parametrics and budgets',
    summary: 'Bind station values to timing and power constraints and interpret the results under stated assumptions.',
    outcome: 'Calculate nominal latency and average power with the correct bound, quantities and units.',
    minutes: 14,
    prerequisites: ['structure-and-interfaces', 'requirements-and-traceability'],
    intuition: 'Checking the oven more often means you notice burnt toast sooner, and you also let out more heat. A faster sample reduces the longest wait for a crossing but consumes energy more often. Make the timing and power calculations refer to the same sample period.',
    concepts: [
      {
        title: 'Bind one period into two analyses',
        text: 'A constraint says how values must relate. For example, the time to sample plus the time to deliver must stay within the deadline. A binding connects a value from the station model to an input in the calculation, so both use the same sample period.\n\nIn the Systems Modeling Language (SysML) version 1, a parametric view shows owned constraint properties typed by constraint blocks and binding connectors to relevant properties. In version 2, constraint usages can bind parameters to context features and assert applicable relations.\n\nIn the figure, follow the arrows from P-03, the period in the controller, to the timing sum TIME-17 and the power sum POWER-01. A change to P-03 propagates to both inputs, with seconds preserved. At 30 s both receive 30 s, and a candidate with P-03 set to 15 s must feed both analyses 15 s.\n\nWriting the relation and executing a solver are separate activities.',
      },
      {
        title: 'Bound nominal latency',
        text: String.raw`With periodic sampling, a persistent crossing just after a sample waits nearly a full cycle. Under a serial, connected and backlog-free delivery assumption, add the downstream time bound. The nominal constraint is

$$
L=T+d\leq D.
$$

The latency bound $L$, sample period $T$, downstream bound $d$ and deadline $D$ are in seconds. The fixed $d=5\,\mathrm{s}$ covers sample processing through receipt of a matching durable acknowledgement. The result excludes retries and depends on the 5 s allowance actually bounding those stages.`,
      },
      {
        title: 'Calculate average power',
        text: String.raw`Over many cycles, each cycle contributes extra energy above idle. The model adds its per-second contribution to the idle draw.

$$
P=P_0+\frac{E}{T}\leq P_{\max}.
$$

Average draw $P$, idle draw $P_0$ and budget $P_{\max}$ are in watts. Extra energy $E$ is in joules per cycle and period $T>0$ in seconds. One joule per second is one watt. The relation assumes constant idle draw and one cycle increment of fixed energy, including monitoring and nominal communication. It leaves out peak current, battery behaviour, weather, retries and idle-load variation.`,
      },
    ],
    examples: [{
      title: 'Check the baseline margins',
      text: 'With a 30 s period and 5 s downstream allowance, the latency bound is 35 s, exactly the deadline. With idle draw 0.80 W and 6 J per 30 s cycle, average power is 0.80 W + 0.20 W = 1.00 W. That leaves 0.15 W of margin against 1.15 W. The two margins apply to the simplified model.',
    }],
    questions: [
      { prompt: 'The station samples every 15 s and downstream handling takes another 5 s. What is the worst-case time bound to acknowledgement?', answer: 'The timing bound is 15 s + 5 s = 20 s, which meets the 20 s deadline.' },
      { prompt: 'The station draws 0.80 W at idle and spends an extra 6 J per 15 s cycle. What average power does the budget give?', answer: 'Average draw is 0.80 W + 6 J / 15 s = 1.20 W. This exceeds the 1.15 W budget.' },
      { prompt: 'An external team provides 6000 mJ per cycle. What value should reach the binding in joules?', answer: 'Convert 6000 mJ to 6 J. Supplying 6000 as a number in a joule-typed parameter would inflate the incremental power by a factor of 1000.' },
    ],
    takeaways: 'Keep units, assumptions and the single source of a shared value visible when solving a constraint.',
    sources: [sysml1('Clause 10, Constraint Blocks'), sysml2('§§7.13.3 and 7.20, Binding Connectors and Constraints')],
  },
  {
    id: 'trade-studies',
    figureAfter: 'Screen hard limits before ranking', conceptFigures: { 'Find the interval of feasible periods': 'limits-that-do-not-meet', 'Test what could change the recommendation': 'one-second-slip' },
    title: 'Trade studies and sensitivity',
    summary: 'Compare sampling alternatives under hard constraints and identify assumptions that could reverse a recommendation.',
    outcome: 'Screen candidate designs and explain what evidence is needed before selecting an option.',
    minutes: 14,
    prerequisites: ['constraints-and-budgets'],
    intuition: 'The operator asks for 20 s instead of 35 s. A 15 s sample fits the timing allocation on paper. Check whether the power budget allows it.',
    lab: 'sampling-trade',
    labPrompt: 'At the original 35 s deadline, locate 30 s sampling. Set the deadline to 20 s, then lower the cycle energy from 6 J to 3 J and compare the candidates. Raise the downstream bound from 5 s to 6 s and check which candidates remain.',
    labModelNote: 'The sliders vary deadline, cycle energy and the downstream bound. Candidate passes are conditional on the nominal timing and average-power model.',
    concepts: [
      {
        title: 'Screen hard limits before ranking',
        text: 'A trade study compares alternatives against criteria. Design variables describe choices the team can change. Constraints are conditions each feasible candidate must meet. Objectives rank the candidates that survive.\n\nIn this study period and cycle-energy design are variables, deadline and power budget are constraints, and a possible objective is to minimise modelled average power. Include procurement, maintainability and uncertainty if they can change the decision.',
      },
      {
        title: 'Find the interval of feasible periods',
        text: String.raw`With a 5 s downstream bound and a 20 s deadline, the largest feasible period is 15 s. In the same model, the power limit gives a minimum period. For positive $E$ and $P_{\max}>P_0$, both limits hold exactly when

$$
\frac{E}{P_{\max}-P_0}\leq T\leq D-d.
$$

The bounds are in seconds: $E$ is extra cycle energy in joules, $P_{\max}$ and $P_0$ are power budget and idle draw in watts, and $D$, $d$ and $T$ are deadline, downstream allowance and period in seconds. With 6 J, the lower bound is about 17.14 s. The bounds do not overlap. A positive cycle energy also precludes satisfying an average budget at or below idle draw within this model.`,
      },
      {
        title: 'Test what could change the recommendation',
        text: 'Sensitivity analysis asks whether changing an assumption changes which options pass or which one you would pick. At 3 J, the power lower bound is about 8.57 s and 15 s becomes feasible under the nominal assumptions.\n\nIf downstream time increases to 6 s, 15 s sampling misses the deadline. Record assumed bounds, consequences, decision owner and next measurement.\n\nWhere two models disagree, compare scope and inputs before interpreting their results together.',
      },
    ],
    examples: [{
      title: 'Record a conditional recommendation',
      text: 'At 20 s deadline and 3 J per cycle, 10 s sampling yields 15 s latency and 1.10 W, while 15 s sampling yields 20 s and 1.00 W. Both pass the hard limits. Baseline A uses a 30 s period, 6 J per cycle and a 35 s deadline. The 15 s design B-15 draws less power, while the 10 s design B-10 has 5 s timing margin. Both B designs use 3 J per cycle and the proposed 20 s deadline. Measure actual downstream time and cycle energy before choosing between those benefits.',
    }],
    questions: [
      { prompt: 'For 6 J per cycle, can a faster candidate alone solve the proposed deadline?', answer: 'At 15 s the timing bound passes while power is 1.20 W. Shorter periods raise the modelled draw. Either improve cycle energy, reduce the downstream allowance to 2.86 s or less to permit a period of at least 17.14 s, or obtain an approved change to constraints after review.' },
      { prompt: 'A spreadsheet scores a 30 s period highest for the 20 s deadline because of battery life. Can the team select it on that score?', answer: 'A 30 s period has a 35 s latency bound with the stated downstream allowance. It fails a hard constraint, so the weighted score cannot make it feasible.' },
    ],
    takeaways: 'Record feasible alternatives and show which uncertain inputs could change the selection.',
    sources: [sysml2('§7.23.3, Trade-Off Analyses'), nasa('§6.8, Decision Analysis'), mit],
  },
];
