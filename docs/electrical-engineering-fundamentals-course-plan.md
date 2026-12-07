# Electrical Engineering Fundamentals course plan

## Scope and sequence

Course ID `electrical-engineering-fundamentals`, Sensors discipline. The default audience is STEM professionals comfortable with secondary-school algebra, physical units and scientific notation. Trigonometry, exponential decay and complex arithmetic receive a circuit-focused refresher when encountered. SI units and international English apply. Foundations builds a physical and DC circuit model, Applied extends it to time and frequency, and Advanced uses the models to reason about power, electronics and measurement. All experiments are virtual and all design exercises use synthetic specifications. Mains work and energised power-system measurement are excluded.

Allow 415 minutes. The 20 calculation and practice lessons take 290 minutes, seven introductory readings take 32 minutes, the six unit assessments take 48 minutes and the capstone takes 45 minutes.

## Sources and retrieval

Inspected on 4 December 2026 in the browser/search tool. The two curriculum anchors are independent.

- **M**. Anant Agarwal, MIT OpenCourseWare, *6.002 Circuits and Electronics*, Spring 2007. The syllabus learning outcomes 1–16 and calendar L1–L25 with recitation rows supplied the circuit/electronics sequence. Lecture notes and lab index inspected to locate supporting instructional material and measurement outcomes. [Syllabus](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/syllabus/) · [Calendar](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/calendar/) · [Lecture notes](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/) · [Labs](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/labs/).
- **O**. Samuel J. Ling, William Moebs and Jeff Sanny, *University Physics Volume 2*, OpenStax, 2016. Chapter outlines inspected by section. Chapters 11–13 provide the bridge to induction. This course introduces magnetic field and flux for the transformer model and defers the field derivations. Online section locators are more stable than PDF page numbers. [5](https://openstax.org/books/university-physics-volume-2/pages/5-introduction) · [6](https://openstax.org/books/university-physics-volume-2/pages/6-introduction) · [7](https://openstax.org/books/university-physics-volume-2/pages/7-introduction) · [8](https://openstax.org/books/university-physics-volume-2/pages/8-introduction) · [9](https://openstax.org/books/university-physics-volume-2/pages/9-introduction) · [10](https://openstax.org/books/university-physics-volume-2/pages/10-introduction) · [13](https://openstax.org/books/university-physics-volume-2/pages/13-introduction) · [14](https://openstax.org/books/university-physics-volume-2/pages/14-introduction) · [15](https://openstax.org/books/university-physics-volume-2/pages/15-introduction).
- **Mesh**. MIT OCW, *6.071J Introduction to Electronics, Signals, and Measurement*, Spring 2006, “Circuit Analysis using the Node and Mesh Methods,” pp. 11–13 inspected for clockwise mesh signs and shared-branch current. [Notes](https://ocw.mit.edu/courses/6-071j-introduction-to-electronics-signals-and-measurement-spring-2006/9d19116cbabeada1c98004a4367a0ee0_nodal_mesh_methd.pdf#page=11).
- **Power**. James L. Kirtley Jr., MIT OCW, *6.061 Introduction to Electric Power Systems*, Spring 2011, notes chs. 2–3. Inspected the notes index and downloaded chapters for complex power and balanced polyphase. [AC power flow](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/resources/mit6_061s11_ch2/) · [Polyphase networks](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/resources/mit6_061s11_ch3/).
- **Devices**. Ling, Moebs and Sanny, *University Physics Volume 3*, OpenStax, 2016, §9.7. Section inspected for junction formation, bias and transistor roles. [Semiconductor devices](https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices).
- **Op amp**. Jim Karki, Texas Instruments, *Understanding Operational Amplifier Specifications*, SLOA011B, rev. July 2021. Read model and amplifier locators in §§1.2–3 and specification discussions in §§5.13 and 5.16 on 4 December 2026 after the Claude handoff. [Application report](https://www.ti.com/lit/an/sloa011/sloa011.pdf).
- **Converters**. Walt Kester, Analog Devices MT-001 rev. A (2008), pp. 1–2 inspected for quantisation and ideal least significant bit. Walt Kester, James Bryant and Mike Byrne, MT-031 rev. A (2008), pp. 1–2 inspected for grounding, fast edges and return planes. Analog Devices AN-140, inspected linear loss, dropout and the ideal buck modes. [MT-001](https://www.analog.com/media/en/training-seminars/tutorials/MT-001.pdf) · [MT-031](https://www.analog.com/media/en/training-seminars/tutorials/MT-031.pdf) · [AN-140](https://www.analog.com/en/resources/app-notes/2020/05/12/19/12/an-140.html).

Identified for follow-up only: David Perreault, MIT OCW *6.622 Power Electronics*, Spring 2023 (opened lecture index, no individual lecture used). Agarwal and Lang, *Foundations of Analog and Digital Electronic Circuits*, 2005 (identified from the syllabus bibliography, no textbook copy used). [6.622 lecture index](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/pages/lecture-notes/).

## Coverage map

| Anchor locators | Topics | Destination |
| --- | --- | --- |
| O 5.1–5.4, 5.6, 6.1–6.2, 6.4, 7.1–7.2, 7.4–7.5 | Charge, conduction, point-charge force, field and field lines, flux and Gauss concept, equilibrium, energy and potential | `charge-field-voltage` |
| O 5.5, 5.7, 6.3, 7.3, 7.6 | Continuous distributions, dipoles, symmetry derivations, general potential calculations, specialised electrostatics applications | Deferred to a field-physics course |
| M L1/R1, L24/R24; O 9.1–9.5, 10.1–10.2 | Current, resistivity, Ohm, source resistance, series and parallel, energy and power | `current-resistance-power`, `series-parallel` |
| O 9.6 | Superconductivity | Deferred to materials physics |
| M L1–L2/R1–R2; O 10.3; Mesh pp. 11–13 | KCL/KVL, node and mesh analysis | `kirchhoff`, `nodal-mesh` |
| M L3/R3, L8/R8, L22 | Linearity, superposition, terminal equivalents, dependent-source caveat and summing | `source-equivalents`, `op-amps-filters` |
| M L13/R13–L14/R14; O 8.1–8.5, 10.5, 14.1–14.4 | Capacitance, dielectrics, equivalent C, inductance, stored energy, first-order response | `capacitors-inductors`, `rc-rl-transients`; microscopic dielectric modelling and ramp/impulse derivation deferred |
| M L15/R15–L17/R18; O 14.5–14.6 | State, LC exchange and RLC damping | `rlc-transients`, `digital-logic`; memory arrays, convolution/impulse decomposition deferred |
| M L18–L20/R18–R20; O 15.1–15.3, 15.5 | Sinusoidal steady state, complex impedance, filters, resonance and quality factor | `ac-phasors`, `impedance`, `resonance-frequency-response`; tuned radio implementation belongs in RF |
| O 15.4, Power chs. 2–3 | AC power, power factor, single phase, balanced three phase | `ac-power` |
| O 13.1–13.2, 13.4, 14.1, 15.6 | Induction, opposing change, mutual flux and ideal transformers | `transformers` |
| O chs. 11–12 and §13.1 | Magnetic field and flux | Define field and flux in `transformers`. Defer magnetic force and field derivations to RF Engineering and Physics for Engineers. |
| O 13.3, 13.5–13.7 | Motional emf, eddy currents, generators and further induction applications | Eddy loss in `transformers`; back electromotive force in `power-conversion`; detailed machine analysis deferred |
| M L5–L12/R5–R12; Devices §9.7 | Junctions, diode approximation, MOS switch-resistor model, transistor bias and small-signal gain | `diodes-transistors`; detailed piecewise MOS current law and large-signal transistor-stage design deferred |
| M L21–L23/R21–R23 | Feedback, buffering, negative/positive closed-loop gains, summing, filtering, stability limits | `op-amps-filters`; differentiators, integrators, oscillators and stability design deferred |
| M L4–L6/R4–R6, L15, L24/R24 | Logic, margins, CMOS switching and state | `digital-logic` |
| M syllabus 15–16; MT-001 | Mixed-signal interfaces, filters before digitisation, DAC reconstruction | `adc-dac`, capstone |
| AN-140 | Linear regulation, conversion and trade-offs | `power-conversion` |
| M syllabus 6–7, L25; O 10.4–10.6; MT-031 | Instrument loading, safety concepts, model limits, return paths, shielding and EMC | `measurement-emc-safety`; practical household wiring excluded |

## Lesson outline

Each row names immediate prerequisites, the skill to demonstrate and planned media. Earlier requirements are inherited through the listed lessons.

| Group and unit | Lesson ID | Preparation | Outcome and media |
| --- | --- | --- | --- |
| Electrical quantities | `what-is-a-circuit` | Entry | Distinguish what flows through the lamp from what the lamp receives. Battery and lamp figure. |
| Foundations • Electrical quantities | `charge-field-voltage` | `what-is-a-circuit` | Predict field force and convert potential difference to energy. Field plates figure. |
| same | `current-resistance-power` | `charge-field-voltage` | Compute current, power and energy with signed references. Ohm lab. |
| same | `series-parallel` | `current-resistance-power` | Reduce a network and compute loading. Divider lab and branch figure. |
| Linear networks | `reading-a-circuit-network` | `series-parallel` | Describe a node, a branch and a loop in terms of what is connected. |
| Foundations • Linear networks | `kirchhoff` | `reading-a-circuit-network`, `series-parallel` | Write signed current and voltage balances. Junction and loop figure. |
| same | `nodal-mesh` | `kirchhoff` | Choose nodal or mesh variables and solve a two-loop network. Shared-branch figure. |
| same | `source-equivalents` | `nodal-mesh` | Derive a terminal equivalent and compare response by superposition. Divider lab and port figure. |
| Energy storage and switching | `why-a-circuit-remembers` | `kirchhoff` | Explain why two circuits with the same switch position can behave differently just after switching. |
| Applied • Energy storage | `capacitors-inductors` | `why-a-circuit-remembers`, `kirchhoff` | Compute stored energy and predict continuity. Storage figure. |
| same | `rc-rl-transients` | `capacitors-inductors`, `source-equivalents` | Compute time constants and step endpoints. Transient lab. |
| same | `rlc-transients` | `rc-rl-transients` | Classify second-order damping. Transient lab with RLC preset. |
| Sinusoidal circuits | `a-cycle-of-alternating-voltage` | `current-resistance-power` | Describe the size, repetition rate and relative timing of a sinusoid. |
| Applied • Sinusoidal circuits | `ac-phasors` | `a-cycle-of-alternating-voltage`, `current-resistance-power` | Convert sinusoidal amplitudes and phases to phasors and back. Phasor lab. |
| same | `impedance` | `ac-phasors`, `capacitors-inductors` | Calculate current and phase from a complex voltage divider. Impedance/filter lab. |
| same | `resonance-frequency-response` | `impedance`, `rlc-transients` | Calculate corner, resonance and selectivity. Impedance/filter lab with RLC preset. |
| AC power and devices | `energy-through-an-ac-cycle` | `impedance` | Explain why AC power depends on the timing of current relative to voltage. |
| Advanced • Power and devices | `ac-power` | `energy-through-an-ac-cycle`, `impedance` | Compute single-phase power and balanced three-phase totals. Phasor lab and three-phase figure. |
| same | `transformers` | `ac-power`, `capacitors-inductors` | Refer an ideal AC load across windings. Transformer figure. |
| AC power and devices | `what-a-semiconductor-controls` | `current-resistance-power` | Describe the different roles of a diode and a transistor. |
| same | `diodes-transistors` | `what-a-semiconductor-controls`, `source-equivalents` | Select a diode or transistor model and check validity. Diode and switch figure. |
| Instrumentation and supplies | `from-sensor-to-reading` | `diodes-transistors`, `resonance-frequency-response` | Explain what each part of a measurement chain contributes. |
| Advanced • Instrumentation | `op-amps-filters` | `from-sensor-to-reading`, `diodes-transistors`, `resonance-frequency-response` | Pick gain and bandwidth within headroom. Feedback figure and RC lab. |
| same | `digital-logic` | `diodes-transistors` | Predict a gate output and its noise margins. Gate-state figure. |
| same | `adc-dac` | `op-amps-filters`, `digital-logic` | Predict code width, aliasing and reconstruction limits. Acquisition-chain figure. |
| same | `power-conversion` | `transformers`, `diodes-transistors` | Compare buck and linear power using synthetic inputs. Power flow figure. |
| same | `measurement-emc-safety` | `adc-dac`, `power-conversion` | Bound loading and shared return error and plan virtual checks. Return-path figure and divider lab. |

## Assessments and capstone

Every practice lesson includes a revealable calculation or interpretation and a scored question with feedback. Unit checks combine electrical units and loading, network methods and terminal checks, continuity and time constants, phase and frequency response, polyphase/transformer/device models, and end-to-end instrumentation decisions. The closed items report analysis skill. Project evidence is self-reviewed.

For the virtual environmental station, use a 0.10–0.30 V open-circuit sensor with 10 kΩ source resistance, a 0–3.3 V 12-bit ADC, 80 Hz sampling, a 2 Hz maximum signal frequency, 50 Hz interference, and a 5 V rail feeding a 3.3 V, 80 mA load. Design gain 10, at most 1% loading, and at least 20 dB attenuation at 50 Hz with less than 1 dB loss at 2 Hz. A 4 Hz buffered first-order low-pass is one feasible solution. Specify clip margin, ADC code width and aliased frequency, transient settling, regulator loss, verification inputs and virtual failure cases. Scored items point back to the lessons. Project criteria grade reproducible evidence and stated idealisations.

## Media, model limits and oracles

| Media | Controls and output | Independent oracle |
| --- | --- | --- |
| Ohm lab | Voltage 0–5 V, resistance 100–2000 Ω, live circuit/readouts and I–V curve | 0 V gives zero current and power. 5 V at 1 kΩ gives 5 mA and 25 mW. |
| Loaded divider | 0–5 V supply, lower leg and load resistance, open-load toggle, highlighted voltage/current branches | Equal 10 kΩ legs at 5 V give 2.5 V open and 5/3 V under a 10 kΩ load. |
| Transient explorer | RC, RL, series RLC, resistance slider, fixed C/L, step plots and damping state | RC/RL at one time constant reaches 63.2% rise. Series RLC critical resistance is twice the square root of L/C. For zero initial energy, vC starts at zero and approaches source for positive damping. |
| Phasor explorer | Voltage RMS, current RMS and phase sliders, unitised time waveform and phase vectors | 90° lag produces zero active power and positive reactive power. Zero phase gives unity power factor. |
| Impedance/filter | RC low-pass and series RLC resistor output, frequency ratio slider and sweep, resistance control for RLC | RC at the corner is down 3.01 dB and −45°. At series RLC resonance, impedance equals R and the resistor output equals input. Sweep limits approach the correct pass or stop bands. |

Static figures use shared theme tokens and captions. Circuit figures identify the reference node, branch direction or port polarity. Conceptual block figures label signal or energy flow. No borrowed imagery. Models use ideal elements and positive component values, RMS phasors in steady state, unloaded RC output and zero initial state in the step lab. No tolerance, noise, radiation or device-rating predictions are implied.

## Verification register

| Item | Baseline or pitfall | Evidence to record |
| --- | --- | --- |
| Polarity and conservation | Passive sign convention, KVL traversal, mesh currents vs branch currents, power doesn't superpose | Recompute examples and keys |
| Equivalents | Independent voltage sources short and independent current sources open for resistance; dependent sources remain active | Terminal open/load checks |
| Dynamic circuits | Critical damping depends on topology; continuity assumes no impulse; no decay with ideal lossless LC | Exact initial/critical/asymptotic model checks |
| AC | Peak vs RMS; current lag gives positive Q; balanced Y and delta line/phase relations; no PF inference for distorted wave from phase alone | Recompute power and resonance examples |
| Instrumentation | ADC endpoint convention, finite input impedance, clipping, probe loading, actual earth vs circuit reference, safety confined to simulation | Check capstone numbers and figure labels |
| Editorial | Anchor coverage, prerequisite order, citations, feedback, worked answers | Author pass, independent technical and instructional review records separately |
| App | Node import and manifest validation, model tests, compilation of lazy entries, integrated routes and both themes | Local focused evidence, browser evidence from integration lead |

Symbols: q (charge, C), i/I (current, A), v/V (voltage, V), E (electric field, V/m), W (energy, J), p/P (real power, W), R (resistance, Ω), C (capacitance, F), L (inductance, H), t and τ (time, s), f (frequency, Hz), ω (angular frequency, rad/s), j (imaginary unit), Z (impedance, Ω), H(f) (voltage transfer ratio), Q (reactive power, var in AC power or dimensionless quality factor when explicitly subscripted), S (complex power, VA), D (duty ratio), N (turns or converter bits where identified).

Follow-up prerequisites and transfer: Applied Engineering Mathematics extends complex numbers and differential equations, Digital Signal Processing extends acquisition and reconstruction, RF & Electromagnetic Engineering extends distributed models, and Embedded & Real-Time Systems extends firmware. The receiving chains in Radar and EO/IR apply amplification and filtering before sampling. Balanced power and conversion prepare for future power and renewable-energy courses.

## Preliminary handoff reconciliation

Claude Sonnet 5.5's preliminary plan became available after independent planning and core lesson authoring. It confirmed the shared sequence around terminal equivalents, stored energy, steady-state impedance, electronics and a synthetic station. Its op-amp source was checked separately and added. The back-electromotive-force suggestion prompted a short, sourced actuator example. Its test case and misconception inventory were cross-checked against the models and answer keys.

The original release used 20 lessons in three groups and five interactive models. The preliminary proposal used 33 lessons, four groups, 12 models, an `ee-` lesson prefix and a substantially longer solar-and-battery station project. This scope follows the assigned fundamentals coverage and preserves the independently planned short course and local lesson IDs. Formal measurement uncertainty, numeric EMC standards and compliance limits, detailed drives, boost design, battery autonomy and hardware setup are follow-up topics. The capstone concentrates on a virtual sensor's acquisition, low-voltage supply and return path. Its score measures the closed questions, and its project criteria support self-review.

## Implementation verification

| Review | Reviewer and date | Evidence and disposition |
| --- | --- | --- |
| Curriculum and sources | Codex author, 4 December 2026 | Independently inspected MIT 6.002 and OpenStax chapter outlines, checked the published sequence and supplemental locators, and reconciled the later Claude proposal above. |
| Numerical and editorial verification | Codex author, 4 December 2026 | Recalculated the worked examples, opened the assessment choices against their lesson pointers, and checked the two-mesh shared branch, RLC critical threshold and half-power points, balanced AC power, and capstone bounds. For the station, 1 MΩ loads the source by 0.99%, the conservative amplifier peak is at most 3.1 V, a 4 Hz corner gives −0.97 dB at 2 Hz and −21.97 dB at 50 Hz, and the converter code width is 0.806 mV. The acceptable first-order corner is above about 3.93 Hz and at most about 5.03 Hz. The 4 Hz design leaves 7.97 mV peak from the gain-stage 50 Hz interferer at the ADC, or about 9.9 code widths. The independent model oracles are encoded in the focused Node suite. |
| Local implementation | Codex author, 4 December 2026 | Eight focused Node tests passed. The repository Node suite passed 352 tests with three skips, and typecheck and production build passed. A separate Vite build included the standalone manifest and all four lazy media modules. Server-render smoke checks covered every static figure, five labs and Sources. KaTeX parsed 281 lesson and reference expressions. |
| Independent technical review | Codex reviewer, 4 December 2026 | Recalculated 41 keyed items and the capstone. Independently integrated the RLC model at all 46 resistance settings. Clarified zero-state damping and residual aliasing in the assessment. |
| Instructional review | Claude Sonnet and Codex integration lead, 4 December 2026 | Added the applied mathematics refresher, worked semiconductor and op-amp limits, sampling and ripple examples, glossary terms and additional practice. Clarified ADC error placement and residual amplitude. The transient lab reports exact peak overshoot and the filter lab plots voltage gain in dB. Human subject-matter review remains pending. |

## December 2026 sequence review

The battery-and-lamp drawing introduces a closed path, voltage across points and energy transfer. A fork-and-loop reading precedes network equations. Stored-field energy and local graph slope precede capacitor and inductor laws. A full turn and a quarter-turn precede phasors. The AC power unit has a separate semiconductor introduction at the change from transformers to devices. The measurement-chain reading establishes what a converter receives before gain and code calculations. The quantitative storage and phasor prerequisites remain stage-specific. [OpenStax on current](https://openstax.org/books/university-physics-volume-2/pages/9-1-electrical-current) · [MIT circuit lectures](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/).
