import { sources } from './sources.js';

export const hla = [
  {
    id: 'hla-object-models',
    title: 'HLA, the runtime and the object model',
    summary: 'Read a High Level Architecture object model and assign publication, subscription and attribute ownership.',
    minutes: 18,
    outcome: 'Distinguish the HLA standards, runtime services and model agreements, then sketch an object and an interaction.',
    prerequisites: ['interoperability-contracts'],
    intuition: 'A transport researcher wants to replace a tram simulator while retaining the same passenger, energy and signal models. Each participant needs a stable description of what can be exchanged.',
    concepts: [
      { title: 'Rules, services and model syntax', text: 'High Level Architecture (HLA) is a framework for composing simulations. The edition sometimes called HLA 4 comprises IEEE 1516-2025 (Framework and Rules), IEEE 1516.1-2025 (Federate Interface Specification) and IEEE 1516.2-2025 (Object Model Template Specification). The runtime infrastructure (RTI) provides the defined services, such as joining, declaration, object and ownership management and time coordination. The object model template (OMT) specifies how to describe object models. The domain decides their content.' },
      { title: 'Federation model and participant capability', text: 'A Federation Object Model (FOM) is a shared description of what participants can send and what the data means, including object classes and attributes for persistent entities, interaction classes and parameters for events, and the data types. A Simulation Object Model (SOM) records what an individual simulation is capable of providing or consuming. Test a proposed replacement against the actual FOM and run agreement. A matching capability name in a SOM is evidence for the comparison, not a successful exchange test.' },
      { title: 'Publishing differs from owning', text: 'Publishing an object class or selected attributes declares intent and capability to provide data. Subscribing asks to receive applicable discoveries or updates. An owning federate can update a particular attribute of a particular object instance. Different attributes of one object may have different owners. Transfer requires an agreed acquisition and divestiture policy and confirmation through the runtime. Interaction publication and subscription apply to the event class and do not use per-instance attribute ownership.' },
    ],
    figureAfter: 'Publishing differs from owning',
    examples: [{ title: 'Separate a persistent state from an occurrence', text: 'Define an object class Tram with attributes TrackPosition in metres along a named track frame and DoorOpen as a Boolean. Define a StationArrival interaction with tram and station ID parameters. The tram federate publishes Tram.TrackPosition, owns it on tram-07 and publishes StationArrival. A second federate can own Tram.DoorOpen on the same instance. A recorder subscribes to the attributes and interaction without acquiring ownership.' }],
    questions: [
      { prompt: 'A new visualisation declares it publishes Tram.TrackPosition. Does that authorise it to overwrite tram-07’s attribute?', answer: 'Publication declares capability or intent. To update the attribute for tram-07 the visualisation must actually own it under the federation agreement and runtime services.' },
      { prompt: 'A SOM advertises “Position” in metres and the FOM defines “TrackPosition” in metres. What evidence still matters?', answer: 'Check the mapping of object classes, types, frame, origin, direction, timestamp and authority. Verify it with a known conformance vector before relying on the replacement.' },
    ],
    sources: [sources.hla, sources.interface, sources.omt, sources.hlaChanges],
  },
  {
    id: 'hla-federation-lifecycle',
    title: 'Run an HLA federation from join to resign',
    summary: 'Follow a shared run from startup and first messages through changes in ownership and shutdown.',
    minutes: 18,
    outcome: 'Order federation actions and distinguish receive order from time-stamp order in an HLA run agreement.',
    prerequisites: ['hla-object-models', 'optimistic-synchronization'],
    intuition: 'The signal model starts first and computes from a default clear track before the tram model supplies its initial state. Every participant later joins and decodes valid messages, but the first decision is already wrong.',
    concepts: [
      { title: 'Create, join, declare and synchronise', text: 'For a High Level Architecture (HLA) run, define the edition, compatible runtime infrastructure (RTI), Federation Object Model (FOM) modules, participant set, logical time representation and run identity. Arrange who creates the federation execution and who may join it. Declare publications and subscriptions, register objects, discover required objects and acquire initial values. Use a synchronisation point, an agreed rendezvous among participating federates, to establish readiness. Specify how late joins receive current state and how missing required participants prevent or invalidate execution.' },
      { title: 'Two message orders and two time roles', text: 'Receive order (RO) delivers without timestamp-order guarantees. Time-stamp order (TSO) applies under the relevant timestamped service, order and time management settings. A time-regulating federate participates in constraining others’ advances by the timestamps it may send. A time-constrained federate limits its advance to receive time-ordered work as the rules allow. A federate may take either or both roles. In HLA 4, the nonRegulatedGrant switch is disabled by default, so a time-constrained federate cannot advance unregulated when no other time regulator is joined. Define startup readiness and a recovery or abort policy if the last regulator disappears. Set a justified lookahead, issue time-advance requests, handle updates and grants, and define an application tie rule. RTI services help coordinate time and do not integrate a physical solver or implement the application’s own rollback state.' },
      { title: 'Transfer and shut down deliberately', text: 'For an ownership transfer, agree a boundary, reconcile the state value, wait for confirmation and then have the new owner resume publication of updates. At the stop boundary, process required final effects, flush the recorder, release or remove objects as agreed, and resign. Destroy the federation execution only after participating federates have resigned and when the run policy permits. Save the final manifest and record which data, if any, were omitted.' },
    ],
    examples: [{ title: 'Hand over an attribute during a run', text: 'The physical cab supplies DoorOpen for tram-07 until the stop marker at 40 s. Agree that the successor adopts the confirmed last value and only sends after acquisition is confirmed. A transfer log records the timestamp, old and new owner, and first new update. If the handover fails, pause or abort according to the run agreement rather than letting two sources claim authority.' }, { title: 'Read the time bound before advancing', text: 'Suppose two regulating sources at 9 s have lookaheads of 2 and 4 s. The earliest new timestamp is min(9 + 2, 9 + 4) = 11 s. With earlier sends settled and a strict tie policy, a constrained receiver has evidence to process times below 11 s.' }],
    questions: [
      { prompt: 'A logger receives timestamped positions using receive order. Can its arrival sequence be used as a causally ordered replay?', answer: 'No. Record simulation timestamps and the model tie rule, and use a time-managed path or reconcile completeness for replay. Receive order gives no timestamp-order guarantee.' },
      { prompt: 'What evidence should exist before the synchronisation point is released?', answer: 'Verify matching FOM and run configuration, required participants and subscriptions, valid object identities and initial attribute values. Release only when the run’s readiness conditions are met.' },
    ],
    sources: [sources.hla, sources.interface, sources.hlaChanges, sources.fujimoto],
  },
];

