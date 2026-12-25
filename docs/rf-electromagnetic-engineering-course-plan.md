# RF & Electromagnetic Engineering course plan

## Audience and scope

Course ID `rf-electromagnetic-engineering`. Default audience is STEM professionals, including software engineers, who can read graphs and compare times and distances. The quantitative field lessons use algebra, scientific notation and trigonometry. For cable calculations, learners also need to read the magnitude and phase of a voltage-to-current ratio. Default scope is the shared introductory core of MIT 6.013 and Virginia Tech's electromagnetics sequence, followed by civil wireless links and bench measurements. The default plan checkpoint is off. No source texts were supplied. Examples use international English and SI units, with decibels where RF practice uses logarithmic reference levels. Numerical scenarios and assessment inputs are synthetic.

RF owns field and wave physics, phase, polarisation, and interfaces. Optical radiometry and imaging are the province of Electro-Optical & Infrared Engineering. Applied Engineering Mathematics (`phasors-and-phase`) supplies the in-depth complex-sinusoid refresher. Digital Signal Processing (`sampling-and-aliasing`) owns sample clocks and aliasing. Radar supplies echo and sensing applications. The overview links Applied Engineering Mathematics before quantitative fields and waves, and Electrical Engineering Fundamentals before guided signals and impedance matching. DSP, Radar and Electro-Optical & Infrared Engineering supply refreshers.

Allow 316 minutes, including 31 minutes for seven introductory readings, 240 minutes for 16 practice lessons, and 45 minutes for the capstone and unit reviews.

## Sources

All sources were accessed on 2026-12-03. MIT and Virginia Tech are independent university references. The map includes each scheduled MIT lecture and each numbered textbook chapter at the table-of-contents level. Lesson citations give narrower assignments.

