# Physics for Engineers course plan

## Audience and scope

The `physics-for-engineers` course belongs to Mathematics. It starts at Foundations depth for STEM professionals, including software engineers, and reaches applied engineering through worked models and a station design review. The assumed background is secondary-school algebra, graphs, scientific notation and right-triangle trigonometry. Rates, integrals and differential equations enter through physical examples. Applied Engineering Mathematics (`vectors-and-projections`, `rates-and-derivatives`), Numerical Methods (`error-and-convergence`) and Modeling & Simulation (`verification-and-validation`) are optional refreshers. Electrical Engineering Fundamentals (`charge-field-voltage`) is further study linked from the fields lesson. The course is self-contained and imposes no course completion requirements.

Use international English, SI and original synthetic fixtures. The estimate is 413 minutes for 35 lessons, plus about 76 minutes for eight unit reviews and the project, for a total of 489 minutes. The recurring case is a fictional Cedar Research Station with a river intake, exposed mast, sealed instrument housing and near-bank sound checks. Electrical Engineering owns circuits and acquisition, RF owns antennas and transmission lines, EO/IR owns optical instruments and radiometry, Orbital Mechanics owns orbital propagation and mission design, and GNC owns attitude dynamics, estimation and control. This course gives the physical laws those topics build on.

## Source inspection

All entries were inspected on 7 December 2026. Course prose, exercises, figures and synthetic input data are original. The two independent core curricula are OpenStax's university physics sequence and Caltech's Feynman lectures. MIT's experimental mechanics calendar independently corroborates the measurement-to-mechanics progression.

