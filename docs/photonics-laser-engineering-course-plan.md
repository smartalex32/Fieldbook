# Photonics & Laser Engineering course plan

## Audience and scope

Course ID `photonics-laser-engineering`, Electromagnetics, RF & Photonics. Applied entry, progressing to first-order engineering estimates and interpretation of measurement evidence. The default audience is STEM professionals outside optics. They should be able to read a graph, rearrange a formula, use scientific notation, convert SI prefixes and evaluate a sine or logarithm with a calculator. Refresh the physics, angles and decibels where used. No coding, optics hardware or laboratory access is required.

The approved attachment sets the scope, and the [Batch 17 preflight](batch-17/preflight.md) sets the case and independent starting witness. Follow an enclosed scientific bench measuring displacement and sending readings through a fibre link. Use microscopy and civilian light detection and ranging as related applications. Use SI units and international English. Continue past the plan checkpoint. Synthetic inputs are labelled, and one published NIST measurement is compared with its published estimate. Safety work is limited to hazard recognition and reviewing controls for enclosed equipment in a managed lab.

## Preparation by stage

| Learner skill | First use | Preparation |
| --- | --- | --- |
| Read a graph, convert nm and mm to m and rearrange a product | `waves-and-photons` | Entry skills, checked with the first wavelength conversion |
| Read a circle as a repeating angle and add signed or complex amplitudes | `wave-phase-bridge`, applied in `coherence-and-interference` | In-course bridge, optional Physics `interference-and-modes` and Applied Engineering Mathematics `complex-numbers` |
| Project a vector onto an axis | `polarization-of-light` | Explain the projection before Malus's law |
| Locate a surface normal and use small-angle geometry | `refraction-and-rays`, `diffraction-and-divergence` | Passive bench opening, local sketches and optional EO/IR `optical-diffraction` |
| Distinguish field amplitude, power and fraction, and read a resonance curve | `gaussian-beams`, `optical-resonators` | Wave phase bridge, passive optics, optional RF `standing-waves` |
| Use a logarithm to express a power ratio, and separate absolute from relative level | `power-and-delay-bridge` | In-course bridge before link calculation |
| Read pulse delay and distinguish phase from group speed | `fibre-loss-and-dispersion` | Transport opening and power-and-delay bridge |
| Trace current through a readout and combine independent RMS terms | `photodiode-response`, `detector-noise` | Detection opening, optional Electrical `from-sensor-to-reading`, local square-sum example |
| Count full periods and infer sub-period phase, and use a signed residual with uncertainty | `interferometric-displacement`, `measurement-evidence` | Coherence lesson, metrology opening, local arithmetic |
| Transfer straight-cavity resonance and link accounting to a chip | `photonic-integrated-circuits` | Resonators, fibre modes, optical link |
| Read link sensitivity and distinguish a margin from evidence | `bench-to-fibre-review` | Optical link, detector noise, NIST measurement evidence |

Further study links to published Electro-Optical & Infrared Engineering, RF & Electromagnetic Engineering, Communications Engineering, Electrical Engineering Fundamentals and LiDAR Engineering & Point Cloud Processing. Optional preparation uses the existing routes in the preflight.

## Sources

Inspected 11 December 2026. MIT and UCF are independent curriculum anchors. MIT supplies the field and source physics sequence. UCF supplies a component-to-link sequence and its engineering limits.

