# Probability, Statistics & Data Analysis · visual and language plan

20 lessons. Drawings 5 → 41. Lessons with a lab 3 → 11.

## Corrections made after the visual review

- **Corrected**. The comparison now specifies the sample mean, equal sample sizes and the cases that allow a strict reduction. Original finding at `foundations.js:49–50` restrict the finite population claim to statistics such as the sample mean. A census removes selection variation, but the claim about reduced variation does not hold for every statistic. From {0,1,2}, two draws give absolute difference 1 or 2 without replacement. Take the indicator of difference 2. Without replacement variance is 2/9, with replacement (2/9)(7/9)=14/81, smaller. Say “For the sample mean, drawing distinct units gives extra precision compared with independent draws from that same list.”
- **Corrected**. The opening now names the two inputs from the worked example. Original finding at `applications.js:145` introduced temperature settings while the example at `applications.js:160` used enclosure settings. The four plotted temperatures 52,46,48,38 °C are outcomes. Name open/closed and low/high fan as the two inputs from the outset.

**Scored items**. No wrong key identified in the checks inspected.

## Sequence and shared parts

Assume percentages, tables and graphs. Reuse a row of visit marks from 1–5. Show trial positions before combinations in 4 and waiting times before exponentials in 8. Separate the spread of readings, means and predicted readings at 9, 11 and 16. Bring paired differences back before planning in 20. Share frequency strips, aligned mass bars, a density with movable boundary, intervals with a fixed reference, scatterplots and residual stems.

## Checks and limits

Use independent common-probability trials only where specified. The sample variance divisor in 3 costs one degree of freedom because the last centred value is fixed by the others. For 11 and 13 use independent normal observations or differences for the exact t reference. In 14 distinguish pooled test error √(0.18×0.82×0.02)=0.05433 from separate interval error √((0.1824+0.1056)/100)=0.05367. Calculations use the supplied critical values. Did not independently certify the printed lookup tables or small-sample coverage.

## Drawing and reading contract