| Source | Material inspected and used |
| --- | --- |
| Samuel J. Ling, Jeff Sanny and William Moebs, *University Physics*, OpenStax (2016), [vol. 1](https://openstax.org/books/university-physics-volume-1/pages/1-introduction), [vol. 2](https://openstax.org/books/university-physics-volume-2/pages/1-introduction), [vol. 3](https://openstax.org/books/university-physics-volume-3/pages/1-introduction) | Chapter outlines and scope across all three volumes. Mechanics, fluids, oscillations, sound, thermodynamics, fields, optics and the classical limits of light and matter models. |
| Richard P. Feynman, Robert B. Leighton and Matthew Sands, *The Feynman Lectures on Physics*, New Millennium Edition, Caltech, [vol. I contents](https://www.feynmanlectures.caltech.edu/I_toc.html), [vol. II contents](https://www.feynmanlectures.caltech.edu/II_toc.html), [vol. III contents](https://www.feynmanlectures.caltech.edu/III_toc.html) | Contents and section descriptions. Independent ordering of mechanics, waves, thermal physics, field theory, ideal and viscous fluids, and quantum behaviour. |
| Kate Scholberg and Peter Dourmashkin, MIT OCW 8.01X, *Physics I: Classical Mechanics with an Experimental Focus*, Fall 2002, [syllabus and calendar](https://ocw.mit.edu/courses/8-01x-physics-i-classical-mechanics-with-an-experimental-focus-fall-2002/pages/syllabus/) | Lectures 1–35 and experiment sequence. Standards, motion, Newton, energy, impulse, rigid bodies, fluid models and reference frames. |
| MIT OCW 2.06, *Fluid Dynamics*, Spring 2013, [calendar](https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/pages/calendar/) | Statics, control-volume balances, viscous pipe losses, similarity and boundary layers. |
| Kripa K. Varanasi, MIT OCW 2.051, *Introduction to Heat Transfer*, Fall 2015, [calendar](https://ocw.mit.edu/courses/2-051-introduction-to-heat-transfer-fall-2015/pages/calendar/) and [quiz formula sheet](https://ocw.mit.edu/courses/2-051-introduction-to-heat-transfer-fall-2015/2013cba86d06ea09582d9e4d7558f514_MIT2_051F15_EqnSheet_Q1.pdf) | Modes of heat transfer, resistance, heat equation, Biot number, lumped model and heat exchangers. |
| BIPM, *The International System of Units (SI)*, 9th ed., [SI Brochure](https://www.bipm.org/en/publications/si-brochure) | Base and derived units and fixed defining constants. |
| JCGM, *Evaluation of measurement data — Guide to the expression of uncertainty in measurement*, JCGM 100:2008, [GUM](https://www.bipm.org/en/doi/10.59161/jcgm100-2008e) | Statistical and other uncertainty evaluation, propagation with sensitivities and covariance. |
| NASA Glenn, *Beginners Guide to Aeronautics*, [Density Effects](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/density-effects/) and [Mass Flow Rate Equations](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/mass-flow-rate-equations/) | Mach number and density variation, mass continuity with varying density, and sonic choking under fixed upstream conditions. |
| John W. Slater, NASA Glenn/NPARC, *Tutorial on CFD Verification and Validation*, [tutorial](https://www.grc.nasa.gov/www/wind/valid/tutorial/tutorial.html) | Iterative, spatial and temporal convergence, solution consistency, and comparison with experiments for the intended use. |

## Coverage map

| Topic | Curriculum cross-check | Lesson IDs or scope disposition |
| --- | --- | --- |
| SI, scale, dimensions, vector components, motion and frames | OpenStax 1 chs. 1–4; Feynman I chs. 5, 8, 11, 15; MIT 8.01X L1–8 | `measure-and-model`, `units-and-dimensions`, `vectors-and-kinematics`, `projectile-trajectories`, `modern-physics-limits` |
| Newton, free-body diagrams, friction, elastic force and circular motion | OpenStax 1 chs. 5–6; Feynman I chs. 9, 12; MIT L6–12 | `forces-and-friction`, `work-energy-power`, `oscillator-response` |
| Work, energy, power, impulse, centre of mass and collisions | OpenStax 1 chs. 7–9; Feynman I chs. 4, 10, 13–14; MIT L16–25 | `work-energy-power`, `impulse-and-collisions`, `balance-and-closure` |
| Rigid body, torque, inertia, angular momentum, gravitation | OpenStax 1 chs. 10–13; Feynman I chs. 7, 18–20; MIT L13–15, L26–30 | `rigid-body-rotation`, `angular-momentum-and-gravity` |
| Harmonic, damped and driven motion, resonance | OpenStax 1 ch. 15; Feynman I chs. 21–25; MIT L21 | `oscillator-response` |
| Hydrostatics, buoyancy, streamlines, continuity and pressure recovery | OpenStax 1 ch. 14; Feynman II ch. 40; MIT 2.06 L1–7 | `pressure-and-buoyancy`, `continuity-and-bernoulli`, `balance-and-closure` |
| Viscosity, Reynolds number, drag, lift, boundary layers, compressibility and CFD | OpenStax 1 ch. 14; Feynman II ch. 41; MIT 2.06; NASA NPARC | `viscous-flow-and-loads`, `flow-similarity-and-cfd`, `verify-and-measure` |
| Thermal equilibrium, states, ideal gas, internal energy, first and second laws | OpenStax 2 chs. 1–4; Feynman I chs. 39–40, 44–46 | `thermal-states-and-ideal-gas`, `first-law-and-processes`, `entropy-and-machines` |
| Conduction, convection, radiation, resistance, transients and exchangers | OpenStax 2 §1.6 and MIT 2.051 L1–3, L7–11 | `heat-paths-and-resistance`, `thermal-transients`, `heat-exchangers` |
| Wave phase, superposition, interference, diffraction and modes | OpenStax 1 ch. 16 and 3 chs. 3–4; Feynman I chs. 29–30, 47–51 | `waves-and-phase`, `interference-and-modes`, `fields-light-and-optics` |
| Acoustics, Doppler, spreading and attenuation | OpenStax 1 ch. 17; Feynman I chs. 34, 47–48 | `acoustic-measurements` |
| Electric and magnetic fields, induction, electromagnetic waves, refraction and polarisation | OpenStax 2 ch. 16 and 3 chs. 1–2. OpenStax 2 chs. 5–15 and Feynman II chs. 1–23 and 27 support further study. | `fields-light-and-optics` introduces optical waves and field intuition. Electrical Engineering and RF cover detailed fields, induction, circuits and guided signals. EO/IR covers optics and detectors. |
| Special relativity, photons, matter waves, atoms and bands | OpenStax 3 chs. 5–9; Feynman I chs. 15–17, 37–38 and III chs. 1–4, 13–14, 19 | `modern-physics-limits`. The rest of OpenStax 3 chs. 10–11 and detailed Feynman II–III treatments are future specialist study. |
| Model structure, dimensional similarity, simulation, uncertainty and evidence | MIT 8.01X experiments; MIT 2.06; JCGM 100; NASA NPARC | `measure-and-model`, `flow-similarity-and-cfd`, `balance-and-closure`, `verify-and-measure`, `station-design-review` |

## Prerequisite-first outline

Each ID in the preparation column appears earlier. F marks a static figure and L identifies an interactive lab. Each unit opens with an explanation-only orientation. The [lesson concept map](batch-09/lesson-flow.md#physics-for-engineers) lists all 35 lessons in order, including seven new orientation readings. The table below lists the original teaching sequence.

| Group and unit | Lesson ID | Outcome | Preparation | Media |
| --- | --- | --- | --- | --- |
| Foundations · Measurement and motion | `measure-and-model` | Trace an observation to a physical model and a decision | Algebra and graphs | F station transect |
| | `units-and-dimensions` | Convert a measurement and diagnose a dimensionally invalid formula | `measure-and-model` | — |
| | `vectors-and-kinematics` | Resolve components and distinguish position, velocity and acceleration | `units-and-dimensions` | F component axes |
| | `projectile-trajectories` | Predict a short free-flight path and state where it fails | `vectors-and-kinematics` | L trajectory |
| Foundations · Forces and balances | `forces-and-friction` | Determine whether a crate sticks or slides and find acceleration on level ground | `vectors-and-kinematics` | F free-body, L forces |
| | `work-energy-power` | Calculate lift energy and size an average power requirement | `forces-and-friction` | — |
| | `impulse-and-collisions` | Predict a cart collision from momentum and restitution | `work-energy-power` | F collision timeline, L collisions |
| Foundations · Rotation and vibration | `rigid-body-rotation` | Use torque, inertia and angular acceleration to screen a mast bracket | `forces-and-friction` | F torque arm |
| | `angular-momentum-and-gravity` | Predict spin changes and choose a gravity model for the length scale | `rigid-body-rotation`, `work-energy-power` | — |
| | `oscillator-response` | Predict free frequency and distinguish the transient from a forced resonance peak | `rigid-body-rotation`, `work-energy-power` | L oscillator |
| Transport · Fluids | `pressure-and-buoyancy` | Compute water depth and float displacement from hydrostatics | `forces-and-friction` | F tank |
| | `continuity-and-bernoulli` | Predict ideal flow speed and pressure and diagnose head loss | `pressure-and-buoyancy`, `work-energy-power` | F duct, L fluid |
| | `viscous-flow-and-loads` | Estimate pipe loss and distinguish shear, drag, lift and separation | `continuity-and-bernoulli` | F boundary layer |
| | `flow-similarity-and-cfd` | Choose similarity groups and evidence for a computed flow | `viscous-flow-and-loads`, `units-and-dimensions` | — |
| Transport · Thermodynamics | `thermal-states-and-ideal-gas` | Estimate sealed-gas pressure from absolute temperature | `pressure-and-buoyancy` | — |
| | `first-law-and-processes` | Account for heat, work and internal energy in alternative paths | `thermal-states-and-ideal-gas`, `work-energy-power` | F pressure–volume paths, L gas |
| | `entropy-and-machines` | Screen engine and heat-pump claims against reversible limits | `first-law-and-processes` | — |
| Transport · Heat transfer | `heat-paths-and-resistance` | Build and audit a steady resistance network | `first-law-and-processes` | F resistance network |
| | `thermal-transients` | Predict a temperature rise and decide if a lumped model is defensible | `heat-paths-and-resistance` | L heat |
| | `heat-exchangers` | Compute an exchanger duty and outlet temperatures within physical bounds | `heat-paths-and-resistance`, `continuity-and-bernoulli` | F exchanger |
| Waves and evidence · Wave physics | `waves-and-phase` | Read period, wavelength, speed and phase of a travelling wave | `oscillator-response` | F wave snapshots |
| | `interference-and-modes` | Determine reinforcement, cancellation and permitted modes from boundary conditions | `waves-and-phase` | F standing modes |
| | `acoustic-measurements` | Distinguish frequency shift, spreading and absorption in a sound check | `interference-and-modes`, `first-law-and-processes` | L acoustics |
| | `fields-light-and-optics` | Choose a ray or wave model and predict bending and aperture effects | `interference-and-modes` | F refraction |
| | `modern-physics-limits` | Compare photon, matter-wave and relativity scales to a station measurement | `fields-light-and-optics` | — |
| Waves and evidence · Engineering evidence | `balance-and-closure` | Pair conservation equations with constitutive laws and boundary conditions | `viscous-flow-and-loads`, `thermal-transients`, `impulse-and-collisions` | F control volume |
| | `verify-and-measure` | Separate step-size error from uncertainty and design a comparison | `balance-and-closure`, `flow-similarity-and-cfd` | — |
| | `station-design-review` | Make a defensible configuration decision with bounds and a follow-up experiment | `verify-and-measure`, `heat-exchangers`, `acoustic-measurements` | — |

## Computational labs and verification targets

| Lab ID | Controls and observation | Assumption | Independent check and boundary |
| --- | --- | --- | --- |
| `forces` | Mass, pull and static friction. Watch the applied load cross the breakaway threshold. | Horizontal pull, constant kinetic coefficient at 0.75 of static, initially at rest. | 10 kg, 60 N, μs = 0.50 gives 2.325 m/s² at g = 9.8. Equality still admits static equilibrium; zero friction gives F/m. |
| `trajectory` | Speed, elevation angle and release height. Compare peak and landing. | Level landing, constant g, no wind or drag. | 9.8 m/s vertical, ground level gives 2 s and 4.9 m peak; zero upward speed at ground gives zero flight. |
| `collisions` | Mass ratio, approach speed and restitution. Compare signed velocities and retained energy. | One-dimensional initially stationary target, negligible external impulse. | Equal masses with e = 1 exchange velocities, e = 0 gives half speed and half initial kinetic energy. |
| `oscillator` | Natural frequency, damping ratio and drive frequency. Compare gain and peak shift. | Linear viscously damped single-degree oscillator, steady sinusoidal response. Gain is displacement amplitude divided by the static deflection under the same force amplitude. | At frequency ratio 1 and ζ = 0.1 displacement gain is 5. The limiting gain as drive frequency approaches zero is 1. |
| `fluid` | Inlet speed, outlet diameter ratio and elevation. Compare pressure and speed across sections. | Steady incompressible inviscid flow, equal inlet/outlet streamline total pressure. | Half diameter with 1 m/s and equal heights gives 4 m/s and −7.5 kPa pressure change for 1000 kg/m³; zero speed recovers hydrostatics. |
| `gas` | Volume ratio, starting pressure and path. Read pressure, temperature and integrated work. | Fixed amount of a monatomic ideal gas, quasi-static isothermal or reversible adiabatic change. | 100 kPa × 1 L doubling isothermally gives 50 kPa and 69.31 J; ratio 1 gives zero work for either path. |
| `heat` | Power, resistance, heat capacity and elapsed time. Observe the steady target and rate. | One uniform thermal node with constant ambient and thermal resistance, starts at ambient. | 10 W × 2 K/W gives 20 K asymptote; one time constant gives 63.21%; zero power stays at ambient. |
| `acoustics` | Distance, extra path loss and source speed. Separate level change and received pitch. | Free-field point source, uniform medium, stationary listener and subsonic motion along sight line. | A distance doubling with zero extra path loss gives −6.0206 dB; zero speed preserves frequency. |

## Case, assessment and misconceptions

Each unit ends with an assessment that combines two lesson skills. The project asks the learner to screen two Cedar options using explicit synthetic fixtures, calculate structural moment, intake pressure margin, sealed-housing pressure and transient temperature, and plan a sound and pressure comparison with a repeatability estimate. Supply worked benchmark values and a decision rule that accounts for measurement uncertainty. Distinguish a calculated pass from field evidence.

Misconceptions to test include identical dimensions proving a correct equation, zero velocity implying zero acceleration, Newton’s third-law pair cancelling on the same free-body diagram, static friction always equalling its upper limit, conservation of mechanical energy across a dissipative collision, moment of inertia independent of axis, resonant drive always peaking at the undamped natural frequency, Bernoulli applying through arbitrary equipment, equal area ratio implying equal flow regime, heat as a state variable, entropy decrease being forbidden in a subsystem, coefficient of performance being capped at one, Celsius in absolute-temperature ratios, sound pressure amplitude and intensity sharing a distance law, and a converged simulation proving physical accuracy.

**Symbols.** Position $x,y$, time $t$, velocity $v$, acceleration $a$, applied force $F$, mass $m$, local gravity $g$, torque $\tau$, moment of inertia $I$, vector linear momentum $\mathbf p$, work $W$, heat $Q$, scalar pressure $p$, density $\rho$, dynamic viscosity $\mu$, volume $V$, absolute temperature $T$, internal energy $U$, entropy $S$, thermal resistance $R_\theta$, heat capacity $C_\theta$, wavelength $\lambda$, frequency $f$ and angular frequency $\omega$. Subscripts carry local meaning. The conventional collision coefficient $e$ and friction coefficients $\mu_s,\mu_k$ are dimensionless. Gas constant $R$ and thermal resistance $R_\theta$ have different units. The first law uses $\Delta U=Q-W$, with positive heat entering and positive work done by the system. Free-field sound pressure amplitude falls as $1/r$ and intensity as $1/r^2$ in the ideal point-source far field without absorption.

## Review and scope limits

Course-author calibration used Radar’s `what-is-radar` and `how-an-echo-measures-distance` (three concepts and two exercises each) for term-first scaffolding, and `pulse-echo` and `iq-phasors-spectra` for model assumptions, concrete controls and error distinctions. Batch 8’s report supplies the path from local model checks to separate integration and browser evidence. Author-independent review and human subject-matter approval are separate integration activities. Completion evidence will be recorded below after implementation.

Future specialist study includes solid mechanics and elasticity beyond rigid-body screening, CFD turbulence closure and mesh generation, multiphase heat transfer, field solutions and circuit theory, optical prescriptions and radiometry, orbit design, automatic control, extended quantum mechanics, nuclear physics and cosmology. The course excludes weapon design and attack applications. The examples concern environmental measurement and civilian station equipment.

## Completion evidence

### Maintainability review

The course uses the existing manifest, StaticFigure, PlotKit, SourceDocuments and assessment interfaces. Content, figures and numerical models live under the course directory, with media loaded on demand. The local catalog check resolved all 28 lesson routes, eight unit checks, capstone, sources, reference and five linked preparation or further-study destinations. It confirmed earlier-only preparation and one lesson connection per lab. Focused Node tests cover catalog linkage, KaTeX spans, analytic values and boundaries for all eight labs, and the capstone decision. The [independent review](batch-09/physics-review.md) records the integrated corrections.

An independent Python replay of the station example reproduced A and B mast moments of 69.12 and 51.84 N·m, vapour margins of 17.30 and 22.02 kPa, temperatures of 47.29 and 41.57 °C, and wall pressure differences of 5.70 and 3.82 kPa. It reproduced the B modelled pressure drop of 10.6768 kPa, the synthetic observation of 10.70 ± 0.38 kPa and the acoustic change of −6.42 dB. Only B cleared the four screening limits. This replay used the stated input numbers and independent calculations.

The repository suites passed with 476 Node passes, three PostgreSQL-dependent skips, successful type checking and a successful build. The existing Batch 8 and shared learning Playwright specs passed all 48 checks. A separate production build used an in-memory registry insertion for browser acceptance. The integration lead owns the persistent registration and final integrated acceptance.

### Desktop acceptance

Chromium via Playwright 1.65.2 at 1280 px covered both themes. All 28 lesson routes showed their expected titles, equations and figures. Pointer and keyboard checks covered the Mathematics catalog and overview, the force threshold, lab control endpoints and resets, glossary and figure focus return, practice reveal, reference equations, sources, the project link, assessment scoring and persistence, and lesson completion after reload.

### Mobile acceptance

Chromium touch emulation at 390 px and 320 px covered the same 28 lessons through the production build. At 320 px in dark mode, tapping the native force slider crossed the threshold and updated the motion readout. The force graph and metrics remained readable in a narrow-layout inspection. Touch also exercised navigation, opening figures and practice, accessing sources and resetting labs.

### Adversarial UI testing

At 320 px and 1280 px, light and dark runs checked horizontal fit, with 125% root text size exercised in dark mode. In each layout, 48 slider endpoints across all eight labs produced finite readouts and the starting values returned on reset. The gas-path selector updated the metrics. The browser rendered the expected number of typeset spans on every lesson and reported no uncaught page errors. The formula coverage assertions were added after the source audit found missing delimiters in the initial content draft. The final checks used Chromium, synthetic inputs and the isolated production build. Author-independent editorial review and physical validation remain outside the evidence recorded here.