export const coSimulation = [
  {
    id: 'helics-time-grants',
    title: 'HELICS and coordinated time grants',
    summary: 'Trace how a HELICS co-simulation connects simulators and delivers incoming changes at granted times.',
    minutes: 18,
    outcome: 'Select a HELICS interface and trace the effect of an early grant on a receiving model.',
    prerequisites: ['conservative-synchronization', 'step-and-event-execution'],
    intuition: 'A feeder model and a vehicle charging model run different solvers. A charger turns on at 4 s, and the feeder must see the change in time to update its voltage calculation.',
    concepts: [
      { title: 'Coupling independent simulators', text: 'Co-simulation exchanges variables or events between components that run their own models or solvers. The Hierarchical Engine for Large-scale Infrastructure Co-Simulation (HELICS) provides a runtime for connecting such federates. A federate uses a core to communicate, and brokers can interconnect cores and other brokers and coordinate the federation. Participants register publications and inputs for named values (such as power), and endpoints for explicit addressed messages (such as a communications event).' },
      { title: 'A request can return early', text: 'A grant is the time a participant may advance to. If the feeder asks to run to 8 s and receives a grant for 4 s, stop at 4 s and handle the incoming load change.\n\nEnter initialisation to establish connections and initial values. In execution, a federate requests a simulation time, waits for a grant consistent with dependencies and its timing configuration, then reads relevant inputs and does its configured model work. A request for 8 s may return at 4 s if an update is relevant and 4 s is an eligible grant. Respect the returned time. Period sets the spacing of a grant time grid and offset shifts that grid. The time_delta setting sets a minimum interval between advances. Set the uninterruptible flag when a federate must avoid early grants. Depending on dependencies and configuration, a grant can expose a previous value or an update produced at the granted time. Specify when the application applies the value within its step.' },
      { title: 'Initial and final exchange matter', text: 'A t = 0 input can depend on another participant’s initial output. HELICS supports iterative initialisation and execution where configured. If models require iteration, specify the convergence test and limit, and report failure to converge. At the last grant, process the intended final inputs and finalise; when asking for maximum time, handle any earlier grants under the chosen settings. This lesson uses the documented HELICS 3.x concepts with release anchor v3.7.1. The teaching labs use their own coordinator.' },
    ],
    examples: [{ title: 'Read the granted time before using inputs', text: 'A feeder waiting for time 8 s is granted 4 s for the charger’s new load. It advances only through 4 s using the previous load under a start-of-interval convention. It then reads and applies the new load to the next interval and can request 8 s again. If the return value is ignored, the model may put the load change 4 simulated seconds late.' }],
    questions: [
      { prompt: 'A trace shows a request for 8 s and a grant at 4 s. Which timestamp belongs to the model work performed at that grant?', answer: 'Use 4 s as the granted simulation time. The requested 8 s remains a target for a later advance.' },
      { prompt: 'Should a periodic feeder voltage usually start on a value interface or an addressed message endpoint?', answer: 'A value publication and subscribing input fit the periodically updated physical quantity. Use endpoints when explicit messages, destinations or network-event behaviour are part of the model.' },
    ],
    sources: [sources.helicsRelease, sources.helicsTiming, sources.helicsStages, sources.helicsInterfaces],
  },
  {
    id: 'coupling-and-model-interfaces',
    title: 'Coupling steps, units and coordinate frames',
    summary: 'Specify a model interface and compare simultaneous, ordered and iterative coupling.',
    minutes: 20,
    outcome: 'Describe the boundary data and update order needed for a physically meaningful exchange and identify where iteration or smaller steps are useful.',
    prerequisites: ['helics-time-grants'],
    intuition: 'A runoff model reports 4 L/s entering a storage basin. The basin uses cubic metres and needs the received flow throughout a 2 s interval. An interface can be correctly connected and still be wrong by a factor of a thousand.',
    concepts: [
      { title: 'Make the exchanged quantity unambiguous', text: 'Declare the type and physical quantity, SI unit and conversion, valid range, sign and reference. For a position, state the origin, axis order, handedness and transform direction. For water levels, identify the vertical datum (the reference level from which heights are measured). For time, name the scale or simulation epoch, timestamp convention, communication step and interpolation or holding rule. Add initial, stale and invalid-data behaviour and a single writer for each quantity.' },
      { title: 'Ways to couple the models', text: 'When two models feed each other’s inputs, agree which values both use for the next step. They can both start from the old values, run in a chosen order, or repeat the exchange until the results are close enough.\n\nWith explicit simultaneous (Jacobi-style) exchange, each model advances using values from the same previous communication point. This allows independent local work between exchanges and introduces coupling lag. With ordered (Gauss–Seidel-style) exchange, a later model uses an earlier model’s newly computed value in the same exchange sweep. Results can depend on order. If two outputs depend immediately on each other, they form an algebraic loop. Solving it may require iteration at a common point, convergence limits, an alternative formulation, or rollback if re-advancing the models. An accurate internal solver can still give inaccurate coupled results with stale inputs.' },
      { title: 'A component interface and a federation are separate', text: 'The Functional Mock-up Interface (FMI) 3.0.2 describes packaging, metadata and callable functions for dynamic models. In the Co-Simulation interface, a Functional Mock-up Unit (FMU) advances its own part between communication points under an importer’s control. An orchestrator can wrap an FMU in a federate. The adapter called HELICS-FMI connects the Hierarchical Engine for Large-scale Infrastructure Co-Simulation to FMUs. Its project documentation describes FMI 2.0 support. The 3.0.2 standard alone does not establish adapter support or compatibility with a specific model’s rollback or step capabilities.' },
    ],
    examples: [{ title: 'Check an interface with a known flow and level', text: '4 L/s is 0.004 m³/s. Holding it for 2 s adds 0.008 m³. If the basin datum in survey coordinates is 100 m and the absolute water height is 101.2 m, then the water-surface level is 1.2 m above the datum. The water depth is also 1.2 m if the basin bottom at that location lies at the datum. Pass these vectors through the same adapters used during the run. Record the conversion and datum transformation with versioned metadata.' }],
    questions: [
      { prompt: 'A feed-in flow of 15 L/s is held for 4 s. What added volume should the receiving model report in SI units?', answer: '15 L/s = 0.015 m³/s. Multiplying by 4 s gives 0.060 m³.' },
      { prompt: 'Two coupled voltage and load models each require the other’s result at the same instant. What must a team check before choosing iteration?', answer: 'Check that both components support the needed repeated evaluation or state restoration and define a residual, tolerance and iteration limit. Report a failed solve if the criterion is not met.' },
    ],
    sources: [sources.fmi, sources.waterLevels, sources.coupling, sources.helicsInterfaces, sources.helicsFmi],
  },
];
