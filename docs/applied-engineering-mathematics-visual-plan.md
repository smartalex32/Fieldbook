# Applied Engineering Mathematics · visual and language plan

15 lessons. Drawings 8 → 34. Lessons with a lab 4 → 7.

## Corrections made after the visual review

- **Corrected**. The fitted intercept carries a common shift. Original finding at `linear.js:121` implies residuals from this fit can flag a constant offset. Add 30 mm to all three readings. The intercept goes from −5 to 25 mm, yet residuals stay (5,−10,5) mm because the fitted line rises too. Compare the intercept with calibration zero to check a common offset. Inspect residuals for curvature or an isolated miss.
- **Corrected**. The heading, explanation and glossary now distinguish a moment from the motion it may cause. Original finding at `linear.js:30–32` qualify the heading about a rotation axis. A parallel force (2,0,0) kN at (2,0,0) m gives 2×0=0 moment and no axis from the product. Even a non-zero moment gives the direction of turning effort, which need not be the actual rotation axis of a constrained body.

**Scored items**. No incorrect key identified. In particular a −12 mm final offset gives (−2,4,−2) mm.

## Sequence and shared models

Assume school algebra and graph reading. Teach a quarter turn in 2 before complex arithmetic, carry the same real projection into 5, physically separate platform motion from load in 7 before matrix notation in 8–9. Read a slope triangle in 10 before using derivatives in 11. Read a strip of area in 12 before balancing rates in 13. Reintroduce the rotating arrow in 14.

Share the equal-scale arrow plane, clock and projection, paired springs, signed residual stems and depth–flow plots. For 13 and 15 retain the storage model. Pulse q 0.2–0.8 m³/s (0.5), coefficient k 0.25–1 m²/s (0.5), initial 0.2 m, area 100 m². For each constant input interval update h to q/k+(h−q/k)exp(−kt/100), set q=0 after 300 s. In comparison mode split at h=0.4/k and use slope (q−0.4)/100 above it, including on descent. Mark the crossing on both traces. No losses, backwater or overflow.

## Checks

Arithmetic below checks the synthetic examples in SI units. Take positive peak amplitudes, exp(+iωt), angles anticlockwise and non-zero reference quantities. The sign follows from Re[(a+ib)(cos θ+i sin θ)]=a cos θ−b sin θ. No measured bridge or drainage performance inferred.

## Drawing and reading contract

