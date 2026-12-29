# Spacecraft Systems Engineering · visual and language plan

58 lessons. Drawings 17 → 119. Lessons with a lab 16 → 26.

Read alongside the [course plan](spacecraft-systems-engineering-course-plan.md). All line numbers refer to the current [content folder](../src/courses/spacecraft-systems-engineering/content). Keep published order, routes, lesson and assessment identifiers, choices and keys. Use the opening as a lead or shorten an equivalent one already there. Each line note names a reading obstacle and gives replacement or bridging words. Expand abbreviations again on direct entry. Keep maths after the physical example.

Each bullet specifies one in-flow drawing immediately after the quoted concept. Keep means retain the existing subject and ID with the indicated changes. Replace retires that lesson’s previous drawing. Use the short quantity and object names as labels. Put arithmetic in the text alternative and the finding in the caption. Insert any extra comparison numbers into the surrounding example as illustrative inputs. Use the same pure calculation for the drawing and lab. Unless a lab is listed, the fixed comparison suffices.

Follow the [visual guide](visualization-design-language.md) and the Photonics and SAR pattern of a local diagram catalogue, subject parts and shared model functions. Use StaticFigure and FigureKit, direct ink labels, solid primary marks, dashed comparisons with different markers and hatched limits. Keep sentences outside the artwork. At 320 and 375 px stack the subject above its plot, then controls and reading. Keep units and the deciding tick visible. Use LabBench with keyboard controls, one paused clock, step and reset. Show missing evidence separately from zero. Test each pair below before rounding, include extremes and coincident marks, then check inline, zoom, focus return and 200% text in both themes on phone and 1280 px desktop. These are handoff checks. No app or test suite was run for this plan.

## Sequence and reusable parts

Keep the lake story. Before 2 introduce angle, spread and a 60 m pixel. Before 6 separate the 16 kg instrument from its 2.5 kg electronics. Before 8 distinguish a single contact orbit from the daily average used at 57. Before 12 explain why the tube exercise uses 100 kg instead of the 95 kg allocation. Before 17 trace both power paths. Before 30 practise degrees to radians. Before 38 give a ratio example in decibels. Before 57 revisit the coupled changes from 56. Larkspur Concept at 550 km is a separate case from Operations at 600 km.

Share a cutaway body, lake footprint, orbit strip, load arrow, battery fill, normalised threshold plot and time cursor. Reuse labs/models.js and these control sets. Values in parentheses are defaults.

- Tube (12–13). Aluminium (default), titanium, carbon laminate or steel from MATERIALS. Radius .06–.15 m (.10), wall .8–4 mm (1.5), height .5–1.1 m (.8), axial 2–10 g (6), lateral 0–5 g (2). In metres A=2πrt, I=πr³t, mass=ρAh, k=3EI/h³, stress=981×(axial/A+lateral×h×r/I) Pa using 980.665 N before rounding. Aluminium E=71.7 GPa, ρ=2810 kg/m³. Thin cantilever, no joints or buckling.
- Battery (18,20). Array 0–150 W (115), sunlight load 15–80 W (53), dark load 0–75 W (48), capacity 35–200 Wh (120), darkness 0–45 min (35.6). Start full, sunlight first. For three 95.6 min cycles add .9×surplus×hours or subtract deficit×hours/.9. Clip to capacity and zero, mark spill and unmet demand. No fade or rate limits.
- Balance (23–24). Solar absorption α and infrared emission ε .05–.95 (.30,.80, white), internal 0–40 W (12), Sun and Earth areas 0–.15 m² (.045,.05), emitter .04–.40 (.16 or .09 for radiator). Hot default, eclipse removes sunlight and reflection, solar only removes Earth, internal only removes both. F=(6378.137/6928.137)². Q=internal+1361α(Sun area+.3F×Earth area)+237εF×Earth area. T=(Q/(εσA))^.25 in kelvin with σ=5.670374419×10⁻⁸. One uniform steady surface, no conduction or temperature history.
- Slew (30,33). Inertia J 5–30 kg·m² (15), angle ±60° (30), ω .06–.28 rad/s (.16), damping ζ .2–1.4 (.7), torque .01–.30 N·m (.05), momentum .05–3 N·m·s (1 or .4 in momentum view). Use radians. Torque request J(ω²×angle error−2ζω×angular rate). Clip torque and stop adding momentum at the limit. Integrate angular acceleration=torque/J and opposite wheel momentum. One rigid axis, no external torque.

## Evidence and unresolved claims

