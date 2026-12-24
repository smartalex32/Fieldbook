# Guidance, Navigation & Control course plan

## Audience and scope

STEM professionals, including software engineers new to control engineering. The entry reading assumes everyday experience with motion and measurements. The calculation sequence draws on algebra, matrices, differential equations and complex numbers. Force balances require introductory mechanics, and the navigation and replay sequence introduces probability and basic programming. Applied Engineering Mathematics supports plant and response calculations, Coordinate Systems & Transformations supports kinematics, and Sensor Fusion & State Estimation supports navigation. [Physics for Engineers](physics-for-engineers-course-plan.md) supplies the mechanics prerequisite for force and torque balances. Numerical Methods remains an optional refresher. Lessons refresh local terminology for direct arrivals.

No source set was supplied. The coverage baseline is the authors’ public *Feedback Systems* second-edition draft and the independent MIT 6.302 syllabus, supplemented by original navigation, robotics and simulation references. The checkpoint defaults to continuous delivery. Use SI units, international English, right-handed column vectors, stated frame and timestamp conventions and synthetic data. Examples concern industrial equipment, civil ground robots and civilian spacecraft attitude. The 405-minute estimate includes 26 minutes of introductory reading, 311 minutes of applied lessons, 28 minutes of unit assessments and 40 minutes for the capstone replay and short evidence report.

Radar calibration used “What is radar?” and “How an echo measures distance” (three concepts and two revealable questions each), “Pulse radar & ranging” (four and three) and “Complex I/Q signals, phase & spectra” (three and three). The first pair defines detection, range, echo, pulse and round trip when introduced and asks learners to trace a signal or move the range from 30 to 80 km. The specialist examples define monostatic ranging, bin spacing and unambiguous range, and complex baseband, aliasing and zero-padding in context. Both specialist lessons have labs without an explicit lesson-level prompt. Numerical Methods supplied the unit assessment, source inventory and pure-model validation patterns.

## Sources

Opened 3 December 2026. Page ranges for Feedback Systems refer to the pagination printed in the linked draft. Modern Robotics citations use the printed May 2017 author preprint pagination.

