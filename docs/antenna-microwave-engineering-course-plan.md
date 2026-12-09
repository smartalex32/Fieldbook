# Antenna & Microwave Engineering course plan

## Audience and scope

`antenna-microwave-engineering` serves STEM professionals studying civilian communications, scientific instrumentation and educational electromagnetics. Entry skills are rearranging algebraic equations, reading linear and log plots, using SI prefixes, and applying basic trigonometry. A learner can begin the opening reading with those skills. Linked preparation refreshes radio waves, phasors, power in decibels, guided waves and reflections before the corresponding calculations. Later work reaches analytical pattern, matching and measurement checks. Practice uses idealised models and original synthetic cases in international English and SI units. The editorial estimates total 574 minutes, including 75 minutes across nine unit reviews and the capstone. No planning checkpoint applies to this implementation.

Fieldbook’s Radar orientation and specialist lessons set the depth calibration. The unit openings present problems without computation. The two bridges establish phase, axes and power before technical application. Worked lessons name the model conditions and ask learners to calculate or interpret a new case before proceeding.

## Preparation by stage

Use the exact published titles and targets below for course overview preparation at integration. Lesson-local links appear where the skill is needed. Radar comparison links remain local reading links.

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Read a wavefront, frequency, wavelength and field direction | `from-current-to-wave` | [RF & Electromagnetic Engineering · What is a radio wave?](#course/rf-electromagnetic-engineering/what-is-a-radio-wave) and [Wavelength, frequency and phase](#course/rf-electromagnetic-engineering/waves-and-phase). |
| Read a complex sinusoid, angles and logarithmic power ratios | `current-element-radiation` | `read-angle-and-phase`, with [Electrical Engineering Fundamentals · Sinusoids, RMS and phasors](#course/electrical-engineering-fundamentals/ac-phasors). [Communications Engineering · Read a decibel ledger](#course/communications-engineering/decibel-ledger) supports gain and link arithmetic. |
| Resolve a field into two perpendicular components | `polarisation-and-loss-factor` | [RF & Electromagnetic Engineering · Polarisation and alignment](#course/rf-electromagnetic-engineering/polarisation), then the lesson gives the viewing direction and the receiving Jones vector. |
| Relate standing-wave current, resonance and impedance | `dipoles-and-monopoles` | `from-wire-to-board`, then the lesson separates radiation resistance from feed reactance. |
| Sum waves with progressive phase and recognise equal-phase directions | `array-factor-and-pattern-multiplication` | `read-angle-and-phase`, `pattern-cuts-and-beamwidth` and `from-one-element-to-many`. |
| Read a far-field cut and reason from aperture size in wavelengths | `aperture-patterns-and-beamwidth` | `field-regions-and-far-field` and `from-an-opening-to-a-beam`. The lesson explains the spatial Fourier relation as a sum with direction-dependent phase, then derives the first-null condition. |
| Identify the conductors, guide axes and field boundary condition | `lines-and-planar-media` | `from-cable-to-pipe` and [RF & Electromagnetic Engineering · Transmission lines and electrical length](#course/rf-electromagnetic-engineering/transmission-lines). `rectangular-waveguide-modes` then establishes mode indices before dispersion. |
| Read Γ, impedance and admittance and rotate to a new plane | `matching-with-reactances-and-stubs` | `from-reflection-to-network`, `read-complex-port-waves`, [RF & Electromagnetic Engineering · Reflections and standing waves](#course/rf-electromagnetic-engineering/standing-waves) and [Read a Smith chart](#course/rf-electromagnetic-engineering/smith-chart). |
| Read port indices and multiply ordered two-port matrices | `cascades-and-reference-planes` | `scattering-parameters` establishes port numbering and matching. The cascade lesson works an ordered product and its reference-plane consequence. |
| Interpret filter roll-off, resonance width and loading | `filters-from-prototypes` | `scattering-parameters`, `from-parts-to-networks` and [Electrical Engineering Fundamentals · Resonance and frequency response](#course/electrical-engineering-fundamentals/resonance-frequency-response). |
| Choose a consistent instrument plane and compare repeated measurements | `network-analyser-measurements` | `how-a-number-earns-trust`, `cascades-and-reference-planes` and [RF & Electromagnetic Engineering · RF instruments and measurement evidence](#course/rf-electromagnetic-engineering/rf-measurement). |
| Refer noise through a warm feed line | `receive-noise-and-feed-loss` | `receiving-area-and-reciprocity` and [RF & Electromagnetic Engineering · Receivers, noise and sensitivity](#course/rf-electromagnetic-engineering/receivers-and-noise). The lesson supplies the reference-plane calculation used in the capstone. |
| Compare grid steps, stability and independent evidence | `meshes-grids-and-resolution` | `what-a-solver-computes`; [Modeling & Simulation · Verification and validation](#course/modeling-simulation/verification-and-validation) and [Verification, Validation & Accreditation · Numerical verification](#course/verification-validation-accreditation/numerical-verification) provide optional context. |

## Sources and coverage

The [learner bibliography](../src/courses/antenna-microwave-engineering/content/bibliography.md) records the institutional syllabi, companion readings, primary papers, access details and the results they support. The [learner scope and coverage map](../src/courses/antenna-microwave-engineering/content/reading-guide.md) maps both curricula and the open text to individual lessons. Ordinary end-fire appears as an analytical example. Detailed probe coupling depth and distributed waveguide coupler design require a mode-overlap or full-wave treatment and remain follow-on topics.

## Outline

Each unit closes with a three-question scored review. The final four-question capstone complements a self-reviewed engineering memo.

### Radiation and antennas

Connect fields to antenna patterns, polarisation and the radiators used in civil links and instruments.

#### Radiated fields and received power

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-current-to-wave` · How a changing current sends out a wave (opening) → A changing current makes a changing field → Radiation is energy that does not come back → Four questions the first unit answers | See preparation by stage | Figure |
| `read-angle-and-phase` · Read angles, phase and power (bridge) → Choose the zero direction → Compare two repeating waves → Square a field before comparing powers | `from-current-to-wave` | Reading |
| `current-element-radiation` · Fields of a short current element → The far field of a short element → Radiated power and radiation resistance → Directivity of the element and the Huygens-source comparison | `from-current-to-wave`, `read-angle-and-phase` | `pattern` lab |
| `field-regions-and-far-field` · Near field, far field and the 2D²/λ rule → Three regions → Why the far-field rule has a factor 2 → What changes beyond the boundary | `current-element-radiation` | Figure |
| `pattern-cuts-and-beamwidth` · Read a radiation pattern → A pattern is strength against direction → Lobes and nulls → Estimating directivity from two beamwidths | `field-regions-and-far-field` | `pattern` lab |
| `directivity-gain-efficiency` · Directivity, gain and efficiency → Directivity compares one direction with an even spread → Gain includes the losses → Realised gain includes the mismatch | `pattern-cuts-and-beamwidth` | `pattern` lab |
| `receiving-area-and-reciprocity` · Receiving area and reciprocity → A receiving antenna has an effective area → Reciprocity → The Friis equation | `directivity-gain-efficiency` | Reading |
| `polarisation-and-loss-factor` · Polarisation, axial ratio and loss factor → The polarisation ellipse → Axial ratio, tilt and sense → Polarisation loss factor | `receiving-area-and-reciprocity` | `polarisation` lab |

Unit review · Review radiation and received power (`radiation-review`).

#### Wire and printed antennas

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-wire-to-board` · From a bent wire to a printed board (opening) → A resonant antenna stores a standing wave → Resonance buys a simple impedance and costs bandwidth → Four questions for each antenna | See preparation by stage | Reading |
| `dipoles-and-monopoles` · Dipoles and monopoles → The half-wave dipole → Longer dipoles → The monopole over a ground plane | `from-wire-to-board` | Figure + `pattern` lab |
| `small-antennas-and-bandwidth` · Small antennas, loops and bandwidth → Radiation resistance of small shapes → The Q limit → What a designer does about it | `dipoles-and-monopoles` | Reading |
| `patch-antennas` · Microstrip patch antennas → A half-wave cavity with two radiating edges → Design equations → Impedance, bandwidth and efficiency | `small-antennas-and-bandwidth` | Figure |
| `feeds-baluns-and-ground-planes` · Feeds, baluns and ground planes → Balanced antenna, unbalanced cable → Baluns and chokes → Ground planes | `patch-antennas` | Reading |

Unit review · Review resonant radiators and feeds (`wire-and-patch-review`).

#### Linear arrays

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-one-element-to-many` · From one element to many (opening) → Waves add and cancel → Phase decides the direction → Questions for the unit | See preparation by stage | Figure |
| `array-factor-and-pattern-multiplication` · Array factor and pattern multiplication → The array factor → Pattern multiplication → Beamwidth, sidelobes and directivity | `from-one-element-to-many`, `read-angle-and-phase`, `pattern-cuts-and-beamwidth` | `pattern` lab |
| `steering-and-grating-lobes` · Steering and grating lobes → Steering by phase → Grating lobes → Beam squint | `array-factor-and-pattern-multiplication` | `pattern` lab |
| `tapers-sidelobes-and-coupling` · Amplitude tapers, sidelobes and coupling → Taper trades sidelobes for beamwidth → Taper efficiency → Mutual coupling | `steering-and-grating-lobes` | `pattern` lab |

Unit review · Review array spacing and weighting (`arrays-review`).

#### Apertures, horns and reflectors

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-an-opening-to-a-beam` · From an opening to a beam (opening) → A beam from a lit opening → Uneven light changes the sidelobes → Three jobs for the unit | See preparation by stage | Reading |
| `aperture-patterns-and-beamwidth` · Aperture patterns and beamwidth → The pattern is the Fourier transform of the aperture field → Circular apertures and tapers → Directivity and taper efficiency | `from-an-opening-to-a-beam`, `field-regions-and-far-field` | Figure + `aperture` lab |
| `horn-antennas` · Horn antennas → A flare that grows the aperture → Phase error limits the flare → Gain of an optimum horn | `aperture-patterns-and-beamwidth` | `aperture` lab |
| `reflector-antennas` · Reflector antennas → A paraboloid makes a flat phase front → Gain from diameter and efficiency → Pointing and blockage | `horn-antennas` | Figure + `aperture` lab |

Unit review · Review aperture illumination and reflector accuracy (`apertures-review`).

### Guided waves and networks

Follow waves through feed lines, waveguides, matches and microwave components.

#### Lines and waveguides

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-cable-to-pipe` · From a cable to a hollow pipe (opening) → Where a cable runs out of room → A wave bouncing between walls → Three new ideas | See preparation by stage | Reading |
| `lines-and-planar-media` · Coax, microstrip and loss → Coaxial line → Microstrip → Skin depth and loss | `from-cable-to-pipe` | Reading |
| `rectangular-waveguide-modes` · Rectangular waveguide modes → Modes and cutoff → The single-mode window → What the field looks like | `lines-and-planar-media` | Figure + `waveguide` lab |
| `dispersion-impedance-and-cutoff-attenuation` · Dispersion, impedance and attenuation below cutoff → Guide wavelength and velocities → Wave impedance → Below cutoff | `rectangular-waveguide-modes` | `waveguide` lab |
| `circular-guides-and-excitation` · Circular guides, excitation and below-cutoff shields → Circular guide → Launching a mode → Shielding with cutoff | `dispersion-impedance-and-cutoff-attenuation` | Reading |

Unit review · Review lines, cutoff and dispersion (`guided-waves-review`).

#### Matching and microwave networks

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-reflection-to-network` · From one reflection to a whole network (opening) → A mismatch sends power back → Why microwave engineers use waves → Where the unit goes | See preparation by stage | Reading |
| `read-complex-port-waves` · Read complex waves at a port (bridge) → Choose a reference plane → Read impedance and admittance at the same point → Read a wave ratio in both ways | `from-reflection-to-network`, `read-angle-and-phase` | Reading |
| `matching-with-reactances-and-stubs` · Match a load with L-sections and stubs → What a match means → L-sections and transformation Q → Stubs and quarter-wave transformers | `from-reflection-to-network`, `read-complex-port-waves` | `matching` lab |
| `scattering-parameters` · Read S-parameters → Waves at the ports → Power conservation → The reference impedance matters | `matching-with-reactances-and-stubs` | Figure + `sparams` lab |
| `cascades-and-reference-planes` · Cascade networks and move reference planes → Cascading with ABCD matrices → Ripple from two reflections → Moving a reference plane | `scattering-parameters` | `sparams` lab |

Unit review · Review matching, power waves and reference planes (`microwave-networks-review`).

#### Microwave components

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `from-parts-to-networks` · From parts to networks (opening) → Four jobs → Numbers on a data sheet → Ideal and real | See preparation by stage | Reading |
| `couplers-and-power-dividers` · Couplers and power dividers → Three-port limits and the Wilkinson divider → Directional couplers → Quadrature hybrid | `from-parts-to-networks` | Figure |
| `filters-from-prototypes` · Filters from prototypes → The low-pass prototype → Scaling to real components → Band-pass filters and microwave realisation | `couplers-and-power-dividers` | `sparams` lab |
| `resonators-and-quality-factor` · Resonators and quality factor → Quality factor → Unloaded, external and loaded Q → Cavities and printed resonators | `filters-from-prototypes` | Reading |
| `attenuators-isolators-and-connectors` · Attenuators, isolators and connectors → Pads and terminations → Isolators and circulators → Connectors and cables | `resonators-and-quality-factor` | Reading |

Unit review · Review dividers, filters and resonators (`components-review`).

### Engineering evidence

Set reference planes, test measurement claims and validate a field model.

#### Microwave and antenna measurement

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `how-a-number-earns-trust` · How a number earns trust (opening) → The screen is not the part → Two kinds of error → Where the unit goes | See preparation by stage | Reading |
| `network-analyser-measurements` · What a network analyser measures → A ratio of waves → Noise and dynamic range → Time-domain view | `how-a-number-earns-trust`, `cascades-and-reference-planes` | Reading |
| `calibration-and-error-correction` · Calibration and error correction → Three error terms → Short, open and load → What is left after calibration | `network-analyser-measurements` | Figure + `calibration` lab |
| `antenna-ranges-and-pattern-tests` · Antenna ranges and pattern tests → Range types → Gain measurements → Errors | `calibration-and-error-correction`, `receiving-area-and-reciprocity` | Reading |
| `receive-noise-and-feed-loss` · Refer receiver noise to the feed → Represent noise by an equivalent temperature → Move each contribution to the same plane | `antenna-ranges-and-pattern-tests`, `receiving-area-and-reciprocity` | Figure |

Unit review · Review calibration and antenna range checks (`measurement-review`).

#### Electromagnetic simulation

| Lesson and teaching order | Preparation | Media |
| --- | --- | --- |
| `what-a-solver-computes` · What an electromagnetic solver computes (opening) → A model of Maxwell’s equations → Three families → The answer is conditional | See preparation by stage | Reading |
| `meshes-grids-and-resolution` · Meshes, grids and resolution → Cells per wavelength → The time step and numerical dispersion → Cost and the choice of method | `what-a-solver-computes` | Figure + `fdtd` lab |
| `sources-ports-and-boundaries` · Sources, ports and boundaries → Excitation and band → Open boundaries and symmetry → Reading results | `meshes-grids-and-resolution` | Reading |
| `is-the-simulation-credible` · Is the simulation credible? → Verification and validation → Convergence → Uncertainty in the inputs → Check power and reciprocity | `sources-ports-and-boundaries` | Reading |

Unit review · Review electromagnetic simulation evidence (`simulation-review`).

## Labs and design decisions

The Batch 11 visual design §4 guides the course. Figures pair original diagrams with text captions. All eight labs use native sliders or selects, the shared reset action and numeric data tables. Source citations identify conceptual references. They do not claim provenance for the synthetic data.

| Lab | Controls and learning use | Model limits and readout conventions |
| --- | --- | --- |
| Radiation pattern and directivity | Dipole length, array element type/count/spacing, scan, taper and display scale. The gain lesson also varies radiation efficiency and reflection magnitude. | Analytic sinusoidal currents and uncoupled, collinear elements. Elevation is positive above broadside; analytical wire polar angle is measured from the wire. Both cuts use relative power with a −30 dB display floor in log mode only. The selected array lobe contains the commanded scan direction. Table rows identify its peak, half-power crossings and visible first nulls. Grating directions describe the array factor, and the strongest secondary peak can be one of those aliases. The collinear-dipole control starts at 0.50 λ. |
| Polarisation ellipse and mismatch | Relative transverse amplitude, phase lag, time phase and receiver. | One monochromatic plane wave, exp(jωt). Looking along +z, plotted +x is right and +y is down. With δ = φy − φx = −90° the equal-amplitude wave rotates clockwise. A circle has no unique tilt and a cross-polar null has zero PLF. |
| Aperture illumination and diffraction | Aperture shape, electrical size and illumination taper. | Scalar far-field aperture transform. Ignores phase errors, blockage and aperture element obliquity. The estimated broadside directivity assumes a large aperture. |
| Waveguide modes and cutoff | Waveguide band, TE/TM mode and operating frequency. | Ideal air and conducting walls. Cross-sections preserve actual width-to-height ratio and share a normalised transverse field scale. A metal wall constrains tangential E. At exact cutoff both axial phase advance and exponential attenuation vanish. Below cutoff attenuation is positive. |
| Matching on the Smith chart | Load resistance and reactance, topology, solution branch and design frequency. | Lossless 50 Ω reference and frequency-independent load impedance. The impedance/admittance charts share a Γ plane with +Im above. The move toward the generator rotates clockwise. The L-section readout is transformation Q. Returned sweep bandwidth is a lower bound when it reaches a plotted edge. |
| S-parameter sweep | Transformer, low-pass prototype or pad, frequency, topology parameter and lossless reference-plane shift. | Two-port power waves at real references. The transformer uses unequal port references when the load differs from 50 Ω. Reflection and insertion losses are positive; graph magnitudes are negative in dB. The marker table compares phase before and after a matched line extension. Phase at a null is undefined. Group delay is normalised to the period at f₀. |
| One-port calibration | Device reflection level, systematic error strengths and load standard quality. | An ideal open/short and an optionally imperfect load. The directivity-only interval holds the leakage magnitude fixed while relative phase varies. The full raw trace includes tracking and source match. The plot labels its clipping range and the sampled corrected peak. Instrument noise, drift and connector movement require bench repeatability checks. |
| One-dimensional wave simulation | Grid cells per wavelength, Courant number and dielectric permittivity. | Lossless normal incidence, a bounded Yee grid and first-order absorbing edges. Two synthetic runs isolate the reflected pulse. The signed analytical coefficient describes the interface, and the extracted peak ratio estimates its magnitude. The table shows the signed field and time of both extracted peaks. |

## Notation

| Symbols | Meaning |
| --- | --- |
| c, f, f₀, λ, k | Vacuum speed (m/s), frequency and reference frequency (Hz), wavelength (m), wavenumber (rad/m). |
| θ, α, δ, ψ | The lesson identifies the relevant axis. In wire formulas θ is from the wire. In array formulas the stated look angle is from broadside, while ψ is adjacent-element phase. The polarisation phase difference δ is φy − φx. In a cutoff derivation α denotes attenuation (Np/m). |
| D, D₀, G, eᵣ, Γ | Directivity, peak directivity, gain, radiation efficiency and reflection coefficient, all dimensionless. In aperture/range formulas capital D denotes the physical diameter or dimension, explicitly in metres. |
| a, b, m, n, fᶜ, β, λg | Waveguide dimensions (m), mode indices, cutoff (Hz), axial phase advance (rad/m) and guide wavelength (m). The distinct array β means feed phase step (rad per element). |
| Z, Z₀, Y, z, y, Sᵢⱼ | Complex impedance and reference impedance (Ω), admittance (S), dimensionless normalised impedance and admittance, and complex outgoing-port i to incident-port j wave ratios. |
| Tsys, Tant, Tp, Tamp, L | Equivalent noise temperatures (K) and linear cable loss at the named reference plane. Other uses of L in antenna geometry denote a physical length (m). |
| Δx, Δt, Courant number | Grid spacing (m), time step (s) and their dimensionless propagation ratio cΔt/Δx. |

## Future candidates

Planar and conformal arrays, advanced pattern synthesis, additional broadband radiator families, higher-order and lossy waveguides, lossy multiport design, vector aperture and full-wave formulations, mixed-mode calibration, and chamber uncertainty budgets are suitable follow-ons. They require more mathematical or instrument preparation than the core syllabus.

## Excluded topics

- Electronic warfare and jamming antennas
- Weaponised high-power microwave systems
- Military emitter geolocation and seeker homing

## Implementation and acceptance evidence

### Maintainability review

The Node-importable manifest owns the sequence, scoring and lazy media. The JSX uses Fieldbook’s lesson, plot, disclosure and figure interfaces, with course-scoped lab CSS. Each numeric lab keeps its model in a separate pure JavaScript module. The course tests resolve every lesson and prerequisite against the catalog and check outline entries, KaTeX expressions, assessment destinations, and numerical witnesses. The four release review areas are recorded here for the integration lead.

The registered overview provides RF and Communications preparation links. The implementation review exercised the registered course and compared the lesson, assessment and question IDs against the reviewed snapshot. The [independent review and implementation disposition](batch-11/reviews/antenna-microwave-engineering.md#implementation-disposition) records the current checks and the pending human RF approval.

### Desktop acceptance

Chromium at 1280 × 760 or 800 in both themes opened all 45 lessons, used the navigation and preparation links, exercised figure zoom, glossary and assessment flows, and opened lesson labs, the reference sheet, Sources and the capstone. Keyboard actions exercised each lab’s reset and the unit-introduction links. Pointer and keyboard actions exercised navigation and scored responses.

### Mobile acceptance

Chromium at 320 × 760 or 800 in both themes checked the same lesson and media routes, direct-entry preparation and page width. Emulated Pixel 7 touch in both themes moved the waveguide control below cutoff and restored the propagating preset with Reset. Browser tests used responsive emulation.

### Adversarial UI testing

Chromium tested both themes at 320 and 1280 px with 200% root text, keyboard Home/End at slider boundaries, alternative select values, keyboard reset and table disclosures. The assertions cover document overflow, focus retention, accessible names, page errors and finite metric and plot states. Targeted interactions cover antenna-axis nulls on a true linear scale, orthogonal polarisation, forbidden and already-matched loads, below-cutoff modal fields and a zero-attenuation through. The numeric tests additionally check the exact cutoff, Smith-chart rotation and reference-plane signs, calibrated return loss and FDTD convergence against analytical results.

For review-level desktop, mobile and adversarial results, see the [implementation disposition](batch-11/reviews/antenna-microwave-engineering.md#implementation-disposition). Batch 11 release validation is recorded in the integration report.
