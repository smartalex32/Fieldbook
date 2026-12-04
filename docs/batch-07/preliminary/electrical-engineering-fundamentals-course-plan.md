# Electrical Engineering Fundamentals course plan

Status: Batch 7 preliminary plan (research and instructional design only). No course files, registry entries or roadmap rows were changed. Prepared 2026-12-04 by an AI research agent (Claude Sonnet 5.5). No Gemini source or handoff was used. Independent AI review and human subject-matter expert (SME) approval are both pending.

## Audience and scope

Course ID `electrical-engineering-fundamentals` (roadmap row: P3, prerequisites "Algebra and basic physics", scope "Circuits, signals, electronics, power and measurement"). Lesson IDs use the `ee-` prefix. Discipline key `sensors` is the nearest fit in `disciplines`, so Embedded, RF, DSP and GNC sit beside it. `energy` is the alternative if the integration lead prefers it. Difficulty `Foundations`, progressing to `Applied`.

**Audience.** STEM professionals, including software engineers and mechanical engineers who must read schematics, size power supplies, condition sensor signals and talk to electronics engineers. They can use algebra, logarithms and graphs, and recall charge, force, energy and power from introductory physics. Derivatives and complex numbers are refreshed at first use and linked to Applied Engineering Mathematics. No soldering, no hardware and no SPICE tool are required to study the course. Optional bench extensions use only low-voltage, battery-powered or current-limited setups.

**Defaults applied.** Audience, scope and exclusions follow the course brief defaults, narrowed by the user's topic list: circuits, DC, AC, three-phase, semiconductors, op amps, converters, measurement, EMC (electromagnetic compatibility) and safety. SI units and international English. Voltage and frequency examples show 230 V / 50 Hz and 120 V / 60 Hz side by side where mains matters. A synthetic **Cascade Basin station power-and-sensing chain** (solar panel, battery, regulator, sensor front end, ADC) threads the course. It reuses the shared synthetic scenario from earlier batches and has no real-world dependency. Review checkpoint is `no`, so the plan runs to the end.

**Depth.** Entry lessons match `what-is-radar`: everyday analogy, one equation with every symbol named, short practice. Engineering lessons match `pulse-echo`: three or four dense concepts, explicit formulas, worked answers with units and stated assumptions, and a question that corrects a misconception. Safety lessons teach hazard recognition and design principles. They do not teach live-work procedures on mains or high-energy systems.

### Boundaries with published and planned courses

| Neighbour | What it already owns | What this course does |
| --- | --- | --- |
| Applied Engineering Mathematics (`applied-engineering-mathematics/units-and-scaling`, `/rates-and-derivatives`, `/complex-numbers`, `/phasors-and-phase`, `/first-order-balances`, `/second-order-response`) | Units, derivatives, complex numbers, phasors, first- and second-order responses as mathematics | Applies them to R, L, C networks. A short refresher opens each lesson that depends on them. |
| Digital Signal Processing (`digital-signal-processing/sampling-and-aliasing`, `/fir-filter-design`, `/iir-filter-design`) | Sampled-time theory and digital filters | Analogue front end, anti-alias filtering as hardware, and ADC quantization. Digital filtering stays in DSP. |
| RF & Electromagnetic Engineering (`rf-electromagnetic-engineering/transmission-lines`, `/impedance-matching`, `/receivers-and-noise`, `/maxwell-laws`) | Fields, guided waves, matching, antennas, RF noise | Lumped-element circuits below the point where wavelength matters. EMC here is a design discipline built on field ideas that RF owns. |
| Embedded & Real-Time Systems (`emb/gpio-adc-dac`, `/timers-counters-pwm`, `/buses-uart-spi-i2c`, `/power-low-power-modes`) | Microcontroller peripherals, firmware timing, power modes | Electrical behaviour behind those peripherals: logic levels, pull-ups, drive strength, regulators, battery sources. |
| Guidance, Navigation & Control (`guidance-navigation-control/pid-control`, `/sampled-control`) | Feedback design | Analogue feedback in op amps and converters. Controller design stays in GNC. |
| Physics for Engineers (backlog) | Charge, fields, magnetism at a physics level | A brief refresher at first use. Do not wait for the course. |
| Power Systems Engineering (backlog) | Grid networks, per-unit analysis, protection | Three-phase fundamentals and power factor only. |
| Robotics & Autonomous Systems (this batch) | Manipulators, mobile robots | Supplies the DC motor, back-EMF and driver lessons that robotics actuators rely on. |

**Study time (planning basis).** 33 lessons at an average of 40 min (three concepts, one worked example, two revealable exercises, two scored items) is 1,320 min. Twelve unit assessments at 25 min is 300 min. The capstone is 600 min. The total is 2,220 min, or about 37 h. The overview `minutes` field should use that figure until authors measure actual content. Because the course is large, the plan allows a staged release without changing any lesson ID: Release A is groups 1 and 2 (lessons 1–16), Release B adds groups 3 and 4.

## Sources and provenance

Retrieval date for every web source is **2026-12-04** unless stated. Status vocabulary, used the same way in all five Batch 7 plans:

- **Inspected**: page or document text was read verbatim in this research session; the locator names what was read.
- **Inspected (partial)**: the fetch tool returned only part of the text verbatim, or the page is a listing without body text. Only the verbatim part is relied on.
- **Search snippet**: only a search-result summary was seen. Treat as a lead, re-check before authoring.
- **Identified**: the bibliographic record is known, but the text was not opened. Authors must inspect before citing a chapter, number or edition.
- **Blocked**: the fetch failed or was refused (403, 404, bot wall, login redirect). Nothing from it was used.