- **FBS** · Karl Johan Åström and Richard M. Murray, [Feedback Systems: An Introduction for Scientists and Engineers](https://www.cds.caltech.edu/~murray/books/AM05/pdf/fbs-public_25Sep16.pdf), 2nd ed., authors’ public draft v3.0h, 25 September 2016. Chapters 1–14 cover feedback, plant modelling, design, estimation and robustness. See the [published second edition](https://press.princeton.edu/books/hardcover/9780691193984/feedback-systems) for publication context.
- **MIT 6.302** · James Roberge, Joel Dawson and Kent Lundberg, [Feedback Systems calendar](https://ocw.mit.edu/courses/6-302-feedback-systems-spring-2007/pages/calendar/), MIT OpenCourseWare, Spring 2007. Lecture and recitation inventory for classical feedback, stability, compensation and delays.
- **MR** · Kevin M. Lynch and Frank C. Park, [Modern Robotics: Mechanics, Planning, and Control](https://hades.mech.northwestern.edu/images/b/b2/MR-2up.pdf), Cambridge University Press, May 2017 author preprint. §§2.1, 3.2, 8.2, 9.1, 13.3.1, 13.3.4 and 13.4 cover degrees of freedom, frames, rigid-body dynamics, trajectories, nonholonomic feedback and odometry.
- **LQR and MPC** · Russ Tedrake, *Underactuated Robotics*, MIT, [Chapter 8, Linear Quadratic Regulators](https://underactuated.mit.edu/lqr.html), “Continuous-Time LQR,” and [Chapter 10, Trajectory Optimization](https://underactuated.mit.edu/trajopt.html), “Model-Predictive Control.” Quadratic cost, Riccati feedback and receding-horizon constraints.
- **Pure pursuit** · R. Craig Coulter, [Implementation of the Pure Pursuit Path Tracking Algorithm](https://publications.ri.cmu.edu/storage/publications/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf), Carnegie Mellon Robotics Institute technical report CMU-RI-TR-92-01, January 1992, §§2 and 4. Planar lookahead geometry and lookahead sensitivity.
- **INS** · Oliver J. Woodman, [An introduction to inertial navigation](https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-696.pdf), University of Cambridge Computer Laboratory technical report UCAM-CL-TR-696, August 2007. §§2–4 and 6–8 cover strapdown sensing, sensor error, propagation and aiding.
- **ESA** · European Space Agency Navipedia, [GNSS Basic Observables](https://gssc.esa.int/navipedia/index.php/GNSS_Basic_Observables), “Pseudorange” and “Doppler shift,” and [An intuitive approach to the GNSS positioning](https://gssc.esa.int/navipedia/index.php/An_intuitive_approach_to_the_GNSS_positioning), clock offset analogy. Satellite navigation measurements, geometry, clock and propagation errors.
- **NASA GNC** · NASA Small Spacecraft Systems Virtual Institute, [Small Spacecraft Technology State of the Art, §5 Guidance, Navigation, and Control](https://www.nasa.gov/smallsat-institute/sst-soa/guidance-navigation-and-control/). Spacecraft attitude determination, sensors and actuators. Examples use synthetic figures.
- **NASA M&S** · NASA, [NASA-STD-7009B, Standard for Models and Simulations](https://standards.nasa.gov/standard/nasa/nasa-std-7009), 5 March 2024, §§4.2.3–4.2.8 pp. 28–30, §§4.3.3–4.3.9 pp. 32–38. Verification, validation, uncertainty, sensitivity and reporting.

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Feedback, feedforward, architecture and logic | FBS Chs. 1–2, 14; MIT L1–2, R1–3; NASA GNC §§5.1–5.3 | `gnc-roles`, `feedback-and-feedforward`, `simulation-and-validation`. Formal architecture composition and adaptive architectures deferred. |
| Models, examples, equilibrium, dynamics and linearisation | FBS Chs. 3–6; MIT L3 and L8; MR §§2.1, 3.2, 8.2 | `rigid-body-kinematics`, `dynamic-plant-models`, `state-space`. Phase portraits, Lyapunov proofs, matrix-exponential derivations and the book's application-specific case studies deferred. |
| Reachability, stabilisation, tracking and integral action | FBS Ch. 7 | `reachability-and-observability`, `state-feedback`, `pid-control`. Formal robust and integral state-feedback synthesis deferred. |
| Output feedback, observers and Kalman estimation | FBS Ch. 8; INS §§6–8 | `reachability-and-observability`, `state-feedback`, `navigation-fusion`. Full matrix filter design and nonlinear estimators deferred to Sensor Fusion. |
| Transfer functions, s-plane, first/second order, step response, errors | FBS Ch. 9; MIT L4–6, L20, R4 and R6 | `laplace-and-transfer-functions`, `first-and-second-order`, `poles-zeros-and-stability`, `feedback-and-feedforward`, `bode-and-margins` |
| Frequency response, return ratio, Nyquist and margins | FBS Ch. 10; MIT L9–10, L12–13, R9–10, R14–15 and R22–23 | `bode-and-margins`, `sampled-control`. Nyquist principle introduced. Contour calculations, multiple-crossover analysis, Hall and Nichols techniques (MIT L11) and detailed minimum-phase analysis (FBS §10.4) deferred. |
| PID functions, tuning, windup and implementation | FBS Ch. 11 | `pid-control`, `tuning-and-saturation`, `sampled-control` |
| Sensitivity, feedforward, loop shaping, compensation and root locus | FBS Ch. 12; MIT L7, L14–19, R7–8, R13 and R16–19 | `feedback-and-feedforward`, `laplace-and-transfer-functions`, `bode-and-margins`, `tuning-and-saturation`. Root locus introduced as movement of closed-loop poles. Construction rules, lead/lag synthesis, nested compensation and formal treatment of fundamental performance limits (FBS §12.6) deferred. |
| Uncertainty and robust performance | FBS Ch. 13; NASA M&S §§4.2–4.3 | `bode-and-margins`, `simulation-and-validation`. Formal robust-performance and robust pole-placement synthesis deferred. |
| Physical circuits, phase-locked loops, nonlinear compensation and oscillators | MIT R5, R11–12, L21–23, R20–21, R24; FBS Ch. 4 | Deferred. Circuits and phase-locked loops require application-specific background. Nonlinear compensation, describing functions and oscillators require nonlinear-analysis preparation. L24 lists a guest lecture without an instructional topic. Quiz, review and exam sessions are represented by the unit checks and capstone. |
| Optimal control and constrained receding horizon | Tedrake Chs. 8 and 10 | `linear-quadratic-regulation`, `model-predictive-control`. General optimal-control proofs, numerical optimisation and invariant-set construction deferred. |
| Sensors, inertial integration, bias, noise, odometry and satellite fixes | INS §§2–4, 6–8; MR §13.4; ESA Navipedia; NASA GNC §§5.2.2, 5.2.5, 5.2.9 | `motion-sensors-and-errors`, `dead-reckoning-and-gnss`, `navigation-fusion`. Full rotating-Earth mechanisation and raw carrier-phase positioning deferred. |
| Path geometry, time schedules and mobile tracking | MR §§9.1, 13.3.1 and 13.3.4; Pure pursuit §§2 and 4 | `path-following`, `trajectory-tracking`. Global motion planning, collision avoidance and manipulation deferred. |
| Sampled feedback, numerical and physical evidence | FBS §§3.2, 11.5, 13.1; NASA M&S §§4.2–4.3 | `sampled-control`, `simulation-and-validation` and capstone |

The new introductory routes cover the physical ideas behind the existing worked lessons in `three-questions-about-motion`, `inside-a-feedback-loop`, `two-ways-to-describe-a-plant`, `what-a-response-looks-like`, `how-a-controller-builds-a-correction`, `seeing-and-changing-the-state`, `where-a-position-estimate-comes-from`, `a-path-and-a-schedule`.

## Outline

**Plant and feedback foundations** describes what moves, what is known and how commands enter the plant. **Analysis and controller design** predicts response and selects a practical control law. **Navigation and integration** closes the loop on an estimated state and tests it against an explicit decision.

| Unit | Lesson ID | Outcome | Earlier preparation | Media |
| --- | --- | --- | --- | --- |
| Motion and models | `three-questions-about-motion` | Explain the different jobs of guidance, navigation and control. | Entry | 3 drawings (`lift-profile`, `lift-reading`, `lift-loop`) |
| Motion and models | `gnc-roles` | Assign a reference, estimate and actuator action to their functions. | `three-questions-about-motion` | 3 drawings (`gnc-roles`, `bay-error`, `stale-pose`) |
| Motion and models | `rigid-body-kinematics` | Rotate a body vector and distinguish pose from allowed velocity. | `gnc-roles` | 3 drawings (`rigid-body-kinematics`, `pose-parts`, `no-sideways`); Turn one motion into map speeds lab |
| Motion and models | `dynamic-plant-models` | Derive a rate from force or torque and identify an equilibrium. | `rigid-body-kinematics` | 3 drawings (`force-balance`, `state-choice`, `steady-speed`); Push a cart to a steady speed lab |
| Feedback representations | `inside-a-feedback-loop` | Explain how an earlier action can affect the next command. | `dynamic-plant-models` | 3 drawings (`two-traces`, `heater-lag`, `return-and-forward`) |
| Feedback representations | `feedback-and-feedforward` | Form a negative feedback loop and predict its residual error. | `inside-a-feedback-loop`, `dynamic-plant-models` | 3 drawings (`feedback-and-feedforward`, `three-routes`, `sensitivity-bars`); Hold a conveyor at its speed lab |
| Feedback representations | `two-ways-to-describe-a-plant` | Distinguish an input–output relationship from a state model before reading their equations. | `feedback-and-feedforward` | 3 drawings (`same-mark`, `state-memory`, `sum-of-inputs`) |
| Feedback representations | `laplace-and-transfer-functions` | Derive a zero-state input/output model from a differential equation. | `two-ways-to-describe-a-plant`, `dynamic-plant-models`, `feedback-and-feedforward` | 4 drawings (`time-and-s`, `lag-step`, `two-starts`, `loop-transforms`); Push a cart to a steady speed lab |
| Feedback representations | `state-space` | Construct state and output equations and linearise about a declared point. | `dynamic-plant-models`, `laplace-and-transfer-functions` | 3 drawings (`state-and-camera`, `euler-step`, `drag-tangent`); Replace a curve with a line lab |
| Response and stability | `what-a-response-looks-like` | Describe a disturbance and its aftermath using the motion visible on a graph. | `laplace-and-transfer-functions` | 3 drawings (`what-a-response-looks-like`, `axis-clock`, `sine-in-out`) |
| Response and stability | `first-and-second-order` | Predict speed, overshoot and settling for canonical models. | `what-a-response-looks-like`, `laplace-and-transfer-functions` | 3 drawings (`time-constant`, `damping-family`, `overshoot-anatomy`); Explore feedback response lab |
| Response and stability | `poles-zeros-and-stability` | Determine stability and distinguish an input/output zero from a hidden mode. | `state-space`, `first-and-second-order` | 3 drawings (`poles-zeros-and-stability`, `hidden-mode`, `wrong-way-zero`); Move a pole and watch the motion lab |
| Response and stability | `bode-and-margins` | Read frequency gain and phase and interpret margins under stated assumptions. | `feedback-and-feedforward`, `poles-zeros-and-stability` | 4 drawings (`slow-and-fast`, `margin-reading`, `gain-margin-reading`, `delay-dial`); Explore feedback response lab |
| Practical feedback | `how-a-controller-builds-a-correction` | Identify three pieces of an error history that a controller can use. | `first-and-second-order` | 3 drawings (`same-error`, `area-and-slope`, `hold-and-clip`) |
| Practical feedback | `pid-control` | Explain how each controller term affects an error signal. | `how-a-controller-builds-a-correction`, `first-and-second-order`, `feedback-and-feedforward` | 4 drawings (`three-terms`, `integral-holds`, `derivative-kick`, `derivative-noise`); Build a command from three terms lab |
| Practical feedback | `tuning-and-saturation` | Place nominal PI poles and reason about saturation and windup. | `pid-control`, `bode-and-margins` | 3 drawings (`pole-target`, `windup`, `load-cases`); Tune a sampled loop under limits lab |
| Practical feedback | `sampled-control` | Compute a held-input update and distinguish physical sampling from solver steps. | `state-space`, `tuning-and-saturation` | 3 drawings (`staircase-hold`, `unit-circle`, `two-clocks`); Tune a sampled loop under limits lab |
| State-based design | `seeing-and-changing-the-state` | Distinguish reachability, observability and the choice of a feedback objective. | `state-space` | 3 drawings (`force-chain`, `speed-from-positions`, `quick-or-gentle`) |
| State-based design | `reachability-and-observability` | Decide which states can be moved or inferred. | `seeing-and-changing-the-state`, `state-space`, `poles-zeros-and-stability` | 3 drawings (`reach-plane`, `which-sensor`, `weak-signal`) |
| State-based design | `state-feedback` | Assign simple poles and distinguish an observer correction from a control action. | `reachability-and-observability` | 4 drawings (`virtual-spring`, `observer-loop`, `observer-catches-up`, `wrong-input`); Bring a carriage home lab |
| State-based design | `linear-quadratic-regulation` | Relate state and effort penalties to an unconstrained design trade-off. | `state-feedback` | 3 drawings (`two-actions`, `cost-areas`, `price-or-limit`); Find the cheapest gain lab |
| State-based design | `model-predictive-control` | Evaluate an example constrained horizon and choose the first action. | `linear-quadratic-regulation`, `sampled-control` | 3 drawings (`candidate-fan`, `replan`, `empty-set`); Plan, move and plan again lab |
| Navigation | `where-a-position-estimate-comes-from` | Explain how navigation can continue between observations and why its uncertainty can grow. | `rigid-body-kinematics` | 3 drawings (`wheel-turns`, `floor-mark`, `gap-growth`) |
| Navigation | `motion-sensors-and-errors` | Distinguish measured quantities, deterministic errors and noise. | `where-a-position-estimate-comes-from`, `rigid-body-kinematics`, `state-space` | 3 drawings (`specific-force`, `four-errors`, `lever-and-age`) |
| Navigation | `dead-reckoning-and-gnss` | Predict bias accumulation and explain what an absolute fix observes. | `motion-sensors-and-errors` | 4 drawings (`heading-drift`, `bias-growth`, `tilt-leak`, `four-satellites`); Watch a small bias grow lab |
| Navigation | `navigation-fusion` | Predict uncertainty growth and correct a position estimate with a valid fix. | `dead-reckoning-and-gnss`, `reachability-and-observability` | 3 drawings (`navigation-fusion`, `weighted-bells`, `bias-beyond`); Predict uncertainty through a fix outage lab |
| Civil mobile robotics | `a-path-and-a-schedule` | Explain why arriving late can be a tracking error on a perfectly followed path. | `navigation-fusion` | 3 drawings (`same-path`, `late-on-path`, `wheel-loop`) |
| Civil mobile robotics | `path-following` | Convert a geometric path error into a bounded turning command. | `a-path-and-a-schedule`, `rigid-body-kinematics`, `navigation-fusion` | 3 drawings (`path-following`, `cross-track`, `cut-or-swing`); Follow an aisle round a corner lab |
| Civil mobile robotics | `trajectory-tracking` | Calculate a time-indexed tracking correction and bound wheel commands. | `path-following`, `sampled-control` | 4 drawings (`timed-error`, `heading-wrap`, `speed-correction`, `scaled-wheels`); Keep the curve within wheel limits lab |
| Civil mobile robotics | `simulation-and-validation` | Replay a bounded controller and distinguish numerical evidence from physical evidence. | `trajectory-tracking`, `navigation-fusion` | 3 drawings (`claim-band`, `solver-steps`, `verify-validate`); Replay the inspection run lab |

## Labs

| ID | Controls and intended comparison | Assumptions and limits |
| --- | --- | --- |
| `frame-velocity` | Forward speed, turn rate and starting heading on a playable floor map. Compare the unchanged body speed with the two changing map speeds. | Level floor, no side slip, constant commands. |
| `cart-force` | Push, mass and drag on a playable cart with force arrows. One lesson separates the response into the part from the push and the part from the start. | Constant mass and drag proportional to speed. No static friction. |
| `loop-gain` | Loop gain, load change and optional feedforward. Compare 4 with 9, then 4 with feedforward. | Settled values only. Stability is assumed. |
| `local-slope` | Operating speed and change in speed. Compare the straight-line prediction with the curve. | Forward quadratic drag 3v². |
| `feedback-step-bode` | Plant time constant and positive proportional loop gain. With a 1 s plant, increasing gain from 2 to 4 moves final step output from 2/3 to 4/5 and loop crossover from √3 to √15 rad/s. The first response lesson hides the Bode charts and adds a second-order system with a damping ratio and a natural frequency. | Unit-gain first-order plant, unity measurement, zero state, no delays or limits. Bode plots show open-loop return ratio. The second-order system is shown by itself, with no controller around it. |
| `pole-modes` | Real and imaginary part of one pole beside the motion it gives. | One mode at a time. Zeros and other modes are left out. |
| `pid-terms` | Three gains and a time cursor over a recorded error. Read each term as an amount, a filled area and a slope. | The error is a fixed example and does not respond to the gains. |
| `pid-tuning-stability` | Proportional gain, integral gain, sample period, symmetric actuator limit and conditional integration. Compare recovery after the reference drops at 6 s. The sampled-control lesson adds the pole on the unit circle. | Unit-gain 1 s plant simulated with an exact zero-order hold. Controller computes output before extending its integrator. The pole ignores clipping and conditional integration. |
| `place-poles` | Two real pole positions and a playable carriage. Compare arrival with the size of the first command. | Exact double integrator, full state known, no actuator limit. |
| `effort-price` | Gain, price of effort and command limit. Find the lowest total cost. | Scalar integrator from an error of 1. The cost curves count the limit. The cost of the chosen gain with no limit is shown for comparison. |
| `receding-horizon` | Goal, speed cap, moves planned ahead and belt slip. Make one move at a time and watch the plan change. | Cost is distance from the goal at the end of the plan. Speeds come from a 0.2 m/s list and ties prefer the faster first move. |
| `drift-and-fix` | Acceleration bias and time between fixes. Compare growth over 10 s and 20 s, then add fixes. | Exact attitude and start. Every fix resets position and speed perfectly. |
| `navigation-uncertainty` | Displacement process standard deviation, fix standard deviation and outage duration. Watch uncertainty grow across missing fixes and drop at the next available fix. | Scalar linear random walk, 1 s steps, independent zero-mean model errors, zero-innovation synthetic fixes every 2 s when available. |
| `pure-pursuit` | Lookahead, speed and turn limit round an aisle corner. Compare cutting the corner with running wide. | Exact position, no wheel slip. The aisle is 1.2 m wide, and the result allows for half the width of the cart. |
| `wheel-limits` | Forward speed, turn rate, wheel limit and the choice between cutting each wheel at the limit and slowing both by the same factor. | 0.4 m track, instant wheel speed changes, no slip. |
| `inspection-replay` | Floor markers, odometry bias and solver steps in the capstone replay. Compare the final error with the 0.10 m claim. | Same model as the runnable replay, with a fixed marker error sequence. |

## Assessment and verification targets

Every lesson supplies one scored knowledge check and two revealable exercises. Each unit assessment covers every lesson in the unit and uses a common scenario or connects two ideas in a final item. The capstone pairs three scored engineering decisions with a separately reviewed replay. Its benchmark is a one-dimensional inspection cart with bounded speed, biased odometry and intermittent fixed-position observations. The runnable replay reproduces the scenario and two estimator modes, exports trace data and reports acceptance metrics. The learner adds convergence and sensor sensitivity evidence.

## Notation

Use right-handed column vectors. The world frame W has +z up, and the planar body frame B has +x forward and +y left. R_WB maps B components into W at the sample timestamp. Position p is in metres, speed v in m/s, acceleration a in m/s², heading θ in rad and yaw rate Ω in rad/s. Plant state x and estimate x̂ name their component units. Time t and sample interval h are in seconds and k indexes samples. Command u and measured output y carry the plant's declared units. Reference r and error e use units of y. P(s) is the plant transfer function, C(s) the controller, L(s) the return ratio and T(s) the closed-loop transfer. In navigation P denotes estimate variance (m²) when scalar, Q process variance (m² per step) and R observation variance (m²), with K the dimensionless correction gain. In optimal control Q and R weight state and control costs. All contextual overloads are defined where used.

## Future candidates

Follow-on coverage could add formal nonlinear stability, multi-axis attitude design, frequency-domain synthesis and robust control, numerical optimal-control methods, full inertial mechanisation, and autonomous system planning and physical test methods.

## Excluded topics

- Weapon-specific guidance and engagement

## Review record

Independent AI technical review by Codex Sol on 3 December 2026 checked 54 scored items, representative calculations for each group and all three lab models. Revisions clarify the stable hidden-mode question, the no-feedthrough step formula, the cost detectability condition for LQR, the first action selected by MPC, and the three-dimensional strapdown rotation. The replay now rejects unbounded Euler substep counts and nonfinite intermediate estimates.

An independent Codex instructional reviewer checked the lesson sequence, scored items, capstone, figures, labs and source coverage after Claude reached its usage limit. The revision varies keyed answer positions, clarifies the derivative-action item and gives learners a new pole-to-settling exercise. Feedback begins with steady gains and introduces transfer functions before Bode plots. The capstone replay records the pre-fix prediction alongside the corrected estimate at each sample. Human subject-matter expert approval is pending.

3 December 2026, Codex author validation. The standalone catalog and six focused Node tests exercise route IDs, backward prerequisites, assessment references, lab declarations, strict equation rendering and numerical benchmarks. The lab checks cover the 120° nominal phase margin, nominal sampled stability versus clipping, anti-windup recovery and scalar variance reduction. The inspection replay gives final true position errors of 0.08213 m with fixes and 0.46377 m with odometry only. Four and eight Euler substeps give 0.08188 m and 0.08200 m, respectively, while 0.10 m/s odometry bias gives 0.24365 m. The fused baseline and both refinements pass the 0.10 m final error and 0.75 m/s applied command criteria. The odometry-only and increased-bias runs exceed the position tolerance.

The full Node suite passed all 173 tests. The production build and a temporary in-memory catalog registration both compiled successfully. The registration compiled all three lazy labs, the figures and the course source view. The gzip entry bundle grew from 936.54 to 972.57 kB with this course added locally. The course is registered with its optional preparation links on the Batch 4 integration branch.

### Introductory sequence review · 7 December 2026

Seven units now introduce their main idea before the first exercise. Between closing the feedback loop and taking a Laplace transform, a separate reading explains state memory and the input–output view. A position trace makes a decaying response visible before quantitative response measures. The replay, design problems and scores retain their published IDs.
