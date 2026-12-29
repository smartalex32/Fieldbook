# Electrical Engineering Fundamentals · visual and language plan

27 lessons. Drawings 15 → 58. Lessons with a lab 11 → 16.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/electrical-engineering-fundamentals/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** Only the mesh view retains the series resistor. [`Illustration.jsx:75`](../src/courses/electrical-engineering-fundamentals/Illustration.jsx#L75)
  - Before — `Illustration.jsx:74–78` shows a series resistor ahead of the branches for Kirchhoff’s laws. `foundations.js:110` places 6 V directly across them. Even a 1 kΩ extra resistor makes the parallel voltage 6×(2/3)/(1+2/3)=2.4 V and total current 3.6 mA instead of 9. Remove that resistor in this view alone. Preserve the three-resistor circuit for line 134.
  - Check — Trace the wire from the source to X. Only the mesh lesson has a component on that wire.
- **Corrected.** The drawing and caption show six loops to two. [`Illustration.jsx:144`](../src/courses/electrical-engineering-fundamentals/Illustration.jsx#L144) · [`Illustration.jsx:259`](../src/courses/electrical-engineering-fundamentals/Illustration.jsx#L259)
  - Before — `Illustration.jsx:144–145` draws four versus three loops. Counting them in the 12 V example predicts 9 V instead of 4 V. Match the example or explicitly mark symbolic windings.
  - Check — Count the arcs and apply 12 × 2/6 = 4 V.
- **Corrected.** Kept the exact 4 Hz example and distinguished the lab frequencies in the model note. [`content/advanced.js:110`](../src/courses/electrical-engineering-fundamentals/content/advanced.js#L110)
  - Before — `advanced.js:109` rounds the corner. `labs/ResponseLabs.jsx:326–328` gives 1/(2π×400×0.0001)=3.97887 Hz. Ratio 12.5 is 49.74 Hz. Mark approximate frequencies. This is rounding, not a filter error.
  - Check — Ratios 0.5 and 12.5 display 1.99 Hz and 49.74 Hz.
- **Corrected.** Converted angle to a fraction of a cycle and qualified the high-frequency slope. [`labs/ResponseLabs.jsx:233`](../src/courses/electrical-engineering-fundamentals/labs/ResponseLabs.jsx#L233) · [`labs/ResponseLabs.jsx:357`](../src/courses/electrical-engineering-fundamentals/labs/ResponseLabs.jsx#L357)
  - Before — `labs/ResponseLabs.jsx:233,357`. The phasor takeaway equates an angle with a time. At 50 Hz, 90° corresponds to (90/360)/50=0.005 s. Say “The angle gives the fraction of a cycle between peaks.” The RC takeaway gives exactly 20 dB loss for every decade above the corner. At ratios 1 and 10 the readings are −3.0103 and −20.0432 dB, a difference of 17.03 dB. Say “Far above the corner the fall approaches 20 dB per tenfold rise.”
  - Check — A quarter of 20 ms gives 5 ms. The first decade above the corner loses about 17 dB.
- Scoring. No incorrect key established in the review. Leave all scored content in place.

## Sequence and shared parts

Start with a return wire, define conventional direction before electron drift, and reuse the same reference in 4–8. Insert “A rate is the slope of a trace” before 10. Compare one storage element before two. At 13 draw a quarter turn before complex notation and at 17 show a negative power interval before reactive power. At 22 put the sensor range alongside the converter span before sampling. Share circuit.jsx symbols, junction dot and crossing rules, voltage polarity, scope axes, clock, phase projection and unclipped numerical readout. Reuse labs/models.js across all modes. Label AC as alternating current, DC as direct current, R as resistance, L as inductance and C as capacitance on entry.

## Public evidence and limits

- 1–21. [NIST base units](https://www.nist.gov/si-redefinition/definitions-si-base-units) confirms the elementary charge 1.602176634×10⁻¹⁹ C. Values here describe ideal circuit exercises, including the 0.7 V diode approximation.
- 22–25. [Analog Devices MT-002](https://www.analog.com/media/en/training-seminars/tutorials/MT-002.pdf) supports frequency folding and input filtering. Logic thresholds, sensor headroom and converter steps are synthetic.
- 26–27. [Texas Instruments SLVA057 §2](https://www.ti.com/lit/an/slva057/slva057.pdf) distinguishes continuous and discontinuous buck operation. No safety ratings, isolation certification, instrument limits or compliance claims checked. All circuits are virtual.

## Drawing and interaction contract

Read with the [course plan](electrical-engineering-fundamentals-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/electrical-engineering-fundamentals/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Electrical quantities

### 1. What is an electric circuit? · `what-is-a-circuit`

Why does a torch go out when one contact lifts?

`introductions.js:10` Distinguish a closed path from a voltage across a gap. “Charge moves round a complete path. A gap interrupts the steady current. Draw conventional current from positive to negative through the lamp. Electrons move the other way in the wires.”

- Keep `what-is-a-circuit` after “A path for moving charge”. Pair closed lamp and lifted contact, assume 5 V and 100 Ω, 50→0 mA. Both wires matter.
- Add `meter-homes` after “Three quantities with different homes”. Series ammeter 50 mA and voltmeter across lamp 5 V, 5×0.05=0.25 W delivered. Meters answer different questions.

### 2. Charge, electric field and voltage · `charge-field-voltage`

Why does a charged comb pull on tiny scraps?

`foundations.js:17` Choose the positive test charge first. “Imagine a tiny positive charge. Its push tells you the field direction.”

- Keep `charge-field-voltage` after “Read the field at a patch”. Parallel plates 4 V, 2 mm, E=4/0.002=2000 V/m. Draw normal and parallel patches. Only crossing field counts.
- Add `volt-work` after “Voltage between two points”. Mark a 1 µC charge crossing 4 V. 4×1=4 µJ transferred. Voltage measures energy per charge.
- Add `flux-skin` after “Connect flux to a closed surface”. Closed cube in uniform field, opposing faces ±2000×0.01=±20 V·m, sum zero. Entry cancels exit.

### 3. Current, resistance and power · `current-resistance-power`

What sets the current through a resistor?

`foundations.js:47` Give current a time interval. “Current counts the charge passing one point each second.”

- Add `wire-count` after “Current counts charge across a surface”. Transverse cut, 10 mC in 2 s=5 mA. Count once at the cut.
- Add `power-sign` after “Power and energy use the same polarity”. Loop with + at entry to 1 kΩ. 5×5=25 mW absorbed and −25 mW supplied. Signs balance.

**Reuse `ohm`** Voltage 0–5 (5 V), resistance 100–2000 (1000 Ω). “Double resistance. Follow the dot and power.” Draw loop and I=V/R line, P=VI. 5→2.5 mA, 25→12.5 mW. Fixed resistance, no heating.

### 4. Series, parallel and loading · `series-parallel`

Why does plugging in a second device lower a reading?

`foundations.js:74` Define parallel using nodes. “Two parts are in parallel when both ends share the same two connection points.”

- Add `node-pair` after “Find shared current and shared voltage”. Rewire two 10 kΩ resistors. Series 20 kΩ versus parallel 10/2=5 kΩ. Trace joined ends.
- Keep `series-parallel` after “A divider is a series calculation”. Label 5 V divider, two 10 kΩ legs, load across lower. 5×5/15=1.667 V loaded. Upper drop grows.

**Reuse `divider`** Supply V 0–5 (5 V), lower B 5–20 (10 kΩ), load L 5–1000 (10 kΩ), open first. “Connect the load and follow the split.” D=B or BL/(B+L). Vout=VD/(10+D), 2.5→1.667 V. Branch currents equal at 0.167 mA each. Ideal wires.

## Linear networks

### 5. How to read a circuit network · `reading-a-circuit-network`

Does bending a wire on a drawing change where it goes?

`introductions.js:26` Distinguish a node from a corner. “A node includes every point joined by ideal wire.”

- Add `wire-redraw` after “One wire can have many bends”. Draw straight and folded 6 V rail with three taps. 6−6=0 V between taps. Same node.
- Add `walk-loops` after “Two ways to follow the drawing”. Parallel branch sketch, 3 branches between 2 nodes give 3−2+1=2 independent loops. Trace returns.

### 6. Current balance and loop voltage · `kirchhoff`

Where does the current go at a fork?

`foundations.js:105` Explain the lumped approximation. “Treat each wire as having one voltage along its length.”

- Replace `kirchhoff` after “Kirchhoff’s current law”. Direct 6 V across 1 and 2 kΩ, 6+3=9 mA in. No series resistor.
- Add `voltage-walk` after “Kirchhoff’s voltage law”. Step plot around either path 0+6−6=0 V. Both return to reference.

**Add lab** Second branch 1–6 (2 kΩ). “Set 3 kΩ. Does the first current change?” Rescale fork arrows 6+6/R gives 9→8 mA, first 6. Stiff 6 V source.

### 7. Solve with node or mesh equations · `nodal-mesh`

How can two calculations check the same junction?

`foundations.js:130` Identify the smallest loop. “A mesh is one window in a flat drawing of the circuit.”

- Add `node-solve` after “Node voltage is measured from a chosen reference”. 6 V through 1 kΩ to two parallel 2 kΩ. X=6×1/(1+1)=3 V. Mark common zero.
- Keep `nodal-mesh` after “A mesh is a loop with no smaller loop inside it”. Clockwise 3 and 1.5 mA meshes. Shared branch 3−1.5=1.5 mA down. Directions oppose.

### 8. Superposition and source equivalents · `source-equivalents`

Can a complicated supply look like one battery and a resistor?

`foundations.js:154` Locate the port. “A port is the pair of terminals where the load connects.”

- Keep `source-equivalents` after “Use the port’s voltage and current behaviour”. Draw 2.5 V series 5 kΩ and 2.5/5=0.5 mA parallel 5 kΩ. Same open voltage.
- Add `port-line` after “Determine equivalent resistance”. Plot terminal V against mA through (0,2.5),(0.5,0). Slope −5 kΩ sets droop.

**Reuse `divider`** Divider controls as 4, open. “Connect 10 kΩ then 20 kΩ. Check against the port line.” Overlay V=2.5−5I at defaults, I=V/L in mA. 1.667→2 V for 10→20. Linear direct current only.

## Energy storage and switching

### 9. Why a circuit can remember · `why-a-circuit-remembers`

Why does a light fade after switching off?

`introductions.js:41` Explain separation without net charge. “The plates hold equal amounts of opposite charge.”

- Add `plate-charge` after “Separation stores electrical energy”. Show +500 and −500 µC on 100 µF at 5 V. Sum zero despite separation.
- Add `fade-shape` after “Reading the shape of a change”. Decay 5 to 5/e=1.84 V in one time constant, then 0.677 V. Equal intervals remove equal fractions.

### 10. Capacitors and inductors store energy · `capacitors-inductors`

What remains in a coil as the switch moves?

`applied.js:15` Explain the ramp before the derivative. “A ramp rises at a steady rate. Its slope tells how fast voltage changes.”

- Add `plate-energy` after “The capacitor stores energy in an electric field”. Cutaway 100 µF at 5 V. ½×100×25=1250 µJ in field.
- Add `charge-ramp` after “Read current from a charge ramp”. Plot 0→5 V in 10 ms. 100 µF×500 V/s=50 mA. Steeper needs more current.
- Keep `capacitors-inductors` after “The inductor stores energy in a magnetic field”. Pair capacitor with 10 mH winding at 0.2 A. ½×10×0.2²=0.2 mJ in coil. Mark continuous state variables.

### 11. RC and RL switching transients · `rc-rl-transients`

What sets the delay after a button press?

`applied.js:42` Give the exponential a visible time mark. “After one time constant about 37% of the original gap remains.”

- Add `switch-state` after “Start with the state before switching”. Show uncharged 100 µF just connected via 10 kΩ. 5/10000=0.5 mA initially, final zero.
- Add `rise-state` after “One exponential joins the endpoints”. Plot 1 s time constant, 5(1−1/e)=3.16 V at 1 s. Mark remaining 1.84 V.

**Reuse `transients`** RC first, RL and RLC available, R 5–50 (10 Ω), 100 µF and 10 mH. “Double R in each first-order circuit. Which rise slows?” Trace fraction 1−exp(−t/τ), τ=RC 1→2 ms or L/R 1→0.5 ms. Final 5 V or 5/R A. Zero initial energy, lighter resistance than example.

### 12. RLC transients and damping · `rlc-transients`

Why can voltage overshoot its eventual value?

`applied.js:70` Explain why ringing decays. “Energy passes back and forth between the coil and capacitor while the resistor removes some.”

- Add `ring-path` after “Two elements exchange stored energy”. Series loop 10 mH,100 µF. 1/√LC=1000 rad/s. Alternate field emphasis.
- Add `ring-peaks` after “Three responses to a step”. Superpose 10,20,40 Ω traces, threshold 2√(0.01/0.0001)=20 Ω. Only first overshoots.

**Reuse `transients`** 11 in RLC mode, 10 Ω. “Raise to 20 then 40 Ω and compare peaks.” Use seriesRlcStep, LCv″+RCv′+v=5 from rest. ζ=R/20. Overshoot exp(−πζ/√(1−ζ²)) below one else zero. 16.3%,0,0. Ideal step.

## Sinusoidal circuits

### 13. A cycle of alternating voltage · `a-cycle-of-alternating-voltage`

What does a repeating microphone trace tell us?

`introductions.js:56` Require the same direction as well as height. “A cycle finishes when height and direction both repeat.”

- Add `repeat-ticks` after “A trace that comes back to its start”. Sine with rising zeros 20 ms apart, 1/0.02=50 Hz. Falling zero is halfway.
- Add `angle-hand` after “Keeping the angle as well as the height”. Circle and projection at 5/20 turn=90°. Link height to time.

### 14. Sinusoids, RMS and phasors · `ac-phasors`

How do you compare a varying voltage with a battery?

`applied.js:108` Unpack the heating average. “Root mean square means square each reading, average, then take the square root.”

- Add `heat-equivalent` after “Use RMS to compare heating”. Overlay 10 V peak sine squared and mean 100/2=50 V². Equivalent steady 7.07 V.
- Add `phase-arrow` after “A phasor keeps size and relative phase”. Two arrows and traces, delay 5/20×360=90°. Current peaks later.

**Reuse `phasors`** RMS voltage 1–10 (5 V), current 0.1–2 (0.4 A), lag φ ±90 (30°). “Move lag to 90°. Compare peaks.” Project normalised cosθ and cos(θ−φ) on one clock. Separation 1/12→¼ cycle. Sinusoids only.

### 15. Impedance and AC dividers · `impedance`

Why does a capacitor impede slow changes?

`applied.js:136` Explain the imaginary unit geometrically. “j marks a quarter turn in the complex plane.”

- Add `reactance-legs` after “Different components change the size and timing of current”. Draw 100 Ω right and 100 down. √20000=141.4 Ω at −45°. Contributions are perpendicular.
- Add `cap-limit` after “Use limiting cases as checks”. Plot magnitude 1/(2πfC). At 100 µF, 10→100 Hz gives 159→15.9 Ω. Faster means less opposition.

**Reuse `frequency-response`** RC first, r=f/fc 0.1–20 (1), 400 Ω and 100 µF. “Try 0.1 then 10. Follow gain and phase.” Plot H=1/(1+jr), magnitudes 0.995,0.707,0.0995 at 0.1,1,10 and angles −5.71,−45,−84.29°. Unloaded output.

### 16. Resonance and frequency response · `resonance-frequency-response`

Which tone gets through a tuned circuit?

`applied.js:164` Explain what cancels at resonance. “Cancellation here means equal and opposite voltage arrows.”

- Add `cancel-reactance` after “Cancellation at series resonance”. At 1000 rad/s draw +10 and −10 Ω, total 5 Ω real. Frequency 1000/(2π)=159.15 Hz.
- Add `band-edges` after “Choose which frequencies the output keeps”. Mark −3.01 dB intersections about 124.3 and 203.8 Hz. Width 5/(2π×0.01)=79.58 Hz.

**Reuse `frequency-response`** RLC first, ratio r 0.1–5 (1), R 5–40 (5 Ω). “Raise R to 20. Compare peak and width.” Plot R/(R+j10(r−1/r)), peak stays 1, width 79.58→318.31 Hz. Ideal components, resistor output.

## AC power and devices

### 17. Where energy goes during an AC cycle · `energy-through-an-ac-cycle`

Can a reversing current still warm a wire?

`introductions.js:71` Give returned power a sign. “Multiply voltage and current at the same instant.”

- Add `positive-heat` after “Direction can reverse while heating continues”. Paired sample dots +5×0.4 and −5×−0.4 both +2 W. Heating persists.
- Add `return-power` after “Energy can make a return trip”. Shade opposite-sign interval, +5×−0.4=−2 W. Energy returns briefly.

### 18. AC power and three-phase loads · `ac-power`

Why can the same meter readings give different useful power?

`advanced.js:14` Make the phase convention explicit. “Lag tells how far the current peak follows the voltage peak.”

- Add `power-triangle` after “Average power depends on phase difference”. At 5 V and 0.4 A show 2 VA, 2 cos60=1 W and 1.732 var. Only horizontal part averages to work.
- Keep `ac-power` after “Three balanced phases are offset by 120°”. Overlay phases at 0,120,240°. 360/3=120°. Equal peak heights occur at different times.

**Reuse `phasors`** 14 with power visible and 60° lag. “Bring lag to zero. Watch the triangle.” S=VI=2 VA, P=S cosφ rises 1→2 W, Q=S sinφ falls 1.732→0 var. Single sine pair only.

### 19. Induction and ideal transformers · `transformers`

How can a coil supply less voltage but more current?

`advanced.js:44` Explain flux before turns ratios. “Flux measures how much magnetic field passes through a loop.”

- Keep `transformers` after “Changing flux induces voltage”. Draw 6 and 2 turns, dots aligned. 12/(6/2)=4 V secondary. More turns link more flux in total.
- Add `turns-current` after “A higher voltage goes with a lower current”. Secondary 4/4=1 A, primary 1/3 A. 4 W on each side. Current ratio reverses.

**Add lab** Turns ratio a 1–6 (3). “Double the ratio. What happens to the load power?” Redraw windings and arrows Vs=12/a, Is=Vs/4, Ip=Is/a. 4→2 V, 4→1 W. Ideal alternating source, no losses.

### 20. What a semiconductor controls · `what-a-semiconductor-controls`

Why can a tiny control voltage switch a light?

`introductions.js:85` Define a hole without semiconductor shorthand. “A hole is a missing electron that behaves like a moving positive charge.”

- Add `hole-step` after “Changing the supply of charge carriers”. Three sites, two electrons, one vacancy. One hop right shifts vacancy one site left.
- Add `gate-section` after “A boundary and a gate”. Insulated gate over gap. Sketch 0 and 4 mobile carriers in channel, symbolic counts. Field opens path.

### 21. Diodes, transistors and operating points · `diodes-transistors`

Where does extra voltage go when a signal is clipped?

`advanced.js:69` Give forward bias a polarity. “Forward bias puts the anode above the cathode here.”

- Add `diode-clip` after “A junction favours one bias direction”. Source, 1 kΩ and diode to reference. (3.3−0.7)/1=2.6 mA. Resistor takes excess.
- Keep `diodes-transistors` after “A transistor controls a current path”. Compare diode path and insulated gate controls, 40 µA/20 mV=2 mS local slope. Gate voltage changes current.
- Add `bias-slope` after “Small variations require a bias point”. Tangent at operating point, −2 mS×2 kΩ=−4. +10 mV gives −40 mV nearby.

**Add lab** Input 0–3.3 (2 V). “Lower to 0.4 V. When does the diode stop carrying current?” Trace min(Vin,0.7), I=(Vin−Vout)/1 kΩ. 0.7 V,1.3 mA→0.4 V,0. Fixed drop model.

## Instrumentation and supplies

### 22. From a sensor to a reading · `from-sensor-to-reading`

How does a faint sensor voltage become a number?

`introductions.js:100` Connect gain to changes in voltage. “Gain compares the output change with the input change.”

- Add `signal-span` after “Giving a signal a suitable size and shape”. Align 0.10–0.30 and 1–3 V traces. Span 0.20×10=2 V. Gain stretches variation.
- Add `sample-hold` after “From continuous voltage to a stored number”. Dots every 1/80=12.5 ms then held levels. Changes between dots are lost.

### 23. Operational amplifiers and active filters · `op-amps-filters`

Will the amplifier flatten the largest peak?

`advanced.js:95` Trace the feedback connection. “Feedback sends part of the output back for comparison.”

- Keep `op-amps-filters` after “Feedback sets a predictable gain”. Label + input, 90 and 10 kΩ feedback, gain 1+90/10=10. Output 3 V feeds back 0.30 V.
- Add `swing-margin` after “Check signal headroom and response”. Overlay 1–3 V trace under 3.2 V ceiling. 0.2 V remains.

**Reuse `frequency-response`** 15 at r=1, −3.01 dB. “Try 0.5 and 12.5. Which signal survives?” Mark 20 log₁₀(abs H)=−0.97 and −21.97 dB. Exact corner 3.979 Hz, call 4 Hz rounded. Buffered, no clipping.

### 24. Logic levels, gates and state · `digital-logic`

How much noise can a digital input tolerate?

`advanced.js:122` Name the undefined interval. “A receiver can leave a middle range unspecified.”

- Add `logic-bands` after “A logic input reads voltage as zero or one”. Mark thresholds 0.8 and 2.0 V. Gaps to 0.4 and 2.8 are 0.4 and 0.8 V. Low has less room.
- Replace `digital-logic` after “Gates combine Boolean inputs”. Aligned armed 1–5 ms, ready 3–6, AND 3–5. Overlap 5−3=2 ms. Trigger requires both.

### 25. Analogue-to-digital and digital-to-analogue conversion · `adc-dac`

Why might a recorder report the wrong tone?

`advanced.js:147` Distinguish sample times from level steps. “An alias is a different wave that fits the same samples.”

- Add `code-step` after “Sample time and quantise amplitude”. 12-bit staircase, 3.3/4096=0.806 mV per step. Neighbouring inputs can share a code.
- Add `folded-tone` after “Filter before frequencies fold”. Overlay 50 and 30 Hz cosines, dots every 12.5 ms. 80−50=30 Hz gives identical samples.
- Replace `adc-dac` after “A DAC maps codes to electrical levels”. Draw dots, held steps and smooth reconstruction, 2 codes ×0.806=1.61 mV apart. Hold leaves steps.

**Add lab** Sample rate 60–160 (80 Hz). “Raise to 120. Where does the apparent peak go?” Move samples and spectrum marker min over integers k of abs(50−kfs), 30→50 Hz. Ideal cosine, no jitter or filter.

### 26. Power conversion and regulation · `power-conversion`

Where does spare voltage go in a small supply?

`advanced.js:172` Separate voltage headroom from heat loss. “Headroom is the voltage left across the regulator.”

- Add `regulator-loss` after “A linear regulator trades voltage headroom for heat”. Split 5×80=400 mW into 264 delivered and 136 lost. Heat takes the difference.
- Keep `power-conversion` after “A buck converter averages two switch states”. Paired switch positions, highlight catch diode on open interval. Duty 3.3/5=66%. Current keeps flowing.

**Add lab** On fraction 0.2–0.9 (0.66). “Reduce to half. Watch the mean voltage.” Draw rectangular 0/5 V drive with mean 5D=3.3→2.5 V. Ideal continuous conduction only.

### 27. Measurement, grounding and interference · `measurement-emc-safety`

Can the meter itself change the signal?

`advanced.js:195` Treat the reading as a loaded circuit. “Input resistance gives the signal another path for current.”

- Add `probe-load` after “Every instrument becomes part of the circuit”. 0.30 V through 10 kΩ to 1 MΩ. 0.30×1000/1010=0.297 V. Finite load lowers reading.
- Replace `measurement-emc-safety` after “Different ground paths serve different purposes”. Actual two return wires meeting before 0.10 Ω. 20 mA×0.10=2 mV shift. Mark both reference points.

**Reuse `divider`** Divider as 4 with 100 kΩ connected. “Raise the meter to 1000 kΩ. Does it reach open voltage?” Mark 2.5L/(L+5)=2.381→2.488 V. This divider has 5 kΩ source resistance. Excludes return pulses and real equipment safety.
