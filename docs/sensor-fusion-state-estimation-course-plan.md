# Sensor Fusion & State Estimation course plan

## Audience and scope

Defaults applied. The audience is STEM professionals, including software engineers entering estimation. Scope starts with the core shared by the reference curricula, then applies it to civilian positioning and monitoring. The brief requested no supplied sources and no design checkpoint. The course ID and topic list were supplied. Examples use SI units and international English.

The opening readings assume school algebra. The numerical Foundations lessons assume vectors, matrix multiplication and introductory probability, with linked preparation in Applied Engineering Mathematics, Probability, Statistics & Data Analysis, and Coordinate Systems & Transformations. Applied work uses these skills to build a state estimator and run it on timestamped measurements. Advanced work uses first derivatives, Gaussian moments and basic programming to compare nonlinear methods and diagnose consistency. Math owns matrix algebra and least-squares computation, Probability owns conditioning and inference, and Digital Signal Processing owns correlation and lag. This course owns frame and epoch conventions, estimation covariance and timed updates. Verification, Validation & Accreditation (VV&A) owns evidentiary uncertainty and formal acceptance decisions. The capstone produces an estimator evidence record for a specified synthetic case.

The course overview links to Applied Engineering Mathematics’ matrix and least-squares lessons, the statistics and DSP refreshers, Radar’s Kalman example and the VV&A holdout lesson.

Planning time is 44 minutes for seven introductory readings, 192 minutes for 14 applied lessons with practice, 30 minutes for six unit checks, and 60 minutes for the capstone, for 326 minutes total.

### Radar calibration

| Lesson | Concepts / worked questions | First-use vocabulary | Interaction |
| --- | --- | --- | --- |
| What is radar? | 3 / 2 | Detection, range, radio wave, echo, scatter, transmitter, antenna and receiver | Step through antenna, cloud, return and display |
| How an echo measures distance | 3 / 2 | Pulse, echo delay and microsecond | Compare echo onset at 30 and 80 km |
| Pulse radar & ranging | 4 / 3 | Monostatic pulse geometry, slant range, range cell, bin spacing, accuracy, pulse repetition frequency and interval | Pulse lab without a bespoke prompt |
| Complex I/Q signals, phase & spectra | 3 / 3 | Complex baseband, in-phase and quadrature, modulus, phase, signed Doppler, Nyquist and zero-padding | I/Q lab without a bespoke prompt |

## Sources

Accessed 3 December 2026. Page ranges refer to the published edition. Numerical examples and simulation parameters are original synthetic cases, with formulas checked against the cited sections and lab limits checked in Node.

