# Orbital Mechanics and Space Systems · visual and language plan

28 lessons. Drawings 7 → 65. Lessons with a lab 7 → 12.

Read alongside the [course plan](orbital-mechanics-space-systems-course-plan.md). All line numbers refer to the current [content folder](../src/courses/orbital-mechanics-space-systems/content). Keep published order, routes, lesson and assessment identifiers, choices and keys. Use the opening as a lead or shorten an equivalent one already there. Each line note names a reading obstacle and gives replacement or bridging words. Expand abbreviations again on direct entry. Keep maths after the physical example.

Each bullet specifies one in-flow drawing immediately after the quoted concept. Keep means retain the existing subject and ID with the indicated changes. Replace retires that lesson’s previous drawing. Use the short quantity and object names as labels. Put arithmetic in the text alternative and the finding in the caption. Insert any extra comparison numbers into the surrounding example as illustrative inputs. Use the same pure calculation for the drawing and lab. Unless a lab is listed, the fixed comparison suffices.

Follow the [visual guide](visualization-design-language.md) and the Photonics and SAR pattern of a local diagram catalogue, subject parts and shared model functions. Use StaticFigure and FigureKit, direct ink labels, solid primary marks, dashed comparisons with different markers and hatched limits. Keep sentences outside the artwork. At 320 and 375 px stack the subject above its plot, then controls and reading. Keep units and the deciding tick visible. Use LabBench with keyboard controls, one paused clock, step and reset. Show missing evidence separately from zero. Test each pair below before rounding, include extremes and coincident marks, then check inline, zoom, focus return and 200% text in both themes on phone and 1280 px desktop. These are handoff checks. No app or test suite was run for this plan.

## Sequence and shared models

Start with arrows. At 3 explain the cross product with the right hand before using h. At 6 use a hinged card before the three rotations at 7. At 9 separate the moving point from the clock. At 11 introduce a rotating observer before the derivative. At 15 compare methods with identical forces before changing the forces at 16. At 26 fit one distance before a matrix. At 28 offer the supplied output as a reading path for non-programmers.

Share a focus-centred orbit, node arc, right-handed triad, rotating globe, station horizon and residual plot. Use km, s, μ = 398600.436 km³/s², R = 6378.137 km, spin ΩE = 7.292115×10⁻⁵ rad/s. Convert to SI at the existing orbit-model.js boundary. Angles below in degrees unless marked. Reused labs retain controls as follows.

- Elements (4, 6, 7). Closest radius q 6500–14000 km (7000), eccentricity e 0–1.6 (0.2), phase ν ±180° (45°), capped on open paths at ±acos(((1+e)/4−1)/e). p=q(1+e), r=p/(1+e cos ν), energy μ(e−1)/(2q). Plane position r(cos ν,sin ν,0), velocity √(μ/p)(−sin ν,e+cos ν,0). Spatial mode rotates both by Rz(node) Rx(tilt) Rz(argument) with defaults 35°,55°,25°, full turns except tilt 0–180°. Camera azimuth 0–360° (220°), elevation ±90° (30°) never alters state. No drag, no surface check. Keep four-q clipping explicit.
- Forces (16–17). Existing 500 km circular start, inclination 10–170° (98°), area/mass B 0.005–0.1 (0.02 m²/kg), density multiplier d 0–5 (1), duration 1–6 h (4). Toggle bulge on, drag and light off. Integrate both paths at 20 s, compare separation and a=−μ/(2 energy). For J₂ use 1.5 J₂ μ R²/r⁵ times (x(k−1),y(k−1),z(k−3)), k=5z²/r², J₂=0.00108263. Drag −1.1ρB|vrel|vrel with air rotating with Earth, ρ=2×10⁻¹² d exp((500−height in km)/65) kg/m³. Light adds 4.56×10⁻⁶×1.3B along +x in m/s². No eclipse, winds or changing Sun. Keep the initial force ranking separate from the final displacement.

## Public evidence and limits

