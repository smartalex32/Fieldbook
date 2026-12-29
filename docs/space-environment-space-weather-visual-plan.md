# Space Environment and Space Weather · visual and language plan

49 lessons. Drawings 24 → 112. Lessons with a lab 13 → 28.

Read alongside the [course plan](space-environment-space-weather-course-plan.md). All line numbers refer to the current [content folder](../src/courses/space-environment-space-weather/content). Keep published order, routes, lesson and assessment identifiers, choices and keys. Use the opening as a lead or shorten an equivalent one already there. Each line note names a reading obstacle and gives replacement or bridging words. Expand abbreviations again on direct entry. Keep maths after the physical example.

Each bullet specifies one in-flow drawing immediately after the quoted concept. Keep means retain the existing subject and ID with the indicated changes. Replace retires that lesson’s previous drawing. Use the short quantity and object names as labels. Put arithmetic in the text alternative and the finding in the caption. Insert any extra comparison numbers into the surrounding example as illustrative inputs. Use the same pure calculation for the drawing and lab. Unless a lab is listed, the fixed comparison suffices.

Follow the [visual guide](visualization-design-language.md) and the Photonics and SAR pattern of a local diagram catalogue, subject parts and shared model functions. Use StaticFigure and FigureKit, direct ink labels, solid primary marks, dashed comparisons with different markers and hatched limits. Keep sentences outside the artwork. At 320 and 375 px stack the subject above its plot, then controls and reading. Keep units and the deciding tick visible. Use LabBench with keyboard controls, one paused clock, step and reset. Show missing evidence separately from zero. Test each pair below before rounding, include extremes and coincident marks, then check inline, zoom, focus return and 200% text in both themes on phone and 1280 px desktop. These are handoff checks. No app or test suite was run for this plan.

## Reading path and common models

Introduce area, rate and accumulated count in 2. Label all logs by decades before 7. Introduce angle to field in 12 and preview the dipole and L in 15, before the full explanation at 18. At 19 remind readers that a field component has a sign. Before 25 separate neutral particles from electrons. At 30 distinguish deposited energy and incoming particles. At 43 calculate one forecast error before sampling hundreds. Keep 49 tied to both a three-year science minimum and an illustrative five-year post-mission allowance.

Reuse a Sun–Earth axis, signed field arrows, meridian and equatorial cuts, time lanes, log axes, shield section, and percentile markers. Use the existing pure functions in labs/models.js. Keep the Earth radius here at 6371 km. Draw Kittiwake A (450 km, 51.6°) and B (700 km, near polar) as fictional alternatives.

- Dipole (15–16). Proton default or electron. Energy .1,.5,1,5,10,25,50 MeV (10), pitch 5–90° (30 mirror, 90 drift), L 1.5–6.5 (4). B₀=29.733 µT. B=B₀√(1+3sin²λ)/(L³cos⁶λ), r=L R cos²λ. Link cursor to latitude λ and side view. Ideal static dipole, no scattering. Label incomplete turns at the 60000-step cap and distinguish analytic electron estimates from traced protons.
- Density (25,27,36,44). Use the existing msis-table.js frozen global averages for 20 March 2026, interpolate logarithms of positive densities. Quiet, moderate (default), active pairs of F10.7 and ap are (65,7),(140,15),(250,100). Height 350–700 km (450), factor 1–3 (2) gives divide/multiply sensitivity for 25 and 27. No local weather, seasons or forecast. Keep scale changes explicit.
- Dose (30,46). Select A (default), B, medium orbit, geostationary or interplanetary. Aluminium equivalent t 1–10 mm (2.5), years 1–10 (3), factor 1–3 (2), rating 10/30/100 krad(Si) (30). For the chosen REGIMES coefficients plot annual E exp(−t/e)+P/(1+t/p)^k+X(1−exp(−t/.9))exp(−t/18)+floor. X defaults to zero. Multiply by years, then factor for the requirement. Show the ×/÷2 sensitivity separately. Illustrative curves only, no material transport or device qualification.
- Ensembles (43–44). 160 draws, seed 2020–2050 (2026), existing normal generator and percentile interpolation. Reuse the same draws across changes. Show counts as well as fractions. Shading reflects the chosen sample only.

## Public evidence and limits