- **SS.** Simo Särkkä and Lennart Svensson, *Bayesian Filtering and Smoothing*, 2nd ed., Cambridge University Press, 2023. [Publisher contents](https://assets.cambridge.org/97811089/26645/frontmatter/9781108926645_frontmatter.pdf) and [author-hosted text](https://users.aalto.fi/~ssarkka/pub/bfs_book_2023_online.pdf). State models, batch and recursive estimation, covariance propagation, Gaussian and particle filters, and method selection.
- **UU.** Uppsala University, *Syllabus for Sensor Fusion*, 1EL891, Content and Learning outcomes. [Syllabus](https://www.uu.se/en/study/syllabus?query=8e4f7930-164a-11f1-9ed1-51bcbc0e4a82). Independent breadth check covering physical and virtual sensors, state-space models, discretisation and filtering.
- **NTNU.** Norwegian University of Science and Technology, *Sensor Fusion*, TTK4250, Autumn 2026, Course content and Learning outcome. [Curriculum](https://www.ntnu.edu/studies/courses/TTK4250). Independent breadth check for Gaussian estimation, association and specialist navigation topics.
- **ROS.** Tully Foote and Mike Purvis, *Standard Units of Measure and Coordinate Conventions*, ROS Enhancement Proposal 103, Coordinate Frame Conventions and Covariance Representation. [REP 103](https://github.com/ros-infrastructure/rep/blob/master/rep-0103.rst). Wim Meeussen, *Coordinate Frames for Mobile Platforms*, ROS Enhancement Proposal 105, Coordinate Frames. [REP 105](https://github.com/ros-infrastructure/rep/blob/master/rep-0105.rst).
- **MF.** ROS 2 maintainers, *message_filters*, documentation, §§2, 5–6. [Timestamp ordering and synchronisation policies](https://github.com/ros2/message_filters/blob/rolling/doc/index.rst). Supports timestamp ordering, buffering and matching.
- **ST.** Stone Soup contributors, *Data association – multi-target tracking*, tutorial 6, Background, v1.9.1. [Tutorial](https://stonesoup.readthedocs.io/en/v1.9.1/auto_tutorials/06_DataAssociation-MultiTargetTutorial.html). Supports one-to-one assignment, candidate hypotheses and global cost.
- **CI.** Jeffrey K. Uhlmann, “Covariance consistency methods for fault-tolerant distributed data fusion”, *Information Fusion* 4(3), 2003, pp. 201–215, §5. [Article](https://www.sciencedirect.com/science/article/pii/S1566253503000368). Supports covariance intersection and the unknown-correlation problem.
- **CK.** Mark Psiaki (lecturer) and Kevin Kircher (scribe), *Model-Based Estimation Notes*, Cornell MAE 6780, Spring 2014, §5.7. [Notes](https://kircher.mae.cornell.edu/mbe.pdf#page=29). Supports normalised innovation and estimation error diagnostics, innovation whiteness and consistency assumptions.

## Coverage map

Maps every numbered chapter and the technical appendix of SS, and the published content lines of UU and NTNU. Supplementary sources map engineering topics beyond the filtering text.

| Topic | Reference | Destination |
| --- | --- | --- |
| Purpose, prediction, filtering, smoothing | SS 1 | `state-and-measurements`, `recursive-estimation` |
| Bayes, likelihood, maximum likelihood, posterior mode and mean | SS 2 | `bayesian-estimation` |
| Batch and recursive regression, drift | SS 3 | `weighted-least-squares`, `recursive-estimation` |
| Sampled motion and discretised process noise | SS 4.1–4.2 | `recursive-estimation` |
| Stochastic discretisation and integration methods | SS 4.3–4.6 | Deferred to continuous-time modelling study |
| State-space models, noisy/nonlinear observations, measurement inputs, static parameter models | SS 5.1–5.4 | `state-and-measurements`, `weighted-least-squares`, `extended-kalman-filter` |
| Autoregressive and hidden Markov models | SS 5.5–5.6 | Deferred to time-series and discrete-state estimation |
| Bayesian recursion, Gaussian and affine solutions | SS 6.1–6.4 | `recursive-estimation`, `kalman-filter` |
| Discrete-state recursion | SS 6.5 | `recursive-estimation` teaches the finite-state case |
| Local linearisation and EKF | SS 7.1–7.2, 7.6 | `extended-kalman-filter` includes Jacobian checks |
| Higher-order and iterative EKFs | SS 7.3–7.5 | Deferred to nonlinear optimisation |
| Gaussian moments, unscented transform and UKF | SS 8.1–8.2, 8.7–8.8 | `unscented-kalman-filter` |
| Quadrature, cubature and higher-order Gaussian integration | SS 8.3–8.6, 8.9 | Deferred to numerical integration |
| Statistical linearisation and regression filters | SS 9 | Deferred to specialist Gaussian approximations |
| Posterior linearisation filters | SS 10 | Deferred to iterative estimation |
| Importance sampling, recursive weights and resampling | SS 11.1–11.5 | `particle-filter` |
| Auxiliary and Rao–Blackwellised filters | SS 11.6–11.7 | Deferred to sequential Monte Carlo extensions |
| Linear, affine and discrete-state smoothers | SS 12 | `recursive-estimation` introduces smoothing; algorithms deferred to offline trajectory estimation |
| Extended smoothing | SS 13 | Deferred to offline trajectory estimation |
| General Gaussian smoothing | SS 14 | Deferred to offline trajectory estimation |
| Particle smoothing | SS 15 | Deferred to offline trajectory estimation |
| Learning state-space parameters | SS 16 | Deferred to system identification |
| Method selection and further topics | SS 17 | `estimator-consistency`; specialist directions deferred |
| Gaussian identities, matrix decompositions and advanced derivations | SS Appendix | `covariance-and-ellipses`, `bayesian-estimation`, `unscented-kalman-filter`; general matrix methods belong to Math, specialist derivations deferred |
| Physical and virtual sensor models | UU | `state-and-measurements` |
| Static parameter estimation and optimisation | UU | `weighted-least-squares`; general optimisation deferred |
| Deterministic/stochastic dynamics and discretisation | UU | `recursive-estimation` |
| Linear/nonlinear Kalman filtering | UU | `kalman-filter`, `extended-kalman-filter`, `unscented-kalman-filter` |
| Particle filtering | UU | `particle-filter` |
| Fusion examples, random variables, total probability, Gaussian product and estimators | NTNU | `state-and-measurements`, `bayesian-estimation`, `recursive-estimation`; orthogonality derivation deferred to estimation theory |
| Kalman, white-noise-driven processes and EKF | NTNU | `recursive-estimation`, `kalman-filter`, `extended-kalman-filter` |
| Gaussian mixtures, hybrid systems and interacting multiple models | NTNU | `particle-filter` introduces multimodality; mixture and switching algorithms deferred |
| Single/multiple-object association, PDAF and JPDA, detection and initiation | NTNU, ST | `measurement-association` covers gating, global assignment and probabilistic alternatives; detector design and track lifecycle algorithms deferred |
| Smoothing, graphical models and information filtering | NTNU | `recursive-estimation`, `fusion-architectures`; smoothers and graph algorithms deferred |
| Loosely coupled inertial navigation, inertial error and attitude models | NTNU | `fusion-architectures` introduces coupling and shared-error provenance; inertial mechanisation and attitude filtering deferred |
| Feature-based simultaneous localisation and mapping, data association and graphical methods | NTNU | Deferred to a mapping-focused course |
| Units, local and sensor frames, covariance rotation | ROS | `frames-and-transforms`, `covariance-and-ellipses` |
| Timestamp order, matching and buffering | MF | `measurement-timing` |
| Distributed fusion and unknown cross-correlation | CI | `fusion-architectures` |
| NIS, NEES and innovation whiteness | CK | `estimator-consistency` |

## Outline

- **Foundations** develops observation contracts and combines same-epoch evidence.
- **Applied** updates a moving estimate, then handles real measurement streams and ambiguous identity.
- **Advanced** compares nonlinear approximations and checks what estimator uncertainty describes.

| Unit | Lesson ID | Outcome and prerequisites | Drawings and lab |
| --- | --- | --- | --- |
| States, frames and uncertainty | `what-sensor-fusion-estimates` | Distinguish a system’s state, what a sensor reports and what an estimate can infer · School algebra | 3 drawings (`what-sensor-fusion-estimates`, `state-on-rail`, `evidence-together`) |
| States, frames and uncertainty | `frames-time-and-spread` | Recognise when observations refer to the same place and instant, and read the shape of their error · `what-sensor-fusion-estimates` | 3 drawings (`cart-and-map`, `taken-then-arrived`, `cloud-shapes`) |
| States, frames and uncertainty | `state-and-measurements` | Specify an observable measurement of a hidden state · `frames-time-and-spread` | 5 drawings (`state-and-measurements`, `wheel-offset`, `bias-and-scatter`, `two-states-one-reading`, `speed-from-positions`) |
| States, frames and uncertainty | `frames-and-transforms` | Transform a point at a named epoch · `state-and-measurements` | 3 drawings (`frames-and-transforms`, `named-frames`, `pose-when-taken`); Put a reading on the map lab |
| States, frames and uncertainty | `covariance-and-ellipses` | Transform and read position covariance · `frames-and-transforms` | 6 drawings (`four-errors`, `covariance-sign`, `turned-ellipse`, `squared-slope`, `two-directions`, `how-much-inside`); Rotate a covariance ellipse lab |
| Same-epoch estimation | `how-readings-change-an-estimate` | Connect prior evidence, compatible readings and weighted fits at one instant · `covariance-and-ellipses` | 4 drawings (`reading-and-candidates`, `belief-narrows`, `shared-error`, `pull-of-two`) |
| Same-epoch estimation | `bayesian-estimation` | Update a prior and choose a point estimate · `how-readings-change-an-estimate`, `covariance-and-ellipses` | 3 drawings (`hundred-visits`, `which-summary`, `precision-weights`); Weigh a label against habit lab |
| Same-epoch estimation | `weighted-least-squares` | Fit a state from independent or correlated measurements · `bayesian-estimation` | 3 drawings (`weighted-cost`, `shared-origin`, `flat-direction`); Fit two uneven readings lab |
| Filtering a moving state | `why-a-filter-predicts-and-corrects` | Follow an estimate from one observation time to the next and see what prediction and correction each contribute · `weighted-least-squares` | 3 drawings (`why-a-filter-predicts-and-corrects`, `moves-while-waiting`, `missing-reading`) |
| Filtering a moving state | `recursive-estimation` | Predict a state and its covariance to the next epoch · `why-a-filter-predicts-and-corrects`, `weighted-least-squares` | 6 drawings (`recursive-estimation`, `speed-times-gap`, `spread-from-speed`, `joint-shear`, `bay-to-bay`, `which-readings`); Let doubt grow while you wait lab |
| Filtering a moving state | `kalman-filter` | Compute a linear Gaussian measurement update · `recursive-estimation` | 5 drawings (`one-number-cycle`, `innovation-spread`, `gain-curve`, `velocity-learns`, `what-is-left`); Correct with one reading lab |
| Filtering a moving state | `measurement-timing` | Order observations and handle missing and late records · `kalman-filter` | 5 drawings (`measurement-timing`, `stale-as-fresh`, `offset-and-skew`, `event-order`, `replay-late-fix`); Follow a survey cart lab |
| Combining measurement streams | `what-makes-measurements-distinct` | Understand why combined streams need both evidence provenance and correspondence · `measurement-timing` | 3 drawings (`same-photo-twice`, `which-cart`, `what-crosses`) |
| Combining measurement streams | `fusion-architectures` | Choose a fusion boundary and account for shared evidence · `what-makes-measurements-distinct`, `measurement-timing` | 4 drawings (`fusion-architectures`, `evidence-loop`, `covariance-intersection`, `copy-not-new`); Combine two linked estimates lab |
| Combining measurement streams | `measurement-association` | Gate and assign candidate measurements at a common epoch · `fusion-architectures` | 5 drawings (`measurement-association`, `gate-by-spread`, `empty-gate`, `crossing-carts`, `blended-matches`); Match readings to carts lab |
| Nonlinear filters | `why-nonlinear-estimates-need-approximations` | See how a curved measurement relationship can stretch a cloud of possible states or leave several possibilities · `kalman-filter` | 4 drawings (`range-slope`, `curved-cloud`, `either-side`, `three-approximations`) |
| Nonlinear filters | `extended-kalman-filter` | Linearise a nonlinear measurement locally · `why-nonlinear-estimates-need-approximations`, `kalman-filter` | 5 drawings (`function-and-slope`, `zero-slope`, `line-of-sight`, `angle-wrap`, `wrong-branch`); Compare nonlinear updates lab |
| Nonlinear filters | `unscented-kalman-filter` | Predict nonlinear measurement moments with sigma points · `extended-kalman-filter` | 3 drawings (`sigma-points`, `sigma-through-curve`, `mirror-cancels`); Compare nonlinear updates lab |
| Nonlinear filters | `particle-filter` | Update and interpret a weighted position distribution · `unscented-kalman-filter` | 4 drawings (`particles-weighted`, `effective-count`, `resampling`, `between-peaks`); Compare nonlinear updates lab |
| Estimator evidence | `what-makes-an-estimate-believable` | Separate fit to available readings, agreement with independent references and consistency of uncertainty · `measurement-association`, `particle-filter` | 3 drawings (`drift-together`, `error-and-band`, `varied-conditions`) |
| Estimator evidence | `estimator-consistency` | Diagnose consistency with residual and reference evidence · `what-makes-an-estimate-believable`, `measurement-association`, `particle-filter` | 4 drawings (`same-size-errors`, `two-questions`, `three-signs`, `runs-not-steps`); Follow a survey cart lab |

## Labs

Ten labs serve 13 lessons. Each opens on the values of its lesson’s worked example where there is one.

- **Put a reading on the map.** Turn a cart and move the marker in its camera view. Compare the correct map position with the one obtained without turning. The pose is exact and the ground is flat.
- **Weigh a label against habit.** Two bays drawn as areas, prior times likelihood, become a posterior. The reader’s error rates are fixed and the cart is always in one of the bays.
- **Fit two uneven readings.** Two independent Gaussian readings plus an optional error common to both. Compare the variance of the fit with the one claimed under independence. The cost curve uses the full covariance, so a shared error flattens it, and its axis grows with the lowest cost.
- **Let doubt grow while you wait.** Constant velocity with an uncertain start and one unknown acceleration held over the gap. Shows the position band and the position–velocity ellipse.
- **Correct with one reading.** One position update of a position–velocity estimate, using the same `correctAxis` model as the trajectory lab.
- **Combine two linked estimates.** Two stations fuse one common Gaussian estimate with independent sensors. Compare the claimed ellipse, its real error and covariance intersection.
- **Match readings to carts.** Two carts, two readings, a gate of nine and an equal cost for a missed reading. Compare individual and joint choices.
- **Rotate a covariance ellipse.** Controls change map orientation and sensor-axis standard deviations. Overlay the correctly rotated covariance and a diagonal-only approximation at one static epoch. The sensor axes are independent and pose is exact. The plot uses Gaussian 95% contours.
- **Follow a survey cart.** Scrub through a planar local-map trajectory, change stated sensor noise and process acceleration spread, and enable a scheduled position-sensor outage. Compare a position-only filter and one with a synthetic map-frame velocity sensor with independently noisy east and north components. The reproducible seed, known timestamps and identities, independent errors, and a deterministic turn let learners isolate settings. The same true initial state and deterministic trajectory are used for all seeds. They differ from the uncertain initial state and stochastic acceleration assumed by the filters. Wheel odometry in a physical deployment would require a heading transformation and could induce correlation. A one-run error or coverage fraction is descriptive. The NEES chart stops at 12 and marks higher values with arrows.
- **Compare nonlinear updates.** Each lesson shows its own method: an extended Kalman filter, an unscented Kalman filter, or the weighted measurement step of a bootstrap particle filter. A posterior calculated on a grid is the comparison. The chart covers ±6 m and says when the extended estimate lies outside it. Change prior centre and spread, reading, sensor spread, particle count and random seed. All methods use the same single-epoch scalar squared-offset model with additive Gaussian noise. The particle display precedes resampling; the exercise isolates observation ambiguity and does not benchmark complete trackers.

## Symbols and units

| Symbol | Meaning and unit |
| --- | --- |
| x, x̂, e | True state, estimated state and state error; per component, e.g. m or m/s |
| p, v | Position (m), velocity (m/s) |
| z, h, H, n | Observation, predicted observation function, its linear map/Jacobian (observation units divided by state units), and observation error (observation units) |
| f, F, w | State transition, its matrix/Jacobian (destination/source component units), process disturbance (state units) |
| P, Q, R | State-error, process and observation covariance; entries are products of corresponding component units |
| C, b | Frame rotation (dimensionless) and destination-frame translation (m); C with an xz subscript denotes state–observation cross-covariance |
| ν, S, K | Innovation (observation units), its covariance (products of observation units), and gain (state units divided by observation units) |
| k, t, Δt | Dimensionless step index, epoch and elapsed time (s); − and + denote pre- and post-observation estimates |
| a, G, σₐ | Acceleration (m/s²), step map from acceleration to state increments, and acceleration standard deviation (m/s²) |
| χ, ω | Sigma points (state units) and dimensionless weights |
| d², ε | Squared normalised errors (dimensionless) |

## Future candidates

Offline smoothing and graph optimisation, continuous-time stochastic discretisation, finite-state and hybrid models, advanced Gaussian and particle methods, system identification, attitude and inertial mechanisation, simultaneous localisation and mapping, and full multi-object track management. These directions require additional modelling and algorithm work beyond the course's planar civil case studies.

## Excluded topics

- Military targeting and weapon guidance. Outside the course's civilian scope.

## Review record

Author verification by Codex, 3 December 2026. Checked source coverage and formulas, reconstructed worked examples, and exercised the standalone catalog and pure lab models. The focused course tests and the full Node suite passed. The standard Vite build passed, and a separate Vite build of the course entry compiled the five lazy media modules before registration. Independent technical review by Codex, 3 December 2026, reproduced the trajectory with a separate matrix implementation across 32 configurations, checked the worked results and answers, and benchmarked all three labs. The capstone now specifies a replayable nonlinear particle run and identifies the initial-state, process and manoeuvre assumptions that limit coverage claims. The course plan now describes the velocity observation in the map frame. Integrated browser checks passed in Chromium and WebKit. Independent instructional review by Claude Sonnet, 3 December 2026, checked lesson sequence, worked and scored answers, lab controls and the capstone. Moved advanced matrix details into disclosures, introduced trajectory diagnostics in the consistency lesson, exposed velocity correction from a position measurement, aligned the extended-filter example with lab defaults, and added fixed capstone settings, checkpoints and a particle seed control. Human subject-matter approval is pending.
