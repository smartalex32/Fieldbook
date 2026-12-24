# Robotics & Autonomous Systems course plan

## Audience and scope

The entry reading introduces robot bodies and their parts. The geometry calculations use algebra, trigonometry and matrices. Local velocity needs derivatives, joint torques need elementary mechanics, and perception needs probability. Simple pseudocode enters with algorithmic work. Use SI units, right-handed coordinates and international English. Teach transferable principles on a synthetic differential-drive environmental survey rover with a planar sampling arm. The rover moves among permitted coastal monitoring stations, records a sample with its location and uncertainty, and yields when a path or observation becomes unreliable. Industry, warehouse operations, agriculture and conservation supply comparison cases. This is a standalone, full authoring pass with the default audience and breadth appropriate to a first robotics course aimed at engineering practice. Assume no robot, ROS installation or external dataset. The registry links Applied Engineering Mathematics and Coordinate Systems & Transformations for arm calculations, Sensor Fusion & State Estimation for localisation, and Guidance, Navigation & Control for feedback. [Physics for Engineers](physics-for-engineers-course-plan.md) supplies the mechanics prerequisite for joint dynamics. Embedded Systems, Modelling & Simulation and Graphics supply refreshers.

Outcomes are to compute a sensor or tool pose, diagnose joint motion and actuator limits, distinguish odometry, localization and mapping evidence, demonstrate a constrained route and response to a blocked route, and provide reproducible verification evidence for a supervised civil mission. Budget 444 minutes for seven short introductory readings, 27 practice lessons, six unit checks and a 40-minute capstone. Lesson entries specify prerequisites by ID. Unit reviews connect earlier ideas using separate scored cases.

## Sources and provenance

All sources below were inspected on 4 December 2026. Textbook and course figures are used as technical references. Fieldbook figures, prompts, fixtures and model code are original. All numerical datasets and acceptance limits are synthetic.

