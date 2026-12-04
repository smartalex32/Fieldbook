# Robotics & Autonomous Systems course plan

Status: Batch 7 preliminary plan (research and instructional design only). No course files, registry entries or roadmap rows were changed. Prepared 2026-12-04 by an AI research agent (Claude Sonnet 5.5). No Gemini source or handoff was used. Independent AI review and human subject-matter expert (SME) approval are both pending.

## Audience and scope

Course ID `robotics-autonomous-systems` (roadmap row: P3, prerequisites "Programming, mechanics and matrices", scope "Kinematics, sensing, feedback and safe civil autonomy", dependencies "Coordinate systems, estimation, embedded systems"). Lesson IDs use the `rob-` prefix. Discipline key `sensors`, beside GNC, Sensor Fusion and Embedded. Difficulty `Applied`, with a Foundations entry for readers new to robot kinematics.

**Audience.** Software, mechanical and electrical engineers who have written code, can multiply matrices and have met rigid-body mechanics, and now need to understand how robots move, sense, plan, are programmed and are made safe. Readers who have taken Coordinate Systems & Transformations, Sensor Fusion and GNC reach the advanced lessons faster. Each such lesson links back rather than re-teaching, and carries a short refresher so a direct visit still works.

**Defaults applied.** Audience, scope and exclusions follow the brief defaults, narrowed by the user's topic list: transforms, forward and inverse kinematics, Denavit–Hartenberg (DH) parameters, dynamics, control, SLAM (simultaneous localization and mapping), planning, ROS 2, human–robot interaction (HRI), safety and verification and validation (V&V). SI units, international English, right-handed frames, column vectors and active rotations, consistent with the Coordinate Systems course. **Civilian only.** The course covers industrial and collaborative manipulators, service and logistics mobile robots, inspection robots, agricultural and environmental field robots and research platforms. Review checkpoint is `no`, so the plan runs to the end. A single synthetic scenario threads the course: a **Cascade Basin inspection cart and a small arm** that sample water at a monitoring station. It extends the inspection-cart example already used in GNC (`guidance-navigation-control/inspection-cart-capstone`). It has no real-world dependency.

### Boundaries with published courses

| Neighbour | Already owns | This course does |
| --- | --- | --- |
| Coordinate Systems & Transformations (`coordinate-systems-transformations/homogeneous-transforms`, `/quaternions-and-slerp`, `/euler-order-and-gimbal-lock`, `/axis-angle`, `/sensor-body-world-chains`) | Frame conventions, rotation representations, homogeneous transforms, chains | Reuses them. Adds chains of joint-dependent transforms, twists and screw motion, and robot frame trees. One refresher lesson, no re-derivation. |
| Sensor Fusion & State Estimation (`sensor-fusion-state-estimation/kalman-filter`, `/extended-kalman-filter`, `/particle-filter`, `/measurement-association`, `/measurement-timing`) | Filters, association, consistency | Applies them to robot localization and mapping. Adds occupancy grids, scan matching and factor-graph SLAM. |
| Guidance, Navigation & Control (`guidance-navigation-control/pid-control`, `/state-space`, `/path-following`, `/trajectory-tracking`, `/model-predictive-control`, `/rigid-body-kinematics`, `/dead-reckoning-and-gnss`, `/civil-robotics-assessment`) | Feedback design, path following, MPC, navigation | Manipulator joint and task-space control, mobile-robot tracking as an application, and system integration. Does not re-derive PID, LQR or MPC. |
| Embedded & Real-Time Systems (`emb/can-bus-sensors-actuators`, `/timers-counters-pwm`, `/rtos-real-time-taxonomy`, `/watchdogs-fault-safety`) | Firmware, buses, deadlines | Uses them as the actuator and safety hardware layer. |
| Electrical Engineering Fundamentals (this batch: `ee-motors-generators-basics`, `ee-linear-regulators-thermal`) | DC motor model, drivers, power | Linked as preparation for actuator lessons. A refresher keeps the lesson standalone. |
| Applied Engineering Mathematics (`applied-engineering-mathematics/matrix-models`, `/vectors-and-projections`, `/eigenvectors-and-modes`) | Matrix algebra | Applied. |
| Numerical Methods (`numerical-methods/numerical-optimization`, `/conditioning-and-stability`) | Newton iteration, conditioning | Used in numerical IK and singularity discussion. |
| Distributed Systems, Computer Networking | Messaging semantics, latency | ROS 2 discovery, QoS and clock topics link to them. |
| Software Testing & Quality Engineering, VV&A | Test design and evidence | Robot-specific V&V (simulation fidelity, scenario coverage, field trials) links to them. |
| Computer Graphics, GIS | Rendering, maps | Robot maps and visualisation are local. |

**Study time (planning basis).** 29 lessons at 40 min average is 1,160 min, 10 unit assessments at 25 min is 250 min, and a capstone of 600 min gives 2,010 min, about 33.5 h. The plan allows a staged release without ID changes: Release A is groups 1 and 2 (lessons 1–17), Release B adds group 3.

## Sources and provenance

