# Physics for Engineers · visual and language plan

35 lessons. Drawings 15 → 72. Lessons with a lab 8 → 16.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/physics-for-engineers/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** Moved the deck forces to contact and weight to the centre. [`Illustration.jsx:46`](../src/courses/physics-for-engineers/Illustration.jsx#L46)
  - Before — `Illustration.jsx:46–49` puts the upward support at the top and weight at the bottom. Follow the arrow tails from y=63 and 111 against the base at 110. Start support at contact and weight at the centre of mass. The directions and balance are sound.
  - Check — Follow the arrow tails to the base at y = 110 and the centre at y = 86.5.
- **Corrected.** Named the ground as the source of support. [`content/introductions.js:7`](../src/courses/physics-for-engineers/content/introductions.js#L7)
  - Before — `introductions.js:7` leaves the wheels inside a cart boundary while counting their force as external. Isolate the complete cart and wheel forces cancel internally. Draw the ground reaction instead.
  - Check — With wheels included, only the ground acts from outside at that contact.
- **Corrected.** The control now accepts 0.025 m steps. [`labs/MechanicsLabs.jsx:167`](../src/courses/physics-for-engineers/labs/MechanicsLabs.jsx#L167) · [`labs/models.js:3`](../src/courses/physics-for-engineers/labs/models.js#L3)
  - Before — `mechanics.js:109` and `labs/MechanicsLabs.jsx:167` disagree on available precision. 1.225/0.05=24.5 steps. Neither adjacent position reproduces the half-second flight. Halve the step.
  - Check — The 49th step reaches 1.225 m and the flight lasts 0.50 s over 2.00 m.
- **Corrected.** Distinguished velocity from speed, removed the angle qualifier and explained the damping threshold. [`labs/MechanicsLabs.jsx:175`](../src/courses/physics-for-engineers/labs/MechanicsLabs.jsx#L175) · [`labs/MechanicsLabs.jsx:401`](../src/courses/physics-for-engineers/labs/MechanicsLabs.jsx#L401)
  - Before — `labs/MechanicsLabs.jsx:175,401`. A horizontal launch from height starts with vertical velocity zero. After 0.1 s velocity is −0.98 m/s and vertical speed has **increased** to 0.98 m/s. Say “Upward velocity falls by 9.8 m/s each second.” At release height 3 m and speed 1 m/s the best angle is atan(1/√(1+2×9.8×3))≈7.38°, so remove “a little” below 45°. For the oscillator at matched frequencies and damping ratio 1 the gain is 1/2. Explain that amplification depends on damping. Above 1/√2 the largest displacement gain occurs at zero drive frequency.
  - Check — The low-speed case shows 7.4°. At matched 5 Hz and damping ratio 1 the gain is 0.50 and the maximum is static.
- **Corrected.** Both power and resistance now enter the final rise. [`labs/TransportLabs.jsx:329`](../src/courses/physics-for-engineers/labs/TransportLabs.jsx#L329)
  - Before — `labs/TransportLabs.jsx:329` credits resistance alone for final temperature. Holding R=2 K/W and doubling power from 5 to 10 W changes the final rise from 10 to 20 K. Say “Power times thermal resistance sets the final rise. Resistance times heat capacity sets the time scale.”
  - Check — At 2 K/W the 5 and 10 W settings give 10 and 20 K.
- **Corrected.** Separated spreading from extra path loss. [`labs/AcousticsLab.jsx:84`](../src/courses/physics-for-engineers/labs/AcousticsLab.jsx#L84)
  - Before — `labs/AcousticsLab.jsx:84`. At 0.5 dB/m and 4→8 m the total loss is 6.02+2=8.02 dB. Attribute 6 dB per doubling to spreading alone.
  - Check — At 8 m the spreading and total changes are −6.02 and −8.02 dB.
- Scored items separately. No wrong key established. No independent certification of all assessment distractors.

## Sequence and shared parts

Use depth as a question at 1. Wait until 14 to derive pressure. At 3 read the area of a rectangle before the trapezium and the integral. At 12 distinguish cycles per second from radians per second with one turn = 2π radians. At 19 introduce equilibrium before ideal gas ratios. At 26 distinguish a moving pattern from local motion before phase. At 34 compare one hand step before convergence. Share probe and gauge, signed arrow, force polygon, cart, duct section, piston, temperature trace, wave sampler and limit plot. Keep the pure models in labs/models.js.

## Evidence and assumptions

- 1–12, 18–25 and 30–31. [NIST base units](https://www.nist.gov/si-redefinition/definitions-si-base-units) confirms seven units and exact c=299792458 m/s, h=6.62607015×10⁻³⁴ J·s and e=1.602176634×10⁻¹⁹ C. Use rounded constants only in displayed working.
- 13–17 and 35. [NASA Bernoulli derivation](https://www.grc.nasa.gov/www/k-12/airplane/bern.html) supports the steady lossless comparison at equal height. Include gravity separately for a rise. Use g=9.8 m/s² throughout.
- 1–35. Treat numerical loads, coefficients, water density 1000 kg/m³, sound speed 340 m/s, conductivity, vapour pressure and gates as example inputs. No site measurements, material certificates, actual loss factors or approval criteria confirmed.

## Drawing and interaction contract

Read with the [course plan](physics-for-engineers-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/physics-for-engineers/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Measurement and motion

### 1. From a reading to a physical model · `measure-and-model`

Can the pump still draw water after a storm?

`mechanics.js:13` Define the probe reading. “Pressure tells us how hard the water pushes on each square metre.”

- Keep `measure-and-model` after “What the instrument sees”. Bank section, probe at 0, surface at 0.80 m, intake at 0.50 m. Cover is 0.80−0.50=0.30 m.
- Add `gauge-zero` after “What counts as evidence”. Two rulers, bank zero 0.20 m higher. 0.60+0.20=0.80 m. Compare from the same zero.

### 2. SI units, scale and dimensions · `units-and-dimensions`

How hard does water push on a small inspection cover?

`mechanics.js:42` Separate dimensions from unit names. “Dimensions tell us what kind of quantity we have. Both edges are lengths.”

- Add `plate-grid` after “Measure in a consistent system”. Hatch with 10 mm grid, 4×6=24 cm². Each square changes units twice.
- Add `plate-thrust` after “Check dimensions before calculating”. Side view with even arrows, 12000×0.0024=28.8 N normal to face. Pressure acts over the whole area.

### 3. Vectors and motion · `vectors-and-kinematics`

A winch slows as a bucket nears the top. Is it still rising?

`mechanics.js:69` Bridge from an average to dx/dt. “Zoom in on the graph. The slope over a very short time tells you the velocity now.”

- Keep `vectors-and-kinematics` after “Components inherit the frame”. Draw 3 right and 4 up in m/s, diagonal √(9+16)=5 at 53.1°. Components share a start time.
- Add `hoist-area` after “Use a slope or an area”. Shade velocity trapezium 0.6→0.2 m/s over 2 s. Slope −0.2 m/s², area 0.4×2=0.8 m upwards.

### 4. Model a short free-flight trajectory · `projectile-trajectories`

Drop one marker and throw another sideways. Which hits first?

`mechanics.js:101` Explain the falling-branch root. “Choose the time when the marker is coming down to ground level.”

- Add `paired-drop` after “Two motions with one clock”. Superpose tracks with dots at 0, 0.25 and 0.50 s. Falls 4.9t²=0, 0.306, 1.225 m agree.
- Add `impact-vector` after “Choose the physical event”. At x=4×0.5=2 m draw velocity legs +4 and −4.9 m/s. The landing direction slopes down.

**Reuse `trajectory`** Speed 0–16 (10 m/s), angle 0–90 (45°), height 0–3 (1.2 m), step 0.025. Trace x=vt cosθ, y=h+vt sinθ−4.9t² to descending zero. Default peak 1.2+50/19.6=3.751 m. “Set 4 m/s and 1.225 m. Compare 0° and 90° landing marks.” Ranges 2 and 0 m. No drag or slope.

## Forces and balances

### 5. What changes a moving object? · `forces-and-balances-introduction`

Where do you push a loaded trolley?

`introductions.js:7` Clarify the system boundary. “Include the wheels in the trolley. The ground pushes up on them.”

- Add `cart-contact` after “Draw a boundary around the object”. Isolate 10 kg, floor and weight 10×9.8=98 N opposite. Support cancels weight.
- Add `push-interval` after “Choose what to track”. Plot 30 N for 2 s. Area 60 N·s measures the push over time.

### 6. Newton’s laws, free-body diagrams and friction · `forces-and-friction`

A rope tightens before a box starts sliding. Why?

`mechanics.js:138` Distinguish actual friction from its limit. “Static friction can match a small pull. Its largest possible value is a limit.”

- Replace `forces-and-friction` after “Isolate one object”. At crate base draw support and friction, weight at centre and rope pull. 98−98=0 N vertically and 30−30=0 horizontally.
- Add `breakaway` after “Static friction adjusts up to a limit”. Plot friction against pull from rest. Closed dot at 49 N, open at 0.75×49=36.75 N. Motion changes the rule.

**Reuse `forces`** Mass 2–30 (10 kg), pull 0–200 (35 N), coefficient 0–0.8 (0.5). Mark limit B=9.8mμ, friction equals F for F≤B else 0.75B. Show matching arrows at 35. “Try 49 then 60 N. When does the box move?” a=(F−friction)/m gives 0 then 2.325 m/s². Fresh horizontal trial each time.

### 7. Work, energy and power · `work-energy-power`

Why does a faster hoist need a bigger motor?

`mechanics.js:156` Explain a force component before the dot product. “Only the part of a pull along the movement counts towards work.”

- Add `lift-height` after “Force along motion does work”. Dimension 15 kg bucket rising 2 m. 147×2=294 J gained at unchanged speed.
- Add `lift-rate` after “Power is a rate”. Equal area power strips 294/4=73.5 W and 294/2=147 W. Half the time doubles power.

**Add lab** Lift time 2–8 (4 s), efficiency 50–100 (75%). “Halve the lift time and compare input with useful power.” Split input bar 294/(tη), η as fraction, into output 294/t and waste. 98=73.5+24.5 W becomes 196=147+49 W. Average only, no start surge.

### 8. Momentum, impulse and collisions · `impulse-and-collisions`

Why does one trolley stop when it bumps another?

`mechanics.js:197` Translate the speed ratio into a gap closing. “Restitution compares how fast the gap opens afterwards with how fast it closed before.”

- Keep `impulse-and-collisions` after “Track the two-cart system”. Equal 2 kg carts, arrows 3,0 then 0,3 m/s. 2×3=6 kg·m/s changes hands.
- Add `unequal-carts` after “Use restitution to connect the outgoing speeds”. Draw 4 kg target leaving at 1.5 m/s. 4×1.5=6 kg·m/s but energy halves from 9 to 4.5 J.

**Reuse `collisions`** Target m 0.5–8 (2 kg), speed u 0.5–5 (3 m/s), restitution e 0–1 (0.6). Show signed cart arrows v=(2−me)u/(2+m), w=v+eu. Default 0.6,2.4 m/s. “Set 4 kg and 0.5. Which cart stops?” 0,1.5. Isolated straight impact, target at rest.

## Rotation and vibration

### 9. From pushing to turning and vibrating · `rotation-and-vibration-introduction`

Why put a handle far from a hinge?

`introductions.js:17` Give energy loss a name. “Damping takes energy out of each swing.”

- Add `door-sweep` after “Where a load acts matters”. Plan view, 10 N square to door at 0.1 and 0.8 m gives 1 and 8 N·m. Same pull turns harder farther out.
- Add `mount-decay` after “A mount can store and lose energy”. Mark successive peaks 8→4→2 mm on spring trace. Each swing halves here.

### 10. Torque and rigid-body rotation · `rigid-body-rotation`

Can a short tie hold a long arm still?

`mechanics.js:223` Explain inertia about a chosen axis. “Moment of inertia measures how hard it is to change the spin about this axis.”

- Keep `rigid-body-rotation` after “Torque depends on the lever arm”. Project to vertical load line. 32×1.25=40 N·m clockwise. Use perpendicular distance.
- Add `tie-balance` after “Equilibrium includes force and moment”. Show tie turning back 40/0.4=100 N and pivot reaction. Balance needs more than equal turns.

**Add lab** Tie arm 0.2–1 (0.4 m). “Move the tie to 0.8 m. How does its force change?” Slide vertical line and rescale arrow on common scale F=40/d, 100→50 N. Static, weightless arm.

### 11. Angular momentum and gravity · `angular-momentum-and-gravity`

Why does pulling in your arms speed up a swivel chair?

`mechanics.js:245` Anchor the axis before angular momentum. “Choose a line through the chair as the spin axis.”

- Add `spin-rig` after “Track the chosen axis”. Plan views, masses move in, 0.5×4=0.4×5=2 kg·m²/s. Spin rises.
- Add `radial-torque` after “A central force has zero central torque”. Draw centre and radial pull at two orbital points. Offset 0 m gives F×0=0 torque despite pull.

### 12. Oscillations, damping and resonance · `oscillator-response`

Why does the shelf rattle at one motor speed?

`mechanics.js:284` Give the gain a denominator. “Gain compares the size of the shake with the bend from a steady push.”

- Add `spring-sag` after “A restoring force sets a natural frequency”. Draw mount, 2/2000=0.001 m deflection. Mark rest and displaced faces.
- Add `resonant-bend` after “Driving produces a frequency-dependent response”. Compare 1 mm static with 1 mm × 1/(2×0.1)=5 mm at matched frequency. Motion grows.

**Reuse `oscillator`** Natural frequency 2–8 (5 Hz), drive 0–12 (5 Hz), damping z 0.05–1.2 (0.15). Plot gain 1/hypot(1−r²,2zr), r=drive/natural, lag atan2(2zr,1−r²). “Keep both at 5 Hz and reduce damping to 0.10.” Amplitude ratio 3.33→5 at 90°. Linear steady forcing only.

## Fluids

### 13. How water pushes and flows · `fluids-introduction`

Why does the bottom of a bag of water bulge?

`introductions.js:25` Distinguish depth from a sloping path. “Measure depth straight down from the surface.”

- Add `bag-load` after “Water pushes on surfaces”. Section, horizontal arrows at 0.5 and 1 m, 9.8×depth=4.9 and 9.8 kPa above air. Lower means larger.
- Add `bucket-flow` after “Moving water carries material and energy”. Bucket under spout, 2 L/s × 3 s=6 L. A rate builds a volume.

### 14. Pressure, depth and buoyancy · `pressure-and-buoyancy`

How does a floating bottle stay up?

`transport.js:23` Choose a pressure zero. “An absolute reading includes the air pressing on the river.”

- Keep `pressure-and-buoyancy` after “A water column has weight”. Probe and air taps. (107.8−100)/9.8=0.796 m. Subtract air first.
- Add `float-volume` after “The difference in pressure supports a float”. Hatch 2 L submerged. 1000×0.002×9.8=19.6 N upward balances 2 kg.

**Add lab** Probe depth 0–2 (0.8 m), air 95–105 (100 kPa). “Raise air pressure to 105. Does the depth change?” Move surface and twin needles. Absolute p=air+9.8h rises 107.84→112.84 kPa, excess stays 7.84. Still fresh water only.

### 15. Continuity and Bernoulli’s equation · `continuity-and-bernoulli`

Why does a hose jet speed up at a narrow end?

`transport.js:49` Unpack the fluid assumptions. “A streamline follows the local direction of flow. In this calculation the flow stays steady, density stays constant and we ignore friction.”

- Keep `continuity-and-bernoulli` after “Follow mass through a section”. Dimension 40→20 mm tube. Area ratio (20/40)²=¼, speed 1→4 m/s. Same volume passes.
- Add `head-budget` after “Budget head in real hardware”. Stack pressure costs, 0.5×(16−1)=7.5 kPa plus 0.5×9.8=4.9 kPa rise. Height costs extra.

**Reuse `fluid`** Speed u 0–2 (1 m/s), diameter ratio r 0.5–1.5 (0.75), rise h ±1 (0 m). Draw stream and taps v=u/r², Δp=(u²−v²)/2−9.8h kPa. “Reduce ratio to 0.5. Watch outlet pressure.” 1.778→4 m/s, −1.080→−7.5 kPa. Steady lossless water.

### 16. Viscosity, boundary layers, drag and lift · `viscous-flow-and-loads`

Why is a thin drinking straw hard to draw through?

`transport.js:72` Explain neighbouring layers before shear rate. “Viscosity measures resistance to neighbouring layers sliding past one another.”

- Keep `viscous-flow-and-loads` after “A wall develops a boundary layer”. Stationary wall to outer flow, 0→0.10 m/s over illustrative 1 mm. Mean slope 100/s, steep near wall.
- Add `tube-loss` after “Separate passage loss from external loads”. Pressure line over 3 m at 0.10 m/s. 0.16×750×5=600 Pa, 200 Pa per metre.

### 17. Flow similarity, compressibility and CFD · `flow-similarity-and-cfd`

Will a half-size river model make the right waves?

`transport.js:98` Connect similarity to the competing speed ratios. “A scale model can copy shape yet give the wrong balance of forces.”

- Add `scale-fork` after “Match effects as well as shape”. Dimension 1 and 0.5 m models. Speed factors 1/0.5=2 and √0.5=0.707 disagree.
- Add `mesh-taps` after “Give the numerical model a physical target”. Section grids 4 and 8 across 40 mm. Spacing 10→5 mm. Compare at one fixed tap.

**Add lab** Length fraction s 0.25–1 (0.5). “Shrink to a quarter. Can both speeds match?” Plot speed ratios 1/s and √s. 2 and 0.707 become 4 and 0.5. Same fluid and gravity, no surface tension.

## Thermodynamics

### 18. Follow energy into and out of a system · `thermodynamics-introduction`

What crosses the walls of a closed flask?

`introductions.js:34` Make the accounting boundary explicit. “Draw the boundary around the contents before counting what enters.”

- Add `flask-cut` after “Decide what belongs inside”. Seal and heat arrow, 10 W×5 s=50 J in, mass transfer zero. Energy can cross.
- Add `energy-split` after “The same energy can have different uses”. Draw engine arrows 50−20=30 J rejected for 20 J work. Only part becomes work.

### 19. Thermal states and the ideal gas · `thermal-states-and-ideal-gas`

Why does a sealed box push outwards in sunshine?

`transport.js:131` Explain amount of gas before nRT. “A mole counts a fixed number of particles. Here the count stays the same.”

- Add `kelvin-ruler` after “Use kelvin and absolute pressure”. Align 20 and 40 °C with 293.15 and 313.15 K. Ratio 1.068, far below two.
- Add `sealed-load` after “Name which variables are held fixed”. Show opposing wall arrows 100×313.15/293.15−100=6.82 kPa out. Outside pressure matters.

### 20. The first law and thermodynamic paths · `first-law-and-processes`

Why does an expanding gas cool in an insulated cylinder?

`transport.js:161` Link volume change to work. “The piston sweeps out a little volume with each move.”

- Keep `first-law-and-processes` after “Boundary work is an area”. Shade area under p=100/V with V in litres, 1→2 L. 100 ln2=69.31 J is work.
- Add `cold-piston` after “Insulation changes the path”. Pair equal end volumes. 100/2^(5/3)=31.50 kPa versus 50. Insulation lowers pressure.

**Reuse `gas`** Volume ratio r 1–4 (2), pressure p 50–150 (100 kPa), constant temperature first or reversible insulated. “Switch paths at twice the volume. Compare the shaded area and thermometer.” From 1 L, T=293.15 K, W=p ln r=69.31 J or T=293.15r^(−2/3)=184.67 K, W=1.5p(1−T/293.15)=55.51 J. Curves as above. Ideal monatomic gas.

### 21. Entropy, engines and heat pumps · `entropy-and-machines`

Why is the back of a fridge warm?

`transport.js:183` Give a reservoir a physical meaning. “Imagine two large bodies that barely change temperature as heat passes between them.”

- Add `entropy-pair` after “Energy balances give direction only with entropy”. Heat arrow 58 J from 310 to 290 K. 58/290−58/310=0.0129 J/K gained overall.
- Add `fridge-work` after “Cooling moves heat using work”. Reverse arrow using work. 58/(290/20)=4 W minimum in, 62 W out. Work also heats the room.

**Add lab** Hot side 300–330 (310 K). “Raise it to 330 K. What happens to the shortest possible work arrow?” W=58(Th−290)/290, 4→8 W. Draw rejection 62→66 W. Reversible bound only.

## Heat transfer

### 22. Where does the heat go? · `heat-transfer-introduction`

Why does a metal lid feel warm before its handle?

`introductions.js:43` Introduce the heat path. “A heat path is a route from a warmer place to a cooler one.”

- Add `lid-fork` after “Find the paths between temperatures”. Cut through lid and handle, arrows 8+2=10 W. Parallel routes share heat flow.
- Add `warm-delay` after “A temperature can take time to settle”. Plot excess 0→10→15 K at 0,1,2 equal intervals towards 20 K. Remaining gap halves.

### 23. Conduction, convection and radiation · `heat-paths-and-resistance`

Does a bolt let heat bypass insulation?

`transport.js:217` Explain the reference temperature in convection. “Bulk temperature means the air temperature away from the wall.”

- Add `wall-section` after “A wall conducts down a temperature gradient”. Mark 20 mm foam and 0.5 m² face. 0.02/(0.04×0.5)=1 K/W. Thickness impedes heat.
- Keep `heat-paths-and-resistance` after “Series and parallel paths”. Series wall and air 1+0.2=1.2 K/W, 12/1.2=10 W. Parallel fastener of 6 K/W adds 2 W.

### 24. Thermal transients and the lumped model · `thermal-transients`

How long before a sealed sensor gets hot?

`transport.js:250` Give the uniform-temperature assumption first. “A single temperature works only if heat spreads quickly inside.”

- Add `heat-store` after “Thermal mass delays the response”. Insulated node, initial 10/300=0.0333 K/s. Initially all input heats it.
- Add `rise-clock` after “Read the target and time constant separately”. Mark tangent and plateau at 20+10×2=40 °C. At 600 s rise is 63.2% of gap.

**Reuse `heat`** Power P 0–15 (10 W), R 0.5–3 (2 K/W), C 100–1000 (300 J/K), t 0–60 (10 min). “Double capacity. Watch the ten-minute cursor.” Rise PR(1−exp(−60t/(RC))) gives 12.64→7.87 K, or 32.64→27.87 °C at 20 °C ambient. Uniform body, constant room.

### 25. Exchanger duty and outlet temperatures · `heat-exchangers`

How much can a cool stream chill a warm sample?

`transport.js:269` Distinguish heat capacity from capacity rate. “Capacity rate tells how many watts change this stream by one degree.”

- Keep `heat-exchangers` after “Use both fluid balances”. Counterflow pipes 40→25 °C and 15→22.5 °C opposite. 40×15=80×7.5=600 W transferred.
- Add `duty-ceiling` after “The smaller capacity rate sets a bound”. Mark 40×25=1000 W ceiling and 600/1000=60% reached. Smaller rate limits duty.

## Wave physics

### 26. How a disturbance travels · `wave-physics-introduction`

Does a cork travel with a passing ripple?

`introductions.js:52` Separate travel from local motion. “Follow one cork, then follow the high point of the ripple.”

- Add `cork-track` after “A change moves across the medium”. Two snapshots 1 s apart, crest moves 0.6×1=0.6 m. Cork bobs locally in this sketch.
- Add `pulse-meet` after “Two disturbances can meet”. Overlap signed pulses +2 and −1 cm, resulting +1 cm. Heights add.

### 27. Travelling waves and phase · `waves-and-phase`

Why do two floats rise at different times?

`waves-and-evidence.js:24` Define phase before angles. “Phase says where you are in a repeating cycle.”

- Add `wave-scales` after “A travelling pattern needs two scales”. Pair spatial and time plots, 1.2 m and 1/0.5=2 s. Crest speed 0.6 m/s.
- Keep `waves-and-phase` after “Follow one phase”. Shift by 0.30 m in 0.5 s. Probe gap 0.30/1.2×360=90°. Same cycle, different stage.

### 28. Superposition, diffraction and standing modes · `interference-and-modes`

Why does closing a pipe change its note?

`waves-and-evidence.js:51` Specify what stays still at a pressure node. “A pressure node is a place where the pressure change stays zero.”

- Add `signed-sum` after “Add the signed disturbances”. Overlay equal 2 Pa waves at 0 and 180°. Peaks 2+2=4 or 2−2=0 Pa. Timing matters.
- Keep `interference-and-modes` after “The ends select modes”. Draw pressure nodes at both ends and extra centre node for mode two, 340/1.7=200 and 400 Hz. Shorter waves fit too.

**Add lab** Length 0.425–1.7 (0.85 m), both ends open first or one closed. “Close one end. Which frequencies survive?” Plot first two pressure shapes at n×340/(2L) or (2n−1)340/(4L), n=1,2. 200,400→100,300 Hz. No end correction.

### 29. Acoustics, Doppler shift and attenuation · `acoustic-measurements`

Why does a passing bell get quieter and change pitch?

`waves-and-evidence.js:76` Explain the decibel scale before subtracting levels. “A decibel describes a ratio on a logarithmic scale.”

- Add `sound-shell` after “Separate spreading and excess loss”. Rings at 4 and 8 m. Area ×4, intensity ÷4, 10 log₁₀(¼)=−6.02 dB. Energy spreads.
- Add `crest-gap` after “Motion changes spacing between crests”. At 500 Hz draw fronts 340/500=0.68 m apart and (340−20)/500=0.64 ahead. Approach crowds crests.

**Reuse `acoustics`** Distance d 4–20 (8 m), loss b 0–0.5 (0.10 dB/m), approach u ±25 (0 m/s). “Set speed to 20. Which reading changes?” Level −20 log₁₀(d/4)−b(d−4)=−6.42 dB both, pitch 170000/(340−u) rises 500→531.25 Hz. Independent effects, no reflections.

### 30. Electromagnetic fields, light and optics · `fields-light-and-optics`

Why does a straw look bent in a glass?

`waves-and-evidence.js:107` Define the normal before Snell’s law. “The normal is an imaginary line square to the surface.”

- Add `field-pull` after “Fields describe forces in space”. Draw force on 2 μC in 3 N/C field, 2×3=6 μN along field. Reverse charge reverses arrow.
- Keep `fields-light-and-optics` after “Rays bend at a boundary”. Parallel slab, normal arcs 45°, asin(0.707/1.5)=28.1°, 45°. Emerging ray is offset.
- Add `lens-cross` after “A lens forms an image under a different approximation”. Draw parallel and central rays from object 30 cm away, focal length 10 cm. 1/(1/10−1/30)=15 cm. Image inverts.

### 31. When classical physics needs an extension · `modern-physics-limits`

Can a brighter red lamp change the energy of one photon?

`waves-and-evidence.js:130` Introduce a quantum before h. “A photon is one packet of light energy.”

- Add `red-packet` after “Light deposits energy in quanta”. Wavelength ruler at 650 nm, hc/λ=3.06×10⁻¹⁹ J=1.91 eV. Two packets give 3.82 eV total.
- Add `clock-ratio` after “Relativity changes time when speeds are large”. Plot moving clock interval factor at rest and 0.6c, 1/√(1−0.36)=1.25. Large speeds matter.

## Engineering evidence

### 32. What would support a design claim? · `engineering-evidence-introduction`

Can you check a tank meter with a bucket?

`introductions.js:61` Anchor the balance to one interval. “Count everything entering and leaving during the same time.”

- Add `tank-timed` after “Account for what crosses the boundary”. Inlet 2 and outlet 1.5 L/s for 10 s. Level rise represents 5 L.
- Add `bucket-check` after “Compare against an independent observation”. Mark collected 14 L versus 1.5×10=15 L. Investigate the 1 L gap.

### 33. Conservation, constitutive laws and closure · `balance-and-closure`

Can a flow balance predict tomorrow’s water level?

`waves-and-evidence.js:167` Translate constitutive relation into a missing rule. “Closure supplies a missing rule, such as how an outlet responds to depth.”

- Keep `balance-and-closure` after “Draw the accounting boundary”. Tank with two feeds, 0.12+0.08−0.15=0.05 kg/s stored. The level rises.
- Add `start-level` after “Choose boundary and initial conditions”. Straight volume traces from 2 and 5 L, adding 0.05×60=3 L. Initial level still matters.

### 34. Simulation checks and measurement uncertainty · `verify-and-measure`

Why do two cooling forecasts disagree?

`waves-and-evidence.js:189` Give the Euler step a geometric meaning. “Euler’s method keeps the starting slope for a whole step.”

- Add `step-chords` after “Check a solver against a result you know”. Plot exact excess 10/e=3.68 K at 600 s against steps 0 and 10×0.5²=2.5 K. Smaller steps help.
- Add `spread-bars` after “Build an uncertainty budget”. Independent standard uncertainties 0.3 and 0.4 K give √(0.09+0.16)=0.5 K. Draw perpendicular legs and resultant.

**Add lab** Step count n 1,2,4,8 (2). “Try four steps. Compare the end dots.” Redraw chords to 10(1−1/n)^n, 2.50→3.164 K. Constant 600 s time scale, no measurement noise.

### 35. Screen Cedar Research Station design options · `station-design-review`

Which station housing deserves a field trial?

`waves-and-evidence.js:218` Unpack the operating point before the input list. “An operating point fixes all the conditions for one comparison.”

- Add `mast-pair` after “Use one stated operating point”. Shade areas A and B. 0.5×1.2×20²×1.2×area×1 gives 69.12 and 51.84 N·m across 60.
- Add `case-temperature` after “Apply a thermal and pressure screen”. Draw plateaux and 20 min points 30+10R(1−exp(−4/R))=47.29 and 41.57 °C. Only B clears 43.
- Add `vapour-gap` after “Carry margins to the decision”. Stack from 35 kPa, subtract 4.9+3+0.5(v²−1)+2.3 for v=4,2.56. Margins 17.30 and 22.02 kPa straddle 20.

**Add lab** A first or B. “Switch to B. Does every marker cross to the allowed side?” Reuse three calculations with v=(40/D)² and differential 100(T−30)/303.15=5.70→3.82 kPa against 4.5. Four aligned limit plots, four misses→none. Fixed duty, no solar load or field uncertainty.