- Kevin M. Lynch and Frank C. Park, *Modern Robotics: Mechanics, Planning, and Control*, Cambridge University Press, 2017, updated first-edition preprint December 2019. Examined the complete chapter/appendix inventory and the published companion materials. Primary anchor for configuration, mechanisms, transforms, kinematics, dynamics, planning and control. The worked mobility count, transpose force mapping and grasp model use the companion sections. [§2.2 Mobility](https://modernrobotics.northwestern.edu/nu-gm-book-resource/2-2-degrees-of-freedom-of-a-robot/), [§5.2 Statics](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-2-statics-of-open-chains/), [§12.2.1 Friction](https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-1-friction/), [Book and table of contents](https://hades.mech.northwestern.edu/index.php/Modern_Robotics)
- Russ Tedrake, *Robotic Manipulation: Perception, Planning, and Control*, MIT working notes, 2020–2026, and MIT 6.4210, Fall 2022. Examined the complete online chapter/appendix inventory and OCW course description. Independent anchor for pick/place, perception, motion planning, mobile manipulation and compliant control. [MIT notes](https://manipulation.csail.mit.edu/), [MIT OpenCourseWare](https://ocw.mit.edu/courses/6-4210-robotic-manipulation-fall-2022/)
- Cyrill Stachniss with Nived Chebrolu, *Online Training: Mobile Robotics*, University of Bonn, 2020, Robotics Block. Supplements the arm-focused anchors with Bayes filtering, occupancy, locomotion, motion and observation models, Kalman and particle filters, graph search, point cloud alignment and SLAM. [Lecture sequence](https://www.ipb.uni-bonn.de/online-training-robotics/index.html)
- Steven M. LaValle, *Planning Algorithms*, Cambridge University Press, 2006, chapters 2–5. Checks discrete planning, serial chains, configuration obstacles, edge checking, trees and roadmaps. The frame assignment in §3.3.2 differs from the course's standard DH convention. [Author's book site](https://lavalle.pl/planning/)
- Universitat Politècnica de Catalunya, *Robotics I*, Robot Modelling, inspected 4 December 2026. The standard DH transform sets the parameter and multiplication convention for the course. [Robot modelling notes](https://sir.upc.edu/projects/kinematics_dynamics_control_theory/foundations/robotmodelling/robotmodelling.html)
- Open Robotics and ROS contributors, REP 103, *Standard Units of Measure and Coordinate Conventions* (Tully Foote and Mike Purvis), REP 105, *Coordinate Frames for Mobile Platforms* (Wim Meeussen), and REP 2000, *ROS 2 Releases and Target Platforms*, Jazzy table. Inspected authoritative raw sources because rendered endpoints returned Access Denied. REP 103 describes SI, right-handed frames, body x forward/y left/z up and optical z forward/x right/y down. REP 105 describes the tree map → odom → base_link and the difference between local continuity and global corrections. REP 2000 explicitly pairs Jazzy with Gazebo Harmonic on listed supported platforms. [REP 103](https://raw.githubusercontent.com/ros-infrastructure/rep/master/rep-0103.rst), [REP 105](https://raw.githubusercontent.com/ros-infrastructure/rep/master/rep-0105.rst), [REP 2000](https://raw.githubusercontent.com/ros-infrastructure/rep/master/rep-2000.rst)
- Open Robotics and ROS 2 contributors, Jazzy Jalisco documentation, *Nodes*, *Topics*, *Services*, *Actions*, *Quality of Service settings* and *Tf2*. Checked typed streams versus RPC, action feedback/cancellation, request-versus-offered QoS compatibility, and time-buffered transforms from Jazzy raw files. Geoffrey Biggs and Tully Foote, *Managed nodes*, ROS 2 Design, checks lifecycle intent. [Jazzy docs source](https://github.com/ros2/ros2_documentation/tree/jazzy/source/Concepts), [Managed nodes](https://raw.githubusercontent.com/ros2/design/gh-pages/articles/node_lifecycle.md)
- Oussama Khatib and Tathagata Ganguly, Stanford CS223A/ME320, *Introduction to Robotics*, Winter 2026. Inspected the posted course schedule for the sequence from spatial description to articulated motion, kinematics, dynamics and control. [Course schedule](https://cs.stanford.edu/groups/manips/teaching/cs223a/)
- R. Craig Coulter, *Implementation of the Pure Pursuit Path Tracking Algorithm*, Carnegie Mellon University Robotics Institute, CMU-RI-TR-92-01, 1992, §2. Inspected the lookahead and signed curvature geometry. [Technical report](https://publications.ri.cmu.edu/storage/publications/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf)
- Nav2 and MoveIt maintainers, *Navigation Servers* (Jazzy) and *Concepts* (MoveIt 2 Rolling). Inspected public descriptions of navigation server duties and the manipulation pipeline. MoveIt is a conceptual example; the Rolling page does not establish Jazzy plugin availability. [Nav2 Jazzy](https://docs.nav2.org/jazzy/getting_started/navigation_concepts/navigation_servers/), [MoveIt 2](https://moveit.picknik.ai/main/doc/concepts/concepts.html)
- International Organization for Standardization, public entries for **ISO 10218-1:2025**, industrial robots, **ISO 10218-2:2025**, industrial robot applications and cells, and **ISO 3691-4:2023**, driverless industrial trucks and their systems. The latter public entry lists a successor draft. Use the published editions and publicly described scope only. A survey rover does not inherit a standard's applicability from its mobility. Classroom evidence makes no conformity claim. [Part 1](https://www.iso.org/standard/73933.html), [Part 2](https://www.iso.org/standard/73934.html), [Industrial trucks](https://www.iso.org/standard/83545.html)

- U.S. Occupational Safety and Health Administration, *OSHA Technical Manual*, section IV, chapter 4, §§VII–VIII, *Risk Assessments* and *Risk Reduction Measures*. The industrial material supports the lesson’s general task-based reasoning. The boardwalk cases and acceptance values are synthetic. [Industrial robot systems and safety](https://www.osha.gov/otm/section-4-safety-hazards/chapter-4)
- National Institute of Standards and Technology, Dataplot reference, *Exact Binomial*. Supports the one-sided exact upper confidence limit used in the zero-in-30 tutorial example. [Exact binomial limit](https://www.itl.nist.gov/div898/software/dataplot/refman2/auxillar/exacbino.htm)

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| System preview and task decomposition | Modern Robotics (MR) ch. 1 | `robot-architecture` |
| Configuration, planar Grübler count and closed-chain constraints | MR chs. 2, 7 | `degrees-of-freedom`, `configuration-space`; defer closed-chain solution algorithms |
| Rigid-body motion and rotation representations | MR ch. 3 and app. B | `frames-and-transforms`; defer full Lie-group derivation |
| Serial chains, forward kinematics, Denavit–Hartenberg | MR ch. 4 and app. C | `forward-kinematics`, `denavit-hartenberg` |
| Velocity kinematics and statics | MR ch. 5 | `jacobians-and-singularities`, `robot-dynamics` |
| Inverse kinematics | MR ch. 6 | `inverse-kinematics`, `jacobians-and-singularities` |
| Open-chain dynamics | MR ch. 8 | `robot-dynamics`; defer recursive multidimensional algorithms |
| Trajectory and motion | MR chs. 9, 10 | `trajectory-planning`, `configuration-space`, `graph-search`, `sampling-planners`, `obstacle-avoidance` |
| Robot control | MR ch. 11 | `manipulator-control`, `obstacle-avoidance` |
| Contact and symmetric frictional grasp | MR ch. 12 | `robot-dynamics`, `manipulator-control`; defer grasp geometry, closure and wrench-cone analysis |
| Wheeled robots | MR ch. 13 | `locomotion`, `wheel-odometry` |
| Formulas and constrained optimisation | MR apps. A, D | Course Reference and `inverse-kinematics`; defer general constrained optimisation derivation |
| Manipulation introduction and simulation | MIT ch. 1 | `robot-architecture`, `robot-simulation` |
| Arms, hands, description files, sensors | MIT ch. 2 | `actuators-and-sensors`, `manipulator-control`, `ros-interfaces` |
| Pick/place, transformations and differential kinematics | MIT ch. 3 and app. A | `frames-and-transforms`, `forward-kinematics`, `jacobians-and-singularities`, `trajectory-planning` |
| Geometric pose estimation | MIT ch. 4 | `vision-and-perception`, `sensor-fusion`, `localization`; defer registration optimisation and robust fitting proofs |
| Bin picking, contact and task programming | MIT ch. 5 | `manipulator-control`, `vision-and-perception`, `mission-behaviour`; defer contact solver and learned task generation |
| Inverse kinematics, motion generation and sampling | MIT ch. 6 | `inverse-kinematics`, `sampling-planners`, `trajectory-planning`; defer convex-set optimization and time-optimal parameterization |
| Mobile manipulation, navigation and terrain | MIT ch. 7 | `locomotion`, `localization`, `occupancy-mapping`, `obstacle-avoidance` |
| Manipulator control in free space and contact | MIT ch. 8 | `robot-dynamics`, `manipulator-control` |
| Object detection, segmentation and deep perception | MIT chs. 9–10 | `vision-and-perception`; defer network training, scene flow and learned dense correspondence |
| Reinforcement learning | MIT ch. 11 and app. C | Deferred pending specialised foundations |
| Soft robots and tactile sensing | MIT ch. 12 | `actuators-and-sensors`; defer soft-body simulation and control |
| Drake, station hardware and supplementary material | MIT apps. B, D–E | `robot-simulation`, `ros-interfaces` for transferable integration; defer facility-specific setup and notebook tooling |
| Mobile motion, observation, filtering and matching | Bonn Robotics Block | `wheel-odometry`, `localization`, `sensor-fusion`, `vision-and-perception` |
| Occupancy, SLAM, planning | Bonn Robotics Block | `occupancy-mapping`, `slam`, `graph-search`; defer general Markov decision process solving |
| Search, rigid bodies, collision and sampling | LaValle chs. 2–5 | `graph-search`, `configuration-space`, `sampling-planners`. The standard DH transform in `denavit-hartenberg` follows the UPC notes. |
| Lookahead tracking and middleware architecture | Coulter §2, Nav2 Jazzy, MoveIt 2 Concepts | `obstacle-avoidance`, `ros-interfaces` |
| Manipulator sequence | Stanford CS223A, Winter 2026 | `frames-and-transforms`, `forward-kinematics`, `jacobians-and-singularities`, `inverse-kinematics`, `trajectory-planning`, `robot-dynamics`, `manipulator-control` |
| Message and frame contracts, simulator version | REP 103/105/2000 and ROS 2 Jazzy | `frames-and-transforms`, `wheel-odometry`, `ros-interfaces`, `robot-simulation` |
| Human interaction and risk evidence | ISO public scopes, OSHA task-based assessment and NIST exact binomial limit | `shared-space-safety`, `verification-and-validation` |

The new introductory routes cover the physical ideas behind the existing worked lessons in `what-makes-a-robot`, `a-robot-arm-as-a-chain`, `from-joint-motion-to-tool-motion`, `what-it-takes-to-move-a-robot`, `what-a-robot-knows-about-place`, `what-makes-a-route-passable`, `who-decides-what-happens-next`.

## Outline

### Foundations
Describe the survey robot and compute the joint and frame geometry behind its measurements.

| Unit and lesson ID | Outcome | Prerequisites | Drawings and lab |
| --- | --- | --- | --- |
| **Robot bodies and measurements** | | | |
| `what-makes-a-robot` | Describe how a command can cause a physical change that the robot can sense. | Entry | 3 drawings (`robot-body`, `command-and-reading`, `who-decides`) |
| `robot-architecture` | Trace a measurement and motion request through hardware, estimator, planner, controller and supervisor. | `what-makes-a-robot` | 3 drawings (`robot-architecture`, `authority-rates`, `react-or-plan`) |
| `degrees-of-freedom` | Count independent coordinates, distinguish joint, task and instantaneous motion dimensions. | robot-architecture | 5 drawings (`count-freedoms`, `workspace-ring`, `read-the-arm`, `four-bar`, `sideways-parking`); Explore arm workspace lab |
| `frames-and-transforms` | Compose and invert a sensor-to-base-to-map transform. | degrees-of-freedom | 4 drawings (`axes-conventions`, `compose-transforms`, `pose-at-capture`, `invert-pose`); Transform a sensor observation lab |
| `actuators-and-sensors` | Select a sensor and actuator chain and specify timing and saturation limits. | robot-architecture, frames-and-transforms | 3 drawings (`gear-reduction`, `what-sensors-see`, `clipped-and-stale`) |
| **Manipulator geometry** | | | |
| `a-robot-arm-as-a-chain` | Explain how joint settings determine the location and orientation of the tool. | `degrees-of-freedom` | 3 drawings (`a-robot-arm-as-a-chain`, `joint-to-tool`, `two-elbows`) |
| `forward-kinematics` | Compute a planar arm tool pose by composing joint motions. | `a-robot-arm-as-a-chain`, `degrees-of-freedom`, `frames-and-transforms` | 3 drawings (`fk-add-angles`, `fk-two-vectors`, `spatial-chain`); Explore arm workspace lab |
| `denavit-hartenberg` | Read a standard Denavit–Hartenberg chain and identify the variable in a revolute or prismatic row. | forward-kinematics | 3 drawings (`dh-four-numbers`, `dh-order`, `dh-planar-rows`); Build one link frame lab |
| `inverse-kinematics` | Find the two nominal planar branches or explain why a target is unreachable. | forward-kinematics | 3 drawings (`ik-distance`, `ik-triangle`, `ik-collision`); Explore arm workspace lab |
| `from-joint-motion-to-tool-motion` | Explain what the columns of an arm Jacobian describe. | `inverse-kinematics` | 3 drawings (`short-swing`, `joint-contributions`, `straight-arm`) |
| `jacobians-and-singularities` | Predict local tip velocity and rank, explain damping, and compute the torque contribution of a tip load. | `from-joint-motion-to-tool-motion`, `inverse-kinematics` | 4 drawings (`elbow-nudge`, `lost-direction`, `tip-force`, `damped-rates`); Explore arm workspace lab |

### Applied
Move and sample with a dynamic robot, then quantify what the robot has learned about its environment.

| Unit and lesson ID | Outcome | Prerequisites | Drawings and lab |
| --- | --- | --- | --- |
| **Motion and feedback** | | | |
| `what-it-takes-to-move-a-robot` | Distinguish a description of geometry from one that accounts for mass, forces and timing. | `actuators-and-sensors`, `jacobians-and-singularities` | 3 drawings (`empty-and-full`, `load-distance`, `wheel-slip`) |
| `robot-dynamics` | Account for inertial, gravity and contact torque in a small arm case. | `what-it-takes-to-move-a-robot`, `jacobians-and-singularities`, `actuators-and-sensors` | 5 drawings (`lever-arm`, `joint-coupling`, `gravity-versus-angle`, `torque-stack`, `two-questions`); Hold and lift a load lab |
| `manipulator-control` | Separate feedforward, feedback, limits and contact compliance in a joint loop. | robot-dynamics | 4 drawings (`torque-request`, `windup`, `contact-modes`, `grip-friction`); Move a joint to its target lab |
| `locomotion` | Convert wheel rates to body speed and yaw rate and compare locomotion architectures. | degrees-of-freedom, frames-and-transforms | 3 drawings (`locomotion`, `velocity-heading`, `drive-types`); Drive with two wheels lab |
| `wheel-odometry` | Integrate a wheel increment in SE(2) and diagnose dead-reckoning drift. | locomotion | 3 drawings (`wheel-odometry`, `odometry-errors`, `map-odom-base`); Drive with two wheels lab |
| **Perception, estimation and maps** | | | |
| `what-a-robot-knows-about-place` | Explain how the same observation can carry information about both the robot and its surroundings. | `frames-and-transforms`, `wheel-odometry` | 3 drawings (`range-ray`, `two-corridors`, `place-the-wall`) |
| `vision-and-perception` | Turn a calibrated image/depth reading into a spatial observation and flag ambiguous geometry. | `what-a-robot-knows-about-place`, `frames-and-transforms`, `actuators-and-sensors` | 5 drawings (`pixel-ray`, `stereo-rays`, `lining-up-clouds`, `box-or-outline`, `depth-fails`); Place a marker from a pixel lab |
| `localization` | Update competing pose hypotheses against a known map and distinguish ambiguity from precision. | wheel-odometry, vision-and-perception | 4 drawings (`predict-update`, `two-gates`, `particles-gather`, `spread-versus-error`); Update pose and map evidence lab |
| `sensor-fusion` | Predict scalar state and variance, correct with an independent measurement and diagnose inconsistent evidence. | localization, vision-and-perception | 4 drawings (`weighted-fusion`, `grow-and-shrink`, `innovation-gate`, `double-count`); Combine two estimates lab |
| `occupancy-mapping` | Turn a range ray into free, occupied and unknown evidence on a grid. | sensor-fusion, localization | 4 drawings (`beam-evidence`, `odds-steps`, `log-odds-scale`, `smeared-map`); Update pose and map evidence lab |

### Advanced
Plan executable motion, handle exceptions and establish what a simulation or trial supports.

| Unit and lesson ID | Outcome | Prerequisites | Drawings and lab |
| --- | --- | --- | --- |
| **Collision-aware navigation** | | | |
| `what-makes-a-route-passable` | Distinguish free space on a map from a route the robot can actually traverse. | `occupancy-mapping` | 3 drawings (`map-inherits`, `footprint-doorway`, `path-and-timing`) |
| `slam` | Explain how loop closure and observation association change a joint map-and-pose estimate. | `what-makes-a-route-passable`, `occupancy-mapping`, `localization` | 4 drawings (`slam`, `known-unknown`, `loop-adjust`, `false-closure`); Close a loop lab |
| `configuration-space` | Build centre-position obstacles from a robot footprint and find false feasibility caused by discretization. | degrees-of-freedom, occupancy-mapping | 4 drawings (`arm-configuration-space`, `inflate-disc`, `gate-clearance`, `swept-edge`); Compare route and trajectory lab |
| `graph-search` | Compare Dijkstra and A* on identical nonnegative grid costs and detect disconnection. | configuration-space | 4 drawings (`grid-as-graph`, `first-frontier`, `search-spread`, `diagonal-heuristic`); Compare route and trajectory lab |
| `sampling-planners` | Distinguish growing trees from reusable roadmaps and explain finite-budget failure. | graph-search, jacobians-and-singularities | 3 drawings (`unchecked-edge`, `tree-and-roadmap`, `hit-chance`); Grow a search tree lab |
| `trajectory-planning` | Time a path segment to meet speed and acceleration bounds, accounting for corner stops. | graph-search, robot-dynamics | 3 drawings (`corner-options`, `cubic-profile`, `check-the-motion`); Compare route and trajectory lab |
| `obstacle-avoidance` | Compare global replanning, local tracking and an independent stop response. | trajectory-planning, localization | 4 drawings (`global-local`, `pure-pursuit`, `stopping-room`, `dither`); Stop in time lab |
| **Autonomy and operational evidence** | | | |
| `who-decides-what-happens-next` | Explain how a requested task, permission to act and confirmation of completion differ. | `obstacle-avoidance` | 3 drawings (`mission-strip`, `permission-changes`, `asked-sent-done`) |
| `mission-behaviour` | Specify a guarded state transition and a behaviour-tree fallback, including cancellation. | `who-decides-what-happens-next`, `obstacle-avoidance`, `manipulator-control` | 3 drawings (`mission-behaviour`, `rover-states`, `cancel-complete`); Tick a behaviour tree lab |
| `ros-interfaces` | Map a sensor, diagnostic and navigation goal to ROS 2 Jazzy interfaces and identify contract failures. | mission-behaviour, wheel-odometry | 5 drawings (`ros-shapes`, `qos-mismatch`, `transform-time`, `base-and-arm`, `node-lifecycle`) |
| `robot-simulation` | Design a repeatable seeded trial and separate simulated, replayed and hardware evidence. | ros-interfaces, mission-behaviour | 3 drawings (`fidelity-levels`, `dropout-timeline`, `open-or-closed`) |
| `shared-space-safety` | Connect a task hazard to risk reduction, bounded stop and restart behaviour, and measured evidence. | mission-behaviour, obstacle-avoidance | 5 drawings (`shared-space-safety`, `three-tasks`, `measures-in-order`, `operator-signal`, `separation-budget`); Stop in time lab |
| `verification-and-validation` | Trace a requirement through verification and validation and interpret a zero-failure result. | shared-space-safety, robot-simulation | 5 drawings (`built-right`, `three-times`, `operating-domain`, `independent-runs`, `zero-failures`); Judge a clean test record lab |

The outline has 34 lessons across six units. The estimate is 444 minutes, comprising 23 minutes of introductory reading, 356 minutes of applied study and practice, 25 minutes of unit checks and 40 minutes for the capstone.

## Labs and independent checks

| Lab | Controls and cases | Model and independent checks |
| --- | --- | --- |
| Transform a sensor observation | Rover heading, sensor mount and distance to the marker. Opens at 90°, 0.50 m and 2.0 m. | Planar rigid transforms with a static mount. The four steps are shown as numbers beside the map. Hand check: (2, 0) at +90° from (1, 2) gives (1, 4) m. |
| Explore arm workspace | Four modes. Joint mode opens at (0°, 90°), forward mode at the calibration pose (90°, −90°), target mode at (0.4, 0.6) m and velocity mode with the arm straight. Jacobian terms appear only in velocity mode. | Two unrestricted ideal joints, 0.6 m and 0.4 m links. No collisions or orientation goal. Tests cover both elbow branches, the ring edges, unreachable targets and finite-difference derivatives. |
| Build one link frame | θ, d, a and α of one standard Denavit–Hartenberg row. Opens at 60°, 0.20 m, 0.60 m and −40°. | Oblique drawing of one frame. The test reproduces the twisted worked example, with origin (0, 0.6, 0.2) m and z along +x. |
| Hold and lift a load | Load, arm length, angle, angular acceleration and motor limit. Opens on 3.92 + 0.32 = 4.24 N·m. | Point load on a weightless arm. No friction or gearbox loss. |
| Move a joint to its target | Position gain, speed gain, motor limit and gravity help. Opens with gravity help off. | One joint, 1 kg at 0.40 m, 2 ms steps, torque clamped to the limit. The settled error is tested against static balance. |
| Drive with two wheels | Wheel rates. The odometry view adds slip and an oversized right wheel. Opens at 4 and 6 rad/s, or at 5 and 5 rad/s with 20% slip. | Exact constant-rate arcs, 0.10 m wheels and 0.50 m track. |
| Place a marker from a pixel | Pixel column, depth and whether a depth reading exists. Opens at column 420 and 2.0 m. | Horizontal pinhole geometry with a 500 px focal scale. |
| Update pose and map evidence | Localization mode sets cue count, reliability and favoured gate. Occupancy mode sets reading count and range outcome. | Two fixed pose hypotheses, and one ideal grid beam. Tests check the odds by hand and keep unseen cells distinct from cells at 50%. |
| Combine two estimates | Wheel uncertainty, landmark estimate and uncertainty, and a wrong double count. Opens on 1.270 m. | Inverse-variance fusion of two scalars. The drawn check flags a difference above 3 standard deviations. |
| Close a loop | Drift per metre and which pose is matched to the start. | A 16-step square walk. A match shares the heading and position gap over the steps before it. This is not a weighted optimiser. A correct match cuts the largest error to under a quarter, and a false match enlarges it. |
| Compare route and trajectory | Three views. Clearance sets grid margin, rover radius and allowance. Search steps through A* or Dijkstra. Timing sets the gate and the time per run. Search opens on its first cell. | Four-neighbour static grid with integer Manhattan margin and unit costs. Rest-to-rest cubic on each run, with no time for turning. The open gate gives 8 moves at zero margin even though a 0.26 m disc cannot fit. The closed gate gives 14 moves. The 4.00 m run needs 10.0 s. |
| Grow a search tree | Sample budget, gap width and random sequence. Opens at 30 samples with no route. | Repeatable random tree on a 10 m by 6 m floor, with 0.8 m steps checked every 0.05 m and every tenth sample at the goal. |
| Stop in time | Speed, delay, braking and obstacle distance. The person view adds walking speed. Opens on 0.45 m, or on 0.11 m left at the halt. | Constant delay and braking on level ground. The drawing stops at the moment of contact. |
| Tick a behaviour tree | Two conditions and a tick button. Opens after one tick with the probe moving. | A reactive tree that rechecks both conditions on every tick. The lesson says that plain BehaviorTree.CPP nodes resume the running step instead. |
| Judge a clean test record | Number of clean runs, supposed failure chance and copied runs. Opens at 30 runs and 1%. | Exact one-sided 95% bound. Tests check that 299 clean runs are the fewest that bring it below 1%. Bounds under 2% show three decimals, so 298 and 299 runs look different. |

## Checks, projects and pitfalls

Each lesson has concept explanations, a worked example, one or more revealable practice items and a scored question. Six cumulative checks exercise frame contracts, reachable geometry, slip and saturation, evidence and map semantics, planning feasibility, and mission evidence. Capstone learners submit a reproducible survey dossier with one nominal trace and blocked, stale, and operator-interrupt cases. They record the model version, route timing, stamped reference marker and two map targets transformed into the shoulder frame. They verify a reachable arm branch in map coordinates and document an unreachable alternate. Fault traces separate the command response from the modelled stopping and separation outcomes. A hazard-to-evidence row and an exact zero-failure bound scope the resulting claims. Scored questions measure interpretation and calculations, with project criteria for self-review.

Keep frame arrows and degrees versus radians explicit. An inverse transform reverses both rotation and translation. Independent joints and independent instantaneous Cartesian directions differ. Near singularity, faster joints alone do not restore motion. Ideal reach, collision-free motion and speed-limited execution are different checks. Unknown cells differ from observed free cells. An estimator can confidently repeat a biased or duplicated measurement. Loop closure can move the global estimate without moving the vehicle. A planner timeout and a disconnected graph carry different evidence. Simulation success does not establish field performance or safety, and ROS cancellation is an application interface.

Symbols use `q` for joint configuration, `L1/L2` for arm lengths, `p` for points, `T_AB` for B-to-A transform, `J` for Jacobian, `tau` for torque, `r/b` for wheel radius/track, `v/omega` for body speed/yaw rate, `P` for variance, `ell` for log odds, `g/h` for graph cost/heuristic and `s` for path parameter. Distinguish torque `tau` from time `t` and plan duration `T`.

## Future candidates and exclusions

Closed-chain solvers and identifying dependent constraints require a longer mechanism analysis after the planar Grübler example. Grasp geometry, form and force closure, wrench cones and in-hand manipulation require contact geometry beyond the symmetric frictional hold. Lie-group calculus, detailed transmission dynamics, deformable manipulation, probabilistic planning proofs, 3-D and semantic SLAM, simulator installation, and full certification case studies remain follow-on topics. Excluded by title: weapon-specific autonomy.

## Review record

### Preliminary curriculum reconciliation

The independent plan was completed before authoring. The separate Batch 7 preliminary research plan arrived during implementation and was reconciled on 4 December 2026. It corroborated the manipulator sequence through Stanford CS223A. This implementation retains the introductory learning budget, coastal survey setting and 27 scoped lesson IDs. It combines joint and contact control, and groups ROS interfaces and lifecycle in one lesson. The four interactive models concentrate on geometry, evidence and navigation. The preliminary dynamics, particle-filter, sampling-planner, QoS and stop-budget explorations are taught through prose and hand-worked cases here. The cross-check also informed the short treatments of lookahead tracking, Nav2 and MoveIt components, and operating domain. REP 103/105/2000, Jazzy documentation and ISO public entries were independently retrieved to resolve the preliminary plan’s source-access limitations.

### Author validation

On 4 December 2026, independent hand geometry, finite differences, probability odds, breadth-first enumeration and analytic cubic derivatives agreed with the course models in nine focused tests. The examples match the Batch 7 arm fixture of 2 m and 1 m links at +90° and −90°. Both graph searches returned 8 and 14 moves for the two connected fixtures, and the margin disconnected the map. A temporary in-memory catalog entry exercised the course in Chromium at 320 px and 1280 px, in light and dark, and checked all 27 lesson routes, reference, sources, capstone and four lab interactions. The integration lead owns the actual catalog entry and prerequisite links. ROS and physical trials remain separate from the synthetic checks. At that point, author-independent technical and instructional review and human subject-matter approval were pending.

### Batch 7 instructional review dispositions

On 4 December 2026, the Claude instructional review of the integrated course was handed back for a robotics-only implementation pass. The pass retained the published curriculum IDs and the reviewed standard DH citation and twist example, occupied-set distance, predictive likelihood, grid-to-map and clock contract, text route and sensor-origin diamond.

| Finding | Disposition |
| --- | --- |
| Make local motion and statics observable | The arm lab now shows both scaled velocity columns with shape, dash and numeric cues. The lesson explains collinear and zero columns, then uses joint work and an independent moment check to verify signs and units in the transpose force mapping. |
| Demonstrate the discretisation failure | The square-wall interpretation of the existing open gate supplies a deliberate false-clearance case. The zero- and one-cell outcomes are documented and the established 8- and 14-move cases remain the model fixtures. |
| Teach risk reduction and the strength of evidence | Added task-based hazard identification, risk reduction, a numeric approach-to-halt fixture, practical evidence checks and the exact 0-in-30 bound. Physical and human-workflow validation remain distinct future evidence. |
| Build practice and integrate station geometry | Added targeted repeat practice and one capstone chain from the goal grid cell through map and shoulder frames to an arm branch and back to the map. Relative elbow, tool heading and the ideal workspace are explained before the first arm lab. The planar Grübler count and simple frictional hold are included, with advanced closed-chain and grasp analysis deferred above. |
| Clarify intermediate calculations and assessment cues | Added transform inversion and branch verification, a DH table, a nonzero-heading odometry calculation, Gaussian prediction, a graph frontier trace, a sampling-probability estimate and time scaling for the actual default run. Assessment IDs are stable. The geometry and operations unit checks, shared-space check and capstone use revision 2 because their scored evidence changed. |

The implementation pass passed 12 focused Node tests and nine robotics Playwright checks, including keyboard interaction and all lesson routes at 320 px and 1280 px in light and dark themes. Human subject-matter approval and field validation remain pending.

### Introductory sequence review · 7 December 2026

Six units now open with a description of the physical system or decision before the worked tasks. A labelled two-link arm makes the moving chain visible. A separate reading after inverse kinematics distinguishes reaching a position from the instantaneous directions available there. The published worked tasks, lab modes and scored assessments retain their IDs.