- 1–9, 15–26, 34–38, 55–58. [JPL SWOT spacecraft](https://www.jpl.nasa.gov/press-kits/swot/mission-overview/spacecraft/) illustrates payload, bus and arrays. [NASA solar measurements](https://earth.gsfc.nasa.gov/climate/projects/solar-irradiance/science) support roughly 1361 W/m² near Earth. [NIST](https://physics.nist.gov/cgi-bin/cuu/Value?sigma) gives σ. Do not imply that 237 W/m², albedo .30 or the case efficiencies describe every orbit.
- 2, 43–51. [NASA Systems Engineering Handbook](https://www.nasa.gov/wp-content/uploads/2018/09/nasa_systems_engineering_handbook_0.pdf) supports verification methods. All margins, review criteria and test levels here are examples. 37 uses [CCSDS 133.0-B-2](https://ccsds.org/Pubs/133x0b2e2.pdf) §4.1 for the primary header. 52–54 [Cal Poly](https://www.cubesat.org/cubesatinfo) lists Rev 14.1 for 1U–12U. Exact rail clearances need the dispenser drawing.
- 10–14, 27–33, 39–42, 47–54. Did not independently establish alloy allowables, typical sensor performance, propellant class performance, component failure rates or radiation qualification. Label as assumed. No real flight performance claimed. No confirmed wrong lesson key identified. Unit reviews and capstone have not been exhaustively re-solved.

## From science goal to spacecraft

### 1. What does a science satellite need from its spacecraft? · `mission-architecture-introduction`

Keep the opening.

`mission.js:12` “Near-polar means passing close to both poles.” Keep cloud cover separate from revisit.

- Keep `mission-architecture-introduction` after “Larkspur Concept and its science question”. Draw lake, footprint and nadir line 550 km. A pass over cloud may yield zero usable views.
- Add `payload-cutaway` after “Payload, bus and subsystems”. Explode instrument and electronics 16+2.5=18.5 kg from surrounding bus. Services occupy separate hardware.

### 2. From a science goal to spacecraft requirements · `requirements-from-science`

Can we tell which shore a warm patch belongs to?

`mission.js:29` “Three sigma means three times the spread called standard deviation. The 99.7% rule needs a centred, one-dimensional normal error. State the direction and time interval.”

- Add `shore-pixel` after “Start from the science question”. Draw shore crossing two 60 m pixels, 2×60=120 m. Location matters as well as temperature.
- Add `aim-budget` after “Derived requirements flow down”. Magnify 550 km triangle, 550000 tan .006°=57.6 m. Almost one pixel goes on pointing alone.

**New lab** “Double the angle from .003° to .006°. Watch the footprint.” Angle 0–.012° (.006). Slide pixel by the tangent rule, 28.8→57.6 m, zero at zero. Flat ground near vertical only.

### 3. Payload versus spacecraft bus · `payload-and-bus`

Who keeps the camera cool while it takes a picture?

`mission.js:58` “Reject heat means pass it to a surface that can radiate it away.”

- Keep `payload-and-bus` after “The bus serves the payload”. Keep instrument ports, electrical arrow in 8+42=50 W, data out 20 Mbit/s. Arrows cross the boundary in opposite directions.
- Add `port-flow` after “Interfaces carry resources”. Recorder fills by 20×60=1200 Mbit in one minute. Running the camera also consumes storage.

### 4. Functional architecture and operating modes · `functional-architecture-and-modes`

A phone switches from taking photos to sending them. What stays on?

`mission.js:85` “A function is a job. A mode says which jobs run together.”

- Add `function-path` after “From functions to subsystems”. Follow light into detector, data into recorder then radio. Two transfers separate capture from delivery.
- Keep `functional-architecture-and-modes` after “Modes group functions in time”. Keep transitions including safe branch. Add power steps 48,48+42=90,48+30=78 W. Loads peak during imaging.

## Mass, volume, power and data budgets

### 5. Why does every gram and watt have an owner? · `resource-budgets-introduction`

Keep the opening.

`mission.js:114` “Allocation means the most we may use.”

- Keep `resource-budgets-introduction` after “A budget is a shared account”. Retain stack 73.3+10.055+11.645=95 kg. Only the last part remains unassigned.
- Add `linked-budget` after “Budgets are coupled”. Add spare board in cutaway, +1.4×1.1=1.54 kg predicted and +4 W. Two accounts change.

### 6. Mass budgets, growth allowance and margin · `mass-budget-and-margins`

Your packed case fits the airline limit. Is there room for things still to come?

`mission.js:132` “Growth covers expected changes to an item. Margin is what remains for the whole craft.”

- Add `item-growth` after “Three masses for each item”. Three strips 38.5×.2=7.70,12.3×.1=1.23,22.5×.05=1.125 kg. New items dominate growth.
- Add `mass-policy` after “Margin against the allocation”. Bar to 95 kg with 95×.9=85.5 kg policy tick. 83.355 leaves only 2.145 kg above reserve.

**Reuse `mass-power-budget`** “Change new to existing at 16 kg. Then try 19 kg new.” Mass 8–28 kg (16), growth 5/10/20% (20), allocation 75–110 kg (95), reserve 5–25% (10), spare off/on (+1.54 kg). Move stack by mass×(1+growth)−19.2. Predict 83.355→80.955→86.955 kg, last fails. Fixed allowances only.

### 7. Volume, centre of mass and moments of inertia · `volume-and-mass-properties`

Move a heavy book to one end of a tray. Where must you support it?

`mission.js:159` “Centre of mass is the point where the weighted positions balance.”

- Add `battery-move` after “Centre of mass”. Before/after battery, 1.5×.20/83.4=.0036 m centre shift. Magnify 3.6 mm.
- Add `inertia-box` after “Moment of inertia”. Dimension .6×.6×.8 m body. Compare 81.6(.6²+.6²)/12=4.90 and 81.6(.6²+.8²)/12=6.80 kg·m². Axis matters.

**New lab** “Slide the battery past the centre mark.” Offset ±.20 m (+.20). Move balance tick by 1.5x/83.4. At ±.20 expect ±3.60 mm. Other masses fixed.

### 8. Power modes and orbit-average energy · `power-modes-and-energy`

Does a kettle use its rated power all day?

`mission.js:192` “Duty fraction is the share of time a job runs.”

- Add `load-area` after “Power, energy and duty”. Draw mode staircase 50,6,4,35.6 min at 48,90,78,48 W. Area 4960.8/60=82.68 Wh.
- Add `mean-peak` after “Orbit-average and peak power”. Overlay 82.68×60/95.6=51.89 W and peak 90 W. Wires see the peak.

**Reuse `mass-power-budget`** “Increase imaging from 6 to 12 minutes. Compare average and peak.” Imaging i 0–24 (6), transmission d 0–20 (4) min, spare off/on (+4 W). Average 48+(42i+30d)/95.6 gives 51.89→54.53 W. Peak stays 90 W. Exclude zero-duration jobs. No overlaps or start-up.

### 9. Data volume, storage and downlink · `data-volume-and-downlink`

Your camera fills before the next upload. Is a good daily total enough?

`mission.js:222` Correct “no backlog builds” at mission.js:225. “Daily capacity exceeds production. Check the largest queue between contacts as well.”

- Add `image-fill` after “Data generated”. Draw recorder segment 6×60×20=7200 Mbit each orbit. Fifteen give 108 Gbit.
- Add `queue-peak` after “Backlog and storage”. Staircase for four captures before contact, 4×7.2=28.8 Gbit then drain up to 8×60×.09=43.2 Gbit. Never draw negative data.

**New lab** “Move the upload from after image two to after image four.” Contact after 1–4 (4), four 7.2 Gbit images, one 43.2 Gbit drain with floor zero. Plot backlog. After 2 peak/end 14.4/14.4, after 4 28.8/0 Gbit. One batch only.

## Structures and the launch environment

### 10. What does launch do to a spacecraft? · `structures-and-launch-introduction`

What happens to a camera mount on a bumpy ride?

`structures.js:10` “Alignment means the mirror still sends light to the intended part of the detector.”

- Add `bracket-load` after “Carry the instrument through launch”. Cutaway mirror, bracket and base with axial 6g and lateral 2g arrows in 3:1 ratio. Loads reach the base.
- Add `bracket-bend` after “Three ways to move a bracket”. Ghost straight and bent bracket, then permanent offset and oscillation. Mark zero and ±1 mm example. Returning to zero distinguishes elastic motion.

### 11. Quasi-static loads, vibration, acoustics and shock · `launch-loads`

Why is a case harder to hold when a lift starts upwards?

`structures.js:24` “A load factor of six means six times the force of weight at standard gravity.”

- Add `base-force` after “Turn acceleration into a load”. Draw acceleration up and support at base, 95×6×9.80665=5590 N. Mount bears the load.
- Keep `launch-loads` after “Different inputs excite different motion”. Keep separate steady, vibration, acoustic and shock traces. Show 25 cycles/s →40 ms per cycle on vibration only. A short spike differs from repeated motion.

### 12. Stiffness and natural frequency · `stiffness-and-natural-frequency`

Pluck a ruler over a desk edge. What happens when less sticks out?

`structures.js:43` At structures.js:43 “above” conflicts with labs/Structure.jsx:98 using ≥. Say “at least 25 Hz” for this model.

- Add `spring-wave` after “Displace a mass and let it go”. Trace 22.4 Hz crest spacing 1/22.4=.0446 s. Bracket and mass move together.
- Add `height-frequency` after “A spring estimate”. Plot √(k/100)/(2π), k=1.98×10⁶ gives 22.4 Hz below 25. Shortening stiffens the support.

**Reuse `structure-frequency`** “Shorten the support from .80 to .65 m.” Tube. Redraw bend and frequency marker 22.39→30.58 Hz. Show model mass 100 kg.

### 13. Strength, factors of safety and margin of safety · `strength-and-margins-of-safety`

Can a tube be strong enough yet shake too much?

`structures.js:63` “Yield means permanent bending begins. Buckling means the wall loses its shape under compression.”

- Add `tube-fail` after “Different ways a tube can fail”. Pair dented wall with smooth bend under identical axial arrows. Label 6g and 2g separately. Failure shapes differ.
- Add `stress-margin` after “Check one failure mode at a time”. Stress bar 1.25×39.54=49.43 MPa versus 503. Ratio minus one=9.18. Strength passes despite low frequency.

**Reuse `structure-frequency`** “Thicken the wall from 1.5 to 2 mm. Read both mass and frequency.” Tube, section ring and limit bars. 2.119→2.825 kg, 22.39→25.86 Hz. Laminate uses ultimate/1.5 instead of yield/1.25.

### 14. Choosing spacecraft materials · `spacecraft-materials`

Why leave space between railway rails?

`structures.js:79` “Specific stiffness compares stiffness of the material with its density.”

- Add `specific-bars` after “Material and shape both matter”. Equal-shape bars, 71.7×10⁹/2810=25.52 and 113.8×10⁹/4430=25.69 million m²/s². Density narrows the difference.
- Add `warm-joint` after “Keep the optics aligned”. Magnify parallel .40 m rods warming 25 K. Extensions 234 and 86 µm, mismatch 148 µm. Free ends separate.

**New lab** “Warm both rods by 25 K then cool by 25 K.” Change ±40 K (+25). Move tips by .4αΔT, α=23.4 and 8.6 ppm/K. Difference +148→−148 µm. Free expansion only.

## Electrical power

### 15. Where does Larkspur Concept get energy in the dark? · `electrical-power-introduction`

What powers a solar lamp after sunset?

`power.js:11` “The regulator keeps the supply voltage in range.”

- Keep `electrical-power-introduction` after “Collect, store and deliver electricity”. Keep array, regulator, battery and loads. Mark 48 W base and 42 W extra, 90 W together. Stored power takes another route.
- Add `power-check` after “A sequence of resource checks”. Draw daylight 60 and dark 35.6 min, 95.6 total. Only daylight can refill storage.

### 16. Sunlight, eclipse and the beta angle · `sunlight-and-eclipse`

A lamp behind a ball goes dark. What if you lift its path?

`power.js:28` “Beta measures the Sun’s angle above the orbit plane.”

- Add `beta-section` after “An external angle changes the dark interval”. Edge view rays at 0°,60°,67.02° to plane. R/r=6378.137/6928.137=.9206 gives grazing angle asin(.9206).
- Keep `sunlight-and-eclipse` after “Draw the shadow in the orbit plane”. Keep shadow cylinder and mark dark arc .37231×360=134.03°. Arc shrinks as beta grows.
- Add `shadow-minutes` after “Convert a fraction to minutes”. Ruler 95.65×.37231=35.61 min dark, 60.04 light. Time follows arc fraction.

**Reuse `eclipse-geometry`** “Try 0°,60°,70° at 550 km. Watch where the shadow disappears.” Height 350–1200 km (550), beta 0–90° (0), load 0–60 W (48), allowed discharge 15–50% (30). r=6378.137+h, period P=2π√(r³/398600.4418)/60. Dark minutes P acos(√(1−(R/r)²)/cos β)/π below critical, otherwise zero. Expect 35.61,20.54,0. Capacity=load×dark minutes/(60×.9×allowed fraction). Circular, sharp shadow.

### 17. Sizing a solar array · `solar-array-sizing`

Can a panel smaller than the peak load keep up over a day?

`power.js:44` “Efficiency is the fraction of power that arrives where it is needed.”

- Add `split-sun` after “Daylight must pay for night”. Split input into direct 53.26/.85=62.66 W and recharge 48×35.61/(.65×60.04)=43.80 W. Both draw in daylight.
- Add `cell-fade` after “Use output late in the mission”. Plot output per m², 1361×.3×.77=314.39 W falling by .9725⁵ to 273.47 W approximately. End of life sets area.

**New lab** “Tilt the panel from facing the Sun to 60°.” Incidence 0–90° (0). Project aperture and area=106.46/(314.391×.9725⁵ cos angle), .389→.779 m². At 90° no finite area. Fixed temperature and degradation.

### 18. Batteries, depth of discharge and cycle life · `batteries-and-depth-of-discharge`

Why keep a reserve on a rechargeable torch?

`power.js:63` “Depth of discharge is the fraction already taken out of a full battery.”

- Add `charge-slice` after “Protect the usable part of the battery”. Fill battery to 80%, 100−80=20% used. Distinguish used and remaining.
- Add `nameplate` after “Divide by the usable fraction”. Display 16×.6=9.6 Wh delivered, 9.6/.9=10.67 drawn, / .2=53.33 installed. Capacity exceeds use.

**Reuse `energy-balance`** “Keep 48 W for 35.6 min. Lower capacity from 120 to 100 Wh.” Battery. Mark 30% line. 31.644 Wh drawn gives 26.37→31.64% used. Explain change from the 16 W worked case.

### 19. Power regulation, distribution and protection · `power-regulation-and-distribution`

A faulty toaster trips one circuit. Why do the lights stay on?

`power.js:79` “A branch is one route from the main supply to a load.”

- Add `branch-break` after “Organise the power paths”. Draw 28 V rail with separate computer and camera switches. Open one of two, leave computer live.
- Add `trip-pulse` after “Coordinate switches and grounding”. Plot 42/28=1.5 A steady below 1.6 A line, illustrative 2 A start pulse above. Timing matters.

### 20. Simulate the energy balance over an orbit · `orbit-energy-balance`

A phone works through one night. Will a short daily charge keep it going?

`power.js:98` “Track the charge after each daylight period to see whether the loss is replaced.”

- Add `charge-slope` after “Start with a time line”. Trace .9×(94−53)×1=36.9 Wh potential gain and 48×35.6/54=31.64 Wh loss. Cap at full.
- Add `recharge-race` after “Read three different outcomes”. Compare 94 W with 85 W, .9×32=28.8 Wh. Shortfall 2.84 Wh repeats.

**Reuse `energy-balance`** “Reduce array power from 115 to 85 W. Watch successive morning lows.” Battery. Third low at 115 W is 120−31.644=88.36 Wh. At 85 W it is 88.36−2×2.844=82.67 Wh. Shade unused surplus.

## Thermal control

### 21. Why does a spacecraft get both hot and cold? · `thermal-control-introduction`

Why can a camera overheat in the cold of space?

`thermal.js:10` “Albedo means the fraction of sunlight Earth reflects.”

- Keep `thermal-control-introduction` after “Follow each heat path”. Keep Sun, reflection, Earth infrared and internal arrows labelled 18.37+5.19+8.03+12≈43.6 W in hot example. Several sources heat one body.
- Add `safe-band` after “Hold the instrument inside its limits”. Thermometer 0–30 °C, mark 5.25 and −43.94 °C. Same finish may fail in darkness.

### 22. Radiative exchange: absorptivity, emissivity and view · `radiative-heat-transfer`

Why does a white roof help in sunshine?

`thermal.js:24` “Absorptivity counts the share absorbed in a given band of light.”

- Add `plate-absorption` after “Colour in one band tells only one part of the story”. Equal beams 100 W, .3×100=30 versus .6×100=60 W absorbed. Colour alone cannot give infrared emission.
- Add `fourth-power` after “Emission increases steeply with temperature”. Graph .8σ×.2T⁴, 300 K gives 73.49 W, 150 K gives 73.49/16=4.59 W. Use absolute temperature.

**New lab** “Halve the temperature from 300 K.” T 150–350 K (300). Move cursor and emission arrows by the fourth-power law above. Check 73.49 and 4.59 W. Empty cold surroundings, constant coating.

### 23. Equilibrium temperature of a single node · `single-node-thermal-balance`

Can one temperature represent a whole camera?

`thermal.js:43` “A node groups parts we assume share one temperature.”

- Add `one-node` after “Build one temperature from several heat paths”. Collect 18.37+5.19+8.03+12=43.59 W rounded into one plate. Eclipse removes first two.
- Add `heat-cross` after “Heat in equals heat out at equilibrium”. Plot input 60 W and .8σ×.2T⁴, crossing 285.17 K≈12.02 °C. Above it cooling wins.

**Reuse `thermal-balance`** “Switch hot to eclipse. Which arrows disappear?” Balance. Drop from 43.599 W and 5.25 °C to 20.035 W and −43.94 °C. Keep internal heat visible.

### 24. Coatings, insulation and radiators · `coatings-insulation-and-radiators`

Can a larger cooling panel make the camera too cold?

`thermal.js:62` “A coating changes what the surface absorbs and emits.”

- Add `blanket-cut` after “Keep heat on its intended route”. Section foil layers, mount and uncovered radiator. Mark 60 W along intended route, omit fictitious zero leakage. A blanket redirects heat.
- Add `radiator-net` after “Size for both extremes”. Opposing flux arrows 367−100=267 W/m². Area 60/267=.225 m². Only net cooling counts.

**Reuse `thermal-balance`** “Increase the hot emitter from .09 to .16 m², then remove sunlight.” Balance. Thermometer 48.31→5.25→−43.94 °C. Show both limits.

### 25. Why temperature takes time to change · `thermal-response-bridge`

Keep the opening.

`thermal.js:78` “After one time constant about 37% of the original gap remains in this simple model.”

- Add `mug-pot` after “A cup and a pot”. Two vessels, same 10 J removal, 10/10=1 K and 10/20=.5 K cooling for illustrative 10 and 20 J/K. More capacity slows change.
- Add `cool-curve` after “Read a response curve”. Plot 20 exp(−t/τ) K, mark 20→7.36→2.71 at 0,1,2 time constants. Equal intervals remove smaller amounts.

### 26. Heaters, thermal mass and transients · `heaters-and-thermal-transients`

Why does a thermostat wait before switching back?

`thermal.js:95` At thermal.js:90 the default never calls for heat. “Raise the on threshold above the unheated minimum before comparing.”

- Add `heat-rate` after “Use heat capacity to predict a rate”. Draw 12 W net into 4000 J/K node, 12/4000=.003 K/s initially. Rate changes with losses.
- Add `heater-band` after “Control heat with two thresholds”. On aligned switch and temperature traces mark 10 and 14 °C. Separate example pulse 12×18/60=3.6 Wh. Gap prevents chatter.

**Reuse `thermal-transient`** “At 2 °C compare on and off, then repeat at 10 °C.” Capacity 1000–10000 J/K (4000), area .06–.25 (.15 m²), sun 20–120 W (72), dark 0–50 W (12), heater off/on (on) 0–70 W (35), threshold 0–12 °C (2), off 4 K higher. Three 95.6 min orbits, 35.6 dark, 293.15 K start, 10 s steps, dT/dt=(input+heater−.85σAT⁴)/capacity. Minima 5.026 °C either way at default, 9.969 on versus 5.026 off at 10. Sampled switch, no mount.

## Attitude determination and control

### 27. How does a spacecraft know and change where it points? · `attitude-control-introduction`

Keep the opening.

`attitude.js:10` “Attitude means which way the spacecraft faces.”

- Keep `attitude-control-introduction` after “Find the lake and hold it in view”. Keep nadir and camera rays, .006° at 550 km misses by 57.6 m. Correct position does not guarantee pointing.
- Add `aim-loop` after “Measure, compare and act”. Draw sensor axis at 29° and target 30°. Mark difference 1° and opposite wheel reaction. Feedback reduces the gap.

### 28. Describing attitude with frames, angles and quaternions · `describing-attitude`

A phone aimed downwards can still rotate a picture.

`attitude.js:24` “A frame is a set of labelled directions attached to something.”

- Add `camera-roll` after “Two frames make a direction meaningful”. Overlay two frames rotated 90° round same sightline. A quarter turn swaps image edges.
- Add `jitter-track` after “Specify three kinds of pointing requirement”. Trace .001° movement on a 60 m pixel, 550000×π/180000=9.60 m. Motion during exposure blurs even a centred image.

### 29. What a pointing correction does next · `attitude-feedback-bridge`

Keep the opening.

`attitude.js:40` “Overshoot means passing the requested angle before settling.”

- Add `turn-stop` after “Turn and then stop”. Draw positive and negative torque pulses equal area .05×10=.5 N·m·s each. Ending at rest needs braking.
- Add `response-mark` after “Read the response on a graph”. Trace 30° target, 33° peak, (33−30)/30=10% overshoot. Peak differs from final error.

### 30. Torque, momentum and the rigid body · `rigid-body-attitude-dynamics`

How quickly can a camera turn and stop without wobbling?

`attitude.js:55` “Inertia measures how hard it is to change the turning speed.”

- Add `slew-triangle` after “Accelerate and brake a slew”. Rate triangle, .05/15=.00333 rad/s², ideal duration 2√(.524/.00333)=25.1 s. Area equals angle.
- Add `brake-gain` after “Use angle error and angular rate”. Plot error and rate terms separately. Jω²=.384, 2Jζω=3.36 in SI. Braking grows as speed rises.

**Reuse `attitude-slew`** “Reverse 30° to −30°. Compare torque and overshoot magnitude.” Slew. Initial requests ±.384π/6=±.2011 N·m clip to ±.05. At zero request from rest both remain zero. Mirror the angle traces.

### 31. Disturbance torques and momentum build-up · `disturbance-torques`

Why does a spinning wheel speed up while the picture stays still?

`attitude.js:74` “A lever arm is the perpendicular distance from the pivot to the force line.”

- Add `offset-force` after “Compare four sources”. Draw drag arrow .08 m off centre and through centre, torque F×.08 versus 0. Equal forces can twist differently.
- Add `momentum-ramp` after “Integrate signed torque for momentum”. Plot 20 µN·m×5739 s=.11478 N·m·s. Compare alternating equal positive and negative intervals with net zero. Signs matter.

**Reuse `disturbance-torques`** “Double density from 4 to 8. Which bar doubles?” Height 350–1200 (550 km), tilt 0–90 (20°), inertia difference 0–20 (8 kg·m²), field 5–65 (30 µT), dipole 0–.4 (.1 A·m²), density 0–10 (4 in 10⁻¹² kg/m³), area .1–1.6 (.5 m²), offset 0–.2 (.08 m). SI bars 1.1ρAμd/r=10.13→20.25 µN·m, mB=3 unchanged, 1.3×1361Ad/c and 1.5μΔJ abs(sin2θ)/r³. Momentum tab mean 0–100 (20 µN·m), limit .05–.5 (.15 N·m·s), field as above. Time=limit/mean gives 7500 s or no fill at zero. Independent worst directions.

### 32. Attitude sensors · `attitude-sensors`

A phone loses sight of landmarks. How long can it keep its bearings?

`attitude.js:91` “A gyro measures turning rate. A fixed reading error builds up when we add the turns.”

- Keep `attitude-sensors` after “Absolute directions and short-term motion”. Retain sensor comparison but pair star camera sightlines and rate ticks. One absolute fix anchors many rate samples.
- Add `gyro-ramp` after “Bridge gaps in absolute readings”. Plot .002°/s×10=.020° and .006° crossing at 3 s. Gaps matter.

**New lab** “Stretch the gap from 3 to 10 seconds.” Gap 0–20 s (3), bias 0–.004°/s (.002). Rotate ghost camera by bias×gap, .006→.020°. No random noise.

### 33. Reaction wheels, magnetorquers and momentum dumping · `reaction-wheels-and-magnetorquers`

A swivel chair turns when you spin a heavy wheel. What stops the turn?

`attitude.js:110` “Momentum capacity limits how much turning motion the wheel can store.”

- Add `wheel-body` after “Move momentum between body and wheel”. Opposed arrows ±.4 N·m·s from rest sum to zero. Internal torque redistributes momentum.
- Add `wheel-limit` after “Check speed as well as torque”. Plot steady .15/(2×10⁻⁵)=7500 s to fill, mark 2.08 h. A continuing push exhausts reserve.

**Reuse `attitude-slew`** “Reduce the wheel limit from .4 to .2. Watch the rate flatten.” Slew, momentum view. Speed ceiling H/J=.02667→.01333 rad/s. Zero angle leaves both idle. Distinguish this turn from steady disturbance.

## Avionics, software and communications

### 34. What does the onboard computer have to keep doing? · `avionics-introduction`

Keep the opening.

`avionics.js:9` “Avionics means the computers, electronics and connections that run the craft.”

- Add `stored-pass` after “Keep working without a ground contact”. Draw timeline exposure 0–6 min then later contact. 20×360=7200 Mbit must wait.
- Add `critical-path` after “Protect the critical work”. Separate command pulse from image queue. 20 Mbit arriving in 1 s on 1 Mbit/s leaves 19 Mbit waiting. Protect urgent traffic.

### 35. Flight computers, memory and data buses · `flight-computers-and-buses`

Can one narrow cable serve both the camera and the controls?

`avionics.js:23` “Working memory holds current tasks. A recorder keeps images until transmission.”

- Add `memory-map` after “Place work and storage on purpose”. Cutaway processor, memory, recorder. 7200/8=900 MB per capture. Show where the large file sits.
- Keep `flight-computers-and-buses` after “Give different traffic a suitable path”. Keep bus branches to scale, 20/1=20 times the capacity of the slow path. Route payload separately.

### 36. Onboard software, scheduling and safe mode · `onboard-software-and-safe-mode`

A phone restarts after an alarm was due. Should it still ring?

`avionics.js:40` “A watchdog checks that essential software keeps responding.”

- Add `command-window` after “Execute earlier instructions at the right time”. Show 12:00–12:01 shaded and 12:03 restart, 2 min late. Mark expired.
- Add `reboot-state` after “Start recovery with a known state”. Parallel boot traces with clock invalid then valid. Zero eligible jobs before time recovery and one expired after. Recheck before acting.

### 37. Telemetry, telecommand and onboard storage · `telemetry-telecommand-and-storage`

An album skips from picture 42 to 44. Was the missing scene blank?

`avionics.js:58` “Six bytes tell the reader which kind of packet follows. The mission supplies the decoding rules.”

- Keep `telemetry-telecommand-and-storage` after “Identify a packet before decoding it”. Keep header strip 16+16+16=48 bits=6 bytes, ID, sequence and length. Payload starts afterwards.
- Add `missing-record` after “Manage undelivered data explicitly”. Mark 41,42,gap,44. 44−42−1=1 missing. Never plot a zero measurement.

### 38. The communication subsystem and its link · `communications-subsystem`

Why does a distant radio need a slower download?

`avionics.js:74` “A decibel expresses a ratio. Doubling power adds 10 log₁₀2≈3 dB.” Expand EIRP as equivalent isotropically radiated power.

- Add `radio-spread` after “Account for spreading”. Draw fronts at 1000 and 2000 km. Area ×4, extra loss 20 log₁₀2=6.02 dB.
- Add `link-waterfall` after “Compare bit energy with the required value”. Mark 85.86−80=5.86 dB against 4 dB, 1.86 dB spare. Rate uses the reserve.

**New lab** “Double the bit rate from 50 to 100 Mbit/s.” Rate 25–200 (100). Plot 85.86−10 log₁₀(rate×10⁶)−4, margins 4.87→1.86→−1.15 at 200. Fixed receiver and path.

## Propulsion fundamentals

### 39. Why would a science satellite carry propulsion? · `propulsion-introduction`

Why might a satellite need a push after launch?

`propulsion.js:9` “Drag is the small braking force from the thin air left at this height.”

- Add `drag-orbit` after “Keep the science orbit useful”. Draw successive lower arcs, assumed 550−1=549 km, exaggerate drop. Do not imply a daily rate.
- Add `supplied-budget` after “Translate an orbit need into a spacecraft question”. Stack illustrative changes 20+30=50 m/s. Orbit team supplies the total for sizing.

### 40. Thrust, exhaust velocity and specific impulse · `thrust-and-specific-impulse`

Does a longer push always mean a stronger engine?

`propulsion.js:21` “Mass flow means kilograms leaving each second.”

- Add `exhaust-vectors` after “Momentum leaves with the exhaust”. Opposite exhaust and vehicle arrows, 220×9.80665=2157 m/s effective speed. Momentum leaves backwards.
- Add `flow-scale` after “Measure propellant consumption per thrust”. Equal 1 N bars, 1000/2157=.464 versus 1000/14710=.068 g/s. Larger specific impulse uses less mass at equal force.
- Add `force-duration` after “Distinguish force from its duration”. Equal-area pulses 1×10=2×5=10 N·s. Force alone does not give impulse.

### 41. The rocket equation and a Δv budget · `delta-v-and-propellant`

How much of the launch mass will be used up?

`propulsion.js:41` “Wet includes the propellant aboard at the start. Count what remains at the end separately.”

- Add `wet-dry` after “Mass decreases during a push”. Stack 95−2.18=92.82 kg remaining. Unused propellant stays aboard.
- Add `rocket-curve` after “Use the ideal rocket equation”. Plot 95(1−exp(−Δv/2157.46)), mark 0 and 50→2.18 kg. Read against 3 kg allowance.

**Reuse `propellant-budget`** “Compare 220 s with 60 s, then request zero change.” Specific impulse 60/220/1500 s (220), mass 10–110 (95 kg), Δv 0–250 (50 m/s), allowance .5–8 (3 kg). Use curve above with denominator 9.80665×impulse. Expect 2.18→7.74→0 kg. Ideal mass only.

### 42. Comparing civilian propulsion technologies · `propulsion-technology-comparison`

A lighter appliance needs a bigger power supply. Is the whole package lighter?

`propulsion.js:58` “Compare the complete installation, including power and time.”

- Keep `propulsion-technology-comparison` after “Compare system classes”. Retain classes, align 60,220,1500 s with 7.74,2.18,.322 kg at 95 kg and 50 m/s. Propellant alone favours high impulse.
- Add `time-slot` after “Compare total system effects”. Mark illustrative 2 h slot and 3 h demand, 1 h short. Time can rule out a mass saving.

## Payload integration and testing

### 43. How does an instrument become part of a spacecraft? · `integration-introduction`

Keep the opening.

`integration.js:9` “Integration means joining the parts and checking them together.”

- Add `plug-load` after “Join two working parts”. Draw 28 V source and 42 W load, 42/28=1.5 A. Neither bench alone checks the join.
- Add `join-evidence` after “Build evidence in stages”. Two separate checks and one combined waveform. 2+1=3 evidence points. A connected test adds information.

### 44. Payload interfaces and the interface control document · `payload-interfaces`

Keep the opening.

`integration.js:21` “An interface is the boundary where parts meet. Agree the same drawing revision on both sides.”

- Add `pin-match` after “Describe the boundary in one place”. Face-on connector pair with pin 1 supply and 2 return. Mirror the mating face. Equal pin numbers must meet.
- Add `inrush-envelope` after “Make each interface checkable”. Plot 24–32 V band around 28±4 V and separate 2.5 A for 100 ms. Limits include duration.

### 45. Assembly, integration and verification flow · `assembly-integration-and-verification`

Does a test on a spare prove the delivered camera works?

`integration.js:38` “Verification means showing a named requirement is met.”

- Add `verification-mark` after “Give each requirement a route to closure”. Draw measured .005° against .006° line, .001° spare. A value needs a criterion.
- Keep `assembly-integration-and-verification` after “Build and test in useful increments”. Keep assembly sequence with separate representative and flight hardware silhouettes. One design trial plus one delivered-unit check answer different questions.

### 46. Environmental testing: vibration, thermal vacuum and EMC · `environmental-testing`

A camera still switches on after a fall. Does it still point straight?

`integration.js:54` “A sine sweep shakes the mount at one frequency after another.”

- Add `sweep-peak` after “Check the mechanical response safely”. Frequency trace peaks at 22.4 Hz, 25−22.4=2.6 Hz below target. Mark before/after peak positions separately.
- Add `alignment-shift` after “Separate operation in vacuum from model correlation”. Add vacuum chamber and optical sight through viewport, repeat after vibration. .010−.006=.004° excess. A working camera can miss alignment.

## Dependability and lifecycle

### 47. What happens when a part fails in orbit? · `dependability-introduction`

Keep the opening.

`dependability.js:9` “A critical function is a job whose loss would stop the mission or prevent recovery.”

- Add `shared-radio` after “Keep the important function”. Two radio paths share one supply. Removing one supply leaves 0 of 2 live.
- Add `age-margin` after “Plan for change over the mission”. Plot illustrative 100 W start minus 10 W fade versus 95 W demand. +5 becomes −5 W. Recheck later.

### 48. Reliability, redundancy and failure rates · `reliability-and-redundancy`

Would a spare lamp help if both lamps shared a broken switch?

`dependability.js:26` “Say how long the equipment must work and under what conditions.”

- Keep `reliability-and-redundancy` after “Draw the success logic”. Keep two independent branches marked .9 each. One succeeds with probability 1−.1²=.99.
- Add `shared-switch` after “Look for shared failure paths”. Put .95 switch before split. .95×.99=.9405 overall. Shared loss bypasses redundancy.

**Reuse `redundancy`** “Compare one unit with one of two. Increase the shared failure rate.” Schemes 1/1,1/2 (default),2/3. Years 0–10 (5), unit and common rates 0–15 (4),0–10 (1) per million hours. t=8766y/10⁶, p=exp(−rate×t). Plot p,1−(1−p)²,3p²−2p³ times exp(−common×t). Pair at 5 years .9324, common zero .9741, year zero 1. Constant independent rates except shared cause.

### 49. Radiation effects on electronics · `radiation-effects-on-electronics`

Can a memory bit change even when the part has years of life left?

`dependability.js:42` “Dose measures energy left in each kilogram of a named material.”

- Add `dose-meter` after “Dose builds up over time”. Cumulative steps to 10 krad(Si) against 25 tested. Ratio 25/10=2.5. Evidence applies to silicon dose.
- Add `bit-event` after “Some events happen at once”. Draw one pulse over bit line 010→000. One changed bit is a separate event.

### 50. Fault detection, isolation and recovery · `fault-management`

A warning light blinks once. Should a whole system shut down?

`dependability.js:59` “Isolation means narrowing down which part could explain the symptom.”

- Add `fault-branch` after “Detect, then isolate”. Split sensor and load at switch. One odd reading leaves two possible causes.
- Add `persist-low` after “Use persistence where time permits”. At 1 Hz compare low-normal-normal with low-low-low. Third low occurs 2 s after first. Consecutive means uninterrupted.

**New lab** “Insert a normal reading in the middle.” Three selectable low/normal samples (all low), run length resets on normal, flag at 3. Counts 1,2,3 versus 1,0,1. No immediate hazards modelled.

### 51. Lifecycle, reviews and end of life · `lifecycle-and-end-of-life`

What still needs power after the last picture?

`dependability.js:77` “Passivation means making leftover stored energy safe after all required actions.”

- Add `late-budget` after “Track the assumptions as hardware changes”. Mark 100 Wh available, 95 science leaves 5 versus 8 needed later. Shortfall 3 Wh changes the plan.
- Add `last-contact` after “Plan disposal and passivation”. Align last image, disposal check and final shutdown. Two required actions after science need a live link until confirmation.

## Small-satellite architectures

### 52. What changes when a spacecraft is small? · `small-satellites-introduction`

Keep the opening.

`trades.js:9` “An envelope is the space available after allowing for fittings.”

- Add `scale-body` after “A smaller box changes the design”. Draw full and half-width bodies, 60/2=30 cm. Keep a camera outline unchanged. Parts may no longer fit.
- Add `science-pixel` after “Keep the science requirement in view”. Same lake at 60 and 120 m spacing, 120/60=2 across one coarse cell. Science decides acceptable loss.

### 53. CubeSat standards and architectures · `cubesat-standards-and-architecture`

Can a box fit by volume yet jam in a doorway?

`trades.js:22` “U is a nominal unit. Use the actual dispenser drawing before deciding fit.”

- Keep `cubesat-standards-and-architecture` after “A standard envelope helps integration”. Retain 1U,6U,12U to one scale, dimension example short side 226 mm with rail exclusion. Usable width is smaller.
- Add `cube-fit` after “Compare platform families”. Overlay 240 mm instrument on 226×226×366 mm outline. 240−226=14 mm over aligned short side. Length alone cannot fix it.

### 54. Power, heat and pointing in a small volume · `small-satellite-constraints`

Halve every side of a parcel. How much wrapping paper do you save?

`trades.js:38` “Area uses two lengths and volume uses three.”

- Add `scale-grid` after “Area and volume scale differently”. Subdivide cube. 2×.5²=.5 m² and .2×.5³=.025 m³. Volume falls faster.
- Add `face-use` after “Use exterior surface deliberately”. Partition .5 m² face budget, .4 for cells leaves .1 m² for other uses. Shared surfaces compete.

**New lab** “Halve all lengths. Compare area, volume and inertia.” Scale s .25–1 (.5). Draw scaled cube and bars 2s²,.2s³,16s⁵. At 1 get 2,.2,16 and at .5 get .5,.025,.5 in m²,m³,kg·m². Uniform density only.

## Coupled subsystem design

### 55. Why can’t each subsystem be designed alone? · `coupled-design-introduction`

Keep the opening.

`trades.js:53` “A coupled budget changes when another part of the design changes.”

- Add `extra-images` after “One improvement changes several budgets”. At 6 and 10 min mark extra 4×60×20=4800 Mbit and 4×42/60=2.8 Wh. One decision changes two loads.
- Add `whole-limit` after “Check the spacecraft as a whole”. Paired daily bars 108.4 and 180.7 against 172.8 Gbit. Second exceeds by 7.9.

### 56. Tracing coupling between subsystems · `tracing-subsystem-coupling`

What else changes when a radio stays on longer?

`trades.js:66` “Read across a producer’s row to find what receives its output.”

- Keep `tracing-subsystem-coupling` after “Read the matrix from producer to receiver”. Keep source rows, receiver columns. Highlight transmitter→power and transmitter→heat, two affected cells. Direction matters.
- Add `longer-contact` after “Follow the demand in more than one direction”. Extend 32 to 40 min. Add 8×30/60=4 Wh and 8×60×.09=43.2 Gbit capacity. Extra contact has a cost.

### 57. A coupled resource trade · `coupled-resource-trade`

Can we take more pictures and still bring every one home?

`trades.js:87` “Headroom is the amount left before reaching a limit. State what each fraction divides by.”

- Add `science-load` after “Set the goal and preserve all the limits”. Plot generation 1.2×15.055×minutes versus 172.8 Gbit/day. Crossing 9.57 min. Ten fails.
- Add `binding-bars` after “Put headroom on a comparable scale”. Align five signed margins at zero. At six minutes battery 1−.26379/.30=12.07%, at ten data 172.8/180.66−1=−4.35%. Binding check changes.
- Add `energy-path` after “Use the same energy path in both checks”. Draw direct .85 and storage .85×.85×.90=.65025. Apply each loss once.

**Reuse `coupled-trade`** “Raise imaging from 6 to 10. Then try 40 minutes of contact, .50 m² array, 130 Wh and .06 m² radiator.” Imaging i 0–20 (6 min), contact d 0–60 (32 min/day), array A .24–.75 (.45 m²), battery B 65–200 (120 Wh), radiator R .03–.11 (.05 m²). Mass 79.905+4A+B/80+3R. Heat Q=14+42i/95.65, heater H=max(0,.85σR×273.15⁴−Q), temperature ((Q+H)/(.85σR))^.25. Loads dark 48+H, sun adds (42i+30d×95.65/1440)/60.04. Use 17 and 20 with direct and charge .85, discharge .90. Downlink 5.4d. Show all five checks against 85.5 kg, required array watts, 30%, 303.15 K and production. First two states above, third 83.71 kg, battery 24.35% used, all pass. Averaged heat and schedule only.

### 58. Reviewing Larkspur Concept’s conceptual design · `larkspur-design-review`

Would you sign off more imaging before the station confirms extra time?

`trades.js:103` “Record the exact settings with each result so someone else can repeat it.”

- Add `review-pair` after “Give the reviewer a reproducible case”. Compare 6 and 10 min, science 90.33 and 150.55 min/day from ×15.055. Hatch the undeliverable part.
- Add `conditional-link` after “Choose with conditions”. Extend capacity 172.8→216 Gbit for 32→40 min. 216−180.66=35.34 Gbit spare only if granted.
