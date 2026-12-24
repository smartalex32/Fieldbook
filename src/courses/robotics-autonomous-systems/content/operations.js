import { supervision } from './introductions.js';
import { lesson } from './lesson.js';
import { sources } from './sources.js';

export const operations = [
  supervision,
  lesson({
    id: 'mission-behaviour', title: 'State machines, behaviour trees and autonomy',
    summary: 'Set rules for when a robot can move to its next task. Say how it reports failure and when it stops trying to recover.',
    outcome: 'Compare a guarded state transition with a behaviour-tree fallback and specify a cancellation outcome.',
    prerequisites: ['who-decides-what-happens-next', 'obstacle-avoidance', 'manipulator-control'],
    intuition: 'A washing machine will not spin with the door open, and it unlocks the door only after the drum stops. Rules like these say what may happen next and what must be true first. A robot mission is built from the same kind of rules.',
    conceptFigures: {
      'Make states and transitions observable': 'rover-states',
      'Choose a separate fault response': 'cancel-complete',
    },
    lab: 'mission-tree',
    labPrompt: 'Tick once more while the probe is moving. Then untick “Position is fresh” and tick again. Read the branches from the top to see why the probe halts and the hold begins.',
    labModelNote: 'The probe needs three ticks to go down. This tree asks every question again on every tick, which is called reactive. In BehaviorTree.CPP, which Nav2 uses, the plain Sequence and Fallback carry on from the step that is still running. You would choose the reactive version of both.',
    concepts: [
      ['Make states and transitions observable', 'A finite state machine (FSM) lists the modes a robot can be in and the allowed moves between them. An event suggests a move, and a **guard** is a condition that must be true before the move happens. In the rover, transition from Travel to Sample only after arrival, measured zero speed, valid pose and operator permission when required.\n\nSpecify guard priority, what can cancel each action and which outputs persist on state exit.'],
      ['Tick a behaviour tree', 'A behaviour tree is a list of questions and actions arranged in branches. The robot reads it from the top many times a second. Each reading is called a **tick**. Nodes commonly return success, failure or running.\n\nA sequence advances through children while each succeeds; a fallback tries alternatives when earlier children fail.\n\nA **reactive** node asks its earlier questions again on every tick. Other nodes carry on from the child that is still running. Say which kind you use, and how a new answer halts the old action. That distinction matters if a sensor fails while a later child is still running.'],
      ['Choose a separate fault response', 'A hybrid system can use a state machine for operating modes, a tree for mission composition, and a supervisor for motion permission.\n\nRetry only recoverable failures with a bound and timeout. A goal cancellation request is incomplete until the expected actuator state is verified. Treat missing feedback, unmet preconditions and protective stops as different causes in the event log.'],
    ],
    figureAfter: 'Tick a behaviour tree',
    example: ['Sample only after settling', 'A reactive sequence checks fresh pose, requests a stopped base, deploys the probe and records a sample. If fresh pose fails during deployment, the running probe action is explicitly halted and a supervised hold is entered. Retracting automatically is allowed only if the machine’s recovery conditions are met.'],
    practice: ['A graph search times out repeatedly because the only corridor is blocked. Why cap retries?', 'A bound makes the outcome predictable, releases resources, and escalates the blocked situation. After the bound, remain in the permitted hold or await a new route or operator decision, with the cause logged.'],
    check: ['Which guard directly supports entry to the Sample state on this rover?', ['The last goal message was accepted', 'The estimated station pose is valid and measured base speed is zero', 'The planned path begins at the station'], 1, 'A stationary, valid pose verifies the operational preconditions. Goal acceptance and path geometry describe intended motion.'],
    sources: [sources.behaviour, sources.actions],
  }),
  lesson({
    id: 'ros-interfaces', title: 'Interfaces in ROS 2 Jazzy',
    summary: 'Follow readings, requests and readiness through a robot built with ROS 2 Jazzy.',
    outcome: 'Choose a topic, service or action and diagnose timing, Quality of Service or frame mismatches.',
    prerequisites: ['mission-behaviour', 'wheel-odometry'],
    intuition: 'A radio station can broadcast perfectly while your radio is tuned to another channel. Nothing is broken, and you still hear nothing. Parts of robot software can miss each other in the same way.',
    conceptFigures: {
      'Choose how parts exchange information': 'ros-shapes',
      'Match data, frames, clocks and delivery': ['qos-mismatch', 'transform-time'],
      'Recognise the same roles in robot software': 'base-and-arm',
      'Manage readiness and record versions': 'node-lifecycle',
    },
    concepts: [
      ['Choose how parts exchange information', 'In Robot Operating System 2 (ROS 2), a node is a participant in the computation graph. Topics carry typed streams such as stamped range scans.\n\nServices are short request–response operations such as querying a status. Actions represent long-running goals with feedback, a result and a cancellation protocol. A navigation goal should state what cancellation completion means and how downstream motion is inhibited.\n\nParameters configure node behaviour.'],
      ['Match data, frames, clocks and delivery', 'A publisher sends messages and a subscription receives them. Both state how messages should be delivered, which is called Quality of Service (QoS), and the two statements must be compatible. For example, a subscription requiring reliable delivery cannot connect to a best-effort-only publisher.\n\nFresh sensor data may be more useful than complete delivery, but still define deadline and stale-data handling.\n\nThe tf2 library buffers transforms over time, so transform stamped data at the measurement time.\n\nA robot description file using Unified Robot Description Format (URDF) can carry joint, link, visual, collision and inertial descriptions for different uses.'],
      ['Recognise the same roles in robot software', 'Nav2 for Jazzy uses planner and controller servers, costmaps, which are grids that mark obstacles and make some areas more expensive to cross, and a behaviour-tree navigator to coordinate navigation tasks.\n\nMoveIt 2 describes a manipulation pipeline with kinematics, a planning scene for collision context, motion planning and trajectory processing. Both combine the planning, tracking and mission ideas from earlier lessons. Inspect the documentation for the packages actually installed before selecting plugins or configuring interfaces.'],
      ['Manage readiness and record versions', 'Managed nodes can be configured before being activated and can expose state transitions for orchestration.\n\nEnable survey motion only after observation freshness, required transforms and downstream readiness meet explicit conditions. Record the ROS distribution, packages, QoS and configuration so another setup can reproduce the interface. The same questions about timing and readiness apply to robots built with other software.'],
    ],
    example: ['Diagnose a missing scan', 'A publisher offers best-effort scans, but a subscriber requests reliable delivery. With ROS 2 Jazzy request-versus-offered QoS these settings are incompatible. Deliberately align the policies with the mission’s delivery needs, then check message age and frame transform availability before using scans for motion.'],
    practice: ['Which ROS 2 interface suits a station visit that takes 20 s and can be cancelled?', 'An action lets a client send a goal, observe feedback, request cancellation and obtain a result.'],
    extraPractice: [['After cancelling a station visit, what evidence should a client check before assuming motion has stopped?', 'Confirm the controller or supervisor state proves motion has stopped when the mission contract requires it.']],
    check: ['The scan arrived late, but its header tells when it was captured. Which transform time should be used for mapping?', ['Time of capture, with an error or delay policy if it is unavailable', 'Latest time unconditionally', 'Time the map was originally created'], 0, 'A correct transform places the observation using the robot pose at capture. Using the current pose shifts points when the robot moved between capture and receipt.'],
    sources: [sources.nodes, sources.topics, sources.services, sources.actions, sources.qos, sources.tf2, sources.lifecycle, sources.nav2, sources.moveit, sources.hardware],
  }),
  lesson({
    id: 'robot-simulation', title: 'Simulation, replay and real hardware',
    summary: 'Design repeatable trials and explain which claims each test environment can support.',
    outcome: 'Specify a simulation experiment, a replay comparison and a physical check for one survey failure mode.',
    prerequisites: ['ros-interfaces', 'mission-behaviour'],
    intuition: 'The rover completes a virtual route in every run. In a courtyard trial its sensors see glare that the simulator never modelled. These results answer different questions.',
    conceptFigures: {
      'Choose a model that can answer your question': 'fidelity-levels',
      'Build reproducible experiments': ['dropout-timeline', 'open-or-closed'],
    },
    concepts: [
      ['Choose a model that can answer your question', 'A simulation is a model of the robot and its surroundings that runs on a computer. A kinematic simulation covers only positions and movement. It can verify frame and geometric logic. A physics simulation adds rigid-body dynamics, actuators and contact assumptions.\n\nA sensor simulation can inject dropout, noise, calibration error or delay. Choose the detail that your question needs. Record which conditions are missing from the model, such as terrain compliance or wet-surface reflectance.'],
      ['Build reproducible experiments', 'Record scenario geometry, starting state, random seeds, parameter versions, clock source and exact events. Compare named metrics with declared limits.\n\nReplay recorded inputs to isolate perception or estimator changes and account for timestamps. Replaying unchanged inputs cannot capture how a different controller would change future observations.\n\nSoftware-in-the-loop runs the real controller code against a simulated robot. Hardware-in-the-loop includes some real components with simulated surroundings or interfaces.'],
      ['Use tools as implementations', 'Robot Operating System 2 (ROS 2) Jazzy’s target-platform table names Gazebo Harmonic on supported platforms. This course uses it as an example pairing. A simulator calculates how the robot and scene behave; a visualiser such as RViz displays supplied robot and sensor data.\n\nReal or simulated logs can drive the same interface but must say where they came from. Check simulated time propagation and reset behaviour before comparing runs.'],
    ],
    example: ['Test stale range data', 'In a fixed simulated route inject a 0.60 s scan dropout at t = 5 s, with a stale-data threshold of 0.25 s. Record observation timestamp, inhibit reason and time of the first suppressed motion request. Repeat with a different seed and check a baseline with no dropout. A bench or controlled field test adds evidence about actual timing and braking.'],
    practice: ['Can a deterministic replay prove that a changed controller will stop a real rover sooner?', 'Replay can compare how the controller responds to the chosen logged inputs. Those inputs do not respond to its new commands. Use closed-loop simulation for that interaction and instrument an appropriate physical trial for actual timing and braking.'],
    check: ['Which artifact makes a simulated dropout test reproducible?', ['Only a screenshot of the final path', 'Scenario version, timestamps and injection schedule', 'Only the nominal maximum speed'], 1, 'A precise test setup and event times let another run repeat the input and compare stop requests against the same requirement.'],
    sources: [sources.architecture, sources.locomotion, sources.rep2000, sources.tf2],
  }),
  lesson({
    id: 'shared-space-safety', title: 'Human interaction and fault handling',
    summary: 'Plan visible operating modes, predictable stops and deliberate restart in shared civil workspaces.',
    outcome: 'Identify an exposed person and task, choose risk reductions, and verify a stop and restart requirement in a limited test setup.',
    minutes: 17, prerequisites: ['mission-behaviour', 'obstacle-avoidance'],
    intuition: 'A park steward approaches the stopped rover to clear an obstruction. They need to know whether it is paused, waiting for consent or able to restart when the path clears.',
    conceptFigures: {
      'Identify hazards across tasks and people': 'three-tasks',
      'Reduce exposure and track what remains': 'measures-in-order',
      'Design the handoff with the operator': 'operator-signal',
      'Read the scope before applying a standard': 'separation-budget',
    },
    lab: 'stopping-room', labOptions: { person: true },
    labPrompt: 'The lab opens on the worked example with 0.11 m left at the halt. Reduce the measured distance to 0.82 m and see the requirement fail. What change to the rover would make it pass again?',
    labModelNote: 'The person and the rover move along the same straight line at constant speed. The result covers the time up to the halt and nothing after it.',
    concepts: [
      ['Identify hazards across tasks and people', 'A hazard is a potential source of harm. Risk depends on the severity of harm and the likelihood of it occurring, including exposure.\n\nWalk through travel, sampling, clearing obstructions and maintenance with the people involved. Check intended use and foreseeable mistakes. A visitor may emerge from behind a gate into the rover’s path. A steward may reach between the probe and tray during a pause. A technician may work near a raised probe that can drop when power is lost.\n\nRecord the task, person, harmful event, conditions and what is uncertain about exposure or likelihood.'],
      ['Reduce exposure and track what remains', 'Start with a design change that removes a hazard or reduces it at the source, such as moving a sampling station away from a public pinch point.\n\nAdd engineering measures for remaining hazards, such as physical separation or a protective stop with verified response. Use clear procedures and training for remaining risks, such as a steward’s role during a controlled closure. Check for hazards introduced by a measure, including a barrier that obstructs an exit.\n\nLink each hazard to a measure, testable requirement, test evidence, remaining exposure and the person responsible for follow-up.'],
      ['Design the handoff with the operator', 'Human–robot interaction (HRI) includes how people infer state and command the robot. Make travel, hold, intervention and permitted resume distinguishable.\n\nGive trained operators an accessible indication of the stop cause and the next allowed action. Specify who has authority to command movement and what happens if communications are lost. Validate that a person can understand indications under realistic lighting, noise and workflow.'],
      ['Specify fault detection and response', 'A watchdog is a timer that expects a regular sign of life and acts when the sign stops. On stale perception, control failure or invalid localization, define a fault response that reduces exposure: inhibit base motion, maintain a safe hold for the arm when appropriate, log the cause, and prevent automatic restart when the risk warrants it.\n\nA latched hold persists until configured checks and acknowledgement clear it. Layer protective hardware, guarding and operating procedures according to risk assessment. Ordinary ROS messages and obstacle avoidance do not themselves establish a safety function.'],
      ['Read the scope before applying a standard', 'ISO 10218-1:2025 addresses industrial robots, and ISO 10218-2:2025 addresses industrial robot applications and cells.\n\nISO 3691-4:2023 specifies safety requirements and means of verification for driverless industrial trucks and their systems. The course cites the public scope of each.\n\nFor a warehouse vehicle or manipulator cell, determine which standards and editions apply to the actual machine, environment and integration. An outdoor survey case needs its own applicability and hazard determination.'],
    ],
    figureAfter: 'Specify fault detection and response',
    example: ['Work out the smallest gap in a simulated gate approach', `To reduce contact risk during approach, the model stops and holds when the protective input triggers. A simulated pedestrian approaches along the same line as the rover. The model limits rover speed to 0.60 m/s, detection-to-braking delay to 0.25 s, and pedestrian speed to 0.20 m/s. It uses level ground, straight motion and a fault-response braking magnitude of at least 0.60 m/s². The acceptance criterion is at least 0.10 m of front-to-person separation at halt, including a 0.05 m allowance for initial range error.

- Rover travel is at most 0.60 × 0.25 + 0.60²/(2 × 0.60) = 0.45 m. Halt occurs by 0.25 + 0.60/0.60 = 1.25 s after detection.
- The actor closes at most 0.20 × 1.25 = 0.25 m before halt. At a reported separation of 0.86 m, the smallest possible gap at halt is 0.86 − 0.05 − 0.45 − 0.25 = 0.11 m, which passes the test.
- A boundary-case trace records detection at 5.00 s, command inhibit at 5.05 s, brake onset at 5.25 s and measured halt at 6.25 s. The simulator reports true front-to-person separation of 0.11 m at halt, matching the calculated gap. Record the contact hazard, the stop-and-hold measure, the 0.10 m criterion, the simulated trace and its result together. Hold stays latched until a fresh clear observation, confirmed stopped state and authorised acknowledgement permit restart.

The numerical result applies to this model through the instant of halt. The actor may keep moving afterwards. Occlusion, wet decking, timing variation and people’s responses require separate evidence.`],
    practice: ['An industrial arm can resume after the protective area clears. What should a review establish before implementing that rule?', 'Determine the applicable requirements and hazards of the actual cell. Review visibility, access, restart authority and unexpected-motion exposure. Test the implemented protective and restart behaviour under the appropriate verification and validation plan.'],
    extraPractice: [
      ['In the same gate test, reported separation falls to 0.82 m. Does the stop meet the 0.10 m criterion?', 'The smallest possible gap is 0.82 − 0.05 − 0.45 − 0.25 = 0.07 m, below the required 0.10 m. Record a failed separation criterion even if the software inhibit occurred on time.'],
    ],
    checkRevision: 2,
    check: ['The model passes at 0.86 m. Which test record directly supports the simulated separation-at-halt criterion?', ['Path clearance and a planner completion timestamp', 'Front-to-actor separation sampled at measured halt', 'A brake request timestamp and configured deceleration'], 1, 'The outcome is separation when motion has stopped. The other records describe the path or braking inputs rather than the measured outcome.'],
    sources: [sources.isoRobot, sources.isoCell, sources.isoTruck, sources.actions, sources.risk],
  }),
  lesson({
    id: 'verification-and-validation', title: 'Verification and operational validation',
    summary: 'Connect claims to reproducible tests and evaluate fitness for the intended survey task.',
    outcome: 'Write a testable requirement, identify negative scenarios and state what evidence remains necessary for the intended environment.',
    minutes: 16, prerequisites: ['shared-space-safety', 'robot-simulation'],
    intuition: 'The platform passes a unit test for cancelling motion. The park operator asks whether the rover will reliably yield on a crowded, wet boardwalk. Each claim needs evidence at its own level.',
    conceptFigures: {
      'Match evidence to the intended claim': 'built-right',
      'Set acceptance before collecting results': 'three-times',
      'Describe the operating domain and monitor it': 'operating-domain',
      'Quantify what zero failures can support': ['independent-runs', 'zero-failures'],
    },
    lab: 'clean-runs',
    labPrompt: 'Start with 30 clean runs and a true failure chance of 1%. The record would come out clean 74% of the time. How many clean runs bring the upper bound below 1%? Then mark the runs as copies.',
    labModelNote: 'Every run has the same chance of failing and is independent of the others. The bound applies only to the conditions the runs were drawn from.',
    concepts: [
      ['Match evidence to the intended claim', 'Verification asks whether specified requirements are met. Validation asks whether the system serves its intended purpose in its intended environment. A test with known positions checks one transform.\n\nAn operating trial with stewards examines whether the workflow and fault indications support their needs. Maintain a trace from hazard or stakeholder need to requirement, evidence, result and residual limitation.'],
      ['Set acceptance before collecting results', 'Specify initial pose, route and participants, sensor conditions, timestamp basis, injection time, metrics and pass criteria.\n\nInclude false-clear and false-stop cases, a disconnected map, ambiguous landmarks, saturated actuators, cancellation and missing measurements.\n\nJudge results against a separate source of truth where possible, such as hand-derived distances, surveyed targets or externally observed stop times. Distinguish the decision time, motor command time and actual halt time.'],
      ['Describe the operating domain and monitor it', 'State the allowed surfaces, speed range, lighting, weather, supervision and human access for the intended mission. This set of conditions is the operational design domain.\n\nDecide which boundaries are observable while running and what response is justified when a boundary is crossed or uncertain. On the survey rover, pose validity and scan freshness are monitorable. Surface braking capacity may need a separate restriction, test or inspection.'],
      ['Quantify what zero failures can support', String.raw`Start with two independently prepared simulated boardwalk crossings, each drawn from the same scenario distribution. If each crossing has a failure probability of 0.10, each has a 0.90 chance of no failure. Independence lets us multiply, so the chance both pass is 0.90 × 0.90 = 0.81. Copy the first crossing’s log and both reported passes come from one trial, with probability 0.90 in this example.

Now suppose 30 independently generated simulated runs draw from the same declared scenario distribution. Each run either meets or fails a predeclared requirement, with the same unknown failure probability $p$. With no failures, the chance of that result is $(1-p)^{30}$. Equating it to 0.05 gives the exact one-sided 95% upper confidence bound $p_U=1-0.05^{1/30}\approx 0.095$. Zero failures in 30 runs therefore supports an upper bound of about 9.5% for this trial distribution with those assumptions. Across repeated experiments the confidence procedure covers the true probability at least 95% of the time under the model. Repeating one deterministic trace can check repeatability. Those copies cannot be treated as independent runs for this bound, and no inference here covers untested field conditions.`],
      ['Use each test for the claim it can support', 'Unit checks catch regression in mathematics. Simulation exercises interactions against a model.\n\nReplay probes behaviour on a fixed input trace. A controlled field trial tests selected physical and human workflows. A pass is bounded by tested surface, lighting, actors, speeds and variants. Maintain a versioned record and decide what changes trigger regression or renewed validation.'],
    ],
    example: ['A testable freshness requirement', 'In the simulated scenario at rest or below 0.60 m/s, the supervisor shall inhibit new forward requests at the first decision tick with scan age above 0.25 s, at most 0.05 s later. Inject a stale scan and compare measured decision and command events with a shared clock. Measure braking separately to establish actual stopping performance.'],
    practice: ['What evidence would validate the pause indication for wildlife reserve staff?', 'Run a controlled representative workflow with staff and record whether they recognise the pause, identify its cause and take the intended acknowledgement or intervention. Document lighting, noise, role training and device conditions, along with the pass criteria and observed failures.'],
    extraPractice: [
      ['Two boardwalk logs show different timestamps but replay the same sensor inputs from one wet-surface setup. What would make two traces independent evidence for the failure calculation?', 'Run two separate trials using independently sampled initial conditions and sensor disturbances from the declared distribution. Reset retained simulator state between trials and inspect shared conditions or faults that may still couple the runs. Different log timestamps alone give two views of one trial.'],
      ['Thirty fresh independent simulations from the declared distribution have zero separation failures. Do they support an upper failure bound of 1% at 95% confidence?', 'No. For p = 0.01, observing zero failures in 30 trials still has probability 0.99³⁰ ≈ 0.74. The exact upper bound is about 9.5% for the tested distribution.'],
    ],
    check: ['A simulator shows a stop command within the required time after sensor dropout. What claim is supported?', ['The rover always stops before a person', 'The simulated response met the specified command-time criterion in that test setup', 'The rover passed all applicable industrial standards'], 1, 'The trace measures a scoped command response. Real stopping distance and standards conformity require additional, suitable evidence.'],
    sources: [sources.architecture, sources.isoCell, sources.isoTruck, sources.binomial],
  }),
];