- 4–11, 20–22, 41–43. [NOAA scales](https://www.swpc.noaa.gov/noaa-scales-explanation) lists R2 at M5, S2 at 100 proton flux units for ≥10 MeV and G thresholds. [NOAA observed G5](https://www.swpc.noaa.gov/news/g5-conditions-observed) confirms 10 May 2024. [NASA irradiance](https://earth.gsfc.nasa.gov/climate/projects/solar-irradiance/science) supports the rounded 1361 W/m². [ESA Vigil](https://www.esa.int/ga/articles/about-us/directorates/operations/space-safety/vigil/vigil-s-tools-as-a-space-weather-reporter) describes the planned side view. No launch date assumed. A scale crossing alone cannot predict a specific outage.
- 1–3, 12–19, 23–28, 38–40, 44–49. [ECSS environment standard](https://ecss.nl/standard/ecss-e-st-10-04c-rev-1-space-environment-15-june-2020/) covers environmental inputs. [Fang et al.](https://repository.library.noaa.gov/view/noaa/53091/noaa_53091_DS1.pdf) supports the February 2022 low-altitude drag case. No loss fraction transferred to Kittiwake. Did not reproduce the table generator, rederive empirical fit coefficients or verify a jurisdictional disposal deadline.
- 29–37. [NASA materials handbook](https://standards.nasa.gov/sites/default/files/standards/NASA/Baseline-w/CHANGE-2/2/Historical/NASA-HDBK-6024_Reval.pdf) documents polymer erosion experiments. Use the lab yield as an assumption, not a generic coating property. No actual part data, calibrated dose, spacecraft risk or live forecast verified. No confirmed wrong lesson key. Unit and capstone items were not independently certified.

## Space environment orientation

### 1. What does a spacecraft meet after launch? · `space-environment-introduction`

A camera in orbit starts losing height. Would it fare better higher up?

`sun.js:6` “Near polar means passing close to both poles.” Label A and B immediately.

- Replace `kite-orbits` after “Meet Kittiwake”. Globe section with 450 and 700 km arcs. 700−450=250 km separates the sampling heights.
- Add `kite-path` after “Follow the change”. Show sunlight reaching upper air, expanded gas band and backward drag at the craft. Compare 1.77/.051≈35 times density at A in the moderate example. Height changes exposure.

### 2. Drivers, environments and effects · `drivers-environments-and-effects`

How much rain collects when a heavy shower turns to drizzle?

`sun.js:15` “Flux is how many cross a unit area each second. Fluence is the accumulated number per area.”

- Replace `solar-paths` after “Follow four paths from the Sun”. Draw rays, wind, embedded field and fast particles leaving Sun. Light crosses 149.6 million km/300000≈499 s. Different signals arrive separately.
- Add `flux-stairs` after “Count particles crossing a surface”. Plot 200 for 30 s then 50 for 60 s. Areas 6000+3000=9000 particles/cm². The shorter interval contributes more.

**New lab** “Double the weak interval from 60 to 120 s.” Duration 0–180 s (60). Move step end and show 6000+50t. 9000→12000 particles/cm², 6000 at zero. Constant rates, fixed facing.

### 3. Observations, models and decisions · `observations-models-and-decisions`

A forecast and a local thermometer disagree. Which time and place did they describe?

`sun.js:27` “Empirical means fitted to observations.”

- Replace `density-point` after “Put the time and place on the reading”. Plot 12:00 at 450 km, dot 4 and dashed 3 in 10⁻¹² kg/m³. Difference +1 in those units.
- Add `ratio-check` after “Ask what supports the estimate”. Draw observed/model ratio 4/3=1.33 on ruler with agreement at 1. One point does not establish bias.

## Solar structure and activity

### 4. Why does the Sun’s output change? · `solar-activity-introduction`

Why can a quiet-looking Sun still change our radio reception?

`sun.js:40` “The photosphere is the Sun’s visible surface. The corona is its thin outer atmosphere.”

- Add `sun-edge` after “Look at the visible surface”. Section with bright disc and spot, surface radius marked as one solar radius. A dark spot is still luminous.
- Add `sun-clocks` after “Watch two clocks”. Contrast one 10 min burst with 11×365≈4015 days for a cycle. Separate scales. Events sit within slower changes.

### 5. Solar structure and radiant output · `solar-structure-and-radiation`

How much sunlight would a panel catch farther from the Sun?

`sun.js:48` “Irradiance is power arriving per square metre.”

- Replace `sun-core` after “Trace energy outward”. Cutaway core, radiative layer and convective layer. Three regions transfer energy in different ways.
- Add `sphere-area` after “Spread the same power across a bigger sphere”. Draw shells at 1 and 1.5 astronomical units. Same rays cover 1.5²=2.25 times area, 1361/2.25=605 W/m².
- Add `band-filter` after “Use the wavelength the effect responds to”. Aligned broadband and narrow ultraviolet windows over schematic spectrum. One narrow band is only part of total power.

**New lab** “Move the panel from 1 to 1.5 astronomical units.” Distance .5–2 (1). Spread rays and plot 1361/r². Expect 1361,605,340.25 W/m² at 1,1.5,2. Normal incidence, constant Sun.

### 6. Sunspots, magnetic activity and the solar cycle · `sunspots-and-the-solar-cycle`

Can one busy day tell us whether a season is busy?

`sun.js:61` “A proxy is a quantity we can measure that tracks another quantity of interest.”

- Replace `spot-groups` after “Read a changing population”. Two discs with six spots in one versus two groups. Same spot count, different grouping. Label both counts.
- Add `radio-average` after “Keep today and the background separate”. Plot 150 against 81-day mean 120 solar flux units. Difference 30, or 25% above mean. Both enter the model.

### 7. Solar flares and radio blackouts · `flares-and-radio-blackouts`

A distant radio station fades on a sunny afternoon. What changed above the transmitter?

`sun.js:74` “A flare is a sudden brightening. Its X-rays change how the upper air absorbs radio waves.”

- Replace `flare-scale` after “Read the letter and multiplier together”. Log ladder M1,M5,X1, mark 5×10⁻⁵/10⁻⁵=5 and R2 threshold. Letters span decades.
- Add `sunlit-path` after “Find the affected radio path”. Cut Earth at terminator with day and night high-frequency rays. Hatch dayside absorption. Only one path sees direct flare light.

**New lab** “Raise the peak from M1 to M5, then X1.” Selector M1/M5/X1 (M5). Move marker at 1,5,10 times 10⁻⁵ W/m², thresholds R1,R2,R3. No local link forecast.

## Solar wind, eruptions and energetic particles

### 8. What fills the space between the Sun and Earth? · `solar-wind-introduction`

A flash arrives before material from the same eruption. How far apart can they be?

`sun.js:87` “Plasma is a gas containing free electrons and charged atoms.”

- Add `wind-out` after “An expanding atmosphere”. Draw expanding parcel at 400 km/s, one hour spans 400×3600=1.44 million km. Outflow carries matter.
- Add `arrival-rails` after “Several signals from one event”. Compare light 499 s with wind 149.6 million/400=374000 s≈4.33 days. Break time axis explicitly.

### 9. The solar wind and interplanetary magnetic field · `solar-wind-and-imf`

Would twice as many slower particles push harder?

`sun.js:94` “Dynamic pressure here counts momentum flow. Use mass density times speed squared, with no half.”

- Replace `wind-bars` after “Count momentum arriving per second”. SI arrows at 5 cm⁻³, 400 km/s. 5×10⁶×1.673×10⁻²⁷×400000²=1.34 nPa. Double speed gives 5.35 nPa.
- Add `wind-field` after “Track the field direction separately”. Two equal flows with Bz ±10 nT. Same pressure, reversed field. Direction is separate.

**New lab** “Double density and halve speed together.” Density 1–20 cm⁻³ (5), speed 200–800 km/s (400). Redraw flow and pressure bars using product above. 5,400→1.338 nPa, 10,200→.669. Protons only.

### 10. Coronal mass ejections and their arrival · `coronal-mass-ejections`

A weather front is heading this way. When should we start watching?

`sun.js:107` “A sheath is compressed material ahead of the magnetic cloud.”

- Replace `front-shell` after “Recognise the cloud and the material ahead”. Draw shock, sheath and cloud on one outward axis, three features in arrival order. Front and cloud differ.
- Add `front-time` after “Estimate the time from distance over speed”. Plot 149600000/(3600v). At 800,1000,1200 km/s mark 51.94,41.56,34.63 h. Faster travel shortens time unevenly.

**New lab** “Try 800 then 1200 km/s.” Speed 400–2000 (1000). Slide arrival marker using plotted equation and three checks. Direct constant-speed travel only.

### 11. Solar energetic particles and galactic cosmic rays · `energetic-particles-and-cosmic-rays`

A particle counter jumps. Which particles did it count?

`sun.js:121` “State the minimum energy with the rate. Each proton counted here has at least 10 MeV.” Use ≥ consistently in the example.

- Replace `particle-pop` after “Watch the event population”. Plot steady background plus transient pulse, 20+400=420 proton flux units illustrative. A burst is superimposed on background.
- Add `proton-ruler` after “Read the proton threshold with its energy band”. Log ticks 10,100,1000. At 420, 100≤420<1000 gives S2. Keep ≥10 MeV beside axis.

## Space plasma and charged-particle motion

### 12. How does a magnetic field steer a particle? · `plasma-and-particles-introduction`

Why does a charged particle follow a corkscrew path?

`geospace.js:6` “Pitch is the angle from the field direction to the particle’s velocity.”

- Add `sideways-force` after “A sideways push”. At one particle draw velocity right, field into page, positive force up, 90°. Sideways force turns motion.
- Add `helix-split` after “Follow two parts of the motion”. Unit velocity at 30°, cross-field sin30=.5 and along cos30=.866. A helix combines both.

### 13. Plasma density, temperature and shielding · `plasma-fundamentals`

How far can a small electric disturbance be felt in a gas of charges?

`geospace.js:15` “Screening means nearby charges partly cancel the disturbance. The Debye length is its characteristic distance.”

- Add `charge-cloud` after “Count the particles and their random motion”. Show equal counts of six positive and six negative charges in bulk, 6−6=0 overall. Local concentrations can differ.
- Add `screen-length` after “Estimate what a charge can influence”. Plot √(ε₀E/(ne²)) with E=1 eV=1.602×10⁻¹⁹ J. At 10⁶ m⁻³ about 7.43 m, at four times density 3.72 m. More charges shorten reach.

**New lab** “Quadruple density at fixed energy.” Density 1–9 million/m³ (1). Shrink screening ring with equation above. 1→7.43 m,4→3.72,9→2.48. Electron screening only.

### 14. Gyration, gyroradius and pitch angle · `gyration-and-pitch-angle`

What happens to the loops if the particle travels more nearly along the field?

`geospace.js:30` “Gyration means circling a field line. A gyroperiod is the time for one turn.”

- Add `gyro-split` after “Turn without changing speed”. Draw helix from end and side, 90° versus 30°. Perpendicular momentum falls by sin30=.5.
- Add `gyro-time` after “Separate radius from rate of rotation”. Radius at 100 nT is 2.31×10⁻²¹/(1.60×10⁻¹⁹×10⁻⁷)≈144 km. Equal period ticks .656 s despite radius change.

**Reuse `particle-motion`** “Lower pitch from 90° to 30°, then change charge sign by choosing an electron.” Proton default/electron, 1–1000 keV (10), 0–90° (90), 20–300 nT (100). γ=1+K/(mc²), p=mc√(γ²−1), radius=p sin α/(abs(q)B), period=2πγm/(abs(q)B). Linked end/side traces. Proton radii 144.497→72.249 km, zero at 0°. Uniform field, no collisions.

### 15. Magnetic mirrors and the loss cone · `magnetic-mirrors-and-loss-cones`

Can a particle turn back before reaching the air?

`geospace.js:44` “L says how many Earth radii from the centre this line crosses the magnetic equator.” Move this before mirror algebra.

- Add `squeeze-field` after “Move into a stronger field”. Draw closer field lines and shrinking loops towards poles. At four times field, perpendicular speed doubles under slow change until reversal.
- Add `mirror-latitude` after “Find the place where parallel motion stops”. Mark 1/sin²30°=4 at ±33.15°. Along-field motion stops there.
- Add `loss-angle` after “Compare the mirror with an atmospheric boundary”. Shade cone half-angle 5.47° at L=4. Place 5° inside and 30° outside. Atmospheric boundary comes first for 5°.

**Reuse `particle-motion`** “At L=4 move from 30° to 5°. Which point comes first?” Dipole. Solve B/B_eq=1/sin²α and clip at r=R+100 km. At 30° mirror 33.15°, at 5° loss at 59.74° latitude. Slow field variation only.

### 16. Bounce, drift and trapped populations · `drift-shells-and-trapping`

How can a particle circle the whole Earth while making much smaller loops?

`geospace.js:58` “The guiding centre is the moving centre of the little loop. Drift is its slow sideways travel.”

- Replace `drift-ring` after “Follow a centre that moves”. Three scales on one shell, L=4 gives 4×6371=25484 km equator radius. Separate small loop, bounce and full drift.
- Add `drift-ruler` after “Read the direction and time scale”. Nested clocks 63.53/.143≈444 turns per drift for a 10 MeV proton. Travel round Earth is slower.

**Reuse `particle-motion`** “Compare 10 and 5 MeV protons at 90°. Check whether each trace finished.” Dipole. Plot longitude and completion with T=4π abs(q)B₀R²/(3Lpv)×.5/(.35+.15 sin α). At L=4 expect analytic 63.526 and 126.717 s. Do not replace incomplete traces with predicted times.

## Earth’s magnetosphere

### 17. Where does Earth’s magnetic shield end? · `magnetosphere-introduction`

What diverts the stream of charged particles around Earth?

`geospace.js:71` “The magnetopause is the boundary between the region ruled by Earth’s field and the surrounding flow.”

- Replace `nose-section` after “Start on the sunward side”. Draw Sun left, shock, sheath, nose and Earth. Quiet nose about 10×6371=63710 km from centre. Shock lies farther out.
- Add `flow-tail` after “Follow the flow around Earth”. Split upstream arrows into two flanks past Earth, rejoin schematically downstream. Tail stretches away from Sun.

### 18. The geomagnetic dipole and L-shells · `geomagnetic-dipole-and-l-shells`

Why can two places at the same height see different particle populations?

`geospace.js:78` “Magnetic latitude starts at the magnetic equator. Geographic latitude uses the spin axis.”

- Replace `axes-earth` after “Start with a tilted magnetic axis”. Overlay spin and magnetic axes, mark distinct zero-latitude great circles. A latitude must name its reference.
- Add `shell-radius` after “Give each idealised line a label”. Trace L=4. At 45° radius 4cos²45°=2 Earth radii, height (2−1)×6371=6371 km. Radius is not height.

**New lab** “Follow L=4 from the equator to 45°.” Latitude 0–55° (45). Move dot and height using equation above. At 0° height 19113 km, at 45° 6371. Centred dipole only.

### 19. The magnetopause and pressure balance · `magnetopause-and-pressure-balance`

How far does a stronger wind push the boundary in?

`geospace.js:92` “Standoff measures from Earth’s centre to the sunward nose.”

- Add `nose-balance` after “Balance the push at the nose”. Opposing arrows at 10.08 Earth radii for 1.338 nPa, four times pressure shrinks radius by 4^(−1/6)=.794. Weak dependence.
- Add `nose-three` after “Compare three models on the same inputs”. Draw radial ticks 10.08,11.15,10.90 for balance, ECSS and Shue. Spread 1.07 Earth radii. Same inputs give different estimates.
- Add `geo-cross` after “Compare with a fixed orbit radius”. Mark orbit 42164/6371=6.62 Earth radii on same axis. Nose crossing is local.

**Reuse `magnetosphere`** “Double speed at fixed density. Then turn Bz south.” Density n 1–40 (5 cm⁻³), v 300–1000 (400 km/s), Bz −30…20 (0 nT), separate Kp 0–9 (2). P from 9. Overlay ((2B₀)²/(2μ₀P in SI))^(1/6), 107.4(nv²)^(−1/6), (10.22+1.29 tanh(.184(Bz+8.14)))P_nPa^(−1/6.6). At 400 values above, at 800 expect 8.00,8.85,8.83. Only Shue responds to Bz. No local crossing prediction.

### 20. Reconnection and energy input · `reconnection-and-energy-input`

Two equally fast winds reach Earth. Why can one transfer more energy?

`geospace.js:106` “Reconnection rearranges which regions magnetic field lines connect.”

- Replace `join-lines` after “Change which field lines connect”. Before and after two oppositely directed field bundles meet. Trace two new connections, with arrowheads continuous. Connectivity changes.
- Add `south-field` after “Transport and return flux”. Compare Bz +10 and −10 nT, 600×max(0,−Bz)×.001 gives 0 and 6 mV/m. Sign controls this proxy.

**New lab** “Reverse Bz with wind fixed at 600 km/s.” Bz ±20 nT (−10). Move coupling bar by rule above. −10 gives 6, zero and +10 give 0. No storm strength inferred.

## Geomagnetic storms and radiation belts

### 21. What happens to geospace during a storm? · `storms-introduction`

How can a disturbance be over locally while the global report still looks severe?

`geospace.js:119` “An index combines observations into one number over a stated interval.”

- Add `storm-front` after “Follow the disturbance”. Draw wind pulse and later magnetic response, mark sheath 6–12 h and cloud 12–24 h. Different phases need separate clocks.
- Add `index-time` after “Read the report at the right scale”. Align one 3 h Kp bin with 3×1 h Dst bins. Different intervals prevent one-to-one comparison.

### 22. Geomagnetic storms and their indices · `geomagnetic-storms-and-indices`

Which report describes the strongest part of a magnetic storm?

`geospace.js:127` At labs/MagnetosphereLab.jsx:374–382 remove G labels inferred from Dst. “NOAA assigns G levels from Kp. Dst measures a different change in nanoteslas.” Keep Kp controls independent. At labs/models.js:354 verify attribution or label bins illustrative.

- Add `kp-steps` after “Read the index interval”. Three-hour Kp rail with 5,6,7,8,9 at G1–G5. Mark observed 10 May 2024 G5, no invented Dst.
- Add `dst-curve` after “Follow a storm with Dst”. Signed nT trace, early compression then negative minimum. Label simulated 6 h nose minimum and 24 h Dst minimum. Times differ by 18 h.
- Add `recovery-tail` after “Model injection and recovery”. Plot −100 exp(−t/7.7), mark −36.8 nT after 7.7 h. Recovery approaches zero.

**Reuse `magnetosphere`** “Reverse cloud Bz from −20 to +20 nT. Which minimum moves?” Speed 400–1000 (800 km/s), Bz −30…20 (−20), duration 2–24 (12 h). Keep syntheticCmeDriver, 6 h sheath then .9×speed cloud. Over 48 h every .25 h advance Dst* from zero by derivative −5.4 max(0,Ey−.5)−Dst*/7.716, Ey from 20. Dst=Dst*+.2√(pressure in eV/cm³)−20. Overlay field and Dst. Minima −468.97 at 24 h versus −66.78 nT at 12 h, closest nose 6.847 Earth radii at hour 6 both. Empirical illustration, no G forecast.

### 23. Radiation belts and the South Atlantic Anomaly · `radiation-belts-and-the-south-atlantic-anomaly`

Why does an instrument see a burst over the same part of Earth on repeated laps?

`geospace.js:140` “A radiation belt is a region where Earth’s field traps energetic particles.”

- Replace `belt-slice` after “Find populations with different origins”. Offset belt cutaway, low orbit intersects inner region on one side. Draw 450 km path, label schematic. Exposure varies round a lap.
- Add `belt-count` after “Follow the path through the field”. Mark 15 visits×4 min=3600 s total. 200×3600=720000 particles/cm². Brief visits accumulate.

**New lab** “Double time inside the region from four to eight minutes.” Minutes 0–10 (4). Grow marked segments and total 15×60×200×minutes. 720000→1440000/cm². Fixed flux, no shielding.

## Thermosphere, ionosphere and drag

### 24. Why does an orbit decay faster at solar maximum? · `upper-atmosphere-introduction`

Why is a satellite slowed by air so thin we call it space?

`exposure.js:6` “Neutral atoms carry no net electric charge. Count them separately from free electrons.”

- Replace `gas-section` after “Put an orbit inside a thin gas”. Sparse dots and 450 versus 700 km arcs, 250 km apart. Higher path samples fewer neutrals in this example.
- Add `hot-profile` after “Heat changes conditions at a fixed height”. Two density curves at 450 km, 8.526/1.77=4.82 active to moderate. Compare at fixed height.

### 25. Thermosphere structure and scale height · `thermosphere-structure-and-scale-height`

How quickly does the air thin as you climb?

`exposure.js:15` “Hydrostatic balance means the pressure below supports the weight of gas above.”

- Add `column-weight` after “Start from the weight of the overlying gas”. Draw stacked air column and upward pressure below two equal layers. Base supports twice one layer’s weight per area.
- Add `scale-fall` after “See what changes the slope”. Plot 3×10⁻¹² exp(−Δh/50) kg/m³ for km. At +50 km 1.104×10⁻¹². One scale height leaves about 37%.

**Reuse `drag-decay`** “At 450 km compare moderate and active. Follow both slopes upwards.” Density controls. Link altitude rule to log profile, effective H=−Δh/Δlnρ. At 450 expect 1.770 and 8.526×10⁻¹² kg/m³. Frozen table, not a local sounding.

### 26. Solar and geomagnetic density variability · `thermospheric-variability`

Why does the same satellite slow more on some days?

`exposure.js:28` “Heating raises the density at a fixed orbital height as the gas expands.”

- Add `heat-routes` after “Identify two heating routes”. Draw direct extreme-ultraviolet rays and high-latitude energy input. Two routes reach the upper air.
- Add `model-nodes` after “Give the empirical model observations or scenario inputs”. Log-scale points at 400 km, 1.63×10⁻¹¹/(6.76×10⁻¹³)=24.1. Change both inputs together, no single-cause attribution.
- Add `event-strip` after “Use real events to ask better questions”. Place 3 February 2022 launch then 4 February density estimate on separate lanes, one day apart. Mark low insertion altitude, no direct scaling to 450 km.

### 27. Drag, ballistic coefficient and orbital decay · `drag-and-orbital-decay`

Why does a satellite fall faster as it gets lower?

`exposure.js:43` “The ballistic coefficient compares mass with effective drag area. Larger values mean less slowing at the same density.”

- Add `area-mass` after “Link area and mass to orbital energy loss”. Face-on .90 m² panel, mass 150 kg. 150/(2.2×.90)=75.76 kg/m². A bigger face lowers this ratio.
- Add `initial-rate` after “Use the circular approximation at the current height”. Radius (6371+450)×1000=6821000 m. −.00122×86400≈−105 m/day tangent. Label initial only.
- Add `decay-shape` after “Recompute density while descending”. Height versus years, curves from 450 and 700 reach 150 km at 1.52 and 66.70 years. Do not extend the initial tangent.

**Reuse `drag-decay`** “Move 450 to 700 km, then widen the density band.” Density controls plus 11-year cycle option, coefficient C 30–150 (75.8 kg/m²). Integrate da/dt=−ρ√(μa)/C with μ=3.986004418×10¹⁴ SI and midpoint density per km. Moderate values 1.516 and 66.704 years, twice density halves these. Mark 100-year truncation. Circular, no winds, thrust or re-entry prediction.

### 28. The ionosphere and radio propagation · `ionosphere-and-radio-propagation`

Why can two radio frequencies report different distances to one satellite?

`exposure.js:56` “Total electron content counts electrons along a ray through a column one square metre across.”

- Replace `electron-tube` after “Follow electrons along the ray”. Draw slant tube with 10×10¹⁶=10¹⁷ electrons/m². The whole path contributes.
- Add `group-delay` after “Estimate how late a radio pulse arrives”. Plot 40.3×10¹⁷/f² metres. At 1 GHz 4.03 m or 13.44 ns, at 2 GHz 1.0075 m. Frequency has a squared effect.
- Add `flicker-wave` after “Distinguish delay and flicker”. Compare delayed packet with changing amplitude over same three pulses. A late peak and a fade are different observations.

**New lab** “Double frequency at 10 units of electron content.” Frequency .5–2 GHz (1), column 0–50 units (10). Move arrival ticks by path/c. 13.44→3.36 ns, zero at zero column. First-order group delay only.

## Radiation effects on electronics

### 29. How can one particle reset a computer? · `radiation-effects-introduction`

How can a computer make one mistake yet work normally afterwards?

`exposure.js:69` “An upset changes stored information. Accumulated damage changes how the part works.”

- Add `chip-track` after “Follow energy inside a part”. Chip section with one track crossing a cell, bit 1→0 against unchanged neighbour. A single event can be immediate.
- Add `shield-path` after “Trace the path from space to hardware”. Draw 2.5 mm shield and silicon behind it, 2.5/10=.25 cm. Show incoming and secondary paths. Exposure depends on material.

### 30. Fluence, dose and shielding · `fluence-dose-and-shielding`

Does twice as much metal halve the radiation reaching a chip?

`exposure.js:78` “Absorbed dose names both energy per kilogram and the absorbing material.”

- Add `dose-unit` after “Record energy per unit mass”. Draw 1 J deposited in 1 versus 2 kg, 1 and .5 Gy. Same energy, different dose.
- Add `shield-column` after “Compare the material along the path”. Section 2.5 mm×.1×2.70=.675 g/cm². Compare face-on with longer slant path.
- Add `shield-dose` after “Read the model label before using the curve”. Plot B annual .853×3≈2.56 krad(Si) and separate factor-two requirement 5.12. A factor is a decision.

**Reuse `exposure`** “Compare A and B behind 2.5 mm for three years. Then thicken the shield.” Dose controls. Stack components against thickness. A .80054 and B 2.55767 krad(Si), required 1.6011 and 5.1153. Keep rating line independent.

### 31. Total ionising dose and displacement damage · `total-ionizing-dose-and-displacement-damage`

A sensor becomes less sensitive over time. Which damage test explains it?

`exposure.js:91` “Ionisation frees charge. Displacement moves an atom out of its usual place.”

- Add `trapped-charge` after “Follow trapped charge”. Section oxide, trapped positive signs and shifted response before/after cumulative 2.56 krad(Si). A threshold can drift.
- Add `moved-atom` after “Follow atoms moved from their sites”. Draw 3×3 lattice with one vacancy and one displaced atom. 9 sites, 8 still occupied. This is a separate mechanism.
- Add `dose-gate` after “Apply a design factor at a documented point”. Bar 2×2.56=5.12 against 30 krad(Si). Margin 24.88 on this check alone.

### 32. Single-event effects · `single-event-effects`

How often might one memory cell flip?

`exposure.js:106` “Cross-section is an effective area measured by counting events per incident fluence.”

- Replace `charge-pulse` after “Compare track charge with a circuit threshold”. Draw two charge pulses .8 and 1.2 times the critical charge. Only one crosses threshold.
- Add `bin-sum` after “Multiply matching columns, then sum”. Pair flux and susceptibility by bin. 5×0+.20×.0002=.00004 per day, ×365.25=.01461 per year. Match bins before summing.

**Reuse `exposure`** “Keep A and raise the device threshold from 5 to 10.” Orbit menu as Dose, threshold 1–100 MeV cm²/mg (5). Plot 120 log bins 1–100. Integral F(x)=letFlux×(x⁻²−.0001), multiply each edge difference by 10⁻⁴(1−exp(−(max(0,x−threshold)/20)^1.5)) at geometric midpoint x. Annual sums .00047987→.00022341, zero at 100. Synthetic heavy ions, no secondary protons.

## Charging, vacuum and materials

### 33. What wears a spacecraft’s surfaces? · `materials-introduction`

Why might a clean lens go cloudy after launch?

`exposure.js:118` “The aperture is the opening through which light reaches the instrument.”

- Add `film-optic` after “Start at the instrument aperture”. Section showing film over optic, 90 of 100 light units before and 87 after. Three units lost.
- Add `surface-change` after “Look for both charge and matter”. Compare added film and erosion in magnified opposite sections ±1 µm illustrative. Similar readings can hide opposite changes.

### 34. Surface and internal charging · `spacecraft-charging`

Why might insulation store charge long after a disturbance?

`exposure.js:125` “Current is charge moving per second. A mismatch changes stored charge.”

- Replace `surface-arrows` after “Balance currents at a surface”. Show 3 negative charges arriving and 2 leaving, one net electron added. Potential changes.
- Add `buried-field` after “Trace penetrating electrons”. Cutaway conductor and insulator, 10¹⁴×2.66×10⁻¹¹=2660 s. Field grows inside the material.

**New lab** “Advance one then two time constants.” Time 0–7980 s (2660). Draw field arrow and curve 10⁵(1−exp(−t/2660)) V/m. 0,63212,86466 at 0,2660,5320 s. Uniform layer and constant current, no breakdown.

### 35. Vacuum, outgassing and contamination · `vacuum-outgassing-and-contamination`

Where does the smell from a new adhesive go in a vacuum?

`exposure.js:139` “Outgassing means molecules leave the material. Some can settle on a cooler surface.”

- Replace `collector-view` after “Follow molecules between surfaces”. Cross-section 2 g source, escaping trajectories and cold plate. Only 3/12=25% of lost mass collected.
- Add `loss-bars` after “Read screening and deposition separately”. Separate 12/2000=.60% and 3/2000=.15% from the same starting mass. Check against 1% and .1% screening lines. Only second exceeds.

**New lab** “Reduce collected mass from 3 to 2 mg.” Mass 0–12 mg (3). Move second bar by 100m/2000. .15→.10%, exactly on line. No flight deposition model.

### 36. Atomic oxygen and ultraviolet exposure · `atomic-oxygen-and-ultraviolet`

Which side of a moving vehicle meets the most air?

`exposure.js:153` “Ram-facing means facing into the incoming stream.”

- Add `oxygen-face` after “Use the density of oxygen atoms”. At 400 km show incoming atoms normal to panel, 1.342×10¹⁴×7600=1.02×10¹⁸/m²/s. Count atoms separately from gas mass.
- Add `eroded-edge` after “Convert fluence into material removed”. Magnified thickness after 3 years A, 4.3804×10²¹×3×10⁻²⁴×10⁴=131.41 µm removed. Depth follows fluence.
- Add `uv-change` after “Follow ultraviolet aging separately”. Compare equal 100 W illumination with absorption .2 and .3, 20→30 W. Heating can change without equivalent erosion.

**Reuse `exposure`** “Move from 450 to 700 km, then halve the facing fraction.” Height 350–700 (450 km), F10.7 65–250 (140), years 1–6 (3), facing 0–1 (1). Atomic density table at ap 15 times 7600×fraction×seconds/10⁴ gives atoms/cm². Use depth equation above, 131.41→3.229→1.615 µm. Constant yield, no protective layer.

### 37. Thermal cycling and material degradation · `thermal-cycling-and-material-degradation`

Why does a glued joint crack after repeated heating?

`exposure.js:167` “Expansion mismatch is how much more one material would stretch if free.”

- Replace `joint-slip` after “Follow a joint from sunlight to eclipse”. Two 100 mm layers, mismatch 20×10⁻⁶×50×100=.1 mm. Magnify free mismatch.
- Add `joint-stress` after “Estimate an elastic upper-scale stress”. Clamp ends. 3 GPa×.001=3 MPa ideal stress. Flexible joint relieves some.
- Add `cycle-dwell` after “Choose test cycles with a purpose”. Two equal 50 K swings, 1 versus 10 min dwell. Tenfold hold time changes the test.

## Meteoroids and orbital debris

### 38. What is the chance of being hit? · `debris-introduction`

Can a weather forecast tell you which raindrop will hit a window?

`exposure.js:180` “Meteoroids are natural. Orbital debris comes from human activity.”

- Add `origin-arcs` after “Separate origins”. Draw one incoming natural path and one orbiting fragment, same illustrative 1 mm diameter. Origin differs at equal size.
- Add `tracked-cloud` after “Separate two kinds of evidence”. One timed object path above shaded statistical flux field. 1 known track and many possible hits require different evidence.

### 39. Meteoroid and debris flux · `meteoroid-and-debris-flux`

Is an expected count of one a promise of one hit?

`exposure.js:187` “State which sizes are included before quoting the rate.”

- Add `area-time` after “Read the size cut and orbit”. Project .90 m² normal to flux, 3 years gives 2.7 m²·year. Multiply by .002 for .0054 expected.
- Add `hit-prob` after “Turn an expected count into a probability”. Plot 1−exp(−N) at .0054→.539% and 1→63.21%. Expectation is not probability.

**New lab** “Move expected count from zero to one and two.” N 0–3 (1). Shade probability under curve marker, 0%,63.21%,86.47%. Independent constant-rate encounters, no penetration prediction.

### 40. Impact protection and debris mitigation · `impact-protection-and-debris-mitigation`

How much energy can a grain carry at orbital speeds?

`exposure.js:200` “Relative speed is how fast the two objects move past each other.”

- Replace `grain-size` after “Calculate energy for a stated encounter”. Dimension 1 mm sphere, 2700π(.001)³/6=1.414 mg. At 10000 m/s energy .5×1.414×10⁻⁶×10⁸=70.7 J.
- Add `spaced-wall` after “Spread an impact before it reaches a wall”. Cutaway front sheet, gap, rear wall. Draw dispersed cloud across wider area. Two sheets serve different roles.
- Add `passivation-time` after “Reduce risk through the mission life”. End timeline, last required action before stored energy reduction. Mark two checks, orbit evidence and energy state. Neither proves the other.

## Space weather forecasting and uncertainty

### 41. How far ahead can we see a storm? · `forecasting-introduction`

Which forecast should you trust as a storm gets closer?

`decisions.js:6` “A forecast window gives a range of possible arrival times.”

- Replace `solar-window` after “Look toward the Sun”. Timeline 800–1200 km/s gives 34.6–51.9 h, width 17.3 h. Image gives early broad estimate.
- Add `upstream-window` after “Watch just upstream”. Inset last 1.5 million km at 800 km/s, 1875 s. Better local evidence arrives late.

### 42. The space weather observing system · `space-weather-observing-system`

How much warning remains when an upstream sensor sees a change?

`decisions.js:14` “A coronagraph hides the bright disc so fainter material around it becomes visible.”

- Add `corona-view` after “Match instrument to quantity”. Two concentric occulted images 1 h apart. At illustrative 800 km/s projected distance 2.88 million km. Only image-plane motion measured.
- Add `monitor-lead` after “Use a local sample of the oncoming flow”. Draw L1 to Earth, 1.5 million/(800×60)=31.25 min. Processing consumes some.
- Add `side-view` after “Add a different view”. Top view Sun, Earth, L5 at 360/6=60° separation. Same front projects differently along two sightlines.

**New lab** “Double speed from 400 to 800 km/s.” Speed 300–1200 (800), processing 0–60 min (0). Shrink useful lead max(0,25000/v−processing), 62.5→31.25 min, zero at 40 min processing and 800. Flat front assumption.

### 43. Forecast models and their skill · `forecast-models-and-skill`

Can early and late forecasts average out and still be poor?

`decisions.js:29` “Use predicted minus observed arrival. Negative means early.”

- Add `arrival-band` after “Choose a model for the available evidence”. Compare 900 km/s transit 149597871/(900×3600)=46.17 h with 48 h deadline. Margin 1.83 h.
- Add `signed-errors` after “Compare with an observed arrival time”. Plot −8 and +12 h arrows, bias 4/2=2 h versus absolute mean 20/2=10 h. Opposite errors cancel.

**Reuse `uncertainty`** “Set speed spread to zero, then 200 km/s. Keep the 48-hour line.” Ensembles. Speed centre 350–1800 (900), spread 0–500 (200 km/s), deadline 12–120 h (48). Clamp normal speeds to 250–3000. Plot transit above. Zero spread all 46.172 h, 160/160 in time. At 200 middle 80% 35.486–62.754 h, 93/160=58.125% in time. No slowing or misses.

### 44. Environmental uncertainty, ensembles and margins · `environmental-uncertainty-and-margins`

Do repeated simulations tell you how often the real vehicle will fail?

`decisions.js:42` “A sampled input is one value drawn under our assumptions. It need not represent a measured frequency.”

- Add `sample-range` after “Carry variability through the model”. Draw ordered 200 marks with middle 80%=160 highlighted. Outer 20 each side show what the interval excludes.
- Add `sample-cut` after “Convert the spread to a question the team can act on”. Plot separate worked count 30/200=15% beyond 3+5=8 years. Distinguish the lab’s 160 draws.

**Reuse `uncertainty`** “Keep seed 2026. Move 450 to 700 km at eight years, then try five.” Ensembles. Height 350–700 km (450), coefficient spread 0–40% (15), limit 2–25 years (8). Normal C=75.8±15% floor 5, flux=140±30% clipped 65–250, ap=15±50% clipped 0–240, each ± one standard deviation. Apply 27 with 2 km steps, count times strictly above limit. At eight years 7/160 versus 160/160. Hatch 64 higher runs censored at 100 years. Activity fixed per member.

## Environment specification and qualification

### 45. How do we show a design will survive? · `qualification-introduction`

What would a supplier need to know before testing a camera?

`decisions.js:55` “Qualification asks whether the design can withstand specified conditions.”

- Add `phase-strip` after “Write the conditions first”. Draw insertion, three science years and up to five more for disposal. 3+5=8 year outer screen. Conditions can change by phase.
- Add `proof-line` after “Ask what evidence closes the requirement”. Mark 2.56 estimate and 2×2.56=5.12 krad(Si) required, test marker hollow. An estimate is not evidence of a pass.

### 46. Environments across orbital regimes · `environments-across-orbital-regimes`

Does flying higher make everything easier?

`decisions.js:64` “An orbital regime groups paths with similar exposure conditions.”

- Replace `regime-orbits` after “Compare low and distant orbits”. Draw radius ladder with heights 450,700,20200,35786 km. Break scale before distant pair. Low paths are much closer together.
- Add `trade-axes` after “Follow altitude and inclination through time”. Two aligned ratios, density A/B=1.77/.051=34.7, annual dose B/A=.853/.267=3.19. Priorities reverse.

**Reuse `exposure`** “Hold shielding and time fixed. Compare A, B and the two distant orbits.” Dose controls with orbit comparison. Three-year bars .801,2.558,1039.63 and 171.22 krad(Si). Separate qualitative charging marks. Distant cases are synthetic, no safety ranking.

### 47. Writing an environment specification · `environment-specification`

Which exposure should go on a part’s test sheet?

`decisions.js:78` “State how long the part is exposed and how much material shields it.”

- Replace `phase-dose` after “Break the mission into phases”. Draw B at 700 km for 3 years behind 2.5 mm. .853×3=2.559 krad(Si). Duration scales this screen.
- Add `spec-mark` after “Send an actionable requirement”. Mark model 2.56 and requirement 5.12 with ×2 bracket. Hollow test marker. Do not apply factor again.

### 48. Environmental testing and evidence · `environmental-testing-and-evidence`

Has a sample darkened too much to use?

`decisions.js:91` “A specimen is the piece actually tested. Record how well it represents the flight part.”

- Add `beam-test` after “Choose a test for the mechanism”. Show incident 100 units before and after. Transmitted 90→87 gives 3 points loss. Mark unchanged wavelength.
- Add `pass-line` after “Describe the specimen and how it fails”. Plot loss 3 against allowed 5 points. 2 points spare. Do not use relative change as the criterion.

**New lab** “Lower final transmission from 87% to 84%.” Final 70–90% (87). Plot 90−final. 3 passes, 5 at 85 meets inclusive limit, 6 fails. One band and sample.

### 49. Review Kittiwake’s exposure · `kittiwake-exposure-review`

Which orbit can collect three years of readings and still finish on time?

`decisions.js:105` “Reaching 150 km is a calculation stop. It does not establish safe disposal.”

- Add `life-gates` after “Start with the science and disposal constraints”. Plot 1.52 and 66.7 years against 3 and 8, axis break. A short by 1.48 years, B long by 58.7. Neither passive case meets both.
- Add `dose-pair` after “Combine separate estimates in one trade”. Compare 2×.801=1.60 and 2×2.558=5.12 against 30 krad(Si). Passing dose cannot close lifetime.
- Add `decision-gap` after “State what could change the recommendation”. Timeline add orbit maintenance to A or disposal action to B as dashed unknown segments. Three science years must remain. Require new evidence before choosing.