Retrieval date for web sources is **2026-12-04**. Status vocabulary (Inspected, Inspected (partial), Search snippet, Identified, Blocked) is defined in the [Electrical Engineering Fundamentals plan](electrical-engineering-fundamentals-course-plan.md#sources-and-provenance) and used identically here.

| ID | Source and locator | Status | What was read | Supports |
| --- | --- | --- | --- | --- |
| ROB-S01 | Kevin M. Lynch and Frank C. Park, *Modern Robotics: Mechanics, Planning, and Control*, Cambridge University Press, 2017. Online preprint "version 2", December 2019. [Wiki and contents](https://hades.mech.northwestern.edu/index.php/Modern_Robotics), [video supplement](https://modernrobotics.northwestern.edu/) | Inspected | Chapter list 1–13 and appendices A–D; section titles of chs. 4, 5, 6, 8, 10, 11; Coursera sequence mapping | Independent curriculum 1: configuration space, rigid-body motions, forward kinematics (product of exponentials), velocity kinematics and statics, inverse kinematics, closed chains, dynamics, trajectory generation, motion planning, control, grasping, wheeled mobile robots |
| ROB-S02 | Stanford University, CS223A / ME320 *Introduction to Robotics*, Winter 2026, Khatib and Ganguly. [Course page](http://cs.stanford.edu/groups/manips/teaching/cs223a/) | Inspected | Schedule: spatial descriptions, articulated body systems, forward kinematics, Jacobians, inverse kinematics and workspace, trajectory generation, dynamics, joint space control, operational space control; grading and textbook note | Independent curriculum 2: manipulator course sequence |
| ROB-S03 | Steven M. LaValle, *Planning Algorithms*, Cambridge University Press, 2006. [Online book](http://lavalle.pl/planning/) | Inspected (partial) | Part and chapter list only. Chapter blurbs name DH parameters (ch. 3), RRTs and PRMs (ch. 5), Kalman and particle filtering (ch. 11). Section text not read. | Planning, configuration space, sampling-based planning, planning under uncertainty |
| ROB-S04 | C. Cadena, L. Carlone, H. Carrillo, Y. Latif, D. Scaramuzza, J. Neira, I. Reid, J. J. Leonard, "Past, Present, and Future of SLAM: Toward the Robust-Perception Age," *IEEE Trans. Robotics* 32(6):1309–1332, 2016, DOI 10.1109/TRO.2016.2624754. [arXiv 1606.05830](https://arxiv.org/abs/1606.05830) | Inspected (partial) | Title, authors, venue and abstract. Paper body not read. | SLAM survey and open questions |
| ROB-S05 | Timothy D. Barfoot, *State Estimation for Robotics*, 2nd ed., Cambridge University Press, 2024. [Author page](https://asrl.utias.utoronto.ca/~tdb/) and [draft PDF compiled 2026-09-02](https://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf) | Inspected (partial) | Full table of contents, first pages and revision history through local text extraction. Chapters read: 1–5 and 7–10 headings. | Estimation machinery, 3D geometry, matrix Lie groups, pose and pose-and-point estimation; second source for SLAM and localization |
| ROB-S06 | Open Robotics, *ROS 2 documentation source*, `Releases.rst`, `Releases/Release-Lyrical-Luth.rst`, `Releases/Release-Kilted-Kaiju.rst`, Lyrical `supported-platforms.rst` (raw files from the `ros2/ros2_documentation` repository, rolling branch). Also [REP 2000 "ROS 2 Releases and Target Platforms"](https://reps.openrobotics.org/rep-2000/) | Inspected | Distribution table, Lyrical release text ("Long Term Support (LTS) release, supported until May 2031"), Kilted release text, platform tiers. REP 2000 read in part. The rendered `docs.ros.org` pages are behind a bot wall. | ROS 2 distributions, support windows, platforms. See VER-B7-ROB-01. |
| ROB-S07 | Nav2 project, [Nav2 documentation (rolling)](https://docs.nav2.org/rolling/) | Inspected | Overview, component list (BT Navigator, Planner, Controller, Smoother, Behavior, Costmap 2D, Lifecycle Manager, Map Server, Route Server, Docking Server, Collision Monitor, Waypoint Follower) and the distribution support table | Mobile navigation stack architecture |
| ROB-S08 | ROS 2 concepts and QoS documentation, `docs.ros.org/en/rolling/Concepts/...` | Blocked | Bot wall. The corresponding raw `.rst` paths returned 404. | Nodes, topics, services, actions, QoS. **Authors must inspect before writing the ROS 2 lessons.** |
| ROB-S09 | ISO 10218-1:2025 and ISO 10218-2:2025 (industrial robots, safety requirements; robot and integration); ISO/TS 15066 (collaborative robot systems); ISO 13482 (personal care robots); ISO 3691-4 (driverless industrial trucks); ISO 12100 (risk assessment); ISO 13849-1 (safety-related control systems); IEC 61508 | Search snippet, Blocked, Identified | A search summary of the iso.org catalogue pages stated that both parts of ISO 10218 were published in February 2025 (Part 1 edition 3, Part 2 edition 2) and exclude medical, military, underwater and public-access service or consumer robots. Direct fetches of all ISO pages returned 403. | Safety standards families. **Treat scope and edition claims as leads. See VER-B7-ROB-03 to -05.** |
| ROB-S10 | John J. Craig, *Introduction to Robotics: Mechanics and Control*, 4th ed.; Bruno Siciliano, Lorenzo Sciavicco, Luigi Villani, Giuseppe Oriolo, *Robotics: Modelling, Planning and Control*, Springer, 2009 (Springer page redirected to login); Peter Corke, *Robotics, Vision and Control*, 3rd ed., Springer; Sebastian Thrun, Wolfram Burgard and Dieter Fox, *Probabilistic Robotics*, MIT Press, 2005; Roland Siegwart, Illah Nourbakhsh and Davide Scaramuzza, *Introduction to Autonomous Mobile Robots*, 2nd ed., MIT Press, 2011; Michael A. Goodrich and Alan C. Schultz, "Human–Robot Interaction: A Survey," *Foundations and Trends in HCI* 1(3), 2007; Murphy, *Introduction to AI Robotics* | Identified / Blocked | Bibliographic records only. | Convention cross-checks (DH, dynamics, mobile kinematics), SLAM and localization, HRI |

## Coverage map

The core map is anchored on Modern Robotics (ROB-S01) and CS223A (ROB-S02). LaValle (ROB-S03), Barfoot (ROB-S05) and Cadena et al. (ROB-S04) supply planning, estimation and SLAM, and Nav2 (ROB-S07) and the ROS 2 release documents (ROB-S06) supply software. Safety and HRI use identified standards and surveys and are flagged.

| Topic | Reference | Destination |
| --- | --- | --- |
| What a robot is, sense–plan–act, degrees of freedom | S01 ch. 1–2; S02 intro | `rob-what-is-a-robot`, `rob-configuration-space-dof` |
| Configuration space, Grübler count, task space and workspace | S01 ch. 2; S03 ch. 4 | `rob-configuration-space-dof` |
| Rigid-body motions, SE(3), twists | S01 ch. 3; S02 spatial descriptions; S05 ch. 7–8 | `rob-frames-and-twists-refresher` |
| Forward kinematics, DH parameters and product of exponentials | S01 ch. 4, App. C; S02 forward kinematics; S03 ch. 3 | `rob-forward-kinematics-dh-poe` |
| Velocity kinematics, Jacobian, singularities, manipulability, statics | S01 ch. 5; S02 Jacobians | `rob-velocity-jacobian-singularities` |
| Inverse kinematics (analytic and numerical), workspace | S01 ch. 6; S02 inverse kinematics | `rob-inverse-kinematics` |
| Closed chains and parallel mechanisms | S01 ch. 7 | deferred, see Future candidates |
| Wheeled mobile robot kinematics, nonholonomic constraints | S01 ch. 13 | `rob-wheeled-kinematics` |
| Odometry and error growth | S05 ch. 9; GNC dead reckoning | `rob-odometry-motion-error` |
| Dynamics of open chains (Lagrange and Newton–Euler) | S01 ch. 8; S02 dynamics | `rob-lagrange-newton-euler-dynamics` |
| Actuators, transmissions, motor models | S02 joint space control; EE course | `rob-actuators-transmissions-motors` |
| Trajectory generation | S01 ch. 9; S02 trajectory generation | `rob-trajectory-generation-collision` |
| Joint-space and motion control | S01 ch. 11; S02 joint space control | `rob-joint-control-gravity-compensation` |
| Force, impedance and operational-space control | S01 ch. 11; S02 operational space control | `rob-task-space-impedance-force-control` |
| Mobile-robot tracking | S01 ch. 13; GNC | `rob-mobile-trajectory-tracking` |
| Grasping and manipulation | S01 ch. 12 | deferred |
| Robot sensors and calibration | S05; S10 (identified) | `rob-robot-sensors-calibration` |
| Occupancy mapping | S10 Thrun (identified) | `rob-occupancy-grids-mapping` |
| Localization (EKF, particle filter / Monte Carlo localization) | S05 ch. 4; fusion course; S03 ch. 11 | `rob-localization-monte-carlo-ekf` |
| SLAM (factor graphs, loop closure, observability, open problems) | S04; S05 ch. 9–10 | `rob-slam-factor-graphs` |
| Graph search planning, costmaps | S03 ch. 2; S07 | `rob-graph-search-costmaps` |
| Sampling-based planning (PRM, RRT, RRT*) | S03 ch. 5; S01 §10.5 | `rob-sampling-based-planning` |
| Motion planning, collision checking, time scaling | S01 ch. 9–10 | `rob-trajectory-generation-collision` |
| Task planning, state machines, behavior trees | S07 (behavior trees) | `rob-task-planning-behavior-trees` |
| ROS 2 architecture, QoS, tf, lifecycle | S06; S08 (blocked) | `rob-ros2-computation-graph-qos`, `rob-ros2-tf-time-lifecycle` |
| Navigation and manipulation software stacks | S07; MoveIt (identified) | `rob-nav2-moveit-stack` |
| HRI, shared autonomy | S10 Goodrich and Schultz (identified) | `rob-hri-shared-autonomy` |
| Robot safety standards and risk assessment | S09 | `rob-robot-safety-standards-risk` |
| Functional safety architecture | S09 | `rob-functional-safety-architecture` |
| V&V in simulation, hardware-in-the-loop and field | S04 (testing and robustness questions); testing courses | `rob-vv-simulation-hil-field` |
| Autonomy assurance, operational design domain (ODD), runtime monitors | S09 (identified) | `rob-autonomy-assurance-safety-case` |
| Reinforcement learning for control, learning-based perception | not in S01–S03 | deferred to AI/ML follow-up |
| Aerial, underwater, space and humanoid platforms | not in the core syllabi | deferred as specialist platforms |
| Weapons, lethal autonomy, targeting, covert surveillance | n/a | excluded |

## Outline

Prerequisites point only backward. "Visual" names a static figure (F), a lab (L, see Labs) or none.

### Group 1. Robot motion (Foundations)

Describe where a robot is, how its joints and wheels produce motion, and how to compute it.

**Unit 1. Robots and configuration**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-what-is-a-robot` | What is a robot? Describe a robot as a sense–plan–act system and classify civilian types. | none | Sensing, computing, actuation; autonomy levels as a spectrum; manipulators versus mobile robots; where humans stay in the loop | F: sense–plan–act loop |
| `rob-configuration-space-dof` | Degrees of freedom and configuration space. Count degrees of freedom and distinguish joint, task and configuration space. | `rob-what-is-a-robot` | Generalized coordinates; Grübler's formula (with its limits); joint limits; workspace and reachable set | F: 2R workspace |
| `rob-frames-and-twists-refresher` | Frames, transforms and twists for robots. Chain frames and read a spatial velocity. | `rob-configuration-space-dof` | Homogeneous transforms (link to Coordinate Systems); non-commuting rotations; twist as angular plus linear velocity; frame trees (base, tool, camera) | L-02 |

**Unit 2. Manipulator kinematics**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-forward-kinematics-dh-poe` | Forward kinematics. Compute end-effector pose with DH parameters and the product of exponentials. | `rob-frames-and-twists-refresher` | Standard versus modified DH (state which convention each reference uses); product of exponentials; planar 2R as running example | L-01 |
| `rob-velocity-jacobian-singularities` | Jacobians and singularities. Map joint rates to tool velocity, find singularities and map forces to torques. | `rob-forward-kinematics-dh-poe` | Jacobian; singularity from loss of rank; manipulability; statics τ = Jᵀ F; conditioning of the map | L-01 |
| `rob-inverse-kinematics` | Inverse kinematics. Solve analytically for a planar arm and describe a numerical method. | `rob-velocity-jacobian-singularities` | Reachability and no-solution cases; elbow-up and elbow-down; Newton or damped least-squares iteration (link `numerical-methods/numerical-optimization`); redundancy | L-01 |

**Unit 3. Mobile robot motion**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-wheeled-kinematics` | Wheeled mobile robots. Derive differential-drive and car-like kinematics and recognise nonholonomic limits. | `rob-frames-and-twists-refresher` | Unicycle model; v and ω from wheel rates; turning radius; Ackermann steering; no sideways motion | L-03 |
| `rob-odometry-motion-error` | Odometry and drift. Integrate wheel odometry and predict error growth. | `rob-wheeled-kinematics` | Dead reckoning; heading error versus position error; slip; calibration of wheel radius and track; link GNC and fusion | L-03 |

### Group 2. Dynamics, control and perception (Applied)

Model forces, control joints and tasks, and give the robot a map and a position.

**Unit 4. Dynamics and actuators**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-lagrange-newton-euler-dynamics` | Robot dynamics. Write M(q) q̈ + C(q, q̇) q̇ + g(q) = τ for a simple arm and interpret each term. | `rob-velocity-jacobian-singularities` | Mass matrix, Coriolis and centripetal, gravity; Lagrangian and Newton–Euler as two routes; inertia varies with configuration | L-04 |
| `rob-actuators-transmissions-motors` | Actuators and transmissions. Reflect motor torque and inertia through a gear ratio and size a motor. | `rob-lagrange-newton-euler-dynamics` | DC motor torque constant and back-EMF (link EE); gear ratio N reflects inertia by N²; torque–speed limits; backlash and compliance; thermal limit | F: motor, gearbox, joint |

**Unit 5. Robot control**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-joint-control-gravity-compensation` | Joint control. Design PD control with gravity compensation and describe computed-torque control. | `rob-actuators-transmissions-motors` | PD plus gravity; critical damping Kd = 2√(J·Kp); computed torque; saturation and windup (link GNC) | L-04 |
| `rob-task-space-impedance-force-control` | Task-space, impedance and force control. Choose position, force or impedance control for a contact task. | `rob-joint-control-gravity-compensation` | Operational-space idea; impedance as virtual spring–damper; contact stability; force sensing | F: contact with a surface |
| `rob-mobile-trajectory-tracking` | Mobile-robot tracking. Apply pure pursuit and a kinematic tracker and describe cross-track error. | `rob-wheeled-kinematics`, `rob-joint-control-gravity-compensation` | Lookahead; cross-track and heading error; velocity limits; link `guidance-navigation-control/path-following`, `/trajectory-tracking` | L-03 |

**Unit 6. Perception, mapping and localization**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-robot-sensors-calibration` | Robot sensors and calibration. Choose and calibrate encoders, IMUs, lidar and cameras. | `rob-odometry-motion-error` | Proprioceptive versus exteroceptive; extrinsic and intrinsic calibration; hand–eye idea; timestamping (link fusion) | F: sensor frames on the cart |
| `rob-occupancy-grids-mapping` | Occupancy grids. Update a grid with log-odds and a range-sensor model. | `rob-robot-sensors-calibration` | Free, occupied, unknown; inverse sensor model; log-odds update; resolution trade-off | L-05 |
| `rob-localization-monte-carlo-ekf` | Localization. Compare EKF and Monte Carlo localization against a known map. | `rob-occupancy-grids-mapping` | Motion and measurement updates (link fusion); particle weights and resampling; kidnapped robot and degeneracy | L-06 |
| `rob-slam-factor-graphs` | SLAM. Explain the front end, back end, loop closure and why drift persists without it. | `rob-localization-monte-carlo-ekf` | Factor graph and pose graph; data association; loop closure; observability; open problems per Cadena et al. | F: pose graph with a loop closure |

### Group 3. Planning, software, interaction and assurance (Advanced)

Plan motion and tasks, build the software stack, work safely beside people, and assemble evidence.

**Unit 7. Planning**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-graph-search-costmaps` | Graph search and costmaps. Run A* on a costmap and choose a heuristic. | `rob-occupancy-grids-mapping` | Dijkstra and A*; admissible and consistent heuristics; inflation layers; replanning | L-07 |
| `rob-sampling-based-planning` | Sampling-based planning. Explain PRM and RRT and what completeness means. | `rob-graph-search-costmaps`, `rob-configuration-space-dof` | Probabilistic completeness; narrow passages; asymptotic optimality (RRT*); path smoothing | L-08 |
| `rob-trajectory-generation-collision` | Trajectories and collision checking. Time-scale a path under velocity and acceleration limits and check collisions. | `rob-sampling-based-planning`, `rob-inverse-kinematics` | Path versus trajectory; polynomial and trapezoidal profiles; jerk limits; collision primitives | L-08 |
| `rob-task-planning-behavior-trees` | Task logic. Structure a mission as a state machine or behavior tree. | `rob-trajectory-generation-collision` | State machines; behavior-tree nodes (sequence, fallback, condition, action); failure handling; recovery behaviors | F: tree for a sampling mission |

**Unit 8. Robot software with ROS 2**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-ros2-computation-graph-qos` | ROS 2 computation graph and QoS. Choose topics, services or actions and compatible QoS. | `rob-task-planning-behavior-trees` | Nodes, topics, services, actions; DDS middleware concept; QoS reliability, durability, history, deadline; discovery (link Networking, Distributed Systems) | L-09 |
| `rob-ros2-tf-time-lifecycle` | Frames, time and lifecycle. Use tf2, simulation time and lifecycle nodes. | `rob-ros2-computation-graph-qos`, `rob-frames-and-twists-refresher` | Transform tree and timestamps; extrapolation errors; sim time versus wall time; lifecycle states; launch and parameters | F: tf tree |
| `rob-nav2-moveit-stack` | Navigation and manipulation stacks. Map planner, controller, costmap and behavior-tree components to the course concepts. | `rob-ros2-tf-time-lifecycle`, `rob-mobile-trajectory-tracking` | Nav2 server structure; MoveIt planning pipeline (identified); configuration versus code; distribution choice and support windows | F: stack block diagram |

**Unit 9. Human–robot interaction and safety**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-hri-shared-autonomy` | HRI and shared autonomy. Match interaction style, feedback and handover to the task and operator. | `rob-task-planning-behavior-trees` | Supervisory control; levels of autonomy; situation awareness and trust; teleoperation latency; handoff and takeover | F: autonomy and handoff |
| `rob-robot-safety-standards-risk` | Risk assessment and robot safety standards. Apply the hazard-to-risk-reduction process and name the standard families. | `rob-hri-shared-autonomy` | Hazard identification; risk estimation; the three-step reduction order (inherent design, safeguarding, information for use); collaborative operation modes; scope limits of each standard | F: risk-reduction hierarchy |
| `rob-functional-safety-architecture` | Safety functions and architecture. Design a protective stop and a speed-and-separation function. | `rob-robot-safety-standards-risk`, `emb/watchdogs-fault-safety` | Protective and emergency stop; safe torque off idea; monitored speed; redundancy and diagnostics; separation distance budget | L-10 |

**Unit 10. Verification, validation and assurance**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `rob-vv-simulation-hil-field` | Robot V&V. Plan simulation, hardware-in-the-loop and field evidence and state what each does not show. | `rob-functional-safety-architecture`, `rob-nav2-moveit-stack` | Simulation fidelity; scenario coverage; metrics (success rate, cross-track error, stopping distance); statistical confidence of trials; replay of recorded data | F: evidence ladder |
| `rob-autonomy-assurance-safety-case` | Autonomy assurance. Define an operating domain, runtime monitors and a safety-case argument. | `rob-vv-simulation-hil-field` | Operational design domain; runtime monitors and fallbacks; hazard-driven safety argument (claim, argument, evidence); limits of learned components; field monitoring | F: safety-case structure |

Course `capstone`, id `rob-sampling-cart-arm-capstone`: specify, simulate and defend the Cascade Basin cart-and-arm sampling mission. Task and criteria are in Assessment.

Lesson count: 29. Groups: 3. Units: 10. Unit assessments: 10. Capstone: 1.

### Notation

Right-handed frames, column vectors, active rotations. `R` rotation matrix, `p` position, `T ∈ SE(3)` pose. `q` joint vector, `q̇` joint velocity, `τ` joint torque (N·m), `J(q)` Jacobian, `M(q)` mass matrix, `g(q)` gravity torque. `V` twist (angular, linear). `v` linear speed (m/s), `ω` angular rate (rad/s). `r` wheel radius and `b` track width (m). `Kp`, `Kd` PD gains. Subscript `s` space frame, `b` body frame. Each lesson states which DH convention it uses.

## Labs

All labs are deterministic pure JavaScript models. Randomised labs use a visible seed so results are reproducible.

| ID | Title | Relationship shown | Controls | Used by | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| L-01 | Planar 2R arm | FK, IK solutions, workspace, Jacobian ellipse and singularities | Link lengths, joint angles or tip target, elbow branch | `rob-forward-kinematics-dh-poe`, `rob-velocity-jacobian-singularities`, `rob-inverse-kinematics` | Planar, rigid, no joint limits unless set. Not a spatial arm. |
| L-02 | Frame chain and rotation order | Result of composing rotations in different orders and frame-tree transforms | Axis angles, order, point | `rob-frames-and-twists-refresher` | Exact rotation matrices, no numerical drift. |
| L-03 | Differential drive and odometry | Path from wheel rates; drift from heading, wheel-radius and track errors; pure-pursuit tracking | v, ω or wheel rates, error terms, lookahead, seed | `rob-wheeled-kinematics`, `rob-odometry-motion-error`, `rob-mobile-trajectory-tracking` | Kinematic model on a flat surface, no slip dynamics unless stated. |
| L-04 | Joint response | PD step response with and without gravity, critical damping | J, Kp, Kd, gravity torque, torque limit | `rob-lagrange-newton-euler-dynamics`, `rob-joint-control-gravity-compensation` | Single link, rigid, linear friction. |
| L-05 | Occupancy grid | Log-odds update as measurements accumulate | Sensor model hit and miss probabilities, grid size, scan pattern | `rob-occupancy-grids-mapping` | Independent cells, static world. |
| L-06 | Particle localization | Particle cloud, weights, effective sample size, resampling | Particles, motion noise, sensor noise, seed | `rob-localization-monte-carlo-ekf` | Known map, 2D, simplified range model. |
| L-07 | Grid A* | Expanded nodes, path length, heuristic effect and inflation | Heuristic, inflation radius, grid | `rob-graph-search-costmaps` | 4-connected unit-cost grid with optional cost layer. |
| L-08 | Sampling-based planner | PRM and RRT growth in a 2D workspace with obstacles | Samples, step size, goal bias, seed | `rob-sampling-based-planning`, `rob-trajectory-generation-collision` | Point robot in 2D, probabilistic. Results vary with seed. |
| L-09 | QoS compatibility | Publisher and subscriber QoS match or mismatch | Reliability, durability, history, depth, deadline | `rob-ros2-computation-graph-qos` | Rules entered from the inspected release documentation. See VER-B7-ROB-06. |
| L-10 | Separation distance budget | Distance needed to stop before contact, with each term separated | Human speed, reaction time, stopping time and distance, robot speed, margin | `rob-functional-safety-architecture` | Teaching model with named terms. It is not the formula of any standard and does not demonstrate compliance. |

Static figures (F) are planned for the lessons marked F above. Lessons marked none are definitional or discussion-based.

## Independently solvable cases and edge checks

All numbers were recomputed by the research agent with a script on 2026-12-04.

| Case | Setup | Result | Edge exercised |
| --- | --- | --- | --- |
| Planar 2R IK | Link lengths 0.5 m and 0.3 m, target (0.5, 0.3) m | Branch A: (θ₁, θ₂) = (0°, 90°). Branch B: (61.93°, −90°). Both reach the target | Two solutions. A target at 0.9 m is unreachable (reach 0.8 m). A target inside 0.2 m is unreachable. |
| Jacobian | Same arm at (0°, 90°) | J = [[−0.3, −0.3], [0.5, 0]] m, det J = 0.15 m². Tip velocity (0, 0.1) m/s needs q̇ = (0.2, −0.2) rad/s | Determinant equals l₁l₂ sin θ₂. |
| Singularity | Same arm, tip x-velocity 0.1 m/s commanded | Joint speed norm 0.333 rad/s at θ₂ = 90°, 6.52 rad/s at 5°, 32.6 rad/s at 1° | Required joint rates grow without bound near θ₂ = 0. |
| Static torque | Tip force (0, −10) N at (0°, 90°) | τ = Jᵀ F = (−5, 0) N·m | Shoulder carries the load, elbow torque is zero in this posture. |
| Rotation order | Rz(90°) after Rx(90°) applied to (1, 0, 0) versus the reverse | (0, 1, 0) versus (0, 0, 1) | Rotations do not commute. |
| Differential drive | r = 0.1 m, b = 0.4 m, ωL = 10 and ωR = 12 rad/s | v = 1.10 m/s, ω = 0.50 rad/s, turning radius 2.20 m | Equal wheel rates give straight motion with infinite radius. |
| Heading drift | 1° heading bias over 10 m of straight travel | Lateral error 0.175 m | Small heading error dominates position error. A 1% wheel-radius error gives 0.10 m along-track error over 10 m. |
| PD gains | J = 0.05 kg·m², Kp = 20 N·m/rad | ωn = 20 rad/s, critically damped Kd = 2.0 N·m·s/rad | Unequal damping leads to overshoot or sluggish response. |
| Gravity torque | 2 kg point mass at 0.3 m, 60° from vertical, g = 9.81 m/s² | 5.10 N·m | Gravity torque varies with configuration. |
| Stopping distance | v = 1.5 m/s, deceleration 1 m/s², reaction time 0.2 s | 0.30 m + 1.125 m = 1.425 m | Reaction distance counts. |
| Separation budget | Human 1.6 m/s, system reaction 0.1 s, robot stop 0.3 s, robot speed 1.0 m/s, robot stopping distance 0.15 m, margin 0.10 m | 0.64 + 0.10 + 0.15 + 0.10 = 0.99 m | Teaching model only. Verify the standard's term names before presenting any named formula. |
| Kalman step | P₀ = 1, Q = 0.1, R = 0.5 | Predicted P = 1.1, K = 0.6875, updated P = 0.34375 | Gain is larger when the measurement is trusted more than the prediction. |
| Occupancy | Prior 0.5, two hits each with inverse-sensor probability 0.7 | Cell probability 0.845 | Log-odds adds; probabilities do not. |
| Grid A* | 5 × 5 grid (rows `S....`, `.###.`, `.#...`, `.#.#.`, `...#G`), 4-connected | Path length 8. Dijkstra expands 18 nodes, A* with Manhattan heuristic expands 15 | Both optimal. An inadmissible heuristic can return a longer path. Tie-breaking changes the expansion count. |
| Quaternion | 90° rotation about z | (cos 45°, 0, 0, sin 45°) = (0.707, 0, 0, 0.707) | q and −q represent the same rotation. |

Additional edge checks to include: a revolute joint at a joint limit turns an IK solution invalid; gimbal lock when using Euler angles (link Coordinate Systems); a 6-DOF arm with a wrist singularity has infinitely many joint solutions; a loop closure with the wrong data association corrupts a pose graph; ROS 2 time-travel (`tf2` extrapolation exception) when timestamps are stale; an actuator saturates and integral windup follows; a safety function that works in simulation but whose stopping time was never measured on hardware.

## Assessment and capstone strategy

- **Lesson checks.** Two scored items per lesson (about 58), each tied to one skill: compute a pose or Jacobian, interpret a singularity, choose a control or planning method, or correct a misconception.
- **Unit assessments.** Ten cumulative assessments mixing calculation and scenario reasoning, with fresh numbers.
- **Capstone.** *Cascade Basin cart-and-arm sampling mission.* Learners receive a synthetic specification: a differential-drive cart carries a planar two-link arm to a sampling point. Required evidence: (1) cart kinematics and an odometry drift budget; (2) arm FK, IK and workspace check with a singularity margin; (3) a joint controller with a step response in the lab; (4) a grid plan with inflation and a justification of heuristic and costmap choices; (5) a ROS 2 node and topic design with QoS choices and a tf tree; (6) a hazard list and a separation or stopping budget for the human-present case; (7) a V&V plan listing simulation, hardware and field evidence and what each cannot show. Criteria: reproducible inputs and units, stated assumptions, independently recomputed numbers, traceable hazards to controls, and explicit limits on any safety claim.
- **Honesty about safety.** Scores measure closed-question performance and design reasoning. They do not certify safety competence or compliance. The assessments say so.

## Misconceptions register

- Forward kinematics is easy and inverse kinematics has one answer (it can have none, one, several or infinitely many).
- DH parameters are a single standard (standard and modified conventions differ in frame placement and give different tables).
- Rotations compose in any order.
- A Jacobian is a constant matrix (it depends on configuration, and its rank can drop).
- Euler angles are a safe default (gimbal lock, discontinuities).
- Higher control gain is always better (noise, saturation and compliance limit it).
- Gravity is a disturbance to be rejected, not a modelled term that can be compensated.
- Odometry error is random noise that averages out (heading bias accumulates and does not average out).
- Dead reckoning plus a good filter replaces a map (without exteroceptive correction, error grows unbounded).
- SLAM is solved (see the open problems in Cadena et al.).
- A* always finds the shortest path (only with an admissible heuristic on a suitable graph).
- RRT finds the optimal path (it is probabilistically complete, not optimal; RRT* approaches optimality asymptotically).
- ROS 2 topics guarantee delivery (best-effort QoS does not).
- Simulation success proves safety (fidelity, scenario coverage and unmodelled hazards matter).
- A collaborative robot is inherently safe (safety comes from the application's risk assessment, tooling and environment).
- Meeting a standard's text equals safety for any use (scope and edition matter).

## Technical and version verification register

| ID | Claim or number to verify | Status | Evidence so far | Action before authoring |
| --- | --- | --- | --- | --- |
| VER-B7-ROB-01 | ROS 2 distributions: Lyrical Luth released 2026-05-22, LTS, supported to May 2031; Jazzy Jalisco released 2024-05-23, LTS, EOL May 2029; Kilted Kaiju released 2025-05-23; Humble Hawksbill EOL May 2027; Iron EOL 2024-12-04 | Confirmed from source files, one defect noted | `Releases.rst` and Lyrical and Kilted release files read. The Kilted EOL cell is printed as "November 31, 2026", an invalid date. REP 2000 (partial) lists Kilted as May 2025 – November 2026. | Cite the release pages. For Kilted, write "end of November 2026 per REP 2000" and re-check. Teach Jazzy and Lyrical as LTS examples. Lyrical is the newest LTS at the planning date. |
| VER-B7-ROB-02 | Lyrical platform tiers: Ubuntu 26.04 (Resolute) amd64 and arm64 Tier 1; Windows 11 Tier 1; RHEL 10 Tier 2; Python 3.12–3.14; C++20 | Confirmed from source file | `supported-platforms.rst` for Lyrical | Re-read at authoring in case the document changes. |
| VER-B7-ROB-03 | ISO 10218-1:2025 and -2:2025 published February 2025; replace the 2011 editions; scope excludes certain robot types | Search snippet only | A search summary of iso.org. Direct pages returned 403. | Open the ISO catalogue pages or a national standards body listing. Do not quote clause numbers or requirements. |
| VER-B7-ROB-04 | ISO/TS 15066, ISO 13482, ISO 3691-4: current editions and scope | Identified | Not opened | Verify edition and whether ISO/TS 15066 has been absorbed into the 2025 ISO 10218 parts. Do not state biomechanical limit values. |
| VER-B7-ROB-05 | Separation-distance and speed-and-separation monitoring terminology (names of the terms in the standards' formulas) | Unverified | Teaching model only | Consult the standard. The course must not present L-10 as the standard's formula. |
| VER-B7-ROB-06 | ROS 2 QoS policy names and compatibility rules (reliability, durability, history, depth, deadline, lifespan, liveliness; reliable publisher with best-effort subscriber compatible; best-effort publisher with reliable subscriber incompatible; transient-local publisher with volatile subscriber compatible; volatile publisher with transient-local subscriber incompatible) | Author knowledge, unverified | The rendered QoS documentation page was blocked. | Read the QoS documentation or source before building L-09. |
| VER-B7-ROB-07 | Product of exponentials and DH conventions in the cited books | Partly confirmed | Section titles for PoE in ROB-S01 and Appendix C DH; formula bodies not read | Read the formulas and conventions in Modern Robotics ch. 4 and Appendix C. State which DH variant each lesson uses. |
| VER-B7-ROB-08 | Barfoot 2nd edition status: published 2024; the draft PDF is dated 2026-09-02 | Confirmed | PDF front matter | Cite the published edition and note the online draft date if linked. |
| VER-B7-ROB-09 | Nav2 component names and distribution support table | Confirmed | ROB-S07 rolling docs | Cite the version-specific docs page for the distribution the course uses. |
| VER-B7-ROB-10 | Grübler formula and its exceptions | Author knowledge | Not inspected | Cite a source for the formula and for overconstrained mechanisms. |

## Future candidates

Closed-chain and parallel mechanisms; grasping and in-hand manipulation; reinforcement and imitation learning for control; visual servoing and 3D vision; legged and humanoid locomotion; aerial, underwater and space robots; multi-robot coordination and fleet management; soft robotics; field robotics in agriculture and mining; formal verification of robot controllers; cybersecurity of robotic systems (link Security+ and Applied Cryptography).

## Excluded topics

Weapon systems, lethal autonomy and targeting; covert surveillance of individuals; methods to bypass or disable safeguards, protective stops or interlocks; instructions that would give meaningful uplift to harmful uses of autonomy. The course is civilian and safety-oriented by design.

## Review record

| Review | Reviewer | Date | Scope | Disposition |
| --- | --- | --- | --- | --- |
| Research and plan authoring | AI research agent (Claude Sonnet 5.5) | 2026-12-04 | Source inspection, coverage map, outline, labs, case recomputation | Complete. Findings recorded in the verification register. |
| Technical review | Pending, author-independent | n/a | Whole plan | Pending |
| Instructional review | Pending, author-independent | n/a | Whole plan | Pending |
| Human SME approval | Pending | n/a | Whole course | Pending |