- 1–11, 13–20, 28. [JPL parameters](https://ssd.jpl.nasa.gov/astro_par.html) give Earth GM 398600.435507, rounded here. [NGA WGS 84](https://earth-info.nga.mil/?action=wgs84&dir=wgs84) supports the equatorial radius and nominal spin. A sphere is a simplification. [NASA planetary orbits](https://science.nasa.gov/learn/basics-of-space-flight/chapter5-1/) supports the synchronous versus stationary distinction.
- 11–13, 28. [IERS time arguments](https://www.iers.org/iers/en/service/faqs/time/whatithetimeargumentforusingiersproducts-157) distinguishes orientation data epochs from the rotation calculation. No live time offset assumed.
- 22, 28. [Vallado et al., SGP4](https://celestrak.org/publications/aiaa/2006-6753/AIAA-2006-6753-Rev2.pdf) supports the model and TEME convention. [Orekit dependency table](https://test.orekit.org/site-orekit-14.0/faq.html) pairs 13.1.10 with Hipparchus 4.0.3. Did not verify the release day, Java output or external data snapshot.
- 17, 21–27. Pressures, lifetimes, margins, stations, measurements and vehicles here are teaching cases. No flight record, qualification practice or typical accuracy established. No confirmed incorrect scored key found in the lesson review. Unit and capstone keys have not been independently certified.

## Motion under gravity

### 1. How can a satellite keep falling? · `why-a-satellite-stays-up`

Throw a ball sideways. How far would the ground have to curve away for it to keep missing?

`introductions.js:16` Satellite sounds artificial. “The Moon also falls around Earth.”

- Keep `why-a-satellite-stays-up` after “Sideways motion carries the satellite past the ground”. Overlay tangent and orbit from one point, inward arrow and surface. At 10 s, ½×8.13×10²≈407 m below tangent, magnified. Gravity bends the path.
- Add `turn-arrows` after “An arrow can change while its length stays the same”. Quarter circle, tangent arrows of 7.55 km/s at 0° and 360/4=90°. Equal lengths can point different ways.

### 2. Gravity and the orbital state · `gravity-and-state`

Two drivers pass the same junction in different directions. Where will each be a minute later?

`foundations.js:16` Cartesian arrives in a cluster. “Write the three distances along perpendicular axes in a column. Give the time and the direction of each axis.”

- Add `fork-state` after “A position needs a velocity”. From (7000,0) km draw north and south tangents ±7.55 km/s. After 1 s their tips differ by about 15.1 km. Position alone is insufficient.
- Keep `gravity-and-state` after “Read the Earth-centred sketch”. Dimension centre, surface and craft, 7000−6378.137=621.863 km. Pull uses the whole radius.
- Add `radius-law` after “Acceleration points inward”. Plot inward acceleration against radius, 398600436/7000²=8.135 m/s² and at 14000 one quarter, 2.034. Doubling radius quarters pull.

### 3. Energy, angular momentum and Kepler’s laws · `energy-and-momentum`

Can a fast throw leave Earth for good?

`foundations.js:40` “Specific means per kilogram. Choose zero potential energy very far away.” Define ε before the subtraction.

- Add `energy-ledger` after “Specific energy is energy per unit mass”. Signed bars 7.5²/2=28.125 and −398600.436/7000=−56.943 MJ/kg. Total −28.818 means bound.
- Add `normal-hand` after “Angular momentum fixes the plane”. Draw x radius, y velocity, z out of page. h=7000×7.5=52500 km²/s. The normal fixes the plane.
- Add `equal-slices` after “Kepler’s three laws”. At 7000 and 14000 km draw equal-time sectors with transverse speeds in ratio 2:1. Equal area means a longer arc close in.

### 4. Circular, elliptic, parabolic and hyperbolic motion · `conic-trajectories`

A tracking plot ends at the edge of the screen. Will the craft return?

`foundations.js:60` “The focus is where Earth’s centre sits. Measure ν from the nearest point.” Give a circle a chosen zero direction.

- Add `focus-family` after “Shape about the attracting focus”. Nest e=0,0.6,1,1.4 at q=7000 km, common focus. Only the first two close.
- Add `apsis-rule` after “Apsides and the signed semimajor axis”. Mark 7000 and 9000 from focus. Half-span (7000+9000)/2=8000 km, offset 1000, e=1000/8000=0.125. The centre is displaced.
- Add `period-rail` after “Speed and period”. Plot period versus a, 2π√(8000³/μ)=7121 s versus 5829 at 7000. Larger orbits take longer.

**Reuse `orbit-elements`** “Keep 7000 km. Move e from 0 through 0.6 to 1 and 1.4. Which curves come back?” Redraw planar orbit and energy gauge. At 0 and 0.6 far radius q(1+e)/(1−e)=7000 and 28000 km. At 1 energy is zero and no far point exists. Use Elements limits above.

## Shape, orientation and time

### 5. What information describes an orbit? · `describing-an-orbit`

Tilt a paper hoop over a globe. Can someone else put it back exactly?

`introductions.js:30` “The reference plane is the flat sheet we measure tilt from.” Introduce the equator here.

- Add `hinged-card` after “An ellipse can be lifted off the page”. Draw a common hinge on two sheets tilted 0° and 55°. The outline in its own sheet stays unchanged.
- Add `date-dot` after “The moving dot needs a date”. Same circle, two time stamps 0 and 5828.5/4≈1457 s, dots a quarter turn apart. A path needs a date to locate the craft.

### 6. Classical orbital elements and singularities · `classical-elements`

A tilted hoop can turn round the globe without changing its tilt. Which angle changed?

`foundations.js:83` “The ascending node is where the craft crosses northwards. Its direction round the equator is the right ascension of the ascending node (RAAN).”

- Add `node-angles` after “Three angles orient the orbit”. Draw equator and tilted ring, crossing arrow, node 35°, tilt 55°, then 35° argument and 70° phase in plane. Start each arc on its own baseline.
- Add `circle-origin` after “Some orbit shapes leave an angle undefined”. Overlay circular arcs 35+70=0+105=105°. The dot survives loss of a closest point.

**Reuse `orbit-elements`** “Turn the node from 35° to 90° at 55° tilt. Then set e to zero and swap 35° + 70° for 0° + 105°. Does the dot move?” Elements, spatial. At q=7000 both circular cases give z=7000 sin55° sin105°=5539 km to nearest km. At tilt 0° z=0 and the node is undefined.

### 7. Convert orbital elements and Cartesian states · `state-conversions`

A phone rotates a map. The position pin and travel arrow must both turn.

`foundations.js:106` “Perifocal means measured in the orbit’s own plane, starting towards its closest point.” Read products from the right.

- Add `plane-state` after “Construct position and velocity in the orbit plane”. At ν=0 mark p=7000×1.1=7700 km and transverse speed √(μ×1.1/7000)=7.914 km/s. Radial speed vanishes.
- Add `rotate-state` after “Rotate both vectors into inertial coordinates”. Draw successive axes for 60°,30°,90°. Rotate (7000,0,0) to (−5250,3500,3031) km. Length is unchanged.
- Add `inverse-state` after “Recover elements with oriented angles”. Draw node and normal, then collapse tilt to 0°. Node length proportional to sin i falls from 0.5 at 30° to zero. Suppress its angle.

**Reuse `orbit-elements`** “Set q to 7000, e to 0.10 and both in-plane angles to zero. Turn node and tilt together from 0° to 90°.” Elements, spatial. Component arrows change from (7000,0,0) km and (0,7.914,0) km/s to (0,7000,0) and (0,0,7.914). First node is conventional.

### 8. Why does the angle advance unevenly? · `why-orbital-angle-is-not-a-clock`

A clock ticks evenly. Why does the satellite seem to hurry through one end of the oval?

`introductions.js:44` “Sweep means the patch covered by the line from Earth as the craft moves.”

- Add `sweep-clock` after “Equal times sweep equal areas”. Shade 2 equal intervals each T/8, area πab/8 each, a and b the half-width and half-height. Near arc spans more angle.
- Add `auxiliary-circle` after “A circle connects the clock to the ellipse”. Enclose ellipse a=10000, e=.25 in circle, offset ae=2500 km. Project vertically at circle angle 90°. Circle and ellipse share x, not angle from Earth.

### 9. Anomalies and Kepler’s equation · `orbital-time-of-flight`

A quarter of the journey time has passed. Has the craft made a right turn around Earth?

`foundations.js:149` “Mean anomaly M is the angle on an even clock. E labels the helper circle. ν points from Earth to the craft.”

- Keep `orbital-time-of-flight` after “Advance time on an ellipse”. Keep circle and ellipse, mark M=2π/4=π/2 and E≈1.813 rad for e=.25. Clock and helper point differ.
- Add `solve-clock` after “Solve then recover the geometric position”. Plot E−.25 sin E against E. Horizontal π/2 meets it near 1.813. Newton’s first move π/2+.25=1.8208 overshoots.
- Add `open-clock` after “Open conics use different clocks”. Compare closed e=.25 loop and open e=1,1.4 paths with arrows both ends. Only one carries a period tick.

**New lab** `ellipse-clock`. “At a quarter turn raise e from zero to 0.25. Which point runs ahead?” Fraction f 0–1 (.25), e 0–.35 (.25), a=10000 km. Solve E−e sin E=2πf. Link circle cursor to x=a(cos E−e), y=a√(1−e²)sin E. At e=0 (0,10000), at .25 (−4903,9399) km and at f=0 (7500,0). Closed two-body only.

## Earth and observations

### 10. An orbit above a turning Earth · `orbit-above-a-turning-earth`

Spin a globe under a fixed hoop. Does the next crossing pass the same town?

`introductions.js:58` “A ground track joins the places directly below the craft.”

- Add `spin-shift` after “Two views of one motion”. Mark equator crossing, Earth turns 5828.5×ΩE×180/π=24.35° east. Next crossing lies west on the map.
- Add `sky-line` after “A station has a local sky”. Draw a station tangent and rays at 0°,10°,90°. A roof cutting off 10° hides the first ray.

### 11. Inertial, rotating and local reference frames · `reference-frames`

Watch a tree from a moving train. What counts as still depends on the observer.

`prediction.js:15` “Inertial axes here point towards distant stars. Earth-fixed axes turn with the ground.”

- Keep `reference-frames` after “Two sets of axes, one spacecraft”. Show same equator point at 0° and 90° Earth turn. Fixed coordinates stay (R,0), inertial become (0,R).
- Add `moving-axes` after “Include the change in the axes when converting velocity”. Draw eastward velocity ΩE R=0.4651 km/s and subtract it. A ground mark reads 465.1−465.1=0 m/s locally.

### 12. Time scales and Earth orientation · `time-and-earth-orientation`

Two clocks show the same digits. Did they label the same instant?

`prediction.js:34` “A time scale tells us how to count and label seconds. UT1 follows Earth’s turn.” Distinguish civil labels from elapsed seconds.

- Add `clock-rulers` after “A timestamp has a scale”. Align atomic and terrestrial rulers. TT−TAI=32.184 s, show 0 and 32.184 at one event. Labels differ at one instant.
- Add `meridian-error` after “Account for each motion of Earth’s axes”. Magnify meridian wedge for 1 s, arc RΩE×1=465.1 m at equator. A small timing error moves the map.

### 13. Ground tracks and station visibility · `ground-tracks-and-visibility`

The satellite is above the horizon but behind a hill. When can the dish see it?

`prediction.js:53` “The point directly underneath is the sub-satellite point.” Define a mask as the lowest usable elevation before testing it.

- Add `wrap-track` after “Project a propagated position”. Split line at +179° to −179°, 360−358=2° east. Avoid a false full-width crossing.
- Add `local-sky` after “Subtract the station before measuring elevation”. Station tangent and 600 km overhead ray. Elevation atan2(600,0)=90°. Elevation starts at the local horizon.
- Add `mask-window` after “Find when a pass begins and ends”. Plot first falling arc with 10° and 30° cuts at 264.8 and 128.3 s from start. Only the end of this pass is in view.

**Reuse `ground-track`** “Raise the mask from 10° to 30°. How much of the first window remains? Move the station north.” Keep linked map and elevation. Altitude 400–2000 km (600), tilt 0–180° (55), latitude ±85°, longitude ±180° (both 0), mask 0–60° (10), elapsed 0–100% of two periods (0). Rotate circular r by −ΩEt, subtract station, elevation=asin(local up component/range). Bisect crossings. Defaults give 90° initially, then 264.83 versus 128.32 s to loss. Sphere only, grazing events can fall between samples.

## Dynamics beyond a conic

### 14. What goes into an orbit prediction? · `what-an-orbit-prediction-contains`

Two weather apps disagree. Did they use different physics or just different time steps?

`introductions.js:72` “A state gives starting position and velocity together at one instant.”

- Add `start-date` after “A prediction starts from an instant”. On a time ruler offset starts by 1 s at 7.5 km/s, about 7.5 km along path. Match dates first.
- Add `step-count` after “A time step changes the calculation”. On 120 s parallel rulers mark 120/60=2 versus 120/30=4 steps. Same endpoint permits comparison.

### 15. Analytical and numerical propagation · `propagation-methods`

How much does a route estimate change if we calculate twice as often?

`prediction.js:75` “Runge–Kutta of order four (RK4) blends four estimates of the rate of change into each step.”

- Add `rk-samples` after “Step the full state”. Place four slope arrows at 0,30,30,60 s for a 60 s step, distinguish trial midpoint states. Weights (1+2+2+1)/6=1.
- Add `step-error` after “Compare at a common epoch”. Log axes maximum step and end error, mark hypothetical 32/2⁴=2 m for 60→30 s. This is a trend, not the lab output.

**Reuse `propagation-comparison`** “Halve the maximum step twice from 120 s. Read the final gap each time.” Step 10–180 s (120), e 0–.55 (.2), q=7000. For T=2π√((q/(1−e))³/μ), use h=T/ceil(T/step). Advance (v,−μr/r³) with the four weighted slopes, plot distance to Kepler and energy drift. At 120,60,30 s maxima end gaps 388.064,18.363,0.968 m. No extra forces or observational error.

### 16. Oblateness and J2 node drift · `oblateness-and-node-drift`

Why does a crossing line on today’s map turn a little tomorrow?

`prediction.js:97` “J₂ is a number describing the leading effect of the equatorial bulge on gravity.” Remind readers that a node is a crossing.

- Add `bulge-section` after “Earth’s equatorial bulge alters gravity”. Exaggerate equatorial bulge over sphere, label pole, equator and J₂≈1.083×10⁻³. Effect depends on latitude.
- Add `node-sign` after “Use the long-term rate of drift”. Plot −1.5J₂n(R/p)²cos i versus tilt, a=p=7000 km. At 82°,90°,98° mark −1,0,+1°/day approximately. Tilt reverses drift.

**Reuse `perturbations`** “Use only the bulge. Try 82°, 90° and 98°. Watch the direction of the node.” Forces, plot mean rate beside actual path gap. At the lab radius 6878.137 km expect −1.06481,0,+1.06481°/day. Zero mean drift need not give zero separation.

### 17. Drag, radiation pressure and other forces · `drag-and-radiation`

Hold a sheet edge-on to a breeze, then face-on. Which way does it pull harder?

`prediction.js:128` “Subtract the air’s velocity first. The arrow left over is vrel, the craft’s speed and direction through the air.”

- Add `relative-wind` after “Drag uses velocity through the atmosphere”. Draw along-track example 8000−500=7500 m/s. Drag points back with ½×10⁻¹²×2.2×.02×7500²=1.238×10⁻⁶ m/s².
- Add `light-push` after “Photons transfer momentum”. Draw illuminated faces B=.02,.04 and arrows 4.56×10⁻⁶×1.3B=1.186,2.371×10⁻⁷ m/s². Twice the area doubles the push.

**Reuse `perturbations`** “Turn off the bulge. Try drag and light separately, then double area per mass.” Forces. Link acceleration arrows to axis change and path gap. Light alone gives the two values above. Drag alone at d=0 gives exactly zero gap. The atmosphere is synthetic.

## Orbit design

### 18. What does it mean to choose an orbit? · `what-choosing-an-orbit-means`

A small push on a swing changes how far it reaches on the other side.

`introductions.js:86` “A coast is the part of the trip with the engine off.”

- Add `velocity-kick` after “Each coasting path begins with a velocity”. Same point, tangent arrows 7.546 and 8.004 km/s. Difference .458 km/s changes the future path.
- Add `far-end` after “The effect can appear across the orbit”. Overlay circle and transfer, shared 7000 near point and 9000 km far point. The opposite end rises 2000 km.

### 19. Hohmann transfers and plane changes · `impulsive-manoeuvres`

A satellite needs a higher circular route. Why push twice?

`missions.js:15` “Coplanar means both circles lie on one flat sheet. Model each short push as an instant change of velocity.”

- Keep `impulsive-manoeuvres` after “Connect two coplanar circles”. Retain tangent ellipse and burns. a=(7000+9000)/2=8000 km, coast π√(a³/μ)=3561 s. The second burn rounds the path.
- Add `plane-chord` after “Plane changes are vector differences”. Draw two 7.546 km/s arrows separated by 10°. Join tips, 2×7.546 sin5°=1.315 km/s. Turning costs speed change even at equal speeds.

**New lab** `transfer-cost`. “Raise the outer radius from 7000 to 9000 km. Which push is larger?” Slider 7000–14000 km (9000), inner 7000. Redraw transfer, paired bars of absolute speed difference using √(μ(2/r−1/a)) and √(μ/r). At equal radii both 0, suppress unnecessary coast. At 9000 about .458 and .430 km/s. Instant coplanar burns only.

### 20. Earth orbit regimes and mission trades · `orbit-regimes`

A rooftop dish stays still all day. Which orbit allows that?

`missions.js:34` “Compare distance to the surface with distance to Earth’s centre. A sidereal day measures one turn against the stars.”

- Add `orbit-scale` after “Compare low, medium and high-altitude views”. Concentric radii 7000 and 42164 km with scale break labelled if needed. Ratio 6.02. Higher craft see farther round Earth.
- Add `fixed-longitude` after “Geostationary adds geometry to synchronism”. Draw equator and tilted same-period tracks, a=(μ(86164/2π)²)^(1/3)=42164 km, height≈35786. Only circular prograde equatorial case stays fixed.
- Add `sun-node` after “Sun synchronism controls the lighting schedule”. Mark noon direction on days 0 and 10, advance 10×360/365.24≈9.86°. Matching node drift keeps local solar time close.

## Spacecraft and operations

### 21. What happens between ground contacts? · `spacecraft-between-ground-contacts`

A camera takes a picture out of phone range. Where does the picture wait?

`introductions.js:100` “The bus is the equipment that keeps the instrument running.”

- Add `store-image` after “The instrument rides on a spacecraft”. Cutaway camera, recorder, dish. One stored image between exposure and transmission bridges a gap.
- Add `sun-contact` after “Sunlight and radio contact have different schedules”. On 96 min ruler shade eclipse 64–96 and contact 80–86. Overlap 6 min. A radio link can work in darkness.

### 22. Two-line elements and SGP4 · `tle-and-sgp4`

A timetable was printed last week. How far can you trust it today?

`missions.js:53` “An epoch is the time the fitted numbers describe.” Explain a missing decimal before reading the fields.

- Add `tle-digits` after “Decode the epoch and units first”. Align seven digits 0012500 over a place-value ruler. 12500/10⁷=.00125. The decimal is implied.
- Add `model-time` after “Mean elements belong to the model that fitted them”. Day strip with 15 intervals, 86400/15=5760 s. Mark mean cycle separately from a station crossing. It cannot promise a pass time.

### 23. Spacecraft subsystems and mission budgets · `spacecraft-subsystems`

Will the camera still have power on the dark side?

`missions.js:73` “A mode is a set of jobs running together.” Separate energy held from power drawn.

- Keep `spacecraft-subsystems` after “Follow one observation through the spacecraft”. Retain instrument, recorder and dish. A 6 min contact at 4 Mbit/s drains 6×60×4=1440 Mbit=180 MB. Data must wait for contact.
- Add `dark-load` after “Budget around the orbit timeline”. Battery cross-section, 45×32/60=24 Wh delivered, 24/(.8×.9)=33.33 Wh installed. Only part is usable.

**New lab** `eclipse-reserve`. “Double darkness from 16 to 32 minutes. Watch the capacity mark.” Minutes 0–48 (32). Plot delivered and nominal Wh against time using the two equations above. Expect 12/16.67 then 24/33.33 Wh. Constant load, no ageing.

### 24. Space environment and mission lifetime · `space-environment`

A rechargeable lamp wears out after repeated use. How many cycles should a satellite battery survive?

`missions.js:92` “An exposure counts what reaches a part over time. A test needs both a level and a duration.”

- Add `cycle-ruler` after “Exposure depends on the orbit and vehicle”. Repeat eclipse marks every 96 min on a day ruler. 1440/96=15 cycles if every orbit has one.
- Add `cycle-margin` after “Turn hazards into quantities and tests”. Compare 180×15=2700 cycles with 1.2×2700=3240. Extra 540 are a chosen test allowance.

## Orbit evidence

### 25. How do we know which orbit a satellite follows? · `how-we-know-an-orbit`

A friend says they are a kilometre away. Can you tell which direction to walk?

`introductions.js:114` “Range means straight-line distance. A single distance leaves many possible directions.”

- Add `range-ring` after “A measurement leaves possibilities open”. Draw 1 km circle in a map slice and two candidate points 2×1=2 km apart. Both fit.
- Add `held-arc` after “Evidence has a time horizon”. Timeline with three earlier observations and one later point withheld, 4−1=3 used. Later evidence checks prediction.

### 26. Orbit determination from measurements · `orbit-determination`

A distance reading is 12 metres longer than predicted. How much higher could the craft be?

`evidence.js:16` “The residual is what was measured minus what we predicted.” Give its sign before introducing weights.

- Keep `orbit-determination` after “Make a prediction for each measurement”. Retain east/up triangle 600,800,√(600²+800²)=1000 km. Magnify 1000.012−1000=12 m. A vertical metre adds only .8 m of range.
- Add `weighted-points` after “Adjust a trial state using residuals”. Plot offsets +30,−10 m with spreads 10,20. Inverse-square weights 4:1 put the fit at (120−10)/5=22 m. Tighter evidence pulls harder.
- Add `row-lines` after “Separate observability from fit quality”. In east/up plane draw .6x+.8y=12 and −.8x+.6y=4. Intersection (4,12) m. Parallel repeats cannot fix both.

**New lab** `range-fit`. “Hold east fixed. Change the range residual from +12 to −12 m. Which way does the correction move?” Residual ±20 m (+12). Slide dot on vertical rail by residual/.8, giving +15 then −15 m, 0 at zero. Local linear approximation, one unknown.

### 27. Orbit uncertainty and validation evidence · `uncertainty-and-validation`

A small speed error can put a bus minutes late. How does a satellite prediction spread out?

`evidence.js:46` “δ means an error. σ describes the typical spread of repeated errors.” Explain independence before adding variances.

- Add `spread-fan` after “Propagate a single along-track error first”. Plot time 0–600 s and two slopes ±.1 m/s. End offsets ±60 m grow from zero.
- Add `variance-legs` after “Carry a covariance with its frame and epoch”. Right triangle 20 m and .1×600=60 m, hypotenuse √4000=63.25 m. Independent spreads combine by squares.
- Add `validation-strip` after “Distinguish verification, fit and validation”. Separate fit and withheld intervals at 600 s. Label example prediction 100 and observed 112 m, difference +12. Only withheld points check new predictions.

**New lab** `drift-spread`. “Move the prediction from now to 600 s. Where does speed uncertainty take over?” Time 0–1200 s (600), plot √(20²+(.1t)²) and components, 20 m now, equal components at 200 s give 28.28 m, 63.25 m at 600 s. No correlation or acceleration.

### 28. Reproduce an orbit workflow with Orekit · `orekit-workflow`

Two route calculators agree. Can we check them with a result we already know?

`evidence.js:66` “A benchmark is a case with a known answer. Orekit is a Java library for calculating orbits.” Give the expected turn before installation.

- Add `quarter-check` after “Start with a reproducible benchmark”. Draw circle and tangent arrows, T/4=5828.5/4=1457.1 s. (7000,0) becomes (0,7000) km, velocity points left.
- Add `dated-station` after “Add Earth data and a station”. Overlay fixed star axes and rotating station at start and end. ΩE×1457.1≈.1063 rad=6.09°. Earth data matter for the observer.
