# Fluid Dynamics & Computational Fluid Dynamics · visual and language plan

32 lessons. Drawings 9 → 68. Lessons with a lab 11 → 16.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/fluid-dynamics-computational-fluid-dynamics/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** Explained zero, partial and full shifts, overshoot and instability. [`labs/TransportLab.jsx:132`](../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/TransportLab.jsx#L132)
  - Before — `labs/TransportLab.jsx:133` says upwind never overshoots. In `labs/transport-model.js:37–42` one step at C=1.2 takes a 0 cell behind a 1 upstream value to 1.2, and the opposite edge to −0.2. Say “Upwind stays between neighbouring values for 0≤C≤1. Exactly at one the pulse shifts by a whole cell.” At C=1 Lax–Wendroff also shifts exactly. At zero no scheme advances physical time.
  - Check — One step at 1.2 produces −0.2 and 1.2. Check zero elapsed time at C = 0 and a one-cell shift at C = 1.
- **Corrected.** The model gives no next step after rejection. Playback and stepping honour that stop and Previous returns to the last completed step. [`labs/transport-model.js:57`](../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/transport-model.js#L57) · [`labs/TransportLab.jsx:59`](../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/TransportLab.jsx#L59) · [`labs/TransportLab.jsx:101`](../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/TransportLab.jsx#L101)
  - Before — `labs/TransportLab.jsx:60–69,102–104` advances requested steps after the numerical trace stops. Running transportPulse with 40 cells, C=1.2 and 40 requests gives first rejected steps 19,26,35 for Lax–Wendroff, centred and upwind. Playback checks only 40. Pause on the first rejected step and retain the last valid state and time.
  - Check — After the three rejected steps, completed times stay at 2.16, 3.00 and 4.08 s respectively. Reset returns to step zero.
- **Corrected.** Replaced the universal cut-off with the density change and a question about error tolerance. [`labs/WallLayerLab.jsx:176`](../src/courses/fluid-dynamics-computational-fluid-dynamics/labs/WallLayerLab.jsx#L176)
  - Before — `labs/WallLayerLab.jsx:176` makes the Mach 0.3 rule mandatory. The model gives (1+0.2×0.30²)^2.5−1=4.56% density rise on bringing the flow to rest. A 1% budget and a 10% budget give different decisions. Ask for the permitted error and conditions instead of prescribing a universal switch.
  - Check — The stagnation density ratio at Mach 0.30 is about 1.046.
- Scoring. No wrong key established. `assessments.js:72` correctly limits averaging to the open interval.

## Sequence and shared models

Start with two taps. Use a parcel moving between them before the chain rule at 4. At 7 separate net force on water from wall reaction. At 14 teach a gradient with three near-wall arrows before vorticity. At 18 solve one row before naming the three methods. Separate a physical step from a solver iteration before 24. At 30 offer the arithmetic alongside code for readers without Python. Share section, tap, wall-normal ruler, matched profile axes, cell strip and error band. Keep flow-models.js, discrete-models.js and transport-model.js.

- Pipe 10–12. Mean U 0.01–0.8 (0.02 m/s), diameter 5–20 (10 mm), relative roughness e 0–0.01 (0.001). Use D in metres, Re=10⁶UD. Below 2300 use u=2U(1−(r/R)²), Darcy f=64/Re. Above 4000 use f=[−1.8 log₁₀((e/3.7)^1.11+6.9/Re)]^(−2). Hide the parabola outside laminar and withhold loss throughout closed transition band. Plot Δp=f(3/D)500U² Pa and tap line. Steady developed water only.
- Gap 20,28. Solve −u″=π²sin(πy) on [0,1] m with zero ends. For n=4 (start),8,16,32 and h=1/n use rows −1,2,−1. Difference right side h² times source, linear element h times hat-weighted integral, volume h times cell integral with first and last diagonal 3 at cell centres. Connect to walls, sample 256 equal-bin midpoints for root mean square error against sine. Manufactured steady case only. At 28 default to differences, allow volumes and elements, plot all grids. Separate pressure sequences in Pa systematic (10.4,10.1,10.025) first, equal (10.1 each), reversing (10.4,10,10.1). Benchmark 9.8–10.5 (10.2). For positive converging difference ratio, order p=log₂((a−b)/(b−c)), allowance 1.25 abs(b−c)/(2^p−1). Add absolute fine discrepancy and 0.15 Pa, compare to 0.20. No measured data.
- Tracer 24–25. Cells 20,40 (start),80 covering periodic 4 m. Pulse 1 kg/m³ over 0.8–1.6 m, unit section and speed. C 0–1.2 (0.5), steps 0–40 (20), Δt=4C/n seconds. Upwind first q+C(left−q), centred q−C(right−left)/2, Lax–Wendroff adds C²(right−2q+left)/2 to centred. Link cell heights and exact translated overlap divided by width. Stop before magnitude exceeds 10000. No physical diffusion.

## Public evidence and limits

- 1–16,30. [SimScale Table 4](https://www.simscale.com/docs/validation-cases/hagen-poiseuille-flow/) reports 31.86 Pa fine grid. [NASA flat plate study](https://www.grc.nasa.gov/www/wind/valid/fplam/fplam01/fplam01.html) confirms Mach 0.1. At 1 ft the [WIND result](https://www.grc.nasa.gov/www/wind/valid/fplam/fplam01/cf.d) is 0.00153 against the [Blasius table](https://www.grc.nasa.gov/www/wind/valid/fplam/cf.blasius) at 0.00149. Difference 0.00004/0.00149=2.68%. Could not independently confirm the [Gregory data file](https://tmbwg.github.io/turbmodels/NACA0012_validation/CP_Gregory_expdata.dat) values. Leave those points labelled as transcriptions pending file checks.
- 17–32. [NASA isentropic relations](https://www.grc.nasa.gov/www/k-12/airplane/isentrop.html) supports gas ratios. [NASA grid convergence](https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html) recommends 1.25 for three or more grids. Pipe transition thresholds are teaching switches. Nominal properties, hardware costs, tolerances and observations are inputs. No solver runs or independent turbulence validation.

## Drawing and interaction contract

Read with the [course plan](fluid-dynamics-computational-fluid-dynamics-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/fluid-dynamics-computational-fluid-dynamics/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Read a flow

### 1. What can you learn from moving water? · `flow-case-briefing`

Why do two taps on the same pipe disagree?

`foundations.js:12` Define a pressure tap. “A tap here is a small opening used to read pressure.”

- Replace `flow-case-briefing` after “A reading has a place and a time”. Mark taps A and B 3 m apart and simultaneous readings 30 and 10.8 Pa gauge. Drop 19.2 Pa needs both locations.
- Add `reading-origin` after “Keep the origin of the evidence”. Overlay 19.2 calculated and 20 measured Pa on one scale. Gap 0.8 Pa. Label origins.

### 2. Density, viscosity and pressure in water · `water-as-a-continuum`

Why does syrup pour more slowly than water?

`foundations.js:26` Explain the averaging scale. “Average over a patch big enough to contain many molecules.”

- Add `patch-zoom` after “Average over many molecules”. Magnify a 1 mm square inside 10 mm square. Area ratio 1/100. One local value represents many particles.
- Add `shear-layer` after “Density and viscosity play different roles”. Plates 1 mm apart, speed difference 0.05 m/s. 0.001×50=0.05 Pa shear. Viscosity links slope and stress.

### 3. Streamlines, pathlines and streaklines · `describing-flow`

Does a dye trail show where one leaf travelled?

`foundations.js:45` Separate release history from one trajectory. “A streak joins parcels released from the same spot at different times.”

- Add `probe-parcel` after “Watch a place or follow a parcel”. Fixed probe and travelling dot at 1 m/s for 2 s. Dot moves 2 m. Probe stays.
- Add `three-paths` after “Build a field with a changing direction”. At x=1 m align heights 1,0.25,0.75 m from equations below. Three histories differ.

**Reuse `flow-traces`** Time t 0.5–3 (2 s), vertical acceleration a 0–0.75 (0.5 m/s²). “Set a to zero. Which lines coincide?” For horizontal 1 m/s plot instantaneous atx, path ax²/2, streak ax(t−x/2), 0≤x≤t in SI. At x=1 use values above then all zero. Prescribed uniform field.

### 4. Acceleration along a parcel’s path · `material-derivative`

Can water speed up in a steady stream?

`foundations.js:65` Bridge local and following rates. “Steady means unchanged at one place. A parcel can reach a faster place.”

- Add `steady-taps` after “Separate the two rates”. Two stations 1 m apart at 0.6 and 1 m/s. Slope 0.4/s. Neither tap changes.
- Add `parcel-rate` after “Use the chain rule”. Track 0.06 m in first 0.1 s approximately. Gain 0.4×0.06=0.024 m/s. Local acceleration 0.24 m/s².

## Balance mass, force and energy

### 5. Draw a boundary around the pipe bend · `balance-case-briefing`

What crosses an imaginary sleeve around a pipe bend?

`foundations.js:83` Define the region before flux. “A control volume is the region whose contents you count.”

- Keep `balance-case-briefing` after “Choose a control volume”. Outline bend and two cut faces, 0.2 kg/s each. Storage 0.2−0.2=0.
- Add `face-sign` after “Give flux a sign”. Outward normals and velocity arrows. Signed flows −0.2,+0.2 kg/s. Inflow points against normal.

### 6. Conservation of mass and the continuity equation · `mass-and-continuity`

Why does water speed up at a nozzle?

`foundations.js:97` Explain the differential limit. “Shrink the region until you are comparing nearby faces.”

- Add `nozzle-sections` after “Start at the open faces”. 0.002×0.30=0.0006 m³/s through 0.001 m² gives 0.60 m/s. Halving area doubles speed.
- Add `tiny-cell` after “Shrink the region”. Opposed flux arrows 0.60 and 0.58 kg/s, net 0.02 kg/s stored. A local mismatch matters.

**Add lab** Exit area 500–2000 (1000 mm²). “Halve the exit area. Watch arrow length.” v=600/A in these units, 0.60→1.20 m/s. Fixed flow, no leakage or density change.

### 7. Momentum, pressure forces and pump power · `momentum-and-energy`

Why does a hose pull sideways at a bend?

`foundations.js:113` Distinguish speed from velocity change. “Subtract the incoming arrow from the outgoing one.”

- Add `bend-turn` after “Change the velocity vector”. Show vectors (2,0)→(0,2) m/s. 0.2×(−2,2)=(−0.4,0.4) N on fluid. Speed unchanged.
- Add `speed-pressure` after “Use Bernoulli with its conditions”. Equal level ideal pipe 0.3→0.6 m/s. Pressure falls 500(0.36−0.09)=135 Pa. Losses would add.

### 8. From Euler to the Navier–Stokes equations · `euler-and-navier-stokes`

What drags the next layer of water along?

`foundations.js:132` Translate pressure gradient into a push. “A pressure gradient tells how fast pressure changes along a distance.”

- Add `shear-stress` after “Viscous stress is a force per area”. Draw velocity ramp 0→0.05 over 0.001 m, shear 0.001×50=0.05 Pa. Constant shear means equal opposite actions.
- Add `volume-force` after “Balance forces per volume”. Pressure falling 19.2 Pa over 3 m pushes 6.4 N/m³. Equal viscous resistance gives zero acceleration.

## Model an internal flow

### 9. Choose where to measure pipe loss · `pipe-case-briefing`

Where should a pipe pressure comparison start?

`physical-models.js:11` Define developed flow by profile shape. “Developed means the speed profile has stopped changing shape downstream.”

- Keep `pipe-case-briefing` after “Look for a developed span”. Inlet flat then rounded profiles. Overlay two identical curves 3 m apart, centre 2×0.02=0.04 m/s. Choose these taps.
- Add `bore-gauge` after “Record the dimensions that matter”. Pipe cut, bore 10 mm gives radius 5 and area 25π=78.54 mm². Exclude wall thickness.

### 10. Reynolds number and matching flow regimes · `reynolds-and-similarity`

Can a smaller tube copy a large one?

`physical-models.js:24` Name the effects in the ratio. “Reynolds number compares the effects of inertia and viscosity.”

- Add `tube-scale` after “Compare inertia with viscosity”. Pair 10 mm×0.02 and 5 mm×0.04 in SI conversion. Both Re=200. Match speed times bore.
- Add `regime-band` after “Treat transition as a range”. Mark 2300–4000 hatched. At 10 mm, 0.23–0.40 m/s. A single boundary would overpromise.

**Reuse `pipe-profile`** Pipe. “Increase speed to 0.20 then 0.30 m/s.” Re 200→2000→3000. Loss 19.2→192 Pa then withheld. Mark missing segment.

### 11. The Poiseuille profile and pressure loss · `laminar-pipe-reference`

Which water moves fastest inside a tube?

`physical-models.js:44` Set the radial zero. “Radius fraction is distance from the centre divided by the pipe radius.”

- Add `parabolic-cut` after “Use the radial distance from the centre”. At fractions 0,0.5,1 draw 0.04(1−r²)=0.04,0.03,0 m/s. Wall sticks.
- Add `tap-line` after “Turn the slope into a pressure loss”. Straight pressure trace, slope −19.2/3=−6.4 Pa/m. Same profile despite falling pressure.

**Reuse `pipe-profile`** Pipe. “Double the bore at fixed mean speed. Compare centre speed and loss.” 10→20 mm gives 0.04 m/s both, 19.2→4.8 Pa. Flow rate changes.

### 12. Budget straight-pipe and fitting losses · `pipe-loss-budget`

How much pressure does an elbow cost?

`physical-models.js:64` Distinguish friction factor conventions. “Darcy and Fanning use different scales. Check the name before the number.”

- Add `darcy-line` after “Use the Darcy convention”. 10 m pipe, 0.025×200×500=2500 Pa. Draw fourfold scale 0.025/4=0.00625 Fanning.
- Add `fitting-steps` after “Reference a fitting to its own velocity”. Add two steps 0.4×500=200 Pa each, total 2900 Pa. Local drops stack.

**Reuse `pipe-profile`** Pipe. “Set 0.30 then 0.50 m/s. Where is a loss estimate available?” Default 19.2 Pa, then no value, then Re=5000, f=0.03862 and 1448.25 Pa. Straight lab tube excludes example elbows.

## Model an external flow

### 13. Look outside the instrument housing · `external-case-briefing`

Why does dust settle close to a moving air stream?

`physical-models.js:84` Locate the reference flow. “Freestream means the incoming flow away from the surface.”

- Keep `external-case-briefing` after “Record the incoming reference”. Plate with upstream 0.5 m/s arrow and zero at wall. Difference 0.5 m/s. Label reference outside slowed region.
- Add `wake-check` after “Trace what happens near the wall”. Draw section at 0.2 m and enlarged 3.16 mm layer. Ratio 3.16/200=1.58%. Thin region needs detail.

### 14. Boundary layer growth and flow separation · `wall-layers-and-separation`

Why does flow peel away from a curved surface?

`physical-models.js:98` Explain an adverse gradient. “Downstream pressure rise pushes back against the flow.”

- Add `layer-grow` after “Viscosity spreads the wall’s influence”. Mark 5√(νx/U) at 0.05 and 0.20 m. 1.58→3.16 mm. Fourfold distance doubles thickness.
- Keep `wall-layers-and-separation` after “Watch the pressure rise downstream”. Draw three profiles at wall, signed slopes +50,0,−10 per second. Water shear 0.05,0,−0.01 Pa. Backflow starts at wall.

**Reuse `wall-layer`** Plate first. Water ν=10⁻⁶ or air 1.5×10⁻⁵ m²/s, U 0.25–4 (0.5 m/s), x 0.05–0.5 (0.2 m). “Move to 0.05 m. Compare layer widths.” Use thickness above and blasiusSpeed(y/√(νx/U)), 3.16→1.58 mm. Laminar zero pressure gradient, cannot predict separation.

### 15. Pressure distribution, drag and lift · `pressure-drag-and-lift`

Why can a flow model predict no drag on a post?

`physical-models.js:119` Name the reference pressure before the coefficient. “Compare pressure with the undisturbed stream using the same speed scale.”

- Add `pressure-ring` after “Use a common pressure scale”. Circle radius 0.05 m. At 0.5 m/s, ½×1000×0.5²=125 Pa. Mark upstream reference.
- Add `cylinder-flanks` after “Read the ideal cylinder as a reference”. Mirror arrows at ±90°, Cp=1−4=−3. Pressure difference −375 Pa. Front and rear symmetry cancels drag.

**Reuse `cylinder-flow`** U 0.05–0.8 (0.50 m/s), angle 0–360 (90°). “Move to 0° then 180°. Compare both ends.” Link field and Cp=1−4sin²θ, surface speed 2U abs(sinθ). 1 m/s and −3 become zero and +1 at both ends. No circulation, wake or friction.

### 16. Vorticity and circulation in a wake · `vorticity-and-circulation`

Can parallel streams turn a tiny paddle?

`physical-models.js:139` Relate a velocity gradient to turning. “Vorticity measures local turning from differences between nearby speeds.”

- Add `shear-paddle` after “Find rotation from velocity gradients”. At y=0 and 0.2 m draw u=3y=0 and 0.6 m/s. Top travels faster. Rotation clockwise.
- Add `circulation-square` after “Follow a closed path”. Traverse anticlockwise. Top contributes −0.6×0.2=−0.12 m²/s, other edges zero. Sign records direction.

### 17. Mach number and when density can change · `compressibility-and-mach`

When does air compression matter?

`physical-models.js:156` Define stagnation before ratios. “Stagnation means bringing a parcel to rest. Here assume no heat exchange or losses.”

- Add `sound-scale` after “Compare speed with the local sound speed”. Speed ruler 20/343=0.058 and 274.4/343=0.8 Mach at 293 K. Reference changes with temperature.
- Add `gas-rise` after “Follow a reversible deceleration”. At 0.8 mark 1+0.2×0.8²=1.128 temperature and 1.128^3.5≈1.524 pressure ratios. Pressure changes more.

**Reuse `wall-layer`** Gas mode. Mach M 0–1 (0.8). “Reduce to rest. Compare all three ratios.” Plot t=1+0.2M², t^3.5, t^2.5. 1.128,1.52434,1.35137→1 each. Lab uses 288.15 K, ideal air, no shocks.

## Build the calculation

### 18. Turn the water station into a solvable region · `discrete-case-briefing`

How can a computer represent all the water between two walls?

`computation.js:12` Explain a discrete unknown. “A grid replaces infinitely many positions with a finite set.”

- Replace `discrete-case-briefing` after “Bound the problem”. Gap 1 m, zero wall speeds, sine peak sin(π/2)=1 m/s. Both boundaries matter.
- Add `mesh-points` after “Replace continuous values by finitely many unknowns”. Mark 4 intervals, 5 nodes and 5−2=3 unknowns. Wall values are known.

### 19. Boundaries, mesh generation and mesh quality · `domains-and-meshes`

Where does a mesh need smaller cells?

`computation.js:26` Define wall-normal spacing. “Wall-normal means straight out from the wall.”

- Add `domain-cut` after “Give each boundary a physical role”. Mark inlet, outlet and two walls of 3 m by 10 mm passage, aspect 300. Magnify vertical scale.
- Add `layer-mesh` after “Resolve the geometry and gradients”. Divide 3.2 mm into eight 0.4 mm cells. First centre 0.2 mm out. Cell width differs from centre distance.

### 20. Finite difference, finite volume and finite element · `three-discretizations`

What changes when a solver stores averages instead of points?

`computation.js:45` Explain a stencil. “A stencil is the group of nearby values used in one calculation.”

- Add `three-points` after “Finite difference uses nearby point values”. x=0.25,0.5,0.75 m, weights −1,2,−1. Centre load π²/16=0.617. Neighbours couple.
- Add `face-flux` after “Finite volume balances face exchanges”. Four cells, centres (i+½)/4. Mark 0.375 and 0.625 sharing face 0.5 m. One flux cancels.
- Add `hat-weight` after “Finite element balances weighted residuals”. Hat from 0.25 to 0.75, height 1 at 0.5. Area ½×0.5=0.25 m. Nearby errors count most.

**Reuse `method-comparison`** Gap. “Double intervals from four to eight. Compare all three errors.” RMS in m/s, differences 0.01746→0.004129, volumes 0.02480→0.006118, elements 0.03912→0.009910. Retain markers at actual unknowns.

### 21. Pressure corrects the face fluxes · `pressure-velocity-coupling`

Why does a guessed pipe flow need correcting?

`computation.js:69` Give residual a physical example. “A residual is the imbalance left after putting the guessed values into the equation.”

- Add `cell-leak` after “Predict momentum and check continuity”. Signed faces 0.10−0.12=−0.02 kg/s. Too little leaves.
- Add `pressure-fix` after “Build a correction from the balance”. Lengthen outflow to 0.10+0.02=0.12 kg/s. Shared neighbour sees same change.

**Add lab** Trial outlet 0.08–0.16 (0.10 kg/s). “Move past 0.12 to 0.14. Which way does correction point?” Draw 0.12−out, +0.02→0→−0.02 kg/s. One cell with fixed inlet, no global pressure solve.

### 22. Choose what turbulence to resolve · `turbulence-closures`

What disappears when you average a gusty wind?

`computation.js:86` Define a fluctuation. “A fluctuation is the difference from the average.”

- Add `eddy-mean` after “Averaging creates an extra term”. Samples 1 and 3 m/s. Mean 2, mean square 5 versus 2²=4. Fluctuations leave a term.
- Replace `turbulence-closures` after “Choose the representation”. Same eddy field with averaging window and 0.1 m filter against 0.05 and 0.4 m swirls. Ratios 0.5 and 4. Smaller motions need modelling.
- Add `wall-units` after “Make the wall strategy agree with the grid”. Mark first centre 50 µm and uτ=0.02 m/s. y⁺=0.00005×0.02/10⁻⁶=1. Scaling needs shear.

## Track environmental transport

### 23. Follow a tracer through the flume · `transport-case-briefing`

Why does a sharp dye patch blur on a screen?

`computation.js:108` Explain advection before transport errors. “Advection carries the dye along with the water.”

- Keep `transport-case-briefing` after “Transport the dye with the water”. Shade 0.8–1.6 m, after 1 s at 1 m/s 1.8–2.6. Width stays 0.8 m exactly.
- Add `blur-bars` after “Explain why the pulse widens”. Two adjacent cells 1,0→0.5,0.5. Sum 1 unchanged despite blur.

### 24. Time steps and the Courant condition · `time-steps-and-cfl`

Can a calculation step past the next cell?

`computation.js:121` Explain the dimensionless step. “Courant number counts cell widths travelled in one time step.”

- Add `cell-step` after “Count the distance travelled in cells”. 1×0.05/0.10=0.5 cell. Draw half-cell shift from left face.
- Add `upwind-pair` after “Take one upwind step”. Old 1, upstream 0. At C=0.5 get 0.5. At 1.2 get −0.2. Weights leave the allowed range.

**Reuse `tracer-transport`** Tracer. “Set one step and compare C=1 and 1.2.” Default Δt=0.05 s. One step at 1 gives extrema 0,1, at 1.2 gives −0.2,1.2 kg/m³. Mark overshoot.

### 25. Tell numerical smearing from physical mixing · `numerical-diffusion`

Can a simulation save all the dye but lose its peak?

`computation.js:142` Separate artificial and physical spreading. “Numerical diffusion is spreading caused by the calculation.”

- Add `shift-overlay` after “Compare against a translated pulse”. Plot exact and computed at 1 s, width 0.8 m, height 1 versus 0.922. Top falls.
- Add `diffusion-grid` after “Read the error of the scheme”. h(1−C)/2=0.025 then 0.0125 m²/s at 1 m/s. Halving h halves artificial spreading.

**Reuse `tracer-transport`** Tracer. “Double cells and steps together. Compare at one second.” 40/20→80/40 gives peak 0.92165→0.98849, RMS 0.16016→0.13500 kg/m³, both mass 0.80 kg.

### 26. From a tracer model to a downstream observation · `environmental-evidence`

Will a dye peak arrive exactly when expected?

`computation.js:161` Separate travel time and peak arrival. “Travel time is a scale for the trip. A probe sees a spread of arrivals.”

- Add `probe-distance` after “Begin with the travel-time scale”. Two probes 5 m apart, 5/0.25=20 s. Mark travel direction.
- Add `pulse-width` after “Add dispersion and diagnose it separately”. Shade one standard deviation √(2×0.01×20)=0.632 m either side of centre. Width differs from distance.

**Add lab** Dispersion κ 0.005–0.04 (0.01 m²/s). “Quadruple dispersion. Does the centre move?” Plot unit-area Gaussian at 20 s centred 5 m, variance 40κ. Width 0.632→1.265 m. Infinite uniform channel, point release.

## Check the answer

### 27. Decide what your result can support · `verification-case-briefing`

How would you defend a flow prediction to a colleague?

`evidence.js:11` Distinguish verification and validation. “Check the answer against a known solution before using a gauge reading.”

- Replace `verification-case-briefing` after “Check how well you solved the model”. Mark exact 32 and computed 31.86 Pa. Error 0.14 Pa. This checks a solver.
- Add `tolerance-dot` after “Give the decision its own line”. Separate measurement 20 and prediction 19.2 Pa. Gap 0.8 versus 1 Pa allowance. Uncertainty still matters.

### 28. Residuals, grid studies and observed order · `residuals-and-refinement`

Does a small residual mean the mesh is fine enough?

`evidence.js:26` Translate observed order into an error ratio. “Observed order describes how fast the error falls as spacing shrinks.”

- Add `residual-gap` after “Solve the discrete problem first”. Plot residual below 10⁻¹⁴ and profile error 0.01746 m/s on separate labelled scales for four intervals. Different tests.
- Add `order-trace` after “Refine one source of error at a time”. Error 0.080→0.020→0.005 m/s, log₂4=2. Each halving quarters error.
- Add `pressure-limit` after “Set a resolution claim and a budget”. Plot 10.4,10.1,10.025 Pa, limit 10.025−0.075/3=10 Pa. Last result still differs.

**Reuse `grid-refinement`** Gap plus pressure panel. “Try benchmark 10.025, then reversing differences.” Systematic default bound 0.175+0.03125+0.15=0.35625 Pa exceeds 0.20. At 10.025 get 0.18125, within. Reversal withholds order and decision.

### 29. Verify the calculation and validate the use · `evidence-and-validation`

What does a gauge reading actually establish?

`evidence.js:47` Explain independent contributions. “Independent uncertainties combine by adding squares and taking the square root.”

- Add `tap-pair` after “Keep three kinds of comparison visible”. Same two taps, 20−19.2=0.8 Pa gap. Compare matched positions.
- Add `uncertainty-span` after “Compare within a use and estimate uncertainty”. Plot ±√(0.3²+0.5²)=0.583 Pa around gap, 0.8/0.583=1.37. Band crosses 1 Pa tolerance.

### 30. Read public OpenFOAM and SU2 benchmarks · `solver-benchmark-workflows`

Are two published plots really for the same test?

`evidence.js:65` Distinguish the published output from the comparator. “An analytical reference comes from the equation. A solver value comes from the grid.”

- Add `benchmark-pipe` after “Follow the OpenFOAM-based pipe comparison”. Label 1 m and 10 mm bore at 0.10 m/s. 32×0.001×1×0.1/0.01²=32 Pa. Keep separate from 3 m case.
- Add `reported-gap` after “Read what each reported number represents”. Magnify 31.86 versus 32 Pa. 100×0.14/32=0.4375% low. Mark numerical source.
- Add `chord-mark` after “Match the conditions before reading the comparison”. Profile at 10°, x/c=0.515284. On unit chord 51.53% along, Cp −0.543461. Mark position along chord, pending file check.

### 31. Balance resolution with computational cost · `computational-cost`

Why can a small refinement exhaust memory?

`evidence.js:90` Start with bytes per field. “Count storage for one field before adding the others.”

- Add `grid-cube` after “Estimate cells, bytes and steps”. Bisect three directions, 2³=8 cells. Five fields ×8 bytes×2 million=80 MB grows to 640 MB.
- Add `work-bars` after “Compare time to solution and total work”. Eight times cells and twice steps give 16 times updates. Wall time depends on hardware.

**Add lab** Refinement per axis 1,2,4 (2). “Return to the original grid. Compare bytes and updates.” Draw nested grid and bars 80r³ MB, r⁴ work. 640→80 MB,16→1. Fixed cost per update, excludes overhead.

### 32. Couple the fluid to a flexible sensor · `multiphysics-and-fsi`

Can a bending flap change the flow that bends it?

`evidence.js:108` Explain the direction of feedback. “Two-way coupling lets motion change the next fluid calculation.”

- Add `flap-gap` after “Decide what feeds back”. 2/400=0.005 m tip motion across 20 mm gap. 5/20=25% is substantial.
- Add `interface-work` after “Send compatible interface quantities”. Draw equal opposite interface forces and 5 mm displacement. Constant 2 N would transfer 0.010 J. Match signs and distance.

**Add lab** Stiffness 200–1000 (400 N/m). “Double stiffness. Compare remaining gap.” Move tip by 2/k, clearance 15→17.5 mm. Fixed load screen only, no transient feedback.