Read with the [course plan](probability-statistics-data-analysis-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/probability-statistics-data-analysis/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Data and sampling

### 1. From a question to a data table · `data-collection`

`foundations.js:13` “One refill can take two presses. The quantity we want is the fraction of attempts lasting over 40 seconds.” Then name the estimand.

- Add `attempt-clock` after “State the target before choosing columns”. Draw two presses on one 45 s timeline. 2 presses/1 refill. Count one long attempt.
- Add `missing-times` after “Preserve the denominator”. Strip of 50 marks, 36 short, 9 long, 5 unknown. 9/45=20% observed. All-attempt bounds 9/50 to 14/50=18–28%. Missing times matter.

**New lab**. Unknowns over limit k=0–5 (2). Hatch those five separately, move (9+k)/50 marker. “Try none and all. Can the log settle the rate?” 22% initially, then 18%,28%. Scenarios only, no missingness model.

### 2. Who gets into the sample? · `sampling-designs`

`foundations.js:41` Call the frame “the list you can actually draw from”. A missing weekend cannot be sampled.

- Add `visit-weights` after “Start with a frame”. Divide 100 visits into 80 weekday,20 weekend. 8+6=14 late versus 50×0.1+50×0.3=20 with equal allocation. Weight by real traffic.
- Keep `sampling-designs` after “Spread the draw across groups or visit whole groups”. Two station grids of 16 visits. Highlight 4×2=8 and 2×4=8. Only one reaches all stations.

### 3. Describe the shape before averaging · `describing-data`

`foundations.js:76` Read Σ as “add these four numbers”. Use seconds squared before taking a square root.

- Keep `describing-data` after “Two processes can share a mean”. Dot rows A 10,11,11,12 and B 8,9,11,16 s. Both 44/4=11. Only B passes 12.
- Add `spread-blocks` after “Choose a centre and a spread”. Draw signed gaps −3,−2,0,5 s and squares. Sample variance 38/3=12.67 s² versus 38/4=9.5 for this complete population. State the target first.

## Probability rules

### 4. Events, overlap and counting · `events-and-counting`

`foundations.js:109` “Count each delay once, even when it has two labels.” Then show union and intersection signs.

- Add `delay-overlap` after “Count the overlap once”. Partition 100 dots into warm only 22−5=17, both 5, load only 18−5=13 and neither 65. Union 35.
- Add `pair-order` after “Choose when order matters”. Connect three jobs A,B,C in a triangle. 3×2=6 arrows but 6/2=3 pairs. Reversals matter for order.

### 5. What an alert says about its cause · `conditional-probability`

`foundations.js:134` Read the bar in P(fault given alert) as “among the checks that alerted”.

- Add `fault-branches` after “Conditioning changes the denominator”. Split 10000 checks at 2% into 200 faulty,9800 healthy. Branch to 200×0.9=180 and 9800×0.05=490 alerts. Healthy checks dominate.
- Add `alert-strip` after “Reverse the condition using the total alert rate”. Regroup only alerts. Shade 180/(180+490)=26.87%. Sensitivity answers the reverse question.

**Reuse `alert-rates`**. Prevalence p 0–100% (2%). Update both views with 9000p true and 500(1−p) false, p a fraction. “Raise faults to 20%. Which branch now dominates?” 180/670 becomes 1800/2200=81.82%. At zero 0/500. Fixed rates, expected counts.

### 6. Model a count or number of trials · `discrete-models`

`foundations.js:164` “Choose two late slots out of five.” Write the stacked numbers only after marking those slots.

- Add `five-jobs` after “Fix the number of trials to count successes”. Mass bars k=0…5 from 5 choose k times 0.2ᵏ0.8^(5−k). Mark 10×0.04×0.512=0.2048 at two. Mean 1 need not occur.
- Add `first-late` after “Fix the target count to model waiting in trials”. Branch miss, miss, late. 0.8²×0.2=0.128 at trial three. Include the last trial.

**New lab**. Late chance p 5–95% (20). Redraw five-job bars by formula above. “Try 50%. Is there one tallest bar?” Initially k=1 gives 0.4096, then 2 and 3 tie at 10/32. Independent jobs only.

## Probability models and sampling variation

### 7. Density, tails and the normal model · `continuous-models`

`foundations.js:193` “Probability is the area you shade. A single point has no width.” Put units on height.

- Add `uniform-fill` after “Find probability over an interval”. Illustrative flat fill 495–505 mL. Shade 500–502, area 2×0.1=0.2. Width matters.
- Keep `continuous-models` after “Standardise before reading the normal tail”. Pair fill and standard axes. (506−500)/3=2. Shade right tail 1−0.97725≈2.28%, continuing beyond plot. Read the correct side.

**New lab**. Limit L 491–509 mL (506). Slide cut on normal curve, integrate above (L−500)/3 in standard units. “Lower to 500 then 494. Which side grows?” 2.28%,50%,97.72%. Assumes normal tails.

### 8. Event counts and time between arrivals · `rates-and-waiting`

`foundations.js:236` “Three an hour is an average. A quiet twenty minutes is possible.” Convert minutes first.

- Add `request-mass` after “Separate the rate from the window”. Bracket 20 min, mean 3×20/60=1. Bars for 0,1,2 requests at 1/e,1/e,1/(2e). Zero and one tie.
- Add `quiet-tail` after “A long wait means an empty window”. Plot remaining chance exp(−t/20) against minutes. 20 gives 0.368 and 40 gives 0.135. Each extra 20 multiplies by the same factor.

### 9. How estimates move from sample to sample · `sampling-distributions`

`foundations.js:276` “Standard error measures how much the average would move across new samples.”

- Add `repeated-crews` after “Imagine repeating the same design”. Two sets of three lamp times (8,10,12) and (9,11,13) s. Mark means 30/3=10 and 33/3=11. Samples differ.
- Add `mean-width` after “Averaging reduces independent variation”. Nest spread bars around one centre for 12 s individual spread, 12/√9=4 and 12/√36=2 s. Four times as many halve error.

**Reuse `sample-precision`**. n 5–80 by 5 (10), p 5–95% (30). Plot exact binomial masses at k/n, mark √(p(1−p)/n). “Try 40 then lower p to 5%. What changes besides width?” 0.1449 to 0.07246 then 0.03446, zero mass 0.95⁴⁰≈0.129 last. No selection bias model.

## Inference and uncertainty

### 10. Separate repeatability from measurement uncertainty · `variation-and-uncertainty`

`inference.js:18` Explain correlation with two errors that rise together. Introduce the cross term after independent squares.

- Add `offset-cluster` after “Repeatability and bias answer different questions”. Dots 100.9,101,101.1 against reference 100 mm. Mean 303/3=101, bias estimate +1 mm. Tight can still be wrong.
- Add `budget-floor` after “Combine uncertainty contributions on a common scale”. Right triangle legs 0.30/√9=0.10 and 0.20 mm. Hypotenuse √0.05=0.224 mm. Only one leg shrinks.

**New lab**. Repeats n 1–100 (9). Plot √(0.09/n+0.04) mm above dashed 0.20. “Try 1 then 100. What stays?” 0.361 and 0.202 mm. Independent noise plus one shared calibration contribution.

### 11. Intervals for means and proportions · `confidence-intervals`

`inference.js:50` “After estimating the mean, 15 of 16 deviations can vary freely.” Read the row before naming t*.

- Keep `confidence-intervals` after “Confidence describes a procedure”. Keep six intervals crossing one fixed mean, 6−1=5 hits. This illustration cannot estimate 95% coverage.
- Add `width-margin` after “Use Student’s t when estimating spread”. Whiskers at 10±2.131×0.40/4=9.787,10.213 mm. Estimate a mean width.
- Add `zero-failures` after “Use a score interval for a proportion”. Mark 0/40 at boundary and Wilson upper endpoint 1.96²/(40+1.96²)=8.76%. Zero observed still leaves room.

### 12. Test a claim and interpret the evidence · `tests-and-decisions`

`inference.js:100` “Assume half pass. How often would nine or more pass?” State direction before observing results.

- Add `null-counts` after “Specify the reference before looking”. Draw ten equal trial positions with reference mean 10×0.5=5. Mark observed 9. The reference sets the comparison.
- Add `pass-tail` after “Count outcomes at least as extreme”. Plot masses choose(10,k)/1024. Shade 9,10 giving (10+1)/1024=0.01074. Include equally extreme outcomes.

**New lab**. Observed k 5–10 (9), sum right tail above and including k. “Lower to 8. Does the tail cross 5%?” 11/1024 becomes 56/1024=5.47%. Fixed one-sided independent trial design.

### 13. Compare means with the right experimental unit · `comparing-means`

`inference.js:122` Set the sign as probe A minus probe B on every tank. Nine tanks give nine independent differences.

- Add `tank-pairs` after “A pair becomes one observation”. Join readings (24,20),(36,30) °C within tanks, shift pairs to zero at B. Differences 4 and 6 average 5. Shared levels disappear.
- Add `paired-width` after “Independent groups contribute two sources of variation”. Separate paired 5±2.306×3/√9=[2.694,7.306] °C from independent error legs 3/√9 each giving √2 °C together. Design selects the calculation.

### 14. Compare rates and categorical patterns · `categorical-inference`

`inference.js:148` Distinguish “12 more rejects per hundred” from “twice as many”. Pool only under equality for the test.

- Add `reject-bars` after “Two proportions give a difference in percentage points”. Paired hundreds with 24 and 12 rejects, common line 36/200=18%. Difference 12 percentage points.
- Add `shift-mosaic` after “Compare a whole table with expected counts”. Split both shifts at expected 40×50/80=25 accepts. Actual 30 and 20. Contributions 2×25/25+2×25/15=5.33. Equal misses weigh more in smaller cells.

## Regression

### 15. Fit and interpret a calibration line · `least-squares`

`applications.js:18` “Keep loads fixed. Measure vertical misses in millivolts.” Centre on the mean pair first.

- Add `load-cloud` after “Plot the pairs before fitting”. Plot (1,3),(2,4),(3,8) N,mV. Cross at (6/3,15/3)=(2,5). Means give the pivot.
- Add `load-stems` after “Minimise squared vertical residuals”. Slope (2+3)/2=2.5. Residuals 0.5,−1,0.5 mV give 1.5 mV². Signs cancel, squares remain.

### 16. Diagnose a fit and quantify its uncertainty · `regression-diagnostics`

`applications.js:55` “The next reading can miss even a perfectly known average.” Explain leverage as how strongly a reading pulls its own fit.

- Add `influential-point` after “Ask what is left in the residuals”. Plot baseline (1…5 N,3,5,8,9,11 mV), line 1.2+2x. Added (3,12.2) sits 12.2−7.2=5 above. Distinguish original gap from refitted miss.
- Add `prediction-bands` after “A new reading has its own variation”. At mean load draw nested margins 2.776×2×√(1/6)=2.27 and ×√(7/6) instead giving 6.00 mV. Individual prediction is wider.

**Reuse `calibration-influence`**. Load x 2–10 N (3), offset d −5…7 mV (5). Append (x,1.2+2x+d), refit by centred products over squared load deviations. Redraw lines and residual d/(1.2+(x−3)²/10). “Move to 10. Why is the miss smaller?” At 3 slope 2 and miss 4.167, at 10 slope 2+35/61=2.574 and miss 0.820. Equal weights, illustrative influence only.

### 17. Compare like with like in a regression · `adjusted-regression`

`applications.js:73` “Compare lines doing the same mix of work.” Then distinguish adjusted and pooled comparisons.

- Add `workload-reversal` after “Additional predictors change the comparison”. Group pass bars by low (95,90%) and high (70,65%). Combined A 89/120=74.17%, B 103/120=85.83%. Unequal mix reverses rank.
- Add `odds-strip` after “Use a probability scale for a binary response”. One success per four failures becomes two per four. Odds 0.25×2=0.5, probability 2/6=1/3. Doubling odds need not double probability.

**New lab**. Common low-work share w 0–100% (50). Draw standardised bars 70+25w and 65+25w percent with w fractional beside raw rates. “Try all low. Does the lead change?” 82.5/77.5 becomes 95/90. Fixed stratum rates, no causal claim.

## Experimental design

### 18. Design a controlled comparison · `randomised-experiments`

`applications.js:122` “Count the days you can assign independently before counting thermometer readings.”

- Add `controller-days` after “Randomise at the level that receives the treatment”. Draw two days with three readings per assigned controller run. 2×3=6 marks but two runs. Repeats share a setting.
- Add `block-order` after “Block known nuisance variation”. Two reset timelines AB and BA. Each puts one controller first, total 1+1=2 first slots. Randomise order inside days to weaken timing bias.

### 19. Test two settings together · `factorial-experiments`

A fan cools an open case. Will it cool a closed one as much?

`applications.js:152` Read an interaction as “how much the fan effect changes when the case closes”.

- Add `cooling-grid` after “Cover all combinations”. Two fan positions by two lid positions, 2×2=4 measured means 52,46,48,38 °C. All combinations matter.
- Keep `factorial-experiments` after “Check the simple effects before averaging”. Join low to high in each enclosure. (38−48)−(46−52)=−4 °C. Unequal slopes reveal interaction.

**New lab**. Closed high value 34–46 °C (38). Move endpoint and recalculate difference above. “Raise to 42. What disappears?” −4 becomes 0 with parallel lines. Means only, no test without replication.

### 20. Plan the decision before collecting data · `planning-and-reporting`

`applications.js:178` “Power is the chance of spotting the planned improvement if it is real.” Name the smallest useful gain before the formula.

- Add `pairs-needed` after “Design around the smallest useful effect”. Plot n=(2.802×10/d)² against improvement d in s. 4 gives 49.07 rounded up to 50. Smaller gains cost more.
- Add `repeated-chances` after “Handle several opportunities to claim a result”. Five equal 5% risk strips, shade complement of 0.95⁵≈0.774. At least one false alarm ≈22.6% for independent true nulls.

**New lab**. d 2–8 s (4). Step up to next whole pair on curve. “Halve the target. How many pairs now?” 50 becomes ceil(196.2801)=197. Normal planning approximation, no lost pairs.