| Reference | Full citation and coverage |
| --- | --- |
| MIT | David H. Staelin. *Electromagnetics and Applications*. MIT OpenCourseWare 6.013, Spring 2009. [Textbook](https://www.ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/resources/mit6_013_s09_coursetextbook_pdf/) and [lecture sequence](https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/pages/lecture-notes/). Fields, waves, boundaries, guidance, radiation and links. |
| VT I | Steven W. Ellingson. *Electromagnetics, Vol. 1*. Virginia Tech Publishing, 2018. [TOC and chapters](https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Book%3A_Electromagnetics_I_%28Ellingson%29). [DOI](https://doi.org/10.21061/electromagnetics-vol-1). Static and dynamic fields, transmission lines and plane waves. |
| VT II | Steven W. Ellingson. *Electromagnetics, Vol. 2*. Virginia Tech Publishing, 2020. [Chapter summaries](https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electro-Optics/Book%3A_Electromagnetics_II_%28Ellingson%29/00%3A_Front_Matter/Preface). [DOI](https://doi.org/10.21061/electromagnetics-vol-2). Interfaces, lossy media, radiation, antenna metrics and Friis transmission. |
| BIPM | Bureau International des Poids et Mesures. *The International System of Units (SI)*, 9th ed., §2.2. [Defining constants](https://www.bipm.org/en/measurement-units/). Exact vacuum speed and Boltzmann constant. |
| ITU-R | International Telecommunication Union. *Calculation of free-space attenuation*, Recommendation [P.525-5](https://www.itu.int/rec/R-REC-P.525-5-202411-I/en), November 2024, Annex 1 §2. *Propagation by diffraction*, Recommendation [P.526-16](https://www.itu.int/rec/r-rec-p.526/en), November 2025, §§2 and 4. *Multipath propagation and parameterization of its characteristics*, Recommendation [P.1407-8](https://www.itu.int/rec/R-REC-P.1407/en), September 2021, Annex 1. |
| Steer | Michael Steer. *Microwave and RF Design I: Radio Systems*, 3rd ed., North Carolina State University, 2019, [§3.4](https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Microwave_and_RF_Design_I_-_Radio_Systems_%28Steer%29/03%3A_Transmitters_and_Receivers/3.04%3A_Receiver_and_Transmitter_Architectures). *Microwave and RF Design IV: Modules*, 3rd ed., 2019, [§4.3](https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Microwave_and_RF_Design_IV%3A_Modules_%28Steer%29/04%3A_Noise_Distortion_and_Dynamic_Range/4.03%3A_Noise_Characterization). Receiver architecture and cascade noise. |
| Keysight | Keysight Technologies. [*Understanding the Fundamental Principles of Vector Network Analysis*](https://www.keysight.com/mx/en/assets/7018-06841/application-notes/5965-7707.pdf), 5965-7707E, RF fundamentals and scattering parameters. [*Spectrum Analysis Basics*](https://www.keysight.com/us/en/assets/7018-06714/application-notes/5952-0292.pdf), 5952-0292E, frequency resolution and sensitivity. [*8712ES and 8714ES RF Network Analyzers User’s Guide*](https://www.keysight.com/ci/en/assets/9018-40023/user-manuals/9018-40023.pdf), pp. 3-10–3-11 and 3-49–3-52, scattering parameters and one-port calibration. |

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Forces, fields and static flux laws | MIT L1 | `electric-and-magnetic-fields`, `maxwell-laws` |
| Material response and boundary conditions | MIT L2 | `electric-and-magnetic-fields`, `reflection-and-refraction` |
| Vector operators, Maxwell's laws, uniform plane wave | MIT L3 | `maxwell-laws`, `waves-and-phase`. Differential operators introduced physically |
| Energy transport and Poynting theorem | MIT L4 | `waves-and-phase`. Full energy-balance derivation deferred |
| Electric forces, sensors and generators | MIT L5 | `electric-and-magnetic-fields`, `maxwell-laws`. Device design deferred |
| Magnetic force and motors | MIT L6 | `electric-and-magnetic-fields`. Motor design deferred |
| Scalar potential and Laplace boundary problems | MIT L7 | Potential in `electric-and-magnetic-fields`. Field solution methods deferred |
| Media, anisotropy and quarter-wave plate | MIT L8 | `polarisation`. Anisotropic devices deferred |
| Phase matching and Snell's law | MIT L9 | `reflection-and-refraction` |
| Transverse electric/magnetic waves and Brewster angle | MIT L10 | `reflection-and-refraction`. Full oblique coefficients deferred |
| Line delay, telegrapher equations and characteristic impedance | MIT L11 | `transmission-lines` |
| Transients, source equivalents and lossy lines | MIT L12 | `transmission-lines`, `standing-waves`. Reactive transient solutions deferred |
| Guided-line impedance and reflection | MIT L13 | `standing-waves`, `impedance-matching`, `smith-chart` |
| Lumped resonators and loaded quality factor | MIT L14 | Deferred to microwave filter design |
| Transmission-line resonators | MIT L15 | `impedance-matching` covers quarter- and half-wave behaviour. Coupled resonators deferred |
| Rectangular waveguide and cavities | MIT L16 | `transmission-lines` introduces cutoff. Design deferred |
| Antenna power, gain, aperture and radio links | MIT L17 | `antenna-gain`, `link-budgets` |
| Current-element radiation and field regions | MIT L18 | `antenna-radiation` |
| Antenna reception, dipoles and loops | MIT L19 | `antenna-radiation`, `antenna-gain`. Receiving equivalent circuit deferred |
| Apertures and diffraction | MIT L20 | `diffraction`, `antenna-radiation` |
| Optical fibres and lasers | MIT L21–L22 | Deferred to optical communications |
| Acoustic waves and resonators | MIT L23–L24 | Deferred as a separate discipline |
| Conventions, units and field introduction | VT I chs. 1–2 | `electric-and-magnetic-fields`, `waves-and-phase` |
| Transmission lines, reflection, power, stubs and matching | VT I ch. 3 | `transmission-lines`, `standing-waves`, `impedance-matching`, `smith-chart` |
| Vector analysis | VT I ch. 4 | `electric-and-magnetic-fields`, `maxwell-laws`, `waves-and-phase`. Coordinate transformations deferred |
| Electrostatics, steady current and magnetostatics | VT I chs. 5–7 | `electric-and-magnetic-fields`, `maxwell-laws`. Device and boundary-value derivations deferred |
| Time-varying fields | VT I ch. 8 | `maxwell-laws`, `waves-and-phase` |
| Plane waves in lossless media | VT I ch. 9 | `waves-and-phase`, `polarisation` |
| Appendices and back matter | VT I ch. 10 and back matter | Reference values and notation used throughout. Tables of complex/vector identities deferred to Mathematics |
| Conventions and magnetostatics extension | VT II chs. 1–2 | `electric-and-magnetic-fields`, `maxwell-laws`. Magnetomechanical device design deferred |
| Lossy propagation and skin effect | VT II chs. 3–4 | `propagation-paths`. Conductor derivations deferred |
| Plane-wave reflection and transmission | VT II ch. 5 | `reflection-and-refraction` |
| Waveguides | VT II ch. 6 | `transmission-lines`. Modal derivations and cavities deferred |
| Practical transmission lines | VT II ch. 7 | `transmission-lines`, `impedance-matching`. Geometry design and power handling deferred |
| Optical fibre | VT II ch. 8 | Deferred to optical communications |
| Radiation | VT II ch. 9 | `antenna-radiation` |
| Antennas and Friis transmission | VT II ch. 10 | `antenna-radiation`, `antenna-gain`, `link-budgets` |
| Constitutive parameters and back matter | VT II ch. 11 and back matter | `electric-and-magnetic-fields`, `reflection-and-refraction`. Constitutive parameter tables for real materials are deferred |
| Free-space loss, diffraction, multipath | ITU-R | `diffraction`, `propagation-paths`, `link-budgets` |
| Reception and noise | BIPM, Steer | `receivers-and-noise` |
| Vector and spectrum instrumentation | Keysight | `rf-measurement`, `smith-chart` |
| What is a radio wave? | NASA Science, Anatomy of an Electromagnetic Wave, and Staelin, MIT 6.013 L3–4 and L18–19 | `what-is-a-radio-wave` |
| Reading a field map | Staelin, MIT 6.013 (2009), L1–2, field vectors and integral laws, Ellingson, Electromagnetics Vol. I, chs. 2 and 4, field and vector descriptions | `reading-a-field-map` |
| When a wave meets a surface | Staelin, MIT 6.013 (2009), L5–6 and L20, interfaces and diffraction, Ellingson, Electromagnetics Vol. II, ch. 5, plane-wave reflection | `when-a-wave-meets-a-surface` |
| How a cable guides a wave | Staelin, MIT 6.013 (2009), L11–13, transmission lines, Ellingson, Electromagnetics Vol. I, ch. 3, transmission lines | `how-a-cable-guides-a-wave` |
| What an antenna does | Staelin, MIT 6.013 (2009), L17–19, antenna power and receiving antennas, Ellingson, Electromagnetics Vol. II, chs. 9–10, radiation and antennas | `what-an-antenna-does` |
| The parts of a radio link | ITU-R P.525-5, Annex 1 §2, Free-space attenuation, ITU-R P.1407-8, Annex 1, Multipath propagation | `the-parts-of-a-radio-link` |
| What a radio receiver measures | Steer, Microwave and RF Design I, §3.4, Receiver and Transmitter Architectures, Keysight AN 5952-0292E, Spectrum Analysis Basics, frequency resolution and sensitivity | `what-a-radio-receiver-measures` |

## Outline

### Foundations

Explain what fields do and predict how a wave moves or changes at an interface.

| Unit | Lesson and outcome | Earlier ideas | Media |
| --- | --- | --- | --- |
| Fields and waves | `what-is-a-radio-wave` Describe what changes in a radio wave and distinguish its period from its wavelength. | Entry | 3 drawings |
| Fields and waves | `reading-a-field-map` Explain what a direction and a length mean on a field map. | `what-is-a-radio-wave` | 3 drawings |
| Fields and waves | `electric-and-magnetic-fields` Interpret electric and magnetic field vectors | Entry preparation | 4 drawings |
| Fields and waves | `maxwell-laws` Map observations to the four laws | Forces, flux and materials | 4 drawings. Lab: Watch a changing flux make a voltage |
| Fields and waves | `waves-and-phase` Convert distance, delay and phase | Coupled fields and material response | 3 drawings. Lab: Follow the phase of a travelling wave |
| Waves at boundaries | `when-a-wave-meets-a-surface` Identify the incident, reflected and transmitted parts of a wave at an interface. | `waves-and-phase` | 3 drawings |
| Waves at boundaries | `polarisation` Predict orientation mismatch | Transverse fields and phase | 3 drawings. Lab: Turn an antenna in a polarised wave |
| Waves at boundaries | `reflection-and-refraction` Track frequency, direction and reflected power | Wave speed, phase and polarisation | 3 drawings. Lab: Send a wave into another material |
| Waves at boundaries | `diffraction` Estimate the first Fresnel-zone radius | Wavelength and phase addition | 4 drawings. Lab: Check the space around a radio path |

### Applied

Work with guided waves and interpret antenna specifications.

| Unit | Lesson and outcome | Earlier ideas | Media |
| --- | --- | --- | --- |
| Guided signals | `how-a-cable-guides-a-wave` Distinguish the properties of a travelling wave from the properties of the device connected at the end. | `reflection-and-refraction` | 3 drawings |
| Guided signals | `transmission-lines` Compare cable delay and characteristic impedance | Waves, field storage and boundary reflection | 3 drawings. Lab: Send a pulse down a cable |
| Guided signals | `standing-waves` Infer reflection and mismatch from a voltage envelope | Guided waves and phase | 4 drawings. Lab: Compare standing-wave envelopes |
| Guided signals | `impedance-matching` Choose and assess a narrowband match | Line impedance and load reflection | 3 drawings. Lab: Cancel a reflection with a quarter wavelength |
| Guided signals | `smith-chart` Translate between impedance and reflection along a line | Matching and reference planes | 3 drawings. Lab: Move along a lossless line |
| Antennas | `what-an-antenna-does` Explain the difference between a direction pattern and the physical shape of an antenna. | `polarisation`, `how-a-cable-guides-a-wave` | 3 drawings |
| Antennas | `antenna-radiation` Interpret pattern and field region | Fields, current, waves and diffraction | 3 drawings |
| Antennas | `antenna-gain` Calculate gain from directivity and efficiency | Power patterns and mismatch | 3 drawings |

### Advanced

Separate propagation, receiver limits and instrument uncertainty in a civil link.

| Unit | Lesson and outcome | Earlier ideas | Media |
| --- | --- | --- | --- |
| Civil radio links | `the-parts-of-a-radio-link` Explain how a receiver can see a weaker signal while the wave still carries energy. | `antenna-gain`, `reflection-and-refraction` | 3 drawings |
| Civil radio links | `propagation-paths` Explain fades with path phase and loss | Diffraction, reflection and fields | 3 drawings. Lab: Add an echo to a direct wave |
| Civil radio links | `link-budgets` Compute input power and margin at a stated plane | Gain, free-space geometry and losses | 3 drawings. Lab: Compare received power and sensitivity |
| Receivers and instrumentation | `what-a-radio-receiver-measures` Distinguish bandwidth, gain and noise before interpreting receiver sensitivity. | `link-budgets` | 3 drawings |
| Receivers and instrumentation | `receivers-and-noise` Estimate sensitivity and identify front-end trade-offs | Link power, log ratios and bandwidth | 4 drawings. Lab: Find the weakest signal a receiver can use |
| Receivers and instrumentation | `rf-measurement` Choose an instrument and a repeatable test | Line reflection, patterns and receivers | 3 drawings |

## Labs

Each lab pairs a picture of the mechanism with a chart or second view, and its controls change both. The defaults match the lesson prompt.

| Lab | Lesson | Controls and defaults | Limits |
| --- | --- | --- | --- |
| Coil voltage | `maxwell-laws` | Highest flux 2 µWb, rise 1 ms, 10 turns | Fixed 1 ms hold and 2 ms fall. Same flux through each turn. Flux 1 to 2 µWb and 5 to 10 turns keep every voltage step readable on one fixed axis. |
| Travelling wave | `waves-and-phase` | 300 MHz, relative permittivity 1, source phase 0° | One sinusoidal plane wave in a uniform, lossless, non-magnetic material. Probes at 0.5 m and 0.7 m, always less than one wavelength apart. |
| Antenna and polarisation | `polarisation` | Linear wave, antenna at 0° | Ideal linear antenna. |
| Boundary | `reflection-and-refraction` | Air into index 2 at 30° | Flat, still boundary between lossless, non-magnetic materials. |
| Path clearance | `diffraction` | Roof at 500 m of 1,000 m, 5 m below the path, 2.4 GHz | Geometry only, with no loss in decibels. |
| Cable pulse | `transmission-lines` | 2.0 m of 50 Ω cable, 50 Ω load | Lossless, 0.2 m/ns, matched source. |
| Standing waves | `standing-waves` | 100 Ω load, plane at 0.125 λ | Lossless 50 Ω line, 1 V peak incident wave, passive load. |
| Quarter-wave match | `impedance-matching` | 500 MHz, 70.7 Ω section, 100 Ω load | Section is a quarter wavelength at 500 MHz and three quarters at 1,500 MHz. The load is a constant resistance. Section 50 to 110 Ω and load 50 to 200 Ω, so the arrows can be drawn large. |
| Smith chart | `smith-chart` | 100 Ω load, zero distance | Lossless 50 Ω line. |
| Two paths | `propagation-paths` | Echo amplitude 0.7, no extra path, 2.4 GHz | One steady tone and two paths. |
| Link budget | `link-budgets` | 2.4 GHz, 1 km, 1 MHz, 3 dB | Free space, matched aligned antennas, no interference or fading. |
| Receiver sensitivity | `receivers-and-noise` | Amplifier first, 3 dB cable, 20 dB gain, 1 MHz | Amplifier 1 dB and later stages 8 dB noise figure. 13 dB signal-to-noise ratio needed. |

## Notation

| Symbols | Meaning and units |
| --- | --- |
| E, D, H, B | Electric field (V/m), electric flux density (C/m²), magnetic field (A/m), magnetic flux density (T) |
| q, F, u, J | Charge (C), force vector (N), charge velocity vector (m/s), current density (A/m²) |
| ε, μ, εᵣ, σ | Permittivity (F/m), permeability (H/m), relative permittivity (unitless), conductivity (S/m) |
| f, ω, t, T | Frequency (Hz), angular frequency (rad/s), time and period (s) |
| λ, v, c, β, φ, τ | Wavelength (m), phase speed and vacuum speed (m/s), phase constant (rad/m), phase (rad), delay (s) |
| η, S, n | Wave impedance (Ω), power flux density (W/m²), refractive index (unitless) |
| V, I, L′, C′ | Voltage (V), current (A), inductance (H/m) and capacitance (F/m) per unit length |
| Z₀, Zᴸ, Zᵢₙ, Zₘ, Γ, zₙ | Line impedance, load impedance, input impedance, matching-section impedance (Ω), voltage reflection coefficient and normalised impedance (unitless) |
| ℓ, d, a, r₁ | Distance along a line toward the source, path distance, largest antenna dimension and first Fresnel radius (m) |
| U, Dₐ, G, ηᵣₐ𝒹, Aₑ | Radiation intensity (W/sr), directivity, gain and radiation efficiency (ratios), effective aperture (m²) |
| Pₜ, Pᵣ, Pᵣₐ𝒹, Pₐ𝒸𝒸 | Transmit, receive, radiated and accepted powers (W or dBm with stated power planes) |
| Bₙ, k_B, T₀, Fₙ, NF | Equivalent noise bandwidth (Hz), Boltzmann constant (J/K), reference temperature (K), noise factor (ratio), noise figure (dB) |

Use peak phasors with time factor $e^{j\omega t}$. A wave towards positive position uses $e^{-j\beta z}$. Distance along a line in the Smith chart is measured from the load towards the source, yielding $e^{-j2\beta\ell}$ for the reflection reference-plane shift. Distinguish the 10-log power ratio from the 20-log amplitude ratio for equal real reference impedances.

## Future candidates

Full static boundary-value solutions, electromechanical devices, anisotropic media, oblique Fresnel derivations, full lossy-line and waveguide design, resonant filters, broadband matching synthesis, receiving-antenna equivalent circuits, statistical channel planning, optical communications and acoustics. These require additional mathematics or a separate applications sequence.

## Excluded topics

- Electronic attack, electromagnetic weapon effects, and weapon guidance. Civil communications, measurement and lab examples define the application scope.

## Review

Author verification on 2026-12-03 checked manifest structure, coverage destinations, KaTeX equations, keyed answers and representative numerical cases. The Node suite passed and an isolated Vite build compiled the course media. React static rendering exercised the default lab views, figures and source document. Independent technical review by Codex, 3 December 2026, checked the lab models, worked calculations, answer keys and capstone values. Clarified incident-power versus accepted-power gain in the antenna substitution example, aligned the Fresnel radius and roof cross-section, and corrected the one-port calibration citation and capstone item count. Registry and responsive browser checks passed in Chromium and WebKit. Independent instructional review by Claude Sonnet, 3 December 2026, recomputed lesson examples, practice and assessment keys and checked prerequisite sequencing and lab prompts. Decibels now precede return-loss examples, the Smith example shows the conjugation step, and the standing-wave lab exposes extrema and their locations numerically. Clarified the pattern question and the capstone polarisation input. Human subject-matter approval is pending.

## December 2026 sequence review

A time trace and a spatial snapshot now introduce period and wavelength before force laws. A second reading introduces vectors, normal components and flux in words. Boundaries, cables, antennas, propagation paths and receivers each have a physical description before the worked calculations. The cable stage uses complex impedance and the link/receiver stage uses power ratios in decibels. [NASA on wave quantities](https://science.nasa.gov/ems/02_anatomy/) · [MIT electromagnetic field and antenna lectures](https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/pages/lecture-notes/).

## Visual rebuild, 24 December 2026

Claude rebuilt the course visuals. There are 74 drawings (12 before) and 12 labs (4 before). Every lesson now opens with an everyday picture and has at least two drawings. Terms such as evanescent, broadside, passive load and noise factor are explained at first use. Lesson order, identifiers, questions and answers are unchanged. The drawings and labs use one colour meaning across the three radio courses, recorded in `src/components/lab/RadioFigure.jsx`. A review on the same day corrected 24 points. Arrows that would hide one another are now drawn in rows. Coordinates that a drawing's meaning depends on live in `figures/geometry.js` and `labs/arrow-layout.js`, where the Node tests check them. The definition of a phasor moved from `waves-and-phase` to `transmission-lines`, beside its refresher links.
