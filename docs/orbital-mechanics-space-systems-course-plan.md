# Orbital Mechanics & Space Systems

## Editorial scope

- Course ID `orbital-mechanics-space-systems`. Entry difficulty Foundations, progressing to applied flight dynamics and advanced orbit evidence. The audience is STEM professionals and software engineers supporting civilian Earth observation, meteorology or spacecraft science.
- Defaults applied from the course brief are the STEM audience, core coverage anchored by two independent syllabi, public authoritative references, SI and international English, and no intermediate review checkpoint. The entry reading assumes everyday motion. Mechanics and vector arithmetic enter the quantitative central-force lessons, rotations enter state conversion, and probability enters orbit evidence. The catalog links Applied Engineering Mathematics for vector operations and Coordinate Systems & Transformations for rotations and frames. [Physics for Engineers](physics-for-engineers-course-plan.md) supplies the mechanics course for gravity, conservation laws and angular momentum. Numerical Methods and Modeling & Simulation supply refreshers.
- Study estimate 415 minutes. Allow 25 minutes for eight introductory readings. Budget 14 minutes for each of 19 lessons, 20 minutes for Orekit, eight minutes per cumulative unit assessment and 48 minutes for the capstone.
- All mission and station fixtures are synthetic. Excluded topics: weapon applications, intercept applications. Deferred syllabus topics are identified in the coverage map.
- Right-handed column vectors throughout. Rotations state the direction and epoch. Numerical truncation, force-model omissions and initial-state error are tracked separately.

## Source inventory

Sources consulted on 2026-12-03. Publication dates and releases below identify the edition used.