| ID | Source and locator | Status | What was read | Supports |
| --- | --- | --- | --- | --- |
| EE-S01 | MIT OpenCourseWare, *6.002 Circuits and Electronics*, Spring 2007, Anant Agarwal. [Course home](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/), `/pages/syllabus/`, `/pages/calendar/` | Inspected | Syllabus sections, 16 learning outcomes, textbook, calendar L1–L25 | Independent curriculum 1. Lumped abstraction, KVL/KCL, nodal, Thevenin, switch and MOS amplifier models, capacitors, first- and second-order circuits, sinusoidal steady state, filters, op amps and feedback, energy and power |
| EE-S02 | OpenStax, *University Physics Volume 2*, Ling, Moebs and Sanny, first published 2016 (page footer 2026). Chapter introductions `/pages/9-introduction`, `10-`, `15-`, `16-` | Inspected | Section titles of chapters 9, 10, 15, 16. Book home returned 404. | Independent curriculum 2. Current, resistance, Ohm, power, EMF, series/parallel, Kirchhoff, meters, RC, household wiring and safety, AC sources, RLC, AC power, resonance, transformers |
| EE-S03 | Tony R. Kuphaldt, *Lessons in Electric Circuits*, as hosted by All About Circuits. [Textbook index](https://www.allaboutcircuits.com/textbook/) | Inspected (partial) | Volumes I and II chapter lists verbatim. Volume III chapter list partly from a model summary. | Independent curriculum 3. DC, safety chapter, metering, network analysis, time constants, AC, impedance, resonance, filters, transformers, polyphase, power factor, diodes, BJT, JFET, MOSFET, thyristors, op amps |
| EE-S04 | Texas Instruments, *Understanding Operational Amplifier Specifications*, Jim Karki, SLOA011B, Jan 2018, rev. July 2021. [PDF](https://www.ti.com/lit/an/sloa011/sloa011.pdf) | Inspected | Pages 1–5 via local text extraction: ideal model assumptions (eqs. 1–10) and table of contents | Ideal op-amp rules, virtual short, specification topics (offset, slew rate, noise, bandwidth) |
| EE-S05 | Taylor and Kuyatt, NIST Technical Note 1297, 1994 ed., updated page 2026-05-06. [Page](https://www.nist.gov/pml/nist-technical-note-1297) | Inspected (partial) | Table of contents only (Type A, Type B, combined, expanded uncertainty, appendices) | Uncertainty vocabulary and method order |
| EE-S06 | JCGM, *JCGM 100:2008 GUM* and related documents. [BIPM publication list](https://www.bipm.org/en/committees/jc/jcgm/publications) | Inspected (partial) | Listing only, including `JCGM 100:2008/Amd.1:2026`, `GUM-1:2023`, `GUM-6:2020`, `JCGM 200:2012` (VIM) | Authoritative uncertainty references and their current amendments |
| EE-S07 | NIST, *SI Units: Electric Current*. [Page](https://www.nist.gov/pml/owm/si-units-electric-current), updated 2025-07-29 | Inspected | Ampere defined by fixing e = 1.602176634 × 10⁻¹⁹ C; volt and ohm relations | SI definitions of ampere, volt, ohm |
| EE-S08 | 47 CFR §15.109 "Radiated emission limits", mirrored at [Cornell LII](https://www.law.cornell.edu/cfr/text/47/15.109); eCFR structure JSON for Part 15 | Inspected (partial) | Limit tables as published on the Cornell mirror, with amendment history ending 2015. eCFR JSON gave subpart and section headings only and shows a 2026 amendment. | Illustrative class A and class B radiated limits and Part 15 structure. **Re-check numbers against the current eCFR before authoring.** |
| EE-S09 | A. Agarwal and J. Lang, *Foundations of Analog and Digital Electronic Circuits*, Morgan Kaufmann, 2005, ISBN 9781558607354 (textbook named by EE-S01) | Identified | Textbook named on the syllabus page | Chapter-level cross-check for lumped abstraction and amplifier models |
| EE-S10 | R. W. Erickson and D. Maksimović, *Fundamentals of Power Electronics*, 3rd ed., Springer, 2020, DOI 10.1007/978-3-030-43881-4 | Blocked | Springer redirected to a login page. Course page at the University of Colorado did not resolve (DNS). | Converter lessons. **Authors must inspect the table of contents and the CCM/DCM relations before authoring.** |
| EE-S11 | Horowitz and Hill, *The Art of Electronics*, 3rd ed., Cambridge University Press, 2015; Sedra and Smith, *Microelectronic Circuits*; Hambley, *Electrical Engineering: Principles and Applications*; Henry W. Ott, *Electromagnetic Compatibility Engineering*, Wiley, 2009; Clayton R. Paul, *Introduction to Electromagnetic Compatibility*, 2nd ed., Wiley, 2006 | Identified | Bibliographic records only | Semiconductor, op-amp, EMC and design-practice cross-checks |
| EE-S12 | IEC 61010-1 (measurement, control and laboratory equipment safety), IEC 62368-1 (audio/video and ICT equipment safety), IEC 60479-1 (effects of current on human beings), CISPR 32 (multimedia equipment emissions), IEC 61000-4 series (immunity tests) | Identified | The IEC webstore product page tried for IEC 61010-1 returned a different standard (ISO 80000-9), so none of these was read. | Safety and EMC vocabulary. **Edition years and categories are unverified. See VER-B7-EE-05.** |

## Coverage map

The core map follows MIT 6.002 (EE-S01) and Kuphaldt's volumes (EE-S03), cross-checked with OpenStax chapters (EE-S02). Rows name a lesson ID, or `deferred` or `excluded` with a reason.

| Topic | Reference | Destination |
| --- | --- | --- |
| Charge, current, voltage, SI definition of ampere | S03 Vol I ch. 1; S02 §9.1; S07 | `ee-charge-current-voltage` |
| Resistance, Ohm's law, power, energy | S03 Vol I ch. 2; S02 §§9.3–9.5 | `ee-power-energy-resistance` |
| Sources, internal resistance | S01 L1, L3; S02 §10.1 | `ee-sources-and-ideal-models` |
| Series, parallel, dividers, Kirchhoff | S03 Vol I ch. 5–7; S02 §§10.2–10.3; S01 L1 | `ee-kirchhoff-series-parallel` |
| Nodal and mesh analysis | S01 L2; S03 Vol I ch. 10 | `ee-nodal-mesh-analysis` |
| Superposition, Thevenin, Norton, maximum power transfer | S01 L3; S03 Vol I ch. 10 | `ee-superposition-thevenin-norton` |
| Meters, loading, instrumentation signals | S03 Vol I ch. 8–9; S02 §10.4 | `ee-meters-loading-uncertainty` |
| Electrical safety at low and mains voltage | S03 Vol I ch. 3; S02 §10.6 | `ee-electrical-safety-basics`, `ee-safety-standards-and-design` |
| Capacitors, inductors, magnetism | S01 L13; S03 Vol I ch. 13–15 | `ee-capacitors-inductors` |
| First- and second-order transients, time constants | S01 L13–L18; S03 Vol I ch. 16; S02 §10.5 | `ee-transients-rc-rl-rlc` |
| Sinusoids, phasors, impedance | S01 L15–L19; S03 Vol II ch. 1–5; S02 §§15.1–15.3 | `ee-phasors-impedance` |
| AC power, power factor | S01 L24–L25; S03 Vol II ch. 11; S02 §15.4 | `ee-ac-power-factor` |
| Resonance, filters, Q, frequency response | S01 L20; S03 Vol II ch. 6, 8; S02 §15.5 | `ee-frequency-response-filters` |
| Transformers and magnetics | S03 Vol II ch. 9; S02 §15.6 | `ee-transformers-magnetics` |
| Polyphase (three-phase) AC | S03 Vol II ch. 10 | `ee-three-phase-systems` |
| AC motors and DC motors | S03 Vol II ch. 13; Vol III ch. 10 | `ee-motors-generators-basics` (DC motor model and back-EMF in full; induction and synchronous machines at concept level) |
| Semiconductor physics, diodes, rectifiers | S03 Vol III ch. 2–3 | `ee-semiconductor-physics-diodes`, `ee-diode-circuits-rectifiers-regulators` |
| BJT, JFET, MOSFET as switch and amplifier | S01 L5, L9–L12; S03 Vol III ch. 4–6 | `ee-bjt-mosfet-switches-amplifiers` |
| Thyristors and power switches | S03 Vol III ch. 7 | deferred. Power-device switching detail belongs to a power-electronics follow-on. `ee-switching-converters-buck-boost` shows the MOSFET switch role only. |
| Ideal op amp and negative feedback | S01 L21–L23; S03 Vol III ch. 8; S04 §§1–3 | `ee-ideal-opamp-feedback` |
| Real op-amp limits | S04 §§4–5 | `ee-opamp-limits-real` |
| Instrumentation and sensor conditioning | S03 Vol I ch. 9; Vol III ch. 9 | `ee-opamp-applications-sensor-conditioning` |
| Digital abstraction, logic levels | S01 L4–L5; S03 Vol IV (index only) | `ee-logic-levels-digital-interfaces` |
| Sampling, quantization, ADC and DAC | S03 Vol IV (index only); DSP and EMB boundaries | `ee-adc-dac-sampling-quantization` |
| Linear regulators, thermal limits | S01 L24–L25 energy and power | `ee-linear-regulators-thermal` |
| Switching converters (buck, boost) | EE-S10 (blocked; identified only) | `ee-switching-converters-buck-boost` |
| Batteries, power budgets | S03 Vol I ch. 11 | `ee-batteries-efficiency-power-budgets` |
| Oscilloscopes, probes, bandwidth | S03 Vol I ch. 8–9 | `ee-oscilloscopes-probes-bandwidth` |
| Noise, grounding, shielding | S03 Vol III ch. 9; S11 Ott, Paul (identified) | `ee-noise-grounding-shielding` |
| Measurement uncertainty and calibration | S05; S06 | `ee-measurement-uncertainty-calibration` |
| EMC fundamentals and design | S08; S11, S12 (identified) | `ee-emc-fundamentals`, `ee-emc-design-and-compliance` |
| Digital logic design, Boolean algebra, sequential circuits | S03 Vol IV | deferred. A digital-design course owns it. |
| SPICE simulation workflow | S03 Vol V | deferred as tool-specific. Labs run in Fieldbook. |
| Vacuum tubes | S03 Vol III ch. 11 | excluded as historical |
| Mains wiring practice, installing or modifying fixed wiring | S02 §10.6 | excluded as hazardous practice. Teach hazard recognition only. |

## Outline

Group, unit and lesson IDs are proposed and become permanent at publication. Each lesson is entered at one or two prerequisites. Prerequisites point only backward. "Visual" names a static figure (F), a lab (L, see Labs) or none. The "Key ideas" column lists the three or four concepts the lesson should hold.

### Group 1. Circuits and DC analysis (Foundations)

Describe a circuit with a few quantities, solve resistive networks, and measure them safely.

**Unit 1. Quantities and elements**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-charge-current-voltage` | What are current, voltage and a circuit? Define current, voltage and reference directions and read a schematic. | none | Charge and current as flow rate (A = C/s); voltage as energy per charge; reference direction versus conventional current; ground as a reference node | F: water-flow analogy and sign conventions |
| `ee-power-energy-resistance` | Power, energy and resistance. Compute power and energy and pick a resistor by its rating. | `ee-charge-current-voltage` | Ohm's law; P = VI; passive sign convention; resistor tolerance, power rating and E-series (identified, IEC 60063) | L-01 (Ohm and power sweep) |
| `ee-sources-and-ideal-models` | Real sources and ideal models. Distinguish ideal from real sources and model internal resistance. | `ee-power-energy-resistance` | Ideal voltage and current sources; internal resistance; open and short circuits; the lumped-element abstraction and when it fails | F: source plus series resistance |

**Unit 2. Laws and DC network analysis**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-kirchhoff-series-parallel` | Kirchhoff's laws and dividers. Solve series and parallel networks. | `ee-sources-and-ideal-models` | KCL and KVL; series and parallel equivalents; voltage and current dividers; loading a divider | L-01 |
| `ee-nodal-mesh-analysis` | Nodal and mesh analysis. Write and solve network equations for multi-source circuits. | `ee-kirchhoff-series-parallel` | Node-voltage method; mesh currents; dependent sources; matrix form (links `applied-engineering-mathematics/matrix-models`) | F: node and mesh labelling |
| `ee-superposition-thevenin-norton` | Superposition and Thevenin equivalents. Reduce a network to an equivalent source and find maximum power transfer. | `ee-nodal-mesh-analysis` | Linearity and superposition; Thevenin and Norton; load line; maximum power transfer and its 50% efficiency limit | L-01 |

**Unit 3. Measurement and safety basics**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-meters-loading-uncertainty` | Measuring voltage and current with a meter. Predict meter loading error and state a reading with its uncertainty. | `ee-superposition-thevenin-norton` | Ideal and real voltmeter and ammeter; burden voltage; shunts; significant figures; resolution versus accuracy | L-02 (meter loading) |
| `ee-electrical-safety-basics` | Electrical safety basics. Recognise shock, burn and fire hazards and the protective measures that address them. | `ee-power-energy-resistance` | Current, not voltage, drives physiological effect; body resistance varies; fuses, breakers and residual-current protection; isolation and earthing concepts; low-voltage lab rules; "when to stop and escalate" | F: current path and protective devices |

### Group 2. Time, frequency and power (Foundations to Applied)

Describe how storage elements shape signals, solve sinusoidal circuits with phasors, and understand AC and three-phase power.

**Unit 4. Energy storage and transients**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-capacitors-inductors` | Capacitors and inductors. Relate current and voltage in energy-storing elements. | `ee-superposition-thevenin-norton` | i = C dv/dt and v = L di/dt; stored energy; DC behaviour (open and short); series and parallel combinations; magnetic basics at a physics-refresher level | F: field storage and element laws |
| `ee-transients-rc-rl-rlc` | Transient response. Predict step responses of first- and second-order circuits. | `ee-capacitors-inductors` | Time constant τ = RC or L/R; 63% and 99% settling; second-order damping and ringing; link to `applied-engineering-mathematics/second-order-response` | L-03 |

**Unit 5. Sinusoidal steady state**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-phasors-impedance` | Phasors and impedance. Solve AC circuits with complex impedance. | `ee-transients-rc-rl-rlc` | RMS and peak; phasor, phase; Z for R, L, C; AC Ohm and Kirchhoff; refresher on complex numbers | L-04 |
| `ee-ac-power-factor` | AC power and power factor. Compute real, reactive and apparent power and size power-factor correction. | `ee-phasors-impedance` | P, Q, S and power triangle; power factor; effect on current and wiring; capacitor correction | L-05 |
| `ee-frequency-response-filters` | Frequency response, resonance and filters. Read a Bode plot and design first-order and RLC filters. | `ee-phasors-impedance` | Transfer function magnitude and phase; corner frequency; decibels; series RLC resonance, Q and bandwidth | L-04 |
| `ee-transformers-magnetics` | Transformers and magnetic components. Predict ideal transformer ratios and recognise real-transformer limits. | `ee-ac-power-factor` | Turns ratio; reflected impedance; core saturation and losses; isolation; inductor and transformer selection in outline | F: transformer ratio and isolation |

**Unit 6. Three-phase systems and electromechanical conversion**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-three-phase-systems` | Three-phase power. Relate line and phase quantities in wye and delta and compute balanced power. | `ee-ac-power-factor` | Three phasors 120° apart; √3 relation of line to phase voltage in wye; delta current relation; total power; why three-phase carries more power per conductor | L-05, F: wye and delta phasors |
| `ee-motors-generators-basics` | Motors and generators. Model a DC motor and describe induction and synchronous machines at concept level. | `ee-three-phase-systems`, `ee-transients-rc-rl-rlc` | Torque constant and back-EMF; stall and no-load; efficiency; H-bridge drive idea; rotating field concept | L-03 variant with motor |

### Group 3. Semiconductors and analogue electronics (Applied)

Understand diodes and transistors as devices, then build amplifiers and signal conditioning from op amps, and connect to digital and sampled systems.

**Unit 7. Semiconductor devices**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-semiconductor-physics-diodes` | Semiconductors and diodes. Explain doping and the junction and use the diode model. | `ee-power-energy-resistance` | Intrinsic versus doped silicon; p-n junction; exponential I–V; forward drop around 0.6–0.7 V for silicon (teach as typical, not constant); reverse breakdown | F: junction and I–V curve |
| `ee-diode-circuits-rectifiers-regulators` | Rectifiers, clamps and zener regulators. Size a rectifier filter and a diode current-limiting resistor. | `ee-semiconductor-physics-diodes`, `ee-transients-rc-rl-rlc` | Half- and full-wave rectifier; ripple and capacitor sizing; zener reference; LED resistor | L-06 |
| `ee-bjt-mosfet-switches-amplifiers` | Transistors as switches and amplifiers. Choose and bias a transistor for a switching task and recognise amplifier operating regions. | `ee-diode-circuits-rectifiers-regulators` | BJT and MOSFET symbols and regions (cutoff, linear, saturation); switch resistor model (links MIT L5); gate threshold; small-signal gain concept | F: operating regions on I–V families |

**Unit 8. Operational amplifiers**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-ideal-opamp-feedback` | The ideal op amp. Analyse inverting and non-inverting amplifiers with the virtual short. | `ee-bjt-mosfet-switches-amplifiers`, `ee-kirchhoff-series-parallel` | Ideal assumptions (infinite gain, infinite input resistance, zero output resistance); virtual short; closed-loop gain −Rf/Rg and 1 + Rf/Rg; summing and buffer | L-07 |
| `ee-opamp-limits-real` | Real op-amp limits. Predict where gain, bandwidth, slew rate, offset and rails break the ideal model. | `ee-ideal-opamp-feedback`, `ee-frequency-response-filters` | Gain-bandwidth product and closed-loop bandwidth; slew rate; input offset and bias current; output swing; stability caution | L-07 |
| `ee-opamp-applications-sensor-conditioning` | Sensor conditioning. Design a bridge or thermistor front end with gain, offset and an anti-alias filter. | `ee-opamp-limits-real` | Instrumentation amplifier; difference amplifier and common-mode rejection; transimpedance; active low-pass; sizing to an ADC range | F: front-end block diagram |

**Unit 9. Digital interface and conversion**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-logic-levels-digital-interfaces` | Logic levels and digital interfaces. Check level compatibility and size pull-up resistors. | `ee-bjt-mosfet-switches-amplifiers` | Noise margins; open-drain and push-pull; pull-up sizing against rise time and sink current; level shifting; links `emb/buses-uart-spi-i2c` | F: thresholds and noise margin |
| `ee-adc-dac-sampling-quantization` | ADC and DAC fundamentals. Compute resolution, quantization noise and input-range scaling. | `ee-opamp-applications-sensor-conditioning`, `ee-logic-levels-digital-interfaces` | LSB = Vref/2ᴺ; ideal SNR = 6.02N + 1.76 dB; reference accuracy; aliasing and why an analogue filter precedes sampling (links DSP); sample-and-hold | L-08 |

### Group 4. Power electronics, measurement, EMC and safety (Advanced)

Convert and budget power, trust a measurement, and keep a design compliant and safe.

**Unit 10. Power conversion and energy budgets**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-linear-regulators-thermal` | Linear regulators and heat. Compute dissipation and junction temperature. | `ee-diode-circuits-rectifiers-regulators` | Dropout; P = (Vin − Vout)·I; thermal resistance; when linear is the wrong choice | F: thermal network |
| `ee-switching-converters-buck-boost` | Buck and boost converters. Predict duty cycle, inductor ripple and the CCM boundary. | `ee-linear-regulators-thermal`, `ee-capacitors-inductors` | Volt-second balance; D = Vout/Vin for ideal CCM buck; D = 1 − Vin/Vout for ideal boost; ripple ΔI = (Vin − Vout)·D/(L·f); DCM boundary; efficiency and losses | L-09 |
| `ee-batteries-efficiency-power-budgets` | Batteries and power budgets. Build a duty-cycled energy budget for a node. | `ee-switching-converters-buck-boost` | Capacity in Ah versus energy in Wh; internal resistance and sag; efficiency chain; average current of a duty-cycled load (links `emb/power-low-power-modes`) | F: station power budget |

**Unit 11. Measurement practice**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-oscilloscopes-probes-bandwidth` | Oscilloscopes and probes. Choose bandwidth and a probe setup and avoid common reading errors. | `ee-frequency-response-filters`, `ee-meters-loading-uncertainty` | Scope bandwidth and rise time (tr ≈ 0.35/BW as a first-order rule to verify); probe loading and ground lead inductance; triggering, aliasing in capture | L-10 |
| `ee-noise-grounding-shielding` | Noise, grounding and shielding. Estimate thermal noise and choose grounding and shielding strategies. | `ee-oscilloscopes-probes-bandwidth` | Thermal noise vn = √(4kTRB); signal-to-noise ratio; ground loops; shield termination; twisted pairs and differential signalling | L-10 |
| `ee-measurement-uncertainty-calibration` | Uncertainty and calibration. Build an uncertainty budget for a derived quantity. | `ee-meters-loading-uncertainty`, `ee-noise-grounding-shielding` | Type A and B evaluation; combined and expanded uncertainty; coverage factor k = 2 and its normality assumption; traceability and calibration interval | L-11 |

**Unit 12. EMC and safety design**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `ee-emc-fundamentals` | EMC fundamentals. Identify source, path and victim and classify emissions and immunity. | `ee-noise-grounding-shielding` | Emission versus immunity; conducted versus radiated; common-mode versus differential-mode currents; loop area; coupling modes | F: source–path–victim |
| `ee-emc-design-and-compliance` | EMC design and compliance. Apply filtering, layout and cable practice and read an emission limit with margin. | `ee-emc-fundamentals`, `ee-switching-converters-buck-boost` | Decoupling; return paths; ferrites and common-mode chokes; layout of switching loops; limit lines in dBµV/m; margin; pre-compliance concept; regulatory regimes by region | L-12 |
| `ee-safety-standards-and-design` | Safety standards and design. Match hazards to design controls and standards families. | `ee-electrical-safety-basics`, `ee-emc-design-and-compliance` | Hazard-based safety engineering; insulation, clearance and creepage concepts; measurement category (CAT) ratings for instruments; protective earth; fuse sizing; safe low-voltage design for a sensor node | F: protection layers |
Course `capstone` (not a lesson), id `ee-station-power-front-end-capstone`: specify a regulated, budgeted, measured and EMC-aware front end for the Cascade Basin station, using L-07, L-08, L-09 and L-11. Task and criteria are in Assessment.

Lesson count: 33. Groups: 4. Units: 12. Unit assessments: 12. Capstone: 1.

### Notation

`V`, `v` volt; `I`, `i` ampere (upper case for DC or RMS, lower case for time-varying); `R` ohm; `C` farad; `L` henry; `Z` impedance in ohm; `f` hertz; `ω = 2πf`; `τ` second; `P` real power in watt; `Q` reactive power in volt-ampere reactive; `S` apparent power in volt-ampere; `D` duty cycle (dimensionless, 0–1); `T` period; `N` ADC bits; `u` standard uncertainty and `U` expanded uncertainty in the quantity's unit. `Q` is also quality factor in resonance. The lesson text writes `Q_factor` or "quality factor" in prose to avoid a clash with reactive power, and glossary aliases avoid the bare letter.

## Labs

All labs are pure JavaScript models in the course's `labs/` folder so Node tests can verify them. Defaults show a typical case. Prompts walk from the default to one informative contrast. Each lab states its assumptions and limits.

| ID | Title | Relationship shown | Controls | Used by | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| L-01 | Source, divider and load | Load voltage, current and power versus load resistance; maximum power transfer; divider loading | Source voltage, source resistance, load resistance, divider ratio | `ee-power-energy-resistance`, `ee-kirchhoff-series-parallel`, `ee-superposition-thevenin-norton` | Linear, ideal resistors, DC steady state. No tolerance, temperature or self-heating. |
| L-02 | Meter loading | Reading error versus meter input resistance and circuit impedance | Circuit Thevenin resistance, meter resistance, range | `ee-meters-loading-uncertainty` | Meter is a resistor; no AC effects. |
| L-03 | Transient response | Step response of RC, RL and series RLC and DC motor current | R, L, C values, damping view, motor constants | `ee-transients-rc-rl-rlc`, `ee-motors-generators-basics` | Linear ideal elements; analytic solution, not numerical integration. Motor model ignores friction nonlinearity and saturation. |
| L-04 | Impedance and frequency response | Magnitude, phase and Bode plots for RC, RL, RLC | R, L, C, frequency, plot scale | `ee-phasors-impedance`, `ee-frequency-response-filters` | Ideal components, sinusoidal steady state, no parasitics. |
| L-05 | Power triangle and three-phase | P, Q, S, power factor correction, wye and delta line and phase values | Load P, power factor, supply voltage, frequency, correction capacitance, wye or delta | `ee-ac-power-factor`, `ee-three-phase-systems` | Linear loads, sinusoidal waveforms, balanced three-phase. Harmonics and imbalance are excluded and flagged. |
| L-06 | Rectifier ripple | Output ripple versus filter capacitance, load current and frequency | C, load, mains frequency, diode drop | `ee-diode-circuits-rectifiers-regulators` | Constant-drop diode; ripple approximation ΔV ≈ I/(f·C) for full-wave valid only for small ripple; no transformer resistance. |
| L-07 | Op-amp closed loop | Closed-loop gain, bandwidth by GBW, slew limiting and saturation | Rf, Rg, GBW, slew rate, rail, input amplitude and frequency | `ee-ideal-opamp-feedback`, `ee-opamp-limits-real`, capstone | Single-pole open-loop model; no noise or offset unless enabled. |
| L-08 | Quantization and sampling | ADC code, LSB, quantization error and aliasing of an input tone | Bits, reference, input amplitude and frequency, sample rate | `ee-adc-dac-sampling-quantization` | Ideal uniform quantizer; no INL, DNL or jitter. |
| L-09 | Buck and boost inductor current | Inductor current waveform, ripple, CCM versus DCM boundary and efficiency estimate | Vin, Vout, L, f, Iout, switch and diode loss parameters | `ee-switching-converters-buck-boost`, capstone | Ideal lossless CCM equations with optional simple loss terms; DCM shown but not output-regulated beyond the model. |
| L-10 | Scope bandwidth and noise | Rise time, probe loading, thermal noise and attenuation of a pulse | Scope bandwidth, probe type, resistor, bandwidth of measurement | `ee-oscilloscopes-probes-bandwidth`, `ee-noise-grounding-shielding` | First-order bandwidth model; noise white and Gaussian. |
| L-11 | Uncertainty budget | Contribution of each input to a derived quantity | Input values, standard uncertainties, sensitivity coefficients, coverage factor | `ee-measurement-uncertainty-calibration`, capstone | Uncorrelated inputs, first-order propagation, normal assumption for k. |
| L-12 | Emission margin | Measured spectrum minus limit line with filter attenuation | Frequency band, class, filter attenuation, measurement distance | `ee-emc-design-and-compliance` | Illustrative limit line in dBµV/m from a stated rule and edition; no real product test; not a compliance claim. |

Static figures (F) are planned for `ee-charge-current-voltage`, `ee-sources-and-ideal-models`, `ee-nodal-mesh-analysis`, `ee-electrical-safety-basics`, `ee-capacitors-inductors`, `ee-transformers-magnetics`, `ee-three-phase-systems`, `ee-semiconductor-physics-diodes`, `ee-bjt-mosfet-switches-amplifiers`, `ee-opamp-applications-sensor-conditioning`, `ee-logic-levels-digital-interfaces`, `ee-linear-regulators-thermal`, `ee-batteries-efficiency-power-budgets`, `ee-emc-fundamentals` and `ee-safety-standards-and-design`. Lessons without an F or L entry have none, as the rubric allows for definitional content.

## Independently solvable cases and edge checks

Every number below was recomputed from first principles by the research agent with a short script (2026-12-04). Authors should still have an independent reviewer recompute them. Results are rounded.

| Case | Setup | Result | Edge or misconception exercised |
| --- | --- | --- | --- |
| Divider | 12 V across 4.7 kΩ then 10 kΩ, output across 10 kΩ | 8.16 V | Output unloaded. Extension: a 10 kΩ load across the lower resistor makes it 5 kΩ and drops the output to 6.19 V. |
| Thevenin | 12 V source, 1 kΩ series, 2 kΩ shunt, 3 kΩ load | Vth = 8.00 V, Rth = 0.667 kΩ, Iload = 2.18 mA | Thevenin resistance is found with sources turned off. |
| RC time | 10 kΩ and 100 nF | τ = 1.00 ms. 63.2% at 1 ms. 99% at 4.61 ms | "Fully charged after τ" is false. |
| Series RLC | R = 10 Ω, L = 10 mH, C = 10 µF | f₀ = 503 Hz, quality factor 3.16, bandwidth 159 Hz | Resonant frequency is not where the peak gain of every transfer function sits. |
| RMS and peak | 230 V RMS mains | 325 V peak | Meters read RMS for a sine, not peak. |
| AC impedance | 100 Ω in series with 1 µF at 1 kHz | Impedance magnitude 188 Ω, phase −57.9° | Capacitive reactance is negative; current leads voltage. |
| Power factor | 2 kW load at 230 V, power factor 0.8 lagging | S = 2.50 kVA, Q = 1.50 kvar, I = 10.87 A | Real power alone does not set the current. |
| Power-factor correction | Raise 0.8 to 0.95 at 230 V, 50 Hz | 843 var, about 50.7 µF | Over-correction produces a leading load. |
| Three-phase wye | 400 V line, 10 Ω per phase | Phase voltage 231 V, line current 23.1 A, P = 16.0 kW | Line and phase voltage differ by √3. |
| Three-phase delta | Same 400 V line, 10 Ω per phase | Phase current 40 A, line current 69.3 A, P = 48.0 kW | Delta draws three times the power of wye for the same impedance. |
| LED resistor | 5 V supply, 0.7 V drop (treated as a stated assumption), 10 mA | 430 Ω | The drop is an approximation. A real LED uses its own forward voltage. |
| Op-amp gains | Rf = 47 kΩ, Rg = 4.7 kΩ | Non-inverting +11. Inverting −10 | Non-inverting gain cannot be below 1. |
| Bandwidth | GBW 1 MHz, gain 11 | 90.9 kHz | GBW limits bandwidth at gain, not a fixed bandwidth. |
| Slew rate | 5 V peak sine at 100 kHz | Needs at least 3.14 V/µs | Full-power bandwidth versus small-signal bandwidth. |
| Buck | 12 V to 5 V, 22 µH, 100 kHz, 2 A load | D = 0.417, ripple 1.33 A peak-to-peak, peak 2.66 A, minimum 1.34 A, CCM boundary 0.663 A | Below 0.663 A load the ideal CCM equations stop applying. |
| Boost | 5 V to 12 V | D = 0.583 | Ideal gain diverges as D approaches 1. |
| ADC | 12 bits, 3.3 V reference | LSB 0.806 mV, ideal SNR 74.0 dB | Effective resolution is lower than nominal bits. |
| Uncertainty | R = V/I with V = 5.000 V (u = 0.010 V) and I = 10.00 mA (u = 0.02 mA) | R = 500 Ω, u = 1.41 Ω, U(k = 2) = 2.83 Ω | Relative uncertainties add in quadrature. |
| Shunt | 0.1 Ω carrying 2 A | 0.40 W | Check power rating and temperature rise. |
| Thermal noise | 10 kΩ, 1 MHz bandwidth, 300 K | 12.9 µV RMS | Noise scales with the square root of bandwidth. |
| Skin depth | Copper at 1 MHz, ρ = 1.68 × 10⁻⁸ Ω·m | About 65 µm | Skin effect is frequency dependent. |
| Filter corner | 10 kΩ and 100 nF low-pass | 159 Hz | Corner is the −3 dB point. |
| EMC margin | Limit values in µV/m convert as 20·log₁₀: 100 → 40.0, 150 → 43.5, 200 → 46.0, 500 → 54.0 dBµV/m (class B 3 m, per EE-S08). Class A at 10 m: 90 → 39.1, 150 → 43.5, 210 → 46.4, 300 → 49.5 dBµV/m | See table | Distance, class and edition must be stated. |

Further edge checks to build into exercises: a capacitor at t = 0 acts as a short and at t → ∞ as an open circuit (DC); an inductor is the reverse. An op amp driven past its rails saturates and the virtual short fails. A diode drop of 0.7 V is an assumption, not a constant. Reversing a reference direction flips the sign of power. Three-phase formulas fail for unbalanced loads. A converter's CCM equations fail below the boundary current. A meter that loads a high-impedance divider reads low. Resonance Q depends on where resistance sits in the circuit.

## Assessment and capstone strategy

- **Lesson checks.** Two scored items per lesson (about 66). Each assesses one explicit skill: compute, interpret or correct a misconception. Distractors reveal predictable mistakes, such as using peak instead of RMS, forgetting the √3, applying the ideal op-amp rules at saturation, or ignoring meter loading.
- **Unit assessments.** Twelve cumulative assessments, each with an applied task and five to eight scored items spanning the unit's lessons. Items use independent numbers, not those in the lesson worked examples.
- **Capstone.** *Station power and sensing chain.* The learner receives a synthetic specification: a solar panel and battery feed a buck converter, a regulated 3.3 V rail powers a microcontroller with a duty-cycled radio, and a bridge sensor drives an ADC through a conditioning stage. Required evidence: (1) an energy budget with average current and battery autonomy; (2) a converter selection with duty cycle, ripple and CCM check; (3) a front-end gain and filter design with an ADC range check and quantization estimate; (4) an uncertainty budget for one derived reading; (5) a short EMC risk register with at least three mitigations and a margin calculation against a stated limit; (6) a safety checklist identifying hazards and design controls for a low-voltage node. Review criteria are reproducibility (all inputs and units stated), correct use of conditions, explicit assumptions, an independent recomputation of two numbers, and correct qualification of what a margin or compliance claim does not prove.
- **Scoring honesty.** Scored items measure closed-question performance. They do not establish bench skill or compliance competence. Say so in the assessment descriptions.

## Misconceptions register

- Current is "used up" by components (it is conserved at a node; energy is converted).
- Voltage is "in" a wire at a point rather than a difference between two points.
- Higher voltage is automatically more dangerous than higher current; the physiological effect depends on current path, duration and frequency.
- A fully charged capacitor after one time constant; "time constant" equals total settling.
- RMS equals average for a sine (the average of a full cycle is zero; RMS is not).
- Power factor measures efficiency (it measures phase and distortion between voltage and current, not losses in the load).
- Line and phase voltage are the same in three-phase wye.
- An op amp "makes the inputs equal" in every condition (the virtual short holds only with negative feedback and linear operation).
- Bigger op-amp gain-bandwidth fixes everything (slew rate, rails and noise also limit).
- A linear regulator is "efficient" because its output is stable.
- A switching converter is "free of loss", and an ideal CCM equation holds at any load.
- Ferrite beads or filters "remove" EMC problems regardless of source impedance and path.
- Compliance testing at a laboratory proves a product is safe in every installation.
- A 12-bit ADC gives 12 bits of usable accuracy.

## Technical and version verification register

| ID | Claim or number to verify | Status | Evidence so far | Action before authoring |
| --- | --- | --- | --- | --- |
| VER-B7-EE-01 | Ampere defined by e = 1.602176634 × 10⁻¹⁹ C (exact) | Confirmed | EE-S07 verbatim | Use as written. |
| VER-B7-EE-02 | Ideal op-amp assumptions: infinite gain, infinite input resistance, zero output resistance, hence zero input current and virtual short | Confirmed | EE-S04 eqs. 1–7 | Cite section 1.2. |
| VER-B7-EE-03 | Slew rate, bandwidth, offset and noise are separate specification topics | Confirmed | EE-S04 table of contents | Cite sections 5.x. |
| VER-B7-EE-04 | Uncertainty method order: Type A, Type B, combined, expanded | Confirmed (structure) | EE-S05 contents | Read the body text for k = 2 and the 95% statement before writing. The coverage statement was not visible. |
| VER-B7-EE-05 | Edition years and scope of IEC 61010-1, IEC 62368-1, IEC 60479-1, CISPR 32, IEC 61000-4 series; CAT I–IV definitions | Unverified | Identified only | Inspect the IEC or national adoption pages. Do not teach numerical shock thresholds or CAT voltages until read. |
| VER-B7-EE-06 | FCC §15.109 limits (class B 3 m: 100, 150, 200, 500 µV/m; class A 10 m: 90, 150, 210, 300 µV/m) | Partly confirmed | Cornell mirror shows the tables. eCFR shows a later amendment (2026-10-19). | Reconcile against the current eCFR text. Note that the Cornell page does not label the first table "Class B" explicitly. |
| VER-B7-EE-07 | Buck and boost ideal relations and ripple formula | Author knowledge, checked by recomputation | Independent arithmetic matches stated cases | Cross-check with EE-S10 once accessible. |
| VER-B7-EE-08 | Mains voltage and frequency by region (230/400 V 50 Hz; 120/208 V or 120/240 V 60 Hz) | Author knowledge | None inspected | Cite a national or IEC source. State as typical nominal values. |
| VER-B7-EE-09 | Scope risetime rule tr ≈ 0.35 / BW and thermal noise formula | Author knowledge | Arithmetic checked | Cite a textbook section. |
| VER-B7-EE-10 | GUM revisions: `JCGM 100:2008/Amd.1:2026` and the `GUM-1/-5/-6` series exist | Confirmed (listing) | EE-S06 | Read the current amendment before teaching the nonlinearity treatment. Teach first-order propagation only. |
| VER-B7-EE-11 | Silicon diode forward drop and other device values | Author knowledge | Textbook-typical | Present as typical ranges. Cite a datasheet for any named part. |

## Future candidates

Digital logic design and FPGA, power electronics (thyristors, inverters, magnetics design), SPICE-based design workflow, RF circuits (owned by RF), power systems analysis and protection (Power Systems Engineering), motor drives and machine control, printed-circuit-board layout, high-speed signal integrity, analogue filter synthesis, photovoltaic and battery-management detail.

## Excluded topics

Live-work procedures on mains or high-voltage equipment, instructions for modifying fixed wiring or defeating protective devices, construction of high-power RF or pulsed-power equipment, and anything intended to bypass regulatory or safety controls. These stay out of scope for hazard reasons.

## Review record

| Review | Reviewer | Date | Scope | Disposition |
| --- | --- | --- | --- | --- |
| Research and plan authoring | AI research agent (Claude Sonnet 5.5) | 2026-12-04 | Source inspection, coverage map, outline, labs, case recomputation | Complete. Findings recorded in the verification register. |
| Technical review (recalculate cases, labs, figures) | Pending, author-independent | n/a | Whole plan | Pending |
| Instructional review (sequence, workload, assessment alignment) | Pending, author-independent | n/a | Whole plan | Pending |
| Human SME approval | Pending | n/a | Whole course | Pending. Required before the review status moves beyond "AI review". |