Read with the [course plan](applied-engineering-mathematics-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/applied-engineering-mathematics/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Quantities and functions

### 1. Units, dimensions and scale · `units-and-scaling`

How much rain reaches a drain from one roof?

`quantities.js:23` Before Q, say “Spread the rain over the whole roof to turn depth into volume.”

- Add `roof-sheet` after “Check compatibility before arithmetic”. Draw 240 m² canopy, 30 mm layer and outlet. 240×0.03=7.2 m³ per hour, or 7200/3600=2 L/s. Area connects the units.
- Add `capture-gap` after “Compare with a characteristic scale”. Adjacent flow bars at 2 and 1.8 L/s. Bracket 0.2/2=10%. A gap alone cannot identify the loss.

### 2. Functions and operating ranges · `engineering-functions`

A valve runs out of travel. What happens as water rises further?

`quantities.js:76` Read min as “take the smaller flow”. Before cosine show the horizontal shadow of a turning pointer.

- Keep `outlet-cap` after “A limit can change the rule”. Move the outlet plot here. Mark (0.6,0.3), knee 0.4/0.5=0.8 m, and 1 m giving 0.4 versus 0.5 m³/s. The slope changes abruptly.
- Keep `phase-advance` after “Use a repeating function for a repeating quantity”. Pair 1 mm cosines over 4 s. Join peaks at 3 and 4 s with 4×90/360=1 s. Positive phase brings a peak forward.

### 3. Exponentials and logarithmic ratios · `exponentials-and-logarithms`

When can you trust a thermometer brought indoors?

`quantities.js:127` Call τ the wait for the gap to shrink to about 37%. Explain ln as asking which power of e produces the ratio.

- Add `logger-gap` after “A constant fraction per interval gives an exponential”. Plot gap 5 exp(−t/90) K, ticks 0,90,180 s giving 5,1.84,0.677. Equal times remove unequal amounts.
- Add `wait-backwards` after “A logarithm recovers the exponent”. Trace 0.5 K across to that curve then down to −90 ln(0.5/5)=207.2 s. The inverse reads time from a threshold.
- Add `power-quarter` after “Decibels express a ratio with a stated reference”. Four equal watt strips versus one. 10 log₁₀(1/4)=−6.02 dB. Less power gives a negative change.

## Complex representation

### 4. Complex numbers in two forms · `complex-numbers`

A vibration meter reports two numbers for one wobble. How big is it?

`quantities.js:168` Read atan2 as “use both signs to choose the corner of the plane”. At zero omit the angle.

- Keep `complex-numbers` after “Coordinates, magnitude and angle”. Real and imaginary legs −3,4 mm. Radius √(9+16)=5 and arc 180−atan(4/3)=126.87°. Signs fix the quadrant.
- Add `turn-by-i` after “Add components, multiply rotations”. Swing that radius to (−4,−3). 126.87+90−360=−143.13°. Multiplication turns without stretching.
- Add `two-roots` after “Use angles to find powers and roots”. On a unit circle mark ±i at ±90°. Doubling gives ±180°, both −1. Squaring can merge directions.

### 5. Phasors and phase · `phasors-and-phase`

Two machines shake the same floor. Can their movements cancel?

`quantities.js:212` Read Re as “take the horizontal part”. Show real projection before the shared exponential.

- Add `rotating-peak` after “Keep the shared clock outside the coefficient”. Tip at (2,0) mm, then (0,2) after 1/4 s at 1 Hz. Horizontal reading 2 cos 90°=0. Peak and reading differ.
- Add `closing-arrows` after “Add contributions before taking magnitude”. Head to tail (2,0)+(−1,√3)=(1,√3) mm. Length √4=2, angle 60°. Add before measuring.

**Reuse `phasor-sum`**. Phase −180…180° (60), time 0–1 s (0). Rotate both arrows by 360t degrees, plot summed horizontal shadows. Peak 4 cos(phase/2) gives 3.464, 2, 0 mm at 60,120,180°. Hide phase at zero. “Try 120° then 180°. Which trace goes flat?” Same frequency, linear response only.

## Linear models

### 6. Vectors, projections and moments · `vectors-and-projections`

How much of a sideways pull travels along a brace?

`linear.js:24` Make the direction arrow one unit long by dividing both steps by five. A negative answer points back.

- Keep `vectors-and-projections` after “A dot product extracts a signed component”. Draw 3–4–5 brace and perpendicular from (6,−8) kN. (18−32)/5=−2.8 kN. The foot falls behind the origin.
- Add `bracket-turn` after “A moment measures the turning effect of a force”. Apply the same pull 2 m along x. Mark +y into page, moment 2×8=16 kN m versus zero at pivot. Position matters.

### 7. Matrices and coupled equations · `matrix-models`

Push one of two linked decks. Both move.

`linear.js:60` Read superscript T as “stand this row upright”. Hold one deck still to read each column.

- Add `deck-stiffness` after “Rows are equations and columns are effects”. Two sprung decks. Move first 1 mm, second 0. Holding forces 3×1−0=3 and −1+0=−1 kN. One move affects both.
- Add `deck-intersection` after “Eliminate variables while preserving solutions”. Plot u₂=3u₁−8 and u₂=u₁/3 in mm. Cross at (3,1), giving 9−1=8 and −3+3=0 kN. Both rows must hold.

### 8. Least squares as projection · `least-squares-fit`

One depth reading looks high. Should the whole calibration move?

`linear.js:105` Read a hat as a fitted value. Give the three vertical gaps before the column-space argument.

- Add `depth-line` after “A fitted line is a family of possible readings”. At 0,1,2 m plot 0,1000,2030 mm against ideal y=1000h. Magnify upper gap 2030−2000=30 mm. Only one misses ideal.
- Add `residual-squares` after “Find the closest achievable reading vector”. Signed stems +5,−10,+5 mm beside squares 25+100+25=150 versus 900 mm². Spreading misses lowers the cost.

**Reuse `sensor-fit`**. Offset d ±60 mm (30). Refit y=(1000+d/2)h−d/6, update stems d(1,−2,1)/6. At 30 gain 1015, residuals above. At 0 gain 1000 and all zero. “Remove the offset then restore it. Which two sums stay zero?” Show sum and depth-weighted sum. Exact depths and equal weights only.

### 9. Eigenvectors and coupled modes · `eigenvectors-and-modes`

Why do linked platforms move together more easily?

`linear.js:149` An eigenvector gives a pattern that comes back scaled. The factor is its eigenvalue.

- Add `same-line` after “A matrix can leave a direction intact”. Draw arrows (1,1) and (3−1,−1+3)=(2,2) on one line. Direction survives.
- Keep `eigenvectors-and-modes` after “Two shapes describe a symmetric pair”. Compare spring extensions for (1,1) and (1,−1) mm, 0 versus 2 mm. Multiply by stiffness rows to get factors 2 and 4 kN/mm. Opposing motion is stiffer.
- Add `free-pair` after “Read zero stiffness in context”. Remove ground springs. Both shift 1 mm. Connector force proportional to 1−1=0. Zero stiffness can mean free travel.

## Calculus

### 10. Derivatives and local rates · `rates-and-derivatives`

Is the water rising faster now than a minute ago?

`calculus.js:18` Read Δ as the end reading minus the start. Shrink the time window before introducing a limit.

- Keep `rates-and-derivatives` after “Approach the tangent with shorter intervals”. On h=0.2+0.00002t² mark chord (0.4−0.2)/100=0.002 and tangent 0.00004×100=0.004 m/s. The average lags.
- Add `rate-ramp` after “Differentiate a rate to learn how it changes”. Plot rate at 0,100,150 s as 0,4,6 mm/s. Slope 4/100=0.04 mm/s². A curved level can have a straight rate.

**New lab**. Window w 1–100 s (50), ending at 100. Slide the left dot and update chord slope 0.004−0.00002w. “Shorten to one second. Does the chord reach the tangent?” 50 gives 0.003, 1 gives 0.00398 m/s. Exact smooth curve, no sensor noise.

### 11. Sensitivity and constrained optima · `sensitivity-and-optima`

How wide should a ditch be to use the least lining?

`calculus.js:69` A stationary point has a level tangent. Always compare the allowed ends too.

- Add `equal-area` after “Hold other inputs fixed to isolate an effect”. Two open sections 1×2 and 2×1 m. Both 2 m², wet edges 1+4=5 versus 2+2=4 m. Same area costs different lengths.
- Add `lining-minimum` after “Compare stationary points, corners and bounds”. Plot P=w+4/w with dots at widths 1,2,3 m giving 5,4,4.333 m. Slope 1−4/4=0 at the low point. Both ends cost more.

**New lab**. Width 1–3 m (1.5), redraw section with depth 2/w and move perimeter dot. “Widen to 2 then 3 m. When does the bottom outweigh shorter sides?” 1.5 gives 4.167 m, then 4 and 4.333. Vertical walls, no top.

### 12. Integrals and net change · `accumulation-and-balance`

Which delivers more water, a burst or steady rain?

`calculus.js:97` Read the integral as a sum of thin strips. Flow times seconds gives volume.

- Keep `accumulation-and-balance` after “Total change comes from signed slices”. Split triangle at 120 s. 0.6×120/2=36 and 0.6×180/2=54 m³. The long tail delivers more.
- Add `net-storm` after “Use an antiderivative when the rate is known”. Overlay 0.2 m³/s outlet. Hatch deficits before 40 and after 240 s. 90−0.2×300=30 m³ retained. Early discharge needs stored water.
- Add `plate-strips` after “Weight an integral to answer a different question”. On 2 by 1 m plate mark centroid 0.5 m and strips at 0.25 and 0.75 m. Squared weight ratio 3²=9. Distant strips count more.

## Dynamics and decisions

### 13. First-order balances · `first-order-balances`

Why does a full tank rise more slowly under the same tap?

`dynamics.js:21` The state is what we need to know now to predict the next instant. Start with litres entering and leaving.

- Add `basin-slice` after “Write a balance and choose the state”. At 0.2 m draw 0.5 in, 0.5×0.2=0.1 m³/s out over 100 m². Rise 0.4/100=0.004 m/s. Net flow sets slope.
- Add `basin-gap` after “Find equilibrium and the time constant”. Mark 1 m equilibrium and h(200)=1−0.8/e=0.706 m. Gap falls to 37% in 100/0.5=200 s. Approach slows.

**Reuse `storage-pulse`**. Use storage settings above, linear only. “Halve the outlet coefficient and compare both peaks and tails.” k=0.5 gives h(300)=1−0.8 exp(−1.5)=0.8215 m. At 0.25 get 2−1.8 exp(−0.75)=1.1497 m and decay time 400 versus 200 s.

### 14. Second-order vibration and damping · `second-order-response`

A bridge rings after a footstep. What changes if people keep walking?

`dynamics.js:75` A root tells us how a free movement changes. Its real part sets decay and its imaginary part sets oscillation.

- Keep `second-order-response` after “The roots classify free motion”. Retain normalised release curves starting at rest. Divide by 1000 to get r²+4r+40=0, roots −2±6i versus repeated −√40 and −4,−10 at higher damping. Only the first rings.
- Add `driven-lag` after “A harmonic force leaves a steady response”. Draw stiffness legs 40000−1000×16=24000 and 4000×4=16000 N/m. Opposite phase arc −33.69°. 100/28844=3.47 mm. Motion lags.

**New lab**. Drive ω 0–10 rad/s (4). Plot 100000/hypot(40000−1000ω²,4000ω) mm and mark operating point. “Move from 4 to 6 and back to zero. Where is motion largest along the way?” 3.47,4.11,2.50 mm, peak at √32≈5.66. Steady single mode only.

### 15. Model assumptions and trade-offs · `choosing-a-model`

Can the tank protect the pipe without overflowing?

`dynamics.js:132` Define zero margin explicitly as exactly at the allowed maximum, with no spare capacity.

- Add `twin-limits` after “Start with criteria and pick a useful model”. Separate scales at 1.2 m and 0.4 m³/s. Linear case 1.2−0.822=0.378 m spare but 0.4−0.411=−0.011 m³/s. One pass is insufficient.
- Add `switch-detail` after “Check an alternate outlet law and input”. Zoom near 200 ln 4=277.26 s. From 0.8 m compare capped 0.8+22.74×0.001=0.82274 m with linear 0.82150 m. Small depth differences conceal a flow limit.

**Reuse `storage-pulse`**. Use both storage branches. “Raise inflow to 0.65. How much depth is left when the pipe is full?” At 0.5 use the switch above, flow 0.400 versus 0.411. At 0.65 switch at 200 ln(1.1/0.5)=157.69 s, peak 1.156 m and 0.044 m spare versus linear discharge 0.527 m³/s. Show flow difference at reset.
