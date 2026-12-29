# Satellite Navigation and Precision Timing · visual and language plan

25 lessons. Drawings 8 → 66. Lessons with a lab 8 → 18.

Read alongside the [course plan](satellite-navigation-precision-timing-course-plan.md). All line numbers refer to the current [content folder](../src/courses/satellite-navigation-precision-timing/content). Keep published order, routes, lesson and assessment identifiers, choices and keys. Use the opening as a lead or shorten an equivalent one already there. Each line note names a reading obstacle and gives replacement or bridging words. Expand abbreviations again on direct entry. Keep maths after the physical example.

Each bullet specifies one in-flow drawing immediately after the quoted concept. Keep means retain the existing subject and ID with the indicated changes. Replace retires that lesson’s previous drawing. Use the short quantity and object names as labels. Put arithmetic in the text alternative and the finding in the caption. Insert any extra comparison numbers into the surrounding example as illustrative inputs. Use the same pure calculation for the drawing and lab. Unless a lab is listed, the fixed comparison suffices.

Follow the [visual guide](visualization-design-language.md) and the Photonics and SAR pattern of a local diagram catalogue, subject parts and shared model functions. Use StaticFigure and FigureKit, direct ink labels, solid primary marks, dashed comparisons with different markers and hatched limits. Keep sentences outside the artwork. At 320 and 375 px stack the subject above its plot, then controls and reading. Keep units and the deciding tick visible. Use LabBench with keyboard controls, one paused clock, step and reset. Show missing evidence separately from zero. Test each pair below before rounding, include extremes and coincident marks, then check inline, zoom, focus return and 200% text in both themes on phone and 1280 px desktop. These are handoff checks. No app or test suite was run for this plan.

## Sequence and shared views

Follow one flood sensor from survey to timestamps. In 3 separate a code delay from a carrier turn. Before 6 give one picture of a reference surface. At 7 practise one signed projection and multiplication row before fitting five observations. At 9 introduce variance as squared spread before the geometry matrix. At 11 distinguish the sign of an error from the sign of a correction. At 16 count full turns before mentioning ambiguity fixing. At 18 change from metres back to seconds. At 22 distinguish a service interruption from an inaccurate report. Finish by counting outcomes with separate denominators.

Share a horizon-centred sky plot with north at top, east right and zenith at centre, a station cutaway, a path ruler, signed residual sticks, phase dial, two-clock timeline and a labelled error envelope. Magnify nanosecond differences in a separate inset. Use c=299792458 m/s. Existing labs/models.js supplies the calculations.

- Geometry (8,9,13). Four compass satellites N,E,S,W at 30° elevation and H due north at 90° by default. At zenith bearing has no effect. For bearing a and elevation e, row Gᵢ=(−sin a cos e,−cos a cos e,−sin e,1). Generate differences Gx with x=(12,−8,5,29.9792458) m then add mismatch to N. Fit by minimising Σ(observed−Gᵢx)² using existing QR solver. Refuse a unique answer below rank four. Show satellite, row, prediction and residual with a common marker. Equal independent range variance, one epoch, local linear approximation. No operational integrity guarantee.
- Corrections (11,12,15). Estimate −6 to +12 m (+6), apply toggle off in 11 and on elsewhere. Raw common −3+2+5+2=+6 m, local +2 m. If applied, remaining=8−estimate, otherwise raw +8. Independent uncertainty √(3²+4²+12²)=13 m. Link path layers to signed waterfall. No time variation, covariance or proof that a base error transfers.

## Primary checks and limits