- Franz X. Kärtner, *6.974 Fundamentals of Photonics: Quantum Electronics*, MIT OpenCourseWare, Spring 2006. Checked [interference and coherence §2.3.1](https://www.ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/bf3bdeb971819ddc9c68719d28bb2745_classnotes.pdf#page=67), [round-trip phase, passive transmission and finesse §2.3.7](https://www.ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/bf3bdeb971819ddc9c68719d28bb2745_classnotes.pdf#page=82), Gaussian beams §2.4, planar guides and fibre §§2.7.1 and 2.7.6, and conceptual gain and saturation in chapter 7. [Lecture inventory](https://www.ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/pages/lecture-notes/) · [Chapter 2](https://www.ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/resources/chapter2/) · [Chapter 7](https://www.ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006/resources/chapter7/)
- CREOL, University of Central Florida, *OSE 6474 Fundamentals of Optical Fiber Communications*, course outline. Checked items 1–9 including modal and chromatic dispersion, receiver noise and sensitivity, gain bandwidth and noise, and separate power and rise-time budgets. [Course outline](https://creol.ucf.edu/academics/courses/course-schedule/details/?courseid=186)
- Nicholas X. Fang, *2.71/2.710 Optics*, MIT OpenCourseWare, Spring 2014. Checked ray and wave approximations, polarization, diffraction and imaging coverage. [Course calendar](https://ocw.mit.edu/courses/2-71-optics-spring-2014/pages/calendar/)
- G. W. Day and C. F. Stubenrauch, *Laser Far-Field Beam-Profile Measurements by the Focal Plane Technique*, NBS Technical Note 1001, March 1978, §3.1. Checked that waist is the minimum 1/e² irradiance radius and divergence is a far-field half-angle. [Report §3.1](https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1001.pdf#page=14)
- J. S. Beers and W. B. Penzes, *The NIST Length Scale Interferometer*, Journal of Research of NIST 104(3), 1999, §§2.4.1 and 3.6.3.2. Checked the vacuum wavelength, refractive-index and scale expansion terms, and the published +0.030 µm model estimate versus +0.04 µm measurement with 0.01 µm standard uncertainty. [Paper](https://nvlpubs.nist.gov/nistpubs/jres/104/3/html/j43bee.htm)
- J. R. Lawall, *How Accurately Can Your Interferometer Interpolate Fringes?*, NIST, 2001. Checked the half-wavelength displacement period and need for interpolation below one fringe. [Publication](https://www.nist.gov/publications/how-accurately-can-your-interferometer-interpolate-fringes-0)
- NIST, *CODATA recommended values of the fundamental physical constants: 2022*, Table XXXII. Exact speed of light, Planck constant and elementary charge. [Values](https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf#page=44)
- ITU-T, *Recommendation G.652: Characteristics of a single-mode optical fibre and cable*, August 2024, §§1, 6.5 and attribute tables. Checked the zero-dispersion region near 1310 nm, applicability near 1550 nm, and 1260 nm maximum measured cable cutoff. Teaching-case fibre coefficients are synthetic. [Recommendation](https://www.itu.int/epublications/publication/itu-t-g-652-2024-08-characteristics-of-a-single-mode-optical-fibre-and-cable)
- Hamamatsu Photonics, *Si photodiodes*, technical note KSPD9001E, §2. Checked current responsivity, dark and photocurrent shot noise, thermal noise, noise bandwidth and noise-equivalent power. [Technical note](https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/99_SALES_LIBRARY/ssd/si_pd_kspd9001e.pdf)
- U.S. Occupational Safety and Health Administration, *Laser Hazards*, hazard recognition. Checked classification by accessible exposure, direct and reflected hazards and the effect of viewing optics. [Hazards](https://www.osha.gov/laser-hazards/hazards)
- David Harvey, *Instrumental Analysis*, §13.2, *Beer's Law*, Chemistry LibreTexts. Checked absorbance as a log ratio and departures due to stray light or broad spectral bandwidth. [Chapter](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Instrumental_Analysis_%28LibreTexts%29/13%3A_Introduction_to_Ultraviolet_Visible_Absorption_Spectrometry/13.02%3A_Beer%27s_Law)
- Raymond G. Beausoleil, *Large-scale integrated photonics for high-performance interconnects*, ACM Journal on Emerging Technologies in Computing Systems 7(2), 2011, Fig. 10 and text following Eq. 8. Checked the ring free spectral range using group index and circumference. [Paper](https://people.engr.tamu.edu/spalermo/ecen689_oi/large_scale_integrated_photonics_beausoleil_emtech_2011.pdf#page=16)
- Jacob Samuel Levy, *Integrated Nonlinear Optics in Silicon Nitride Waveguides and Resonators*, Cornell University dissertation, 2011, §8.2.1. Checked second harmonic generation and phase matching on integrated platforms as examples of nonlinear optics. [Dissertation](https://ecommons.cornell.edu/bitstream/1813/30764/1/jsl77.pdf#page=119)

- International Electrotechnical Commission, *IEC 60825-1:2014 Equipment classification and requirements* and *IEC 60825-2:2021 Safety of optical fibre communication systems*. Checked the classification scope, accessible emission and assessment at accessible fibre locations. [Part 1](https://webstore.iec.ch/en/publication/3587) · [Part 2](https://webstore.iec.ch/en/publication/29858)
- ANSI Z136.1-2022, *American National Standard for Safe Use of Lasers*. Inspected the public description for conceptual coverage of safe use and programmes. [ANSI catalog](https://webstore.ansi.org/standards/lia/ansiz1362022)
- U.S. Occupational Safety and Health Administration, Archived 1991 *Guidelines for Laser Safety and Hazard Assessment*, historical terminology. Checked exposure-limit, nominal ocular hazard distance and optical-density concepts. [Glossary](https://www.osha.gov/enforcement/directives/std-01-05-001)
- Florida State University, *Molecular Expressions Microscopy Primer, Resolution Criteria and Performance Issues*. Checked the conditions and lateral Rayleigh resolution scale for a circular objective. [Primer](https://micro.magnet.fsu.edu/primer/digitalimaging/deconvolution/deconresolution.html)
- U.S. Geological Survey, *What is LiDAR?*, Interagency Lidar Monitoring & Research Applications. Checked pulse travel time as an input to a terrain range and location estimate. [Reference](https://dmsdata.cr.usgs.gov/lidar-monitoring/what-is-lidar)

## Coverage map

| Anchor or approved topic | Destination |
| --- | --- |
| MIT 1, 2–12 field equations, complex notation and power flow | `light-as-evidence`, `wave-phase-bridge`, `waves-and-photons`. Maxwell interpretations taught, differential derivations deferred. |
| MIT 2–12 interfaces, mirrors, films and ray systems | `refraction-and-rays`, `focus-and-resolution`. Multilayer transfer matrices deferred. |
| MIT 2–12 coherence, interferometers, Gaussian propagation and resonators | `coherence-and-interference`, `gaussian-beams`, `optical-resonators`, `interferometric-displacement` |
| MIT 2–12 anisotropic optics, integrated guides, coupled modes and fibre | `polarization-of-light`, `guided-modes`, `photonic-integrated-circuits`. Full vector and coupled-mode derivations deferred. |
| MIT 13–19 photons, material states, modes, wave and matrix mechanics | `waves-and-photons`, `gain-and-inversion`. Formal Schrödinger, oscillator, hydrogen, Dirac, and quantum coherent-state calculations deferred. |
| MIT 20–22 light–matter interaction, absorption, gain and broadening | `gain-and-inversion`, `laser-families-and-pulses`, `optical-spectroscopy`. Rabi oscillations, density matrix and relaxation derivations deferred. |
| MIT 23–26 laser/amplifier operation, homogeneous/inhomogeneous broadening, pulsed concepts, electro-/acousto-optic modulation | `gain-and-inversion`, `laser-families-and-pulses`, `modulating-light`, `optical-links-and-amplifiers`. Device construction excluded. |
| UCF 1, 7 system overview, sensitivity, power/timing limits and wavelength multiplexing | `transport-overview`, `optical-links-and-amplifiers`, `bench-to-fibre-review`. Detailed analogue and cable-TV architectures deferred. |
| UCF 2 multimode, graded index, modal noise, single-mode pulse and polarization dispersion, planar and channel modes, nonlinear effects | `guided-modes`, `fibre-loss-and-dispersion`, `nonlinear-light`. Fibre fabrication deferred. |
| UCF 3, 5 telecom sources, chirp, noise, electro-optic and electro-absorption control | `laser-families-and-pulses`, `modulating-light`, `detector-noise`. Linewidth-enhancement factor and detailed reflection models deferred. |
| UCF 4 shot/thermal noise, PIN and APD, bit errors, quantum limit, extinction and timing penalties | `photodiode-response`, `detector-noise`, `optical-links-and-amplifiers`. Full BER and quantum-limit derivations deferred. |
| UCF 6 erbium-doped fibre and semiconductor amplifiers, gain, saturation and noise | `optical-links-and-amplifiers` |
| UCF 8 dispersion compensation before/after link, compensating fibre and fibre Bragg gratings | `fibre-loss-and-dispersion` introduces compensation, detailed grating/filter design deferred. |
| UCF 9 coherent detection and amplitude, phase and frequency modulation | `modulating-light`, `detector-noise`. Detailed coherent receiver processing deferred. |
| Approved extras: diffraction, focusing, spectroscopy, evidence, microscopic imaging, LiDAR, safety | `diffraction-and-divergence`, `focus-and-resolution`, `optical-spectroscopy`, `measurement-evidence`, `imaging-and-ranging`, `laser-safety` |

## Ordered outline

Seven unit openings and two bridges are explanation-only. Every other lesson has a worked example, fresh revealable practice and a scored check. Each unit ends with a separate three-item cumulative assessment. Prerequisites below name the earlier lessons needed to start the activity. Brief openings take 4–6 min, technical lessons 16–22 min, reviews about 6 min per unit, and capstone about 25 min.

| Lesson ID and title | Opening problem and first-use teaching order | Earlier preparation | Media |
| --- | --- | --- | --- |
| **Light and passive optics · Describing light** | | | |
| `light-as-evidence` · Two ways to describe light | Same bench yields fringes and detector clicks → wave, photon, measurable output | Entry | 2 drawings |
| `wave-phase-bridge` · Add waves before squaring | Two copies of a ripple → phase, radians, rotating arrow, field vs power | Light as evidence | 3 drawings |
| `waves-and-photons` · From wavelength to photon energy | Red and violet readings → fields, frequency, vacuum wavelength, photon flux | Light as evidence | 3 drawings |
| `coherence-and-interference` · When two paths make fringes | A bright port goes dark → optical path, phase, coherence, visibility | Phase bridge | 3 drawings · interference lab |
| `polarization-of-light` · Which way the field points | A filter darkens when turned → linear, circular, analyser, birefringence | Phase bridge | 3 drawings · polariser lab |
| **Light and passive optics · The passive optical bench** | | | |
| `bench-overview` · Follow light across a bench | Trace where a blurry spot comes from → surfaces, aperture, image and profile | Describing light | 2 drawings |
| `refraction-and-rays` · Rays at a surface | Glass bends a ray → index, normal, Snell, total internal reflection and Fresnel reflection | Bench opening | 4 drawings · surface lab |
| `diffraction-and-divergence` · Why a small opening spreads light | Two stops produce different blur → near/far diffraction, angular scale, circular aperture | Rays, interference | 3 drawings · aperture lab |
| `gaussian-beams` · Measure a Gaussian beam by its radius | A beam profile has no hard edge → waist, 1/e² radius, Rayleigh length, paraxial divergence | Diffraction, waves | 3 drawings · gaussian lab |
| `focus-and-resolution` · Focus a beam and resolve a detail | Thread a model beam onto a detector → thin lens, image distance, diffraction limit, aberration | Rays, diffraction, Gaussian | 3 drawings · lens lab |
| **Sources and guided transport · Light from a source** | | | |
| `source-overview` · How light starts and builds | Choose a bench source → energy supply, gain, feedback and output | Waves, interference | 2 drawings |
| `gain-and-inversion` · From excited material to optical gain | Put light through an excited sample → absorption, spontaneous/stimulated emission, inversion, small-signal gain and saturation | Source opening, photon energy | 3 drawings · trips lab |
| `optical-resonators` · Which frequencies a cavity passes | A scanned frequency makes a comb of peaks → round-trip phase, modes, spacing and linewidth | Gain, interference | 4 drawings · resonator lab |
| `laser-families-and-pulses` · Choose a source by its output | Compare continuous illumination with a timed gate → continuous-wave, repetition, pulse energy and family choices | Gain and resonators | 4 drawings · pulses lab |
| `laser-safety` · Read a laser hazard scenario | An enclosure interlock status changes → access, classes, reflection, conditions for stopping | Source opening, pulse concepts | 3 drawings |
| **Sources and guided transport · Light in a link** | | | |
| `transport-overview` · Connect a bench to a receiver | Send data to another room → launch, guide, recover | Refraction, sources | 2 drawings |
| `power-and-delay-bridge` · Read power ratios and delayed pulses | A trace shrinks and widens → dB, dBm, group delay | Transport opening | 3 drawings |
| `guided-modes` · Count which mode families can travel | A link changes wavelength → core, evanescent field, V-number and first cutoff | Transport opening, refraction | 3 drawings · fibre-modes lab |
| `fibre-loss-and-dispersion` · Separate optical loss from pulse spreading | Meter and sampled trace disagree → attenuation, modal and chromatic dispersion, group index | Modes, power-and-delay bridge | 3 drawings |
| `modulating-light` · Put a signal on light | A detector needs to recover a bit pattern → direct/external modulation, chirp and formats | Phase, sources, group delay | 3 drawings · modulator lab |
| `optical-links-and-amplifiers` · Check power and timing before adding gain | Power passes but bits overlap → link margin, timing, BER, amplifier noise and multiplexing | Dispersion, modulation | 3 drawings · link-budget lab |
| **Measurement and integration · Detecting light** | | | |
| `detection-overview` · From light to a reading | Two instruments report different readings → conversion, response and operating range | Photons, transport | 2 drawings |
| `photodiode-response` · Predict an optical receiver reading | One sensor clips and another follows the input → responsivity, quantum efficiency, readout and bandwidth | Detection opening, photons | 3 drawings · detector lab |
| `detector-noise` · Tell noise from weak signal and clipping | A weak trace vanishes in a wide band → dark current, shot/thermal noise, counting and saturation | Response, photon energy | 3 drawings · noise lab |
| `optical-spectroscopy` · Read a sample by wavelength | A sample darkens a narrow colour band → baseline, absorbance, spectral resolution | Detection, diffraction | 3 drawings · absorbance lab |
| **Measurement and integration · Optical measurements** | | | |
| `metrology-overview` · From indication to measurement | Two fine readouts disagree → reference, residual, uncertainty and traceability | Detection, coherence | 3 drawings |
| `interferometric-displacement` · Use phase to estimate motion | A moving mirror repeats a fringe → round trip, ambiguity, quadrature and scale | Metrology opening, phase | 2 drawings · interferometer lab |
| `measurement-evidence` · Compare a model with a calibrated observation | A control bar shifts after recalibration → published estimate, observed change, residual, uncertainty | Displacement, detector noise | 3 drawings |
| `imaging-and-ranging` · Choose between image, time and phase | Map a specimen, surface or tiny motion → numerical aperture, round-trip timing and phase precision | Focus, pulses, metrology | 3 drawings |
| **Measurement and integration · Photonics on a chip** | | | |
| `integration-overview` · Move an optical bench onto a chip | A smaller bench gains new error sources → package, chip and interfaces | Guided modes, measurements | 2 drawings |
| `photonic-integrated-circuits` · Trace a circuit of light | Choose a splitter, modulator and wavelength filter → coupling, ring resonator, drift and loss | Integration opening, resonators, optical link | 3 drawings · ring lab |
| `nonlinear-light` · When light changes the response | A new colour appears → second harmonic, phase matching, Kerr shift | Waves, spectroscopy, circuits | 3 drawings · phase-matching lab |
| `bench-to-fibre-review` · Defend a bench-to-link decision | A scientific instrument meets gain but misses timing → integrate a margin, residual and handoff | Link, evidence, circuits | 3 drawings |

## Model witnesses and media

All model functions are pure JavaScript. Figures, labs and sources are lazy loaded. The course has 95 original drawings, with one beside each concept that a picture helps, and 18 labs. They are drawn with the shared lab kit and the optics parts in `src/components/lab/OpticsFigure.jsx`, which also holds the colour key. Pictures of brightness use fixed greys in both themes. Controls are native sliders, chips and segmented buttons with units and defaults. Nothing plays by itself.

| Lab | Controls, comparisons, and analytical witnesses | Assumptions and limits |
| --- | --- | --- |
| Interference | Controls vary path in waves and coherence magnitude. Full coherence gives a normalised maximum of 1 at zero waves and a minimum of 0 at 0.5 waves. Zero coherence gives a flat 0.5. | Equal beams, common polarization, stable average, positive cosine at selected output |
| Gaussian beam | Controls vary wavelength 450–850 nm, waist radius 0.25–0.80 mm and distance from the waist, 0–3 m. At 632.8 nm, 0.50 mm, expect 1.241 m Rayleigh length, 0.707 mm radius at that distance and 0.403 mrad half-angle | Ideal round free-space paraxial beam, no aperture or aberrations |
| Resonator | Mirror intensity reflectance and one-way cavity length. At 0.15 m in vacuum, spacing is 999.3 MHz. Symmetric lossless mirrors give unit peak transmission. At 90% reflectance the exact Airy finesse is about 29.79, linewidth is 33.55 MHz, with half-power crossings at ±16.77 MHz, and halfway transmission is 0.00277. The enlarged peak shows both crossings. | Scanned passive cavity, identical mirrors, normal incidence, one spatial mode |
| Fibre modes | Core radius and vacuum wavelength at fixed numerical aperture 0.12. With a 4.1 µm core radius, V is about 1.99 at 1550 nm and 3.64 at 850 nm. The first cutoff is near V = 2.405. | Weakly guiding circular step-index guide. The model reports spatial family availability. Launch and installed-fibre behaviour require separate evidence. |
| Link budget | A −4 dBm launch over 20 km at 0.25 dB/km with 3 dB fixed loss gives −12 dBm and a 3 dB reserve after allowance. Widths of 0.40 and 0.25 nm produce 136 and 85 ps. Zero span gives zero distributed loss and spread. | Fixed synthetic 1550 nm coefficients. Timing uses first-order chromatic spread alone. |
| Detector response | Controls vary power and equivalent noise bandwidth. At 0.4 A/W, 1 µW gives 0.4 µA signal. At 1 kHz with 1 nA dark current, shot noise is about 11.3 pA root mean square. Electronics noise density is 20 pA/√Hz and the readout clips at 10 µA. | Fixed synthetic responsivity/electronics floor, unity gain and independent white noise, readout clamp, no counting or excess avalanche noise |
| Interferometer | Mirror displacement, fixed synthetic 632.8 nm wavelength in vacuum. A 316.4 nm displacement gives one cycle and 79.1 nm gives a quarter cycle. Quadrature resolves the phase sign locally. | Michelson double pass, ideal cosine and sine quadrature signals, no vibration, drift or air correction |
| Polariser | Angle between the field and the filter, and a second filter. Malus transmission at 60° is 0.25. | Ideal lossless linear filters |
| Surface | Angle of incidence and direction of travel between air and glass of index 1.50. 30° bends to 19.5°. The critical angle from glass is 41.8°. | Flat surface, unpolarized light |
| Aperture | Opening diameter and wavelength. The first dark ring follows 1.22 λ/D. | Far-field pattern of a clear circular opening |
| Lens | Object distance for a 50 mm lens. An object at 100 mm gives an image at 100 mm. At 50 mm there is no image. | Ideal thin lens |
| Round trips | Weak-light gain over repeated trips. The threshold gain is 1.33 for the default mirrors. | Gain that saturates smoothly, no pulse dynamics |
| Pulses | Number of modes and whether they are in step. Peak over average power equals the number of modes. | Equal modes, ideal phases |
| Modulator | Drive swing and resting phase of a two-path modulator | Balanced paths, no chirp |
| Noise | Power, and bandwidths of 4,000, 1,000 and 250 Hz. Noise falls from 1,265 to 632 and 316 pA. | Fixed pseudo-random record, white noise |
| Absorbance | Path length, concentration and stray light. Default absorbance is 0.602. | Beer–Lambert behaviour with added stray light |
| Ring | Loop length and tuning. Spacing is 749.5 GHz at 100 µm and group index 4. | One coupled loop |
| Phase matching | Slip along the crystal. Half a cycle leaves 0.405 of the matched power. | Undepleted input |


Additional worked witnesses include a 632.8 nm photon at 3.14×10⁻¹⁹ J, Malus transmission at 60° of 0.25, a link at −12 dBm with 3 dB reserve above a −18 dBm receiver after a 3 dB allowance, 136 ps spreading for 17 ps/(nm·km), 0.4 nm and 20 km, and a published NIST model–observation residual of +0.010 µm. The worked examples state which values are simulated, nominal or observed.

## Assessments and notation

Unit reviews mix calculation, interpretation and model scope. Each incorrect choice targets a concrete slip such as adding intensities in a coherent sum, using Gaussian diameter for radius, missing the cavity return path, equating power margin with timing margin, conflating noise with clipping, treating one fringe as one wavelength of mirror motion, or ignoring packaging loss. Feedback shows the relevant check. The capstone asks for a memo with wavelength and fringe arithmetic, optical response and uncertainty, an independent fibre power and timing check, and a safe disposition. Its scored questions assess those computations and decisions. The memo is self-reviewed against separate criteria.

Use λ₀ for vacuum wavelength and λ for local wavelength, ν for frequency, c for vacuum speed, h for Planck constant and qₑ for elementary charge magnitude. Use n for phase index and n_g for group index, Δℓ for optical path difference, φ for phase difference, γ for coherence magnitude, w₀ and w for 1/e² radii, z for distance from waist, z_R for Rayleigh length, θ_div for divergence half-angle, and L for path or physical length with geometry stated. V is the dimensionless fibre V-number, a core radius and NA numerical aperture. Use P for optical power, I for electrical current and R for mirror power reflectance. Use ℛ for responsivity, B for equivalent noise bandwidth, and x for mirror displacement.

## Future candidates

Full vector and quantum derivations, multilayer design, coupling and fabrication process design, analogue and long-haul network architecture, detailed coherent or dispersion-equalising receivers and full uncertainty correlation models. Each requires more mathematics, hardware evidence or adjacent curriculum than the approved sequence.

## Excluded topics

High-power laser construction or operation, open-beam alignment procedures, directed-energy applications and exposure-limit calculations. Practical exercises are virtual and focus on passive optics, communications and scientific measurement.

## Implementation and acceptance evidence

### Maintainability review

Reviewed all 33 lessons against the plain-English standard, in curriculum order and with their stated preparation. The seven unit introductions and two bridges contain explanation only. All 24 technical lessons have one worked example, two revealable questions and one scored check. Seven three-item unit reviews and the six-item capstone bring the total to 32 assessments and 51 scored items. The course includes 55 glossary entries, seven static figures, seven interactive placements and a lazy bibliography at that time. The browser paths cover lesson preparation, answer reveal, scoring, progress persistence, sources and reference. The automated model checks include independent numerical witnesses, prerequisites, identifiers, citation presence and assessment targets.

The manifest imports lesson data only. Figure, sources and seven lab entry points load lazily. The labs share the existing Axes, Slider, Metrics, StaticFigure and LabCard APIs. Pure calculations live in the course’s model module. The isolated implementation and validation commits contain only course files, this plan and focused tests.

### Desktop acceptance

In Chromium and WebKit at 1280 px, checked all lessons and media, the overview, reference, source disclosures, unit assessment and scored capstone. With light and dark themes, reduced motion and enlarged text, exercised keyboard focus in diagrams, equation tooltips, lab sliders, tables and reset. The production-build inspection on port 4207 also checked the dark Michelson plot’s axes, curve markers and readouts.

### Mobile acceptance

In Chromium and WebKit at 320 px, checked each lesson, including direct entry to each unit’s first practice lesson and the preceding introduction/bridge. Repeated lab bounds, reset, equation tooltips and diagram label checks with 200% text and reduced motion in both themes. iPhone SE touch emulation exercised the interference slider and reset in both themes. A separate production-build run on port 4207 tapped and reset every lab at 320 px and 200% text in Chromium and WebKit in both themes. The run checked finite outputs, zero page overflow and that chart labels stayed inside their view boxes.

### Adversarial UI testing

Exercised Home and End on every slider, exact-value table opening and keyboard panning, zero signal, clipping, zero distributed fibre loss, insufficient link margin and flat wavefront at the waist. All chart metrics stayed finite and the clipped readout suppressed the inferred signal-to-noise ratio. At full coherence, the visible interference marker moved from the top of the chart at zero waves to the bottom at 0.5 waves. The Gaussian default showed 1.241 m Rayleigh length, 0.707 mm radius and 1.414 mm diameter. The rendered resonator showed 999.3 MHz spacing and 0.00277 transmission between peaks. The link showed −12 dBm and 136 ps at default, then 85 ps at 0.25 nm. Gaussian range input-to-animation-frame dispatch took 6–14 ms over five samples in a 320 px production Chromium session at 4× CPU throttling. These are local samples.

The virtual Gaussian lab uses a free-space model, with focusing taught in a separate worked lesson. The cavity lab uses an exact symmetric lossless transmission profile and gives 29.79 finesse and 33.55 MHz width. Those values differ slightly from the high-reflectance approximation in the design witness. Gain threshold is taught separately as a dimensionless virtual round-trip balance. The synthetic fibre mode and 20 km link cases retain the pre-implementation plan’s values. Separate coherence, detector and signed Michelson experiments let learners isolate each effect. Laser class recognition remains a reading and assessed scenario. Hardware qualification, physical-device testing and a formal accessibility conformance audit are outside this verification.

### Validation runs

With temporary local registration, the focused browser suite passed 17 Chromium tests on port 4204 and 17 WebKit tests on port 4206. Type checking and the production build passed. Four platform browser tests and the Node/private Worker/public Worker smoke checks passed with disposable PostgreSQL databases. The temporary registration exposed three expected failures in checks that pin existing domain membership, planned reservations and legacy domain membership. The course and other 912 Node tests passed in that run. After restoring the registry byte-for-byte, all 915 Node tests, type checking and the build passed. The full Chromium suite on port 4204 passed all 925 baseline cases, with the 17 Photonics cases skipped by the unregistered-course guard. The browser spec activates when the integration registry includes the course. Integration owns the catalog and pinned expectations.

### Visual rebuild, December 2026

This record replaces the figure and lab counts in the earlier sections. The course went from 7 drawings and 7 labs to 95 drawings and 18 labs. Every lesson opens with an everyday example, long paragraphs are split, and every equation term has a definition. `test/optical-visuals.test.js` checks placement, captions and equation terms. `browser/photonics-laser-engineering.spec.js` draws every picture at 320 and 1280 px, drives every lab through low, middle and high settings, and reaches the results named in the prompts.

### Independent review and integration response

The [independent technical and instructional review](batch-17/reviews/photonics.md) covered all 33 lessons, 51 scored items, seven figures and seven labs. Its independent calculations matched the worked values and answer keys. The resolutions below keep all course, lesson, assessment and question IDs.

| Finding | Disposition |
| --- | --- |
| 1 · Safety classification | Replaced the proposed power-to-class selector in the visual record. Product classification depends on accessible emission under prescribed conditions. Installed fibre systems require assessment at accessible locations. The course uses a virtual fault scenario and an approved-verification decision. [IEC 60825-1](https://webstore.iec.ch/en/publication/3587) · [IEC 60825-2](https://webstore.iec.ch/en/publication/29858) |
| 2 · Equation definitions | Used explicit symbol keys for Greek-letter subscripts and supplied the missing radius, responsivity, power and signed fringe-count definitions. Tested every rendered concept display and reference tooltip for a definition, with keyboard focus and Escape. |
| 3 · Assessment patterns | Varied the unit and capstone key order and rewrote the timing and calibrated-observation distractors. |
| 4 · Verification alignment | Documented all seven delivered experiments, the distinct 20 km case, and the exact Airy linewidth. Kept the alternative fibre and detector inputs as separate analytical checks. |
| 5 · Resonance interpretation | Worked both half-power crossings, added them to the exact-value table, and provided a central peak view for narrow resonances. |
| 6 · Source precision | Pinpointed the MIT passive optics sections, the opening of CODATA Table XXXII, Beausoleil’s ring spacing passage, and Jacob Samuel Levy’s dissertation section. Added ANSI Z136.1-2022 and identified the archived OSHA terminology source. |
| 7 · Diagram and ceiling | Made the field arrows equal in length, distinguished launched and received pulse styles, and showed that a reading at the detector ceiling leaves the input unresolved. |
| 8 · Evidence and first use | Introduced relevant optical measurement terms and units, named the wavelength-width convention, and made the missing displacement tolerance and model uncertainty explicit in the capstone. Linked measurement uncertainty as further study. |

Seven focused Node tests passed. The post-review integrated Chromium run exercised every Photonics concept and reference tooltip, the exact half-power crossings, the high-reflectance detail view, the detector’s exact ceiling and the learner routes in the two themes. All 68 browser cases across the three revised courses in that run passed. Human optical and laser safety subject-matter approval remains pending.
