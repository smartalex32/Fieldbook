# Materials Characterization & Failure Analysis · visual and language plan

30 lessons. Drawings 7 → 68. Lessons with a lab 9 → 13.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/materials-characterization-failure-analysis/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** One running count now drives bars, metrics and accessible labels. Full-grid records remain separate. [`labs/models.js:20`](../src/courses/materials-characterization-failure-analysis/labs/models.js#L20) · [`labs/Microstructure.jsx:110`](../src/courses/materials-characterization-failure-analysis/labs/Microstructure.jsx#L110) · [`labs/Microstructure.jsx:130`](../src/courses/materials-characterization-failure-analysis/labs/Microstructure.jsx#L130)
  - Before — `labs/Microstructure.jsx:118–119,136–150`. Reset the annotated A-only count. At zero rows the running operands are 0 and 0. The fallback prints 0/0 as zero while the metrics use all 8/100. At one row 0/10 really is zero. Label the first state “No centres counted” and bind running metrics to the same rows or label the final totals separately.
  - Check — Reset gives no estimate. One row gives 0/10, the completed A field 8/100 and both complete fields 28/200.
- **Corrected.** The last released record is selected after adding the two compression readings. [`labs/models.js:213`](../src/courses/materials-characterization-failure-analysis/labs/models.js#L213) · [`labs/Dossier.jsx:75`](../src/courses/materials-characterization-failure-analysis/labs/Dossier.jsx#L75)
  - Before — `labs/models.js:190–203` and `labs/Dossier.jsx:11–24`. At composite stage 3 the last selected record is O1 at 09:50. Two 10:20 records are appended after active is chosen. The display highlights an earlier event while reporting the later compression outcome. Mark the current stage as a group or select the last released record. Do not imply the load had already been measured at 09:50.
  - Check — Step 3 now selects C-18-L1 at 10:20 and retains O1 at 09:50.
- **Corrected.** Acquired depth is visible separately from the trial trace and disappears with the map. [`labs/models.js:214`](../src/courses/materials-characterization-failure-analysis/labs/models.js#L214) · [`labs/Dossier.jsx:71`](../src/courses/materials-characterization-failure-analysis/labs/Dossier.jsx#L71) · [`labs/Dossier.jsx:76`](../src/courses/materials-characterization-failure-analysis/labs/Dossier.jsx#L76) · [`labs/Dossier.jsx:93`](../src/courses/materials-characterization-failure-analysis/labs/Dossier.jsx#L93)
  - Before — `labs/Dossier.jsx:57–59,75–79,92`. With the acquired U1 map present but the trace set to missing, the U1 depth metric is unavailable while the table still specifies 10 µs, or 15 mm. The caption explains the separate experiment. Label the selector and metric “Trial trace” and keep the acquired 15 mm separately visible.
  - Check — The missing, late and overlapping trials leave the acquired depth at 15 mm. Withholding the map removes that depth.
- **Corrected.** Stated the conditions for interpreting subtraction. [`labs/Spectra.jsx:60`](../src/courses/materials-characterization-failure-analysis/labs/Spectra.jsx#L60)
  - Before — `labs/Spectra.jsx:60` states that subtraction removes the support signal. At 1580 cm⁻¹ the operation gives 0.70−0.20=0.50, but a support contributing 0.25 under the film would leave 0.05 of its signal in the difference. Say “Subtracting the matched blank estimates the film contribution if the support signal is unchanged and signals add.”
  - Check — The matched subtraction gives 0.50 signal units at 1580 cm⁻¹. A 0.05 change in support would bias the result by the same amount.
- Scored items. No incorrect key established. Preserve the difference between missing U1 area and surviving O1 timing.

## Sequence and shared parts

Treat each specimen code as an address and keep it beside every view. At 3 draw a repeat and a new sample before combining uncertainties. At 5 explicitly separate the five-field worked count from the two-field lab. At 9 establish the plane angle before inverse sine at 10. Read two rectangles before integration at 14. At 17 distinguish gauge length from travel of the grips. At 20 distinguish peak, range and amplitude before switching cohorts. At 22 introduce both faces and the unscanned insert before the dossier. Reuse the registered field, scale bar, detector, cursor, trace, specimen dimension, chronological strip, echo model and gate markers. Use existing records in labs/models.js and content/composite-case.js. Mark all images schematic, counts synthetic and unobserved regions hatched.

## Public evidence and limits

- 1–15. [NIST SRM 660c certification](https://www.nist.gov/publications/certification-standard-reference-material-660c-powder-diffraction) supports powder line position and shape checks. [JEOL detector description](https://www.jeol.com/words/semterms/20121024.013500.php) supports the distinction between characteristic energy and intensity. No actual instrument calibration, specimen spectra, chemical identifications or certified thermal transitions confirmed.
- 16–30. [ISO 16810:2024 public scope](https://www.iso.org/standard/86362.html) concerns general ultrasonic testing principles. [NASA-STD-5009 scope](https://standards.nasa.gov/node/249) concerns fracture-critical metallic components. Neither establishes the laminate’s 90% teaching gate. No paid clauses, test validity for a particular specimen, probability of detection or production release confirmed. Dimensions, strengths, delays and all incident records are illustrative.

## Drawing and interaction contract

Read with the [course plan](materials-characterization-failure-analysis-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/materials-characterization-failure-analysis/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Design the evidence

### 1. Start with the decision · `start-with-the-decision`

Can a returned mounting plate carry its load again?

`evidence-and-images.js:12` Name the decision threshold. “Decide what would count as passing before looking at the result.”

- Add `load-threshold` after “Name what has to work”. Picture matched fixtures, 0.90×320=288 kN marker. Set a comparison before testing.
- Add `scale-ladder` after “Measure on the right scale”. Plate section 25 mm beside 0.8 nm step. 25×10⁶/0.8≈31 million. Different questions need different scales.

### 2. Design specimens and controls · `specimens-and-controls`

What would cutting a faulty plug destroy?

`evidence-and-images.js:26` Explain why order matters before cutting. “Photograph the whole part while you can still test the contact.”

- Keep `specimens-and-controls` after “Keep parent and child records”. Plan of E-17 with cut line, orientation notch and retained half. One board becomes 2 traceable pieces. Locate E-17-A.
- Add `control-pair` after “Choose controls that answer different questions”. Joint section and blank resin, 2 records minus 1 specimen gives 1 preparation control. Signal in both raises doubt.

### 3. Sample variation and measurement uncertainty · `sampling-and-uncertainty`

Can repeated readings of one film describe a whole batch?

`evidence-and-images.js:49` Separate bias and scatter. “Bias moves the centre. Scatter spreads the readings around it.”

- Add `sample-map` after “Sample what the decision covers”. Plan 3 lots ×2 films ×2 positions=12 readings. Twelve repeats at one spot miss lot variation.
- Add `error-legs` after “Combine terms on the same basis”. Draw independent contributions 0.12 and 0.05 µm at right angles. √(0.0144+0.0025)=0.13 µm. Use standard units throughout.

**Add lab** Calibration contribution 0–0.20 (0.05 µm). “Raise it to 0.16. Watch the band around 4.18.” Half-width √(0.12²+c²)=0.13→0.20 µm. Independent terms only, no confidence level inferred.

## Compare images

### 4. What an image shows · `what-an-image-shows`

Is a bright patch really a different material?

`evidence-and-images.js:71` Define contrast before interpreting brightness. “Contrast is a brightness difference between neighbouring areas.”

- Add `scale-zoom` after “Use scale and contrast”. Mark 60 µm bar across ¼ of 240 µm field. At double zoom bar doubles on screen. Actual width stays.
- Add `signal-source` after “Ask what sent the signal”. Same outline with top and side illumination, 1 ridge casts 2 different shadows. Brightness depends on collection.

### 5. Use optical microscopy for context · `optical-microscopy`

How much of a polished slice looks like empty space?

`evidence-and-images.js:87` Define ply and section orientation. “A ply is one sheet in the stack. Mark the direction of the cut.”

- Add `section-cut` after “Plan the prepared plane”. Show one cylindrical fibre crossing cut squarely and obliquely. At 60° tilt long diameter d/cos60=2d. Orientation changes shape.
- Add `point-mask` after “Count area on a declared basis”. Five fields of 40 centres. Hatch 12/200=6%. Count centres, exclude border guesses.

**Reuse `microstructure`** C-04-A first, B, unscaled copy or unreadable. Annotations on, selected or both, rows 0–10 (10). “Add B, then inspect the unscaled copy alone.” Reveal centres and pool marked/usable. A 8/100, A+B 28/200=14%, copy 8% without length. Unreadable alone unavailable. Synthetic section, no bulk claim.

### 6. Compare scanning electron microscope signals · `scanning-electron-microscopy`

Why does a ridge light up when you change detectors?

`evidence-and-images.js:109` Explain the scanning sequence. “Scan means visit one position at a time and record its signal.”

- Add `escape-section` after “Scan and collect one signal at a time”. Draw beam, near-surface secondary and broader backscatter volumes. One spot gives two detector paths. Depths schematic.
- Add `registered-patch` after “Match field, scale and history”. Align E-17-A fields. P1 60/240=¼ width, R1 36/240=15%. Preserve positions through contrast changes.

**Reuse `detectors`** Reflected light first, secondary or backscattered electrons. “Compare R1 and P1 without moving the field.” Fixed 240 µm, bar 280×60/240=70 drawing units. Lookup views in Detectors.jsx. Ridge visible→strong→subtle, patch subtle→subtle→bright. Schematic lookup, no chemistry inference.

### 7. Compare transmission and atomic force microscopy · `transmission-and-force-microscopy`

How tall is a film step too small to see?

`evidence-and-images.js:133` Explain transmission geometry. “Transmission means collecting what passes through a thin piece.”

- Keep `transmission-and-force-microscopy` after “Look through a thin specimen”. Thin foil and electron beam beside surface tip, two stacked features on one beam give 1 projection. Tip follows outer face.
- Add `terrace-step` after “Trace the surface”. Trace 1.2−0.4=0.8 nm on N-04. Mark the two mean regions. Offset cancels.

## Identify phases and chemical signals

### 8. Read a pattern before naming it · `read-a-pattern`

Which part of a graph tells you what was measured?

`patterns-and-heating.js:13` Distinguish the two horizontal axes. “Read the bottom scale before comparing peaks.”

- Add `pattern-axes` after “Ask what varies”. Draw peaks at 44.67° and 1580 cm⁻¹ on separate axes. Two maxima share no common horizontal unit.
- Add `blank-gap` after “Separate background and matches”. At one coordinate 0.70−0.20=0.50 signal units. Background contributes to the raw peak.

### 9. Crystal planes and wave paths · `crystal-planes-and-wave-paths`

Why can waves reflected from two layers reinforce each other?

`patterns-and-heating.js:27` Define perpendicular spacing. “Spacing runs straight across the gap between planes.”

- Keep `crystal-planes-and-wave-paths` after “Follow one extra path”. Two parallel rays, perpendicular projections. At 30° and d=0.20 nm each extra leg 0.20 sin30=0.10 nm. Sum 0.20 nm.
- Add `detector-arc` after “Watch what the instrument labels”. Mark incident extension and detector, 2×30=60°. Instrument angle is twice the glancing angle.

### 10. Identify a phase with X-ray diffraction · `x-ray-diffraction`

Can one bright line identify a powder?

`patterns-and-heating.js:41` Explain order before the equation. “Order counts how many whole wavelengths fit the extra distance.”

- Add `bragg-angle` after “Predict an allowed angle”. Triangle with 0.15406/(2×0.2027)=0.38002. θ=22.335°, detector 44.670°. Mark both arcs.
- Add `phase-lines` after “Compare a pattern of lines”. A and B share 44.67°, second lines 61.799 and 64.179°. Gap 2.380° distinguishes them.
- Add `width-check` after “Check position and width independently”. One Gaussian centre, half-height intercepts ±0.2° then ±0.5°. Width 0.4→1°. Broadening differs from shifting.

**Reuse `diffraction`** Diffraction first, A first, B or equal mix. Width w 0.2–1 (0.4°), shift s ±0.4 (0°). “Mix both, then add 0.2°. Which peaks move?” Centres 2asin(0.15406/(2d))+s in degrees, d shared 0.2027 and 0.1500/0.1450 nm. Plot 0.035+ΣH exp(−4ln2((x−centre)/w)²), H=1,0.5 divided by candidate count. Mixed heights above background 1,0.25,0.25 at nominal centres to display precision, shifted shared centre 44.87°. Keep Raman comparison 400/600 versus 410/800 cm⁻¹, w 4–24 (8), no shift. Synthetic lines, no abundance fit.

### 11. Compare Raman and infrared signals · `raman-and-infrared`

Does the peak come from the film or its support?

`patterns-and-heating.js:65` Define the selection rule. “A selection rule tells which vibrations can change the measured signal.”

- Add `photon-shift` after “Follow the energy that changes”. Draw incident, unchanged and lower-energy scattered paths. Example 19000−17420=1580 cm⁻¹. Raman reads the difference.
- Add `blank-spectrum` after “Compare matched blanks and references”. Match specimen and blank dots at 1580, 0.70−0.20=0.50. Show blank explicitly.

**Reuse `spectra`** Raman first or infrared, select among eight recorded coordinates each 1300–1900 cm⁻¹ (1580 or 1730). “Switch to infrared. How much of the signal is in the blank?” Cursor on filmSpectrum rows, specimen minus blank 0.50→0.61−0.43=0.18 units. Separate scales, no quantitative chemistry.

### 12. Read elemental X-rays from a joint · `elemental-x-ray-spectroscopy`

Does finding copper and tin prove a compound formed?

`patterns-and-heating.js:87` Separate beam spot and sampled volume. “The beam strikes one point, but the X-rays can come from a wider region.”

- Add `interaction-volume` after “Measure energies emitted from a volume”. Draw bulb crossing two layers, one probe spot receives 2 elemental contributions. Map location is ambiguous.
- Add `overlap-count` after “Retain background and overlapping lines”. Overlay two illustrative lines contributing 30+20=50 counts plus 10 background. A 60-count bin cannot separate causes.
- Add `joint-cut` after “Separate elemental presence from identity”. Compare one mixed layer with two adjacent layers under equal footprint. Both yield 2 elements. Local structure distinguishes.

## Test thermal history

### 13. What heating reveals · `what-heating-reveals`

Why record how quickly a sample warmed?

`patterns-and-heating.js:110` Define the temperature programme. “A temperature programme lists the starting point, ramps and holds.”

- Add `heat-ramp` after “Specify the temperature history”. Plot 80→120 °C at 30 °C/min. 40/30×60=80 s. Time belongs with temperature.
- Add `two-signals` after “Separate heat flow from mass”. Align 100 °C peak 6 mW with mass 10−10=0 mg change. Heat need not remove mass.

### 14. Measure heat flow with differential scanning calorimetry · `differential-scanning-calorimetry`

How much energy does a heating peak represent?

`patterns-and-heating.js:124` Explain the comparison pan. “A reference gives a second heat-flow path for comparison.”

- Add `twin-pans` after “Compare a sample with a reference”. Match two pans, example 8−2=6 mW. Draw heat arrows, mark absorption positive.
- Add `step-peak` after “Distinguish a step from a peak”. Overlay baseline step 0→2 mW and pulse 0→6→0. Only pulse returns.
- Add `thermal-area` after “Turn area into energy”. Shade 2×40×3=240 mJ between 80 and 120 °C. Divide by 10 mg for 24 J/g.

**Reuse `thermal`** First scan or second. “Switch scans. Does the 100 °C feature return?” Link heat and mass at thermalScan rows, trapezoids Σ40(qi+qi₊₁)/2 divided by starting mg over feature. 24→0 J/g and full scan loss 18→0%. Synthetic baseline, atmosphere unspecified.

### 15. Measure mass change during heating · `thermogravimetric-analysis`

Does a lighter sample tell you what escaped?

`patterns-and-heating.js:148` Identify the initial mass. “Use the mass at the start of this particular scan.”

- Add `mass-steps` after “Track mass under a declared programme”. Plot 140,160,180,200 °C at 10,9.8,8.8,8.2 mg. Largest loss 1 mg in 40 s=0.025 mg/s.
- Add `residue-pair` after “Keep the denominator and atmosphere”. Weigh 8.2/10=82% remaining, 18% lost. Second run begins at 8.2 mg.

**Add lab** Reuse thermal from 14, first scan. “Switch to the repeat. Compare starting mass and percentage lost.” 100(start−end)/start gives 18% then 0%. Same traces, no gas identification.

## Test mechanical response

### 16. Choose a load test · `choose-a-load-test`

What kind of test matches a bracket that rattles loose?

`mechanical.js:13` Name the load history. “Record the direction and timing of the load.”

- Add `load-history` after “Start with how the load arrives”. Draw 2 kN held versus 0–2 kN repeating at 10 Hz. Ten peaks in 1 s. Same maximum, different test.
- Add `geometry-pair` after “Separate geometry from response”. 2 kN across 20 and 10 mm² gives 100 and 200 MPa. Force alone cannot compare coupons.

### 17. Read a tensile stress–strain curve · `tensile-stress-strain`

How much did the marked length actually stretch?

`mechanical.js:29` Locate the original gauge length. “The gauge is the distance between the marks before pulling.”

- Add `coupon-gauge` after “Divide by original dimensions”. Show 50 mm plus 0.025 mm enlarged, 0.025/50=0.0005. Use original length.
- Add `slope-offset` after “Read the slope and the offset”. 100/0.0005=200000 MPa. Draw parallel from 0.002 strain, avoid inferring a yield from sparse rows.
- Add `last-load` after “Read the maximum and what follows”. Peak 4800/20=240 MPa then 4400/20=220. Final reading lies below maximum.

**Reuse `stress-strain`** Area 10–30 (20 mm²), gauge 25–75 (50 mm), six tensileRecord rows 1–6 (2). “Move to the final row. Does it have the highest stress?” Link specimen, force and engineering axes σ=1000F_kN/A, ε=extension/L. Row 2 gives 100 MPa,0.0005. Row 6 gives 220,0.0064. Same synthetic record, no new material fit.

### 18. Distinguish compression, hardness and impact tests · `compression-hardness-and-impact`

Why might a long sample bend instead of crushing?

`mechanical.js:61` Distinguish buckling from crushing. “Buckling means bending sideways under a push along the length.”

- Add `crush-bow` after “Check compression geometry and alignment”. Same section at 50 and 100 mm length, ratio 2. Draw barrel and sideways bow. Geometry can change failure.
- Add `indent-read` after “Use a declared hardness scale”. Square impression diagonals 0.20 and 0.22 mm, mean 0.21. Mark optical measurement versus depth probe.
- Add `pendulum-loss` after “Measure impact energy under matched conditions”. Notched bar and two arcs, 60−35−2=23 J after machine loss. Compare matched geometry only.

### 19. Compare crack driving force and toughness · `fracture-toughness`

How can a small edge crack matter under a modest pull?

`mechanical.js:82` Give opening a direction. “The opening load pulls the two crack faces apart.”

- Keep `fracture-toughness` after “Account for a sharp crack”. Wide plate, 2 mm crack, 80 MPa opposed arrows. 1.12×80√(π×0.002)=7.10 MPa√m. Mark tip.
- Add `toughness-test` after “Use compatible conditions”. Plot 7.10 against assumed valid 25, gap 17.90 MPa√m. Match thickness and temperature.

**Add lab** Crack 0.5–8 (2 mm), stress 40–120 (80 MPa). “Quadruple crack length. Compare the tip value.” Extend crack and plot K=1.12σ√(πa/1000), 7.10→14.20. Small edge crack only, verify width separately. No fatigue forecast.

### 20. Read fatigue tests and runouts · `fatigue-testing`

What can a test tell you if you stop before the part breaks?

`mechanical.js:105` Explain censoring through a stopped test. “A runout is still intact when observation ends.”

- Add `cycle-extrema` after “Describe the load cycle”. Mark 180 and 20 MPa. Half range 80 MPa and ratio 20/180=0.111. Distinguish peak and amplitude.
- Add `runout-arrows` after “Keep runouts and avoid unsupported extrapolation”. Log cycle axis, failure 800000 and two arrows at 10⁶. 2/3 still unbroken. Median unresolved.

**Reuse `fatigue`** Amplitude 120 first or 180 MPa. “Compare failures and stop marks. Which group has a median?” For R=0.1 draw max=2A/0.9 and min=0.1max, separate from the 80 MPa example. Max 266.67→400 MPa. One failure→three at 200,300,400 thousand, middle 300000. No endurance fit.

### 21. Measure creep over time · `creep-testing`

Can a clamp keep stretching under a steady pull?

`mechanical.js:126` Distinguish held load from held strain. “Creep measures changing length while the load stays on.”

- Add `hold-pair` after “Hold a condition and measure the other quantity”. Compare fixed load with strain increasing 0.0020→0.0026 and fixed strain with declining stress. Only first measures creep.
- Add `rate-segment` after “Read the shape and rate”. Mark 10–30 h chord, 0.0006/20=0.000030 per hour. Local slope need not persist.

## Inspect without cutting

### 22. Look before cutting · `look-before-cutting`

Where should you look before cutting open a panel?

`inspection.js:14` Define inspection coverage. “Coverage is the area the inspection actually reached.”

- Add `coverage-gap` after “Plan coverage and a reference”. Shade 9 of 10 strips, 10% unexamined. Place insert in gap. Blank means unknown.
- Add `round-trip` after “Think about a returned signal”. Arrows down and back 2×15=30 mm, at 3 mm/µs delay 10 µs. Echo includes return.

### 23. Locate an ultrasonic indication · `ultrasonic-inspection`

How deep is a hidden reflecting surface?

`inspection.js:27` Name the reflected pulse. “An echo is a pulse that returns to the probe.”

- Add `echo-wall` after “Send sound and compare echoes”. Section and trace with return at 10 µs and wall at 2×25/3=16.67 µs. Earlier return is shallower.
- Add `face-datum` after “Halve the round trip”. Opposite probes, 3×10/2=15 mm from A and 25−15=10 from B. Same plane.
- Add `echo-map` after “Keep a map and a detection boundary”. Outline 24 mm² mapped indication beside one depth sample. One trace supplies 1 location, not area.

**Reuse `ultrasound`** Distinct first, missing, wall overlap or late. “Select overlap then late. Why is depth withheld?” Link travel and peaks, z=3t/2. 10 µs gives 15 mm, 16⅔ coincides with wall, 20 implies 30 mm outside. Missing gives no depth. Constant normal path, no reflector identity.

### 24. Read a radiographic projection · `radiographic-inspection`

Can one shadow locate a hole in depth?

`inspection.js:51` Explain what a projection loses. “A projection combines everything along one ray.”

- Add `path-loss` after “Follow what reaches the detector”. Equal paths through 20−2=18 mm material, surface recess or buried gap. Same attenuation in uniform material.
- Keep `radiographic-inspection` after “Separate projection from depth”. Draw two parallel views, features 10 mm apart along beam. At 30° projected separation 10 sin30=5 mm versus 0. Second view separates.

**Add lab** View 0–60 (30°). “Return to straight on. Which bands merge?” Rotate parallel rays, detector perpendicular, spacing 10 sinθ gives 5→0 mm. Point centres, no scatter or blur.

### 25. Compare views of laminate damage · `compare-delamination-evidence`

Was the separation already there before loading?

`inspection.js:72` Define delamination. “Delamination is separation between layers.”

- Add `ply-gaps` after “Distinguish likely geometries”. Section with one gap between plies and one crossing crack. Count interfaces crossed. Shape directs inspection.
- Keep `compare-delamination-evidence` after “Compare before and after”. Register U1 and U2 to insert. 60−24=36 mm² more above threshold. Draw outlines, avoid claiming new crack area.
- Add `section-link` after “Combine methods at different scales”. Mark 1 cut across 60 mm² map. A local section establishes separation only where sampled.

## Investigate and decide

### 26. Investigate with the piece intact · `investigate-with-the-piece-intact`

Which facts would cleaning a broken part erase?

`investigation.js:14` Separate observation and interpretation. “Keep the order of events separate from guesses about the cause.”

- Add `event-line` after “Record what changed and when”. Intake 08:30, U1 09:15, load 10:20. U1 leads load by 65 min. Timing constrains claims.
- Add `record-match` after “Put different claims in different records”. Draw 2 faces of one break, match landmarks and shade rubbed patch. Missing detail limits comparison.

### 27. Test corrosion and degradation hypotheses · `corrosion-and-degradation`

Is a stained washer really corroded?

`investigation.js:29` Distinguish residue from metal loss. “Residue lies on top. Material loss changes the surface underneath.”

- Add `washer-pairs` after “Check the conditions for corrosion”. Draw 2 wet fastener pairs, only one electrically joined. One variable changes.
- Add `pit-profile` after “Measure retained function after exposure”. Trace deposit +20 and pit −20 µm relative to same zero. Difference 40 µm. Sign separates build-up from loss.

### 28. Read a fracture surface · `fractography-and-failure-surfaces`

Where did the break begin?

`investigation.js:48` Keep a candidate separate from a confirmed origin. “An origin is a possible starting place. Find it before zooming in.”

- Keep `fractography-and-failure-surfaces` after “Locate candidate origins at low magnification”. A-12 face, trace three curved bands back towards one edge pit. Common centre suggests a candidate.
- Add `feature-inset` after “Read local features and limits”. Separate enlarged band and dimple regions, two views of one face. Add matching-face inset. Marks alone yield zero confirmed cycle counts.

### 29. Test competing failure histories · `trace-the-root-cause`

Did the compression test create the damage?

`investigation.js:70` Ask for a prediction from each explanation. “Ask what each possible cause would predict before and after loading.”

- Add `record-order` after “Build a time-ordered evidence table”. O1 at 09:50, load 10:20, cut 11:35. Gaps 30 and 75 min. Cut dates observation only.
- Add `map-withheld` after “Ask what the alternatives predict”. U1 present gives 60−24=36 mm². Remove baseline and blank the subtraction. O1 still predates load.

**Reuse `dossier`** C-17 first, E-17 or A-12. Stages 1–4 (1, highlight uncovered insert), U1 on, echo as 23, load 216 first or 304 kN. “Advance to decision. Hide U1, then switch load.” Reveal dossier records by stage, change 36→unknown, timing retained via O1, retention 100L/320=67.5→95%. Keep alternate echo separate from acquired map. Synthetic chronology, no causal proof.

### 30. Make a qualification decision · `qualification-decision`

Does passing one load check justify release?

`investigation.js:93` State what is being qualified. “Qualification asks whether the method works for this job under these conditions.”

- Add `reference-target` after “Qualify the method for its intended use”. REF-P1 known reflector beside sound C-18. One detection and one comparison cannot give a reliable probability.
- Add `load-gate` after “Check the material against independent requirements”. Align 216,288,304,320 kN. 90%×320=288. Actual misses by 72 kN.
- Add `release-gap` after “Choose a disposition with uncertainty”. Trial 304/320=95%, 5 points over gate. Show 0 of 3 required lots documented in a separate N-04 example. Passing one gate leaves other evidence open.