| Key | Primary source | Scope |
| --- | --- | --- |
| NASA | NASA, *Basics of Space Flight*, [Gravity and Mechanics](https://science.nasa.gov/learn/basics-of-space-flight/chapter3-3/), consulted 7 December 2026 | Free fall, direction of velocity and orbital motion. |
| MIT | Richard Battin, MIT OpenCourseWare 16.346 *Astrodynamics*, Fall 2008, [lecture notes](https://ocw.mit.edu/courses/16-346-astrodynamics-fall-2008/resources/lecture-notes/) | Lectures 1–3 and 11 establish central-force invariants, conics and time of flight. Lecture 7 covers impulsive transfers, 22 covariance, 28 drag, 30 J2 and 33 Runge–Kutta. |
| CU | University of Colorado Boulder, ASEN 5050 *Space Flight Mechanics*, Daniel Scheeres, [syllabus](https://www.colorado.edu/aerospace/media/8837) | Independent coverage cross-check of trajectory and perturbation topics. |
| JPL | NASA/JPL Solar System Dynamics, [Astrodynamic Parameters](https://ssd.jpl.nasa.gov/astro_par.html), DE440 Earth GM table and astronomical constants | Earth GM and sidereal day. Course values round Earth GM to 3.98600436e14 m³/s². |
| IERS | Gérard Petit and Brian Luzum, eds., *IERS Conventions (2010)*, Technical Note 36, [Chapter 1](https://iers-conventions.obspm.fr/chapter1.php), [Chapter 5](https://iers-conventions.obspm.fr/chapter5.php), [Chapter 6](https://iers-conventions.obspm.fr/chapter6.php) | Constants, celestial-to-terrestrial transformation, Earth gravity. The lab takes the GRS80 values from Table 1.2 for equatorial radius 6378.137 km, J2 = 0.00108263 and angular speed 7.292115e-5 rad/s. |
| ESA | ESA Earth Observation Mission CFI Software, *Mission Conventions Document*, EO-MA-DMS-GS-0001, issue 4.19, 2020-05-29, [§§5–7](https://eop-cfi.esa.int/Repo/PUBLIC/DOCUMENTATION/SYSTEM_SUPPORT_DOCS/Mission%20Convention%20Documents/MCD_conventions_v4_19.pdf) | Frames, geodetic and topocentric geometry, Sun synchronism and repeat cycles. |
| DATUM | NOAA National Geodetic Survey, [Ellipsoidal datums](https://www.geodesy.noaa.gov/docs/datums.html), accessed edition | WGS 84 semimajor axis and inverse flattening for the Orekit station extension. |
| GP | David A. Vallado, Paul Crawford, Richard Hujsak and T. S. Kelso, [*Revisiting Spacetrack Report #3*](https://celestrak.org/publications/AIAA/2006-6753/), AIAA 2006-6753, August 2006, with companion test cases. CelesTrak, [TLE column format](https://celestrak.org/NORAD/documentation/tle-fmt.php), accessed edition. | Model-specific TLE mean elements, TEME and SGP4 validation. |
| SOA | NASA Small Spacecraft Systems Virtual Institute, [*State-of-the-Art of Small Spacecraft Technology*](https://www.nasa.gov/smallsat-institute/sst-soa/), May 2026 edition, chapters 2–9 and 11–13 | Bus, payload and operations interfaces, environmental and subsystem considerations. |
| SW | NOAA Space Weather Prediction Center, [Satellite Drag](https://www.spaceweather.gov/impacts/satellite-drag), accessed edition | Space weather and thermospheric density variability. |
| ENV | ESA Space Debris Office, [*ESA Space Environment Report 2026*](https://www.esa.int/articles/esa-space-environment-report-2026), 2026 edition | Debris environment and disposal context. |
| OK | CS GROUP and Orekit contributors, [changelog](https://test.orekit.org/site-orekit-development/changes.html), [13.1.10 source artifact](https://repo.maven.apache.org/maven2/org/orekit/orekit/13.1.10/), [frames architecture](https://test.orekit.org/site-orekit-development/architecture/frames.html), [estimation architecture](https://test.orekit.org/site-orekit-development/architecture/estimation.html) | Workflow pinned to Orekit 13.1.10 (2026-11-17), Hipparchus 4.0.3 per release POM. Architecture pages are conceptual references. The sample uses the released API. |

## Coverage map

The MIT rows cover the items on the lecture index, grouping neighbouring topics. The CU rows cover its published syllabus headings and bullets.

| Reference | Topic | Destination |
| --- | --- | --- |
| MIT | Two-body problem, continued and initial-value problem | `gravity-and-state`, `energy-and-momentum`, `conic-trajectories`, `propagation-methods` |
| MIT | Barker and Kepler equations, hyperbolic orbits | `orbital-time-of-flight`, `conic-trajectories` |
| MIT | Euler angles | `classical-elements`, `state-conversions` use directed rotations. General attitude sequences belong to Coordinate Systems. |
| MIT | Optimum orbital transfer | `impulsive-manoeuvres`. General optimisation deferred. |
| MIT | Orbital BVP, analytic and geometric properties, fundamental ellipse, transformed BVP, Lambert and Lagrange time | `impulsive-manoeuvres` distinguishes Lambert's question. Solver derivations deferred. |
| MIT | Gauss time-constrained BVP, non-singular Gauss-like method, Battin–Vaughan method, hypergeometric functions and continued fractions | Deferred to Lambert solver study. |
| MIT | Basic and restricted three-body problems, patched conics and planetary flybys | Deferred to multi-body and planetary mission study. |
| MIT | Powered flight guidance, powered flight guidance to maximise final energy, calculus of variations and lunar landing guidance | Deferred to civil flight-control and trajectory optimisation. |
| MIT | Position fix, position/velocity estimation, preliminary OD with Taylor series | `orbit-determination` covers measurement geometry and estimation. Taylor initialisation deferred. |
| MIT | Covariance, information and estimator matrices, state transition matrix | `uncertainty-and-validation`, `orbit-determination` |
| MIT | Runge–Kutta integration | `propagation-methods` |
| MIT | Atmospheric drag, disturbing function and Legendre polynomials, J2, variation of parameters | `oblateness-and-node-drift`, `drag-and-radiation` cover force effects, coefficient meaning and osculating versus averaged elements. General expansions and variation equations deferred. |
| MIT | Clohessy–Wiltshire relative motion | Deferred to civilian formation-flight study. |
| CU | Two-, three- and n-body formulations and two-body solution | `gravity-and-state`, `energy-and-momentum`. Third-body differential acceleration introduced in `drag-and-radiation`. General n-body study deferred. |
| CU | Elliptical, circular, parabolic and hyperbolic trajectories, 3D elements, time of flight and propagation | `conic-trajectories`, `classical-elements`, `state-conversions`, `orbital-time-of-flight`, `propagation-methods` |
| CU | Impulsive manoeuvres, Lambert, 3D targeting and fuel trade-offs | `impulsive-manoeuvres` covers coplanar transfers, plane changes and their cost. Boundary-value solvers and general 3D trajectory design deferred. |
| CU | Variation of constants, Lagrange and Gauss equations, mean elements and averaging | `oblateness-and-node-drift` introduces osculating and mean elements plus a first-order rate. General equations deferred. |
| CU | Non-spherical gravity, atmospheric drag, low thrust, tidal and third-body effects | `oblateness-and-node-drift`, `drag-and-radiation`, `spacecraft-subsystems`. Detailed low-thrust and tidal models deferred. |
| CU | Restricted three-body derivation, Jacobi integral, zero-velocity curves, Lagrange points, Hill approximation and numerical orbit analysis | Deferred to multi-body study. |
| JPL, IERS, ESA | Earth constants, orientation, time scales, access, orbital regimes | `gravity-and-state`, `reference-frames`, `time-and-earth-orientation`, `ground-tracks-and-visibility`, `orbit-regimes` |
| DATUM | NOAA National Geodetic Survey, [Ellipsoidal datums](https://www.geodesy.noaa.gov/docs/datums.html), accessed edition | WGS 84 semimajor axis and inverse flattening for the Orekit station extension. |
| GP | TLE format, SGP4 pairing and TEME | `tle-and-sgp4` |
| SOA, SW, ENV | Spacecraft systems, environmental hazards, density and civil operations | `spacecraft-subsystems`, `space-environment`, `drag-and-radiation` |
| OK | Reproducible library, data, propagation and estimation workflow | `orekit-workflow`, `orbit-determination` |

The new introductory routes cover the physical ideas behind the existing worked lessons in `why-a-satellite-stays-up`, `describing-an-orbit`, `why-orbital-angle-is-not-a-clock`, `orbit-above-a-turning-earth`, `what-an-orbit-prediction-contains`, `what-choosing-an-orbit-means`, `spacecraft-between-ground-contacts`, `how-we-know-an-orbit`.

## Outline

| Group / Unit | Lesson ID | Outcome | Prerequisites | Media |
| --- | --- | --- | --- | --- |
| Foundations / Motion under gravity | `why-a-satellite-stays-up` | Explain how sideways motion and an inward pull can produce an orbit. | Entry | Figure |
| Foundations / Motion under gravity | `gravity-and-state` | Specify the inertial state and predict central acceleration. | `why-a-satellite-stays-up` | Figure |
| Foundations / Motion under gravity | `energy-and-momentum` | Calculate invariants and relate them to plane and areal rate. | `gravity-and-state` | — |
| Foundations / Motion under gravity | `conic-trajectories` | Classify conics and calculate turning radii, speeds and period. | `energy-and-momentum` | Lab, planar mode |
| Foundations / Shape, orientation and time | `describing-an-orbit` | Explain why drawing an ellipse leaves the satellite’s position undetermined. | `conic-trajectories` | — |
| Foundations / Shape, orientation and time | `classical-elements` | Sketch a 3D orbit and choose meaningful angles at a singularity. | `describing-an-orbit`, `conic-trajectories` | Lab, spatial mode |
| Foundations / Shape, orientation and time | `state-conversions` | Map elements to Cartesian coordinates and recover the defined angles. | `classical-elements` | Lab, spatial mode |
| Foundations / Shape, orientation and time | `why-orbital-angle-is-not-a-clock` | Distinguish the angle seen from Earth from an angle that advances uniformly in time. | `state-conversions` | — |
| Foundations / Shape, orientation and time | `orbital-time-of-flight` | Advance orbital phase and choose the timing relation by conic type. | `why-orbital-angle-is-not-a-clock`, `state-conversions` | Figure |
| Prediction / Earth and observations | `orbit-above-a-turning-earth` | Explain why another circuit of an orbit can pass over different ground. | `orbital-time-of-flight` | — |
| Prediction / Earth and observations | `reference-frames` | Transform Earth-centred position and velocity to rotating coordinates. | `orbit-above-a-turning-earth`, `state-conversions` | Figure |
| Prediction / Earth and observations | `time-and-earth-orientation` | Choose time scales and Earth orientation inputs for a frame transform. | `reference-frames` | — |
| Prediction / Earth and observations | `ground-tracks-and-visibility` | Predict a geometric access window at a synthetic station. | `orbital-time-of-flight`, `time-and-earth-orientation` | Lab |
| Prediction / Dynamics beyond a conic | `what-an-orbit-prediction-contains` | Identify what changes when a force or the length of a calculation step changes. | `orbital-time-of-flight` | — |
| Prediction / Dynamics beyond a conic | `propagation-methods` | Compare a Kepler solution to a converging numerical solution. | `what-an-orbit-prediction-contains`, `orbital-time-of-flight` | Lab |
| Prediction / Dynamics beyond a conic | `oblateness-and-node-drift` | Predict the sign and approximate rate of J2 node drift. | `propagation-methods`, `classical-elements` | Lab |
| Prediction / Dynamics beyond a conic | `drag-and-radiation` | Estimate drag and radiation accelerations and identify their inputs. | `oblateness-and-node-drift`, `reference-frames` | Lab |
| Civil missions / Orbit design | `what-choosing-an-orbit-means` | Distinguish a transition between orbits from the observing pattern of the resulting orbit. | `ground-tracks-and-visibility` | — |
| Civil missions / Orbit design | `impulsive-manoeuvres` | Calculate a Hohmann transfer and price a plane change. | `what-choosing-an-orbit-means`, `conic-trajectories`, `orbital-time-of-flight` | Figure |
| Civil missions / Orbit design | `orbit-regimes` | Trade orbit regimes for science coverage and illumination needs. | `ground-tracks-and-visibility`, `oblateness-and-node-drift` | — |
| Civil missions / Spacecraft and operations | `spacecraft-between-ground-contacts` | Describe why a spacecraft needs onboard services and a dated prediction of contact. | `orbit-regimes` | — |
| Civil missions / Spacecraft and operations | `tle-and-sgp4` | Pair a TLE with SGP4 and identify the output frame and limitations. | `spacecraft-between-ground-contacts`, `time-and-earth-orientation`, `propagation-methods` | — |
| Civil missions / Spacecraft and operations | `spacecraft-subsystems` | Translate an observation plan into bus and ground budgets. | `orbit-regimes` | Figure |
| Civil missions / Spacecraft and operations | `space-environment` | Connect environmental exposures to testable mission mitigations. | `drag-and-radiation`, `spacecraft-subsystems` | — |
| Civil missions / Orbit evidence | `how-we-know-an-orbit` | Explain why several observations and an independent check serve different purposes. | `ground-tracks-and-visibility`, `propagation-methods` | — |
| Civil missions / Orbit evidence | `orbit-determination` | Form and interpret a weighted measurement fit. | `how-we-know-an-orbit`, `ground-tracks-and-visibility`, `propagation-methods` | Figure |
| Civil missions / Orbit evidence | `uncertainty-and-validation` | Propagate uncertainty and design held-out validation. | `orbit-determination` | — |
| Civil missions / Orbit evidence | `orekit-workflow` | Reproduce a timed Orekit benchmark and configure a frame-aware extension. | `uncertainty-and-validation`, `tle-and-sgp4`, `space-environment` | — |

## Media and evidence

- Orbit geometry draws conics from the focus with editable periapsis, eccentricity and phase. The spatial mode rotates the actual perifocal state, supplies the equator and node direction, and lets learners change the viewing direction independently.
- Station access projects a Kepler orbit onto a uniformly rotating sphere. The lab plots wrapped longitudes and elevation against elapsed time, refining sampled mask crossings. Narrow grazing passes can fall between samples.
- Solver comparison starts both paths from the same two-body state. It reports RK4 separation from Kepler and relative invariant drift against step size. The physical approximation is identical on both sides.
- Force comparison starts the same state with and without selectable J2, co-rotating exponential drag and fixed-direction, continuously illuminated solar radiation pressure. Both use RK4 and a fixed 20 s maximum step. The density, area-to-mass ratio and sunlight are teaching inputs. Differential position is model sensitivity, with a separate first-order averaged nodal-rate readout.
- Each lesson has an independent worked problem and a scored knowledge check. The seven unit assessments recombine results across the unit. The capstone scores closed questions and asks for a reproducible civil mission evidence brief with self-review criteria.

## Validation

- All 178 repository Node tests passed, including 11 new course tests. The repository production build and a standalone Vite build of the manifest and lazy media passed. The repository build still reports its entry chunk size and lucide-react module-directive notices.
- The standalone catalog tests check lesson and assessment routes, coverage and prerequisite links, figures and lab usage, Markdown and KaTeX. Pure model checks cover all four conic shapes, polar rotations and circular angle equivalence, Kepler residual, the circular quarter-period reference, geostationary and station-access limits, RK4 refinement and force limits.
- The Orekit baseline ran on OpenJDK 21.0.13.1 with Orekit 13.1.10 and Hipparchus 4.0.3. At 1457.129 s, Kepler and numerical states differed by 3.65 × 10⁻⁹ m, and numerical velocity differed from the analytical expectation by 5.54 × 10⁻¹² m/s. These are observed roundoff-scale differences for this fixture. The stated acceptance limits apply across installations.
- The dated Orekit access and synthetic position/velocity fit extensions ran with Orekit data commit `fb5f0279320aacd8015780a7fda6f7f765a5ed4f`. They produced a setting event near 252.104 s and held-out numerical position error under 1 µm on a noise-free two-body fixture. The dated run verifies the frame/event workflow and is not physical validation. Model and browser integration belong to the integration lead.
- Author numeric check on 2026-12-03 recalculated conic radii and speed, transfer costs, Kepler and Barker examples, spin and J2 rates, force scales, battery and data budgets, and estimation and covariance examples. The elliptic quarter-period result rounds to 117.5°. At the capstone masks the only geometric window is clipped at the initial epoch and ends at about 252 s (10°) or 122 s (30°).

## Review record

Radar calibration used the introductory weather-measurement sequence and two later engineering lessons. The entry pair each use three concepts and two questions. They define the signal path and the pulse/round-trip conventions before asking learners to trace the signal or compare two echo ranges. Pulse radar uses four concepts and three questions to distinguish delay, accuracy, resolution and repetition ambiguity. The I/Q lesson uses three concepts and three questions to separate phase, sampling and physical spectral resolution. The latter two attach labs without lesson-level prompts. Batch 3 Coordinate Systems supplies the lazy media and directed-transform conventions.

Independent AI technical review by Codex Sol on 3 December 2026 covered 20 worked examples, 20 revealable answers, 46 scored items, the four lab models and the Orekit workflows. The lead corrected the pure plane-change formula, separated the ground track at undefined polar longitude, added TLE checksum validation and tightened the capstone data-balance criteria. The published quarter-period example runs at 1457.129 s with 3.65 nm separation, and an independently reproduced dated station event sets at 252.104444 s. Independent AI instructional review by a separate Codex Sol session on 3 December 2026 examined all 20 lessons, the GNC handoff, lab prompts and assessments. The revisions make access times reproducible in seconds, illustrate the equal-range locus, work a scalar range update, compare two observing regimes, add a runnable historical SGP4 vector check, and carry an updated contact forecast into the data-budget assessment. Human subject-matter approval is pending.

### Introductory sequence review · 7 December 2026

Seven units now open with a short explanation of the physical question. A separate reading between state conversion and Kepler’s equation establishes why the orbital angle advances unevenly. The free-fall figure shows a tangent and a curved path from the same instant. The original exercises, labs and scores follow their prerequisite explanations.