- 1–7, 18–20. [GPS specification register](https://www.gps.gov/interface-control-documents-icds-interface-specifications-iss) lists IS-GPS-200N plus revision notices. [Galileo register](https://www.gsc-europa.eu/electronic-library/programme-reference-documents/galileo-in-force/open-service) and [interface issue 2.3](https://www.gsc-europa.eu/sites/default/files/sites/all/files/Galileo_OS_SIS_ICD_in_force.pdf) confirm December 2026. [BeiDou interface §§3.2–3.3](https://en.beidou.gov.cn/SYSTEMS/ICD/201806/P020180608516798097666.pdf) supports BDCS and BDT. [Russian provider presentation](https://www.unoosa.org/documents/pdf/icg/2017/wgd/wgd4-1-2-1.pdf) supports UTC(SU) referencing. The [provider template](https://www.unoosa.org/documents/pdf/icg/2019/resources/PZ-90.11_v.1.2_04.11.2018.pdf#page=1) names PZ-90.11 at epoch 2010.0. [GPS.gov](https://www.gps.gov/gps) confirms the three segments and one-way broadcast. Do not assume the receiver exported the broadcast frame or a current offset.
- 7–13, 22–25. [ESA geometry equations](https://gssc.esa.int/navipedia/index.php?title=Positioning_Error) distinguish predicted dilution from measured error. No real constellation, actual receiver performance, rare-event probability or service certification verified. All thresholds are teaching inputs.
- 14–21. [ESA augmentation overview](https://gssc.esa.int/navipedia/index.php/GNSS_Augmentation) distinguishes delivery architectures. The 0.19 m wave is invented for the dial. No real-time positioning precision or convergence time assumed. [NIST relativity explanation](https://www.nist.gov/atomic-clocks/a-powerful-tool-for-science/putting-einstein-test) supports the approximate unadjusted GPS gain of 38 µs/day. [NIST one-way](https://www.nist.gov/pml/time-and-frequency-division/time-services/one-way-gnss-time-transfer) and [common view](https://www.nist.gov/pml/time-and-frequency-division/time-services/common-view-gnss-time-transfer) support the path and shared-clock distinctions. No confirmed wrong lesson key found. Unit and capstone keys not exhaustively checked.

## Receiving a measurement

### 1. Locate a station and date its readings · `environmental-station`

Keep the opening.

`receiving.js:13` “A surveyed mark is a fixed point whose position someone has measured and recorded.”

- Replace `river-pulse` after “Two jobs for the same observation”. Plan view with two river gauges and one passing crest. Illustrative times 10:00 and 10:05 give 5 min between stations. Separate where from when.
- Add `broadcast-route` after “Follow the information”. Draw control station updating satellite and two receivers listening to one broadcast. One outgoing signal serves both without requests.

### 2. Find the satellites a station can see · `satellites-and-visibility`

Can a tree hide a satellite that is above the horizon?

`receiving.js:29` “Bearing goes round the horizon. Elevation goes up from it.”

- Replace `sky-time` after “Constellations give coverage over time”. Two sky plots one hour apart with the same satellite moving from 15° to 30° east elevation, a 15° rise. One snapshot cannot promise continuous coverage.
- Add `bearing-ray` after “Read a direction from the station”. Show south at bearing 180°, elevation 30°. Separate compass arc and vertical arc. They measure different rotations.
- Add `east-mask` after “Visibility and usefulness”. Shade east below 20°, elsewhere below 10°. At 15°, east is 5° short and west 5° clear. Direction matters.

**New lab** “Keep elevation at 15°. Switch east to west.” Bearing E/W (E), elevation 0–90° (15). Move ray and show elevation minus mask, −5→+5°, east 20° meets inclusive cutoff. No trees outside illustrated sectors or quality estimate.

### 3. Read what a navigation receiver measures · `signal-to-observable`

How can you recognise a delayed tune even when you miss its beginning?

`receiving.js:48` “The carrier is a steady radio wave. The code is a pattern placed on that wave.”

- Add `pattern-shift` after “A repeating pattern gives a time marker”. Align two repeats on a time ruler, assumed transmit 0 and arrival 70 ms. Peak alignment marks delay, repeated peaks need context.
- Add `three-records` after “Three records from one passing satellite”. Align 70 ms code lag, 2.25=2+¼ turns of phase change and +400 Hz frequency difference. Label separate axes. These are different readings.

### 4. Turn travel time and clock bias into metres · `pseudorange-and-clock`

Your watch is fast. How long does a one-way journey appear to take?

`receiving.js:72` “Pseudorange means apparent distance from the two clock readings.”

- Add `one-trip` after “One trip and two time labels”. Single radio ray 70 ms×299792.458 km/s=20985.47206 km. No halving.
- Replace `late-clock` after “A clock reading adds a signed offset”. Paired time rulers with +100 ns receiver offset. Shift arrival label by .0001 ms. Physical event stays put.
- Add `range-sign` after “Put the time offsets in range units”. Signed inset +60−20=+40 ns, ×.299792458=+11.99 m. Transmitter offset enters with opposite sign.

**Reuse `range-clock`** “At 70 ms move receiver offset from +100 through zero to −100 ns.” Flight 60–90 ms (70), offset ±200 ns (+100). Link single-trip cursor and magnified ruler R=c(t/1000+offset×10⁻⁹). Expect 20985502.0392458,20985472.06,20985442.0807542 m. Vacuum, exact transmitter clock.

## Position from several ranges

### 5. Find the point several ranges agree on · `fix-overview`

A friend is five kilometres from a tower. Is that enough to find them?

`position.js:14` “In a flat map slice one distance gives a circle. In space it gives a sphere. Two spheres intersect in a circle only when they cut through one another.”

- Replace `shell-intersection` after “From one shell to a position”. Two spheres radius 5 km with centres 6 km apart. Section through centres shows two points, intersection ring radius √(25−3²)=4 km. Keep 3D inset.
- Add `all-shells` after “A clock moves every shell”. Magnify all ranges by same +29.98 m for 100 ns. Three coordinates plus one clock give four unknowns.

**New lab** “Move the two centres farther apart. When does the circle collapse?” Separation 2–12 km (6), radii fixed at 5. Draw ring from √(25−d²/4). At 6 radius 4, at 10 one point, at 12 no intersection. True ranges only, no clock.

### 6. Put both ends of a range in the same frame · `frames-and-epochs`

Two survey crews disagree on height. Where was zero for each?

`position.js:28` “Earth-fixed means the axes turn with Earth. Epoch is the date and time a coordinate describes.”

- Add `local-global` after “Describe the same point three ways”. Show globe axes and local east/north/up on one pin. 3 global and 3 local components describe the same position relative to named origins.
- Add `height-stack` after “Height needs a reference surface”. Dimension ellipsoid to geoid +27.5 m and ellipsoid to mark 120.0 m. 120−27.5=92.5 m above geoid. Exaggerate separation.
- Add `time-labels` after “Compare broadcast conventions before combining logs”. Two logs both marked 12:00, one GPS Time and one UTC. Two labels alone do not establish simultaneity. Leave conversion blank until dated.

**New lab** “Reverse the geoid separation while holding the mark height fixed.” Separation ±50 m (+27.5), H≈120−N. Move surfaces and dimension 92.5→147.5 m. Zero gives 120. Local compatible reference surfaces only.

### 7. Predict a small range change · `range-rows`

Walk towards a bell. How quickly does your distance to it shrink?

`position.js:53` “A unit vector is a direction arrow scaled to length one. Its components are its shadows on the axes.”

- Replace `local-step` after “A small step has a direction”. Plan +12 east, −8 north, rise +5 m in inset. Horizontal √208=14.42 m. Up is separate.
- Add `negative-slope` after “Distance falls when movement is toward the satellite”. Draw 30° north ray. Move north 1 m, projected range change −cos30=−.866 m. Motion towards reduces distance.
- Add `north-row` after “Multiply one north-facing row”. Align four signed contribution sticks 0+6.9282−2.5+29.9792=34.4074 m. Clock can dominate a row.

**New lab** “Move north one metre, then south one metre.” North step ±10 m (+1), elevation 0–90° (30). Project onto ray, change=−step cos elevation. −.866→+.866 m, zero overhead. First-order local change only.

### 8. Fit east, north, up and receiver clock together · `least-squares-fix`

Five tape measurements do not meet at one point. Which compromise fits best?

`position.js:71` “A prefit difference is the reading minus what our starting guess predicts.” Explain square penalties before matrices.

- Add `cardinal-dots` after “Make the range differences first”. N,E,S,W,H sticks 34.4074,17.0869,20.5510,37.8716,24.9792 m. (W−E)/(2 cos30)=12 m east. Opposites cancel common terms.
- Add `vertical-clock` after “Choose the changes that best explain the measurements”. Compare cardinal mean 27.4792 with overhead 24.9792. Twice difference=5 m Up. Add 5 to overhead for 29.9792 m clock.
- Add `fit-residual` after “Local offsets and a full fix”. Plot +2,−2,+2,−2,0 after N gains 8 m. Sum squares 16 m². One bad reading changes several residuals.

**Reuse `geometry`** “Raise North mismatch from 0 to 8 m. Compare Up and clock.” Geometry, mismatch 0–12 m (0), fixed five with H overhead. Clean x above gives zero residuals. At 8 fitted (12,−12.6188,9,33.9792) m, RMS √(16/5)=1.78885 m.

### 9. See what the sky can tell you · `geometry-and-dop`

Can five satellites give the same information as only three independent directions?

`position.js:98` “Rank counts separately measurable changes. A repeated direction can add a reading without adding a new constraint.”

- Add `rank-pair` after “Independent directions resolve independent changes”. Draw five rays at 30°, H coincides with N, offset label only. +2 m Up gives −1 m on every ray. +1 m clock cancels it.
- Add `dop-bars` after “Geometry stretches some errors more than others”. Plot diagonal factors ⅔,⅔,5,2. Position √(19/3)=2.5166, with clock √(25/3)=2.8868. Up dominates.
- Add `scatter-scale` after “Use the right kind of accuracy claim”. Same geometry with 1 and 2 m range scatter gives 2.52 and 5.03 m predicted position spread. Geometry alone is dimensionless.

**Reuse `geometry`** “Lower H from overhead to 60° then 30°. Watch for the unresolved direction.” Geometry, H 30–90° (90), five clean. Sum first three or all diagonal entries of (GᵀG)⁻¹ and take square root. PDOP/GDOP 2.51661/2.88675 then 3.45072/3.93497. At 30° rank 3, hide finite values.

## Turning a reading into evidence

### 10. Read a tight cluster that missed its mark · `errors-overview`

Your scales give the same weight every morning. Are they accurate?

`errors.js:13` “Scatter describes how far readings spread around their centre. Bias shifts that centre away from the reference.”

- Add `offset-cloud` after “Two ways a result can vary”. Dot plots east 2,3,4 versus −1,0,1 m. Means 3 and 0, equal 2 m spans. Repeatability can hide shift.
- Add `evidence-gap` after “Separate the model and the evidence”. Compare predicted 1 m spread with measured +3 m mean shift on signed axis. 3/1=3 scales apart. Keep evidence types separate.

### 11. Trace a code range through its corrections · `range-errors`

Why does a position jump when you walk beside a wall?

`errors.js:29` “Only the part of a satellite position error along the sightline changes range to first order.”

- Add `clock-orbit` after “Satellite clock and orbit move the prediction differently”. Signed arrows −3 m clock and +2 m projected orbit add to −1. Effects can cancel.
- Add `air-layers` after “The atmosphere changes travel”. Mark ionosphere +5 and lower air +2 m on ray. −1+7=+6 shared. Label code delay.
- Add `wall-bounce` after “Nearby objects and receiver noise”. Add reflected ray via wall, illustrative local +2 m takes +6 to +8. Reflection bias is not the full detour.

**Reuse `corrections`** “Apply +6 m then try −6 m. Follow the signs.” Corrections, initially off. +8 raw→+2→+14 m. Draw subtraction as its own arrow.

### 12. Budget spread separately from signed error · `uncertainty-budget`

Can you add three error estimates like lengths of string?

`errors.js:52` “Square standard deviations to get variances in square metres. Add only independent terms here.”

- Add `variance-squares` after “Read the units before adding”. Squares of sides 3,4,12 m have areas 9+16+144=169 m². Equivalent side 13 m.
- Add `weight-ratio` after “Give noisier observations less weight”. Compare uncertainty 3 and 12 m. Inverse variance weights 1/9 to 1/144=16:1. Tighter reading gets more weight.
- Add `spread-transfer` after “Predicted spread and measured agreement answer different questions”. Draw 13 m input and 13×2.5166=32.72 m aggregate model spread. Neither is a particular measured error.

**Reuse `corrections`** “Sweep the estimate from zero to +6 and +12 m. Which width stays fixed?” Corrections, on. Signed residual +8,+2,−4 m, independent spread 13 m throughout. Do not silently vary the uncertainty model.

### 13. Use extra observations to check a fit · `residuals-and-integrity`

Would a perfect fit reassure you if there were no spare readings?

`errors.js:75` “A residual is what remains after fitting. A spare observation can expose disagreement.”

- Add `extra-row` after “A spare measurement can disagree”. Five rays for four unknowns, 5−4=1 spare. Remove W and there are none.
- Add `warning-line` after “Integrity needs an alert contract”. Plot absolute residuals 2,2,2,2,0 against 1.5 m. Four exceedances can come from one mismatch.
- Add `hidden-clock` after “A small residual can hide a real error”. Shift every reading +3 m. Fit adds 3/.299792458≈10.01 ns clock. Zero residual does not prove accuracy.

**Reuse `geometry`** “Set North mismatch to 8 m. Drop from five observations to four.” Geometry with H 30–90° (90), mismatch 0–12 (0), five default or four without W. Five gives 2 m peak warning. Four gives (16.6188,−12.6188,13,37.9792) m, no redundancy. Five at 6 m mismatch gives peak 1.50, no warning under strict greater-than rule.

## Corrections and precise position

### 14. Find out who measured the correction · `corrections-overview`

Could a neighbour’s known address improve your position estimate?

`corrections.js:13` “A reference station already knows its position. A rover is the receiver we want to locate.”

- Add `base-pair` after “Use what the reference already knows”. Draw common satellite to base and rover with +6 and +8 m. Difference +2 m remains local.
- Add `phase-entry` after “Finer phase needs a count”. Dial at quarter turn, paths 120.25 and 121.25 cycles. One complete wave separates identical pointers.

### 15. Share a correction with a nearby receiver · `shared-errors-and-augmentation`

Can a correction make a result worse?

`corrections.js:29` “State whether the number is the estimated error to subtract or the correction to add.”

- Add `reference-bars` after “A base estimates a shared error”. Plot raw +8, estimated +6, applied −6, remaining +2 m. Subtract once.
- Add `stale-shift` after “A correction can age or travel poorly”. Contrast +6 and +12 m estimates, 8−12=−4. Overestimating reverses the sign.
- Add `regional-net` after “A network can broadcast both corrections and alerts”. Draw one base versus three regional monitors and a service outline. Mark one rover outside the outline. Coverage needs checking.

**Reuse `corrections`** “Try +6 then +12 m. Remove reference evidence.” Corrections, on, available default or missing. +2→−4 m then unknown corrected result. Keep raw +8 visible. No inferred correction from missing evidence.

### 16. Measure a fraction of a carrier cycle · `phase-and-ambiguity`

A clock face shows quarter past. How many hours have passed?

`corrections.js:48` “Ambiguity means the receiver has the fraction of a turn but still needs the starting count of whole turns.”

- Add `phase-dial` after “A dial with no turn counter”. Same pointer at 120.25 and 121.25 turns. Two paths 22.8475 and 23.0375 m differ by .19 m.
- Add `fraction-step` after “A small fractional change means a small distance change”. Magnify .25→.35 cycle. .10×.19=.019 m change. Small changes can be tracked.

**New lab** “Add one full turn without moving the pointer, then add a tenth.” Whole turns 118–122 (120), fraction 0–.99 (.25). Draw path .19(N+f) m and dial 360f degrees. 120.25→22.8475,121.25→23.0375,121.35→23.0565. Ideal continuous tracking only.

### 17. Choose a precise positioning method for the site · `rtk-and-ppp`

Do you need the answer in the field or can you wait until you get home?

`corrections.js:68` “Real-time kinematic positioning uses a nearby reference or network. Precise point positioning uses precise satellite products.”

- Replace `rtk-gap` after “Real-time kinematic positioning needs continuity”. Draw rover and base lanes, illustrative 10 min session with 2 min gap. 8 connected minutes in two arcs do not prove continuity.
- Add `ppp-span` after “Precise point positioning needs precise products and time”. Plot stationary observation span 0–10 min against precise products 0–8. Last 2 min uncovered. Matching coverage comes before convergence claims.

## Time transfer and holdover

### 18. Compare when two stations saw the same event · `timing-overview`

When did the sensor detect the flood pulse, and when did the recorder label it?

`timing.js:13` “A rising edge is the instant the sensor output switches from low to high.”

- Add `event-delay` after “What did the station timestamp?”. Trace edge and logger tick 8 ns later. One physical event acquires a delay.
- Add `clock-slope` after “Offset and frequency answer different questions”. Two clocks together at zero, +2 ns/s×30 s=60 ns difference. Rate creates offset.
- Add `path-time` after “Position helps several timing methods”. Receiver misplaced 3 m along ray, 3/c≈10 ns travel error. Position matters in timing.

### 19. Read the clock rate and the time scale · `clock-rates-and-scales`

A watch starts slow but gains each day. When will it read correctly?

`timing.js:27` “A part per billion here means one extra nanosecond per second.”

- Add `rate-cross` after “Atomic clocks supply stable rates”. Plot −35+2t ns. Zero at 17.5 s, +85 at 60. A zero reading can conceal a wrong rate.
- Add `orbit-rate` after “Gravity and motion change the rate”. Opposed gravity and motion arrows, direction only. Net unadjusted +38 µs/day gives +76 in two days at constant rate. Do not apply again to corrected output.

**New lab** “Change the rate from +2 to zero and −2 parts per billion.” Rate ±5 (+2), time 0–120 s (60). Trace −35+rate×time. +85,−35,−155 ns at 60. Constant drift only.

### 20. Calibrate the path from the satellite to the timestamp · `synchronize-stations`

Two clocks receive the same tick. Do their cables add the same delay?

`timing.js:47` “Common view means both stations observe the same satellite at the same instant.”

- Replace `one-way` after “One way needs a known path”. Draw satellite and antenna with 29.979 m clock range, /c≈100 ns. Keep cable delay downstream.
- Add `common-difference` after “Common view subtracts a shared clock”. Two simultaneous rays, 52−19=33 ns then 33−8=25 ns. Shared clock cancels, unequal equipment remains.
- Add `pulse-label` after “Verify the output the application consumes”. One pulse per second plus matching label lane. Independent 3 and 4 ns uncertainties give √(9+16)=5 ns. Check actual recorded edge.

**New lab** “Reverse the signed equipment difference from +8 to −8 ns.” Difference ±20 (+8 ns). Move corrected A−B mark to 33−difference, 25→41 ns and 33 at zero. Hold 5 ns spread fixed. Simultaneous observations only.

### 21. Decide when a free-running clock runs out of margin · `clock-holdover`

How long can a clock coast after its last trusted update?

`timing.js:69` “Holdover means keeping time locally between reliable updates. A bound is the most error we allow for.”

- Add `clock-coast` after “Keep time locally for a limited period”. Trace last update at zero, independent observations 10 and 62 ns at 0 and 30 s. Both inside default envelope.
- Add `bound-wedge` after “Carry a conservative allowance”. Draw ±(20+2t) ns and ±100 limits. (100−20)/2=40 s is included.
- Add `clock-status` after “Keep the elapsed time and quality status”. Mark seconds 40 and 41, allowance 100→102. First unacceptable tick lies just beyond boundary.

**Reuse `holdover`** “Move from 30 to 40 and 41 seconds. Return to 30 and choose inconsistent.” Elapsed 0–120 s (30), rate 0–10 ppb (2), valid/unavailable (default)/inconsistent. Envelope 20+rate×time, 80→100→102 ns. Withhold if above 100, inconsistent or a past independent point fails. At zero rate the 62 ns check fails at 30. No temperature or ageing.

## Trusting a station report

### 22. Decide whether the station can use a report · `assurance-overview`

A service works for nine minutes out of ten. Can it support an uninterrupted survey?

`assurance.js:13` “Availability counts usable time. Continuity asks whether an operation that starts well stays usable.”

- Add `accuracy-alert` after “Make each requirement measurable”. Plot 120 ns against 100 line, 20 ns outside. An alert must arrive before the stated deadline.
- Add `availability-strip` after “Expect interruptions”. Two 10 min strips each lose 1 min, 9/10=90%. Put outage inside versus outside the same five-minute job. Only one job finishes uninterrupted.

**New lab** “Move a one-minute outage across the job.” Outage starts at integer minute 0–9 (4), job [2,7). Mark overlap if start<7 and end>2. At 1 clear, 4 interrupted, 7 clear. Availability fixed 90%. Single record, no probability estimate.

### 23. Compare a satellite update with an independent prediction · `inertial-and-independent-checks`

A bike computer loses its position fix in a tunnel. How far can its own motion estimate drift?

`assurance.js:27` “Acceleration bias means a steady error in the measured change in speed.”

- Add `velocity-bias` after “Predict motion between satellite observations”. Plot .02t m/s, at 10 s error .20 m/s. It grows from rest.
- Add `distance-area` after “Turn a steady change in velocity into distance”. Shade triangle ½×10×.2=1 m. Doubling time quadruples displacement error.
- Add `shared-source` after “Ask whether the check is independent”. Draw two displays fed by one sensor then two independent sensors. Two displays may still give only one source.

**New lab** “Double the gap from 10 to 20 s.” Time 0–30 (10 s), bias ±.05 (+.02 m/s²). Move projected position by .5bt². At default bias 1→4 m, at zero bias 0. One horizontal axis, no initial offset.

### 24. Flag suspect input and confirm recovery · `passive-resilience`

A receiver reports a time that disagrees with an independent logger. What can you still publish?

`assurance.js:48` “Report the disagreement first. The symptom alone cannot identify the cause.”

- Replace `logger-pair` after “Read symptoms as observations”. Aligned traces of receiver status and independent check, one conflict at 45 s. Mark last accepted at 0. Neither trace names a cause.
- Add `withhold-mark` after “Constrain what dependent equipment can use”. At 45 s allowance 20+2×45=110 ns, 10 over. Draw raw record continuing while trusted labels stop.
- Add `recheck-interval` after “Recover on evidence”. Timeline illustrative three required agreeing checks and only two observed. 3−2=1 outstanding. Normal appearance alone cannot restore status.

### 25. Compare position and time performance on held-out observations · `station-acceptance`

Four requests went out. How many replies were timely, accurate and safe to use?

`assurance.js:70` “Count an unavailable request in the service total. Leave it out of error statistics because there is no measured error.” Separate this example from the capstone numbers.

- Add `held-samples` after “Name the reference and what was tested”. Four request ticks +30,+120,−70 ns and hollow fourth. Only 3/4 labelled. Never turn the missing value into zero.
- Add `error-size` after “Separate signed shift from error size”. Signed sticks and squared areas. Mean 80/3=26.67 ns, RMS √(20200/3)=82.06 ns. Cancellation hides large errors.
- Add `alert-matrix` after “Audit warnings with and without actual error”. Cross ±100 ns band with timely-warning markers. One miss at +120, one false alert at −70, only 1/4 confirmed publishable.

**New lab** “Move the only timely alert from the third report to the second.” Choice none/first/second/third (third). Mark misses where abs(error)>100 without timely alert and false alerts inside. Third gives 1 miss,1 false,1 confirmed usable. Second gives 0,0,2. No inference about rare events.
