# Optimization & Operations Research · visual and language plan

24 lessons. Drawings 4 → 48. Lessons with a lab 7 → 15.

## Corrections made after the visual review

- **Corrected**. The unscored question now names the two-load constraint and the example calls the higher cost an increase. Original finding at `continuous.js:80` “same example” follows the scalar exercise at line 79. Its stationary point is 2, with residual 4−2=2. The supplied answer uses (0,0) and 3−0−0=3. Ask explicitly about the two-load worked example. Also say “cost increase” for 7.26−6=1.26 at line 77.

**Scored items**. That question is unscored. No incorrect scored key identified.

## Sequence and shared parts

Assume algebra and units. Carry the shift from 1 to 6, announcing the switch from a required three batches to a variable minimum and then zero. Name a linear programme before using LP. Reuse the same feasible polygon for the searchable points, contours and price proofs. Introduce whole choices before search trees. Reuse arrows with separate cost and capacity labels in 10–12 and half-open time bars in 13–15. Teach slope as cost change per small move before the gradient, weighted averages before uncertain demand. Treat code as optional and show the inputs and result independently.

- Region in 2,3,6. Instrument hours b 0–18 (8,8,14), minimum m 0–8 (0), repairs cap r 0–8 (8), inspection value v 1–6 (3). Intersect all pairs of boundaries, retain x,y≥0, 2x+y≤8, x+2y≤b, x+y≥m, y≤r. Maximise vx+2y. Draw all tying edges and distinguish a segment, point and empty set. Divisible batches only.
- Search in 16–17. Choose bowl or wells respectively, x ±1.5 (−1.2), y ±1 (0.5), step a 0.025–0.6 (0.1), budget 0–40 (20). Draw contours and successive points subtracting a times (2x,4y) or ((x²−1)(4x+1),4y). Wells cost (x²−1)²+x³/3−x+2y². Stop at gradient length ≤10⁻⁵, budget or before leaving the frame. Plot edges are display limits. No constrained search.

## Calculation checks

For a nonempty bounded polygon, linear scores interpolate vertex values. The matching bound at 5 checks optimality independently. The first derivative in 17 factors because 4x(x²−1)+x²−1=(4x+1)(x²−1). Use differentiability and a constraint qualification for necessity in 18, convexity with affine equalities for sufficiency. Model cases below are hand calculations. Package compatibility, stochastic runs and timing claims remain unverified.

## Drawing and reading contract

Read with the [course plan](optimization-operations-research-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/optimization-operations-research/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Decision models

### 1. Turn an operational decision into a model · `formulation`

`foundations.js:15` Before naming the objective ask “Which plans fit, and how do we rank those that fit?”

- Add `shift-choices` after “Variables are the choices you control”. Draw two inspection and two repair batches. Operator hours 2×2+2=6, instrument hours 2+2×2=6. Same totals hide different needs.
- Add `shift-slack` after “Objective and limits have different roles”. Align 6/8 h twice, 4/3 batches and score 3×2+2×2=10. Spare hours 2 each, extra batch 1. Lower limits reverse slack.

### 2. Feasible plans and optimality claims · `feasibility`

`foundations.js:35` A witness is one plan that obeys every rule. One failed plan rules out only itself.

- Add `shift-intersection` after “Check the whole feasible region”. Shade the two capacity half-planes, mark (3,2) using 8 and 7 hours. 3+2=5 fits.
- Add `open-ray` after “Unbounded region and unbounded objective”. Draw x≥0 with minimum x=0, arrow to 1,2,4,… doubling. The same region allows a finite minimum and no maximum.

**Reuse `feasible-region`**. “Set the minimum to 5 then 6. Why does the patch vanish?” At reset maximum total 16/3, still possible at 5, impossible at 6 since 18>16. Reset m and cap repairs at 0 for segment x=0…4.

## Linear optimization

### 3. Solve a linear program at the corners · `graphical-lp`

`foundations.js:61` A contour joins plans with equal score. Raise the score until the line loses contact.

- Add `shift-contours` after “Move a contour across the region”. Slide 3x+2y=12 to 40/3 at (8/3,8/3). 3×4=12 loses to the mixed plan.
- Add `false-corner` after “Intersections need checks”. Plot (8,0) on instrument boundary. 2×8=16>8. A crossing can be outside.

**Reuse `feasible-region`**. “Change inspection value from 3 to 4. Which plans tie?” Unique 40/3 becomes 16 along the full edge (4,0) to (8/3,8/3), since 4x+2y=2×8.

### 4. Simplex, interior-point methods and solver results · `linear-solvers`

`foundations.js:83` “Spend spare hours until the first resource runs out.” Name the pivot after this first move.

- Add `first-pivot` after “A simplex pivot swaps basic variables”. Draw x-axis to min(8/2,8)=4. Operator slack falls 8→0 and instrument slack 8→4. First limit decides.
- Keep `linear-solvers` after “Make a second pivot along the operator boundary”. Trace (0,0)→(4,0)→(8/3,8/3). Second slack 4−1.5y reaches zero. Score 12+y/2 reaches 40/3. Each turn exchanges a variable.

### 5. Prove optimality with a dual bound · `duality`

How could a manager prove no shift earns more?

`foundations.js:134` Call a dual price the value assigned to one hour in an upper-bound argument.

- Add `price-cover` after “Build a bound from nonnegative prices”. Pair hour bars weighted 4/3,1/3. Inspection 2×4/3+1/3=3, repair 4/3+2/3=2. Prices cover both rewards.
- Add `matched-bound` after “Equality of bounds is a certificate”. Join plan score 5×8/3 and bound 8×(4/3+1/3)=40/3 on one scale. No improvement fits the gap.

### 6. Read shadow prices within their range · `sensitivity`

`foundations.js:152` Say “The value of an extra hour lasts only until the active limits change.”

- Add `extra-hours` after “A shadow price is a marginal value”. Plot best score versus b. Rise 40/3→14 as b goes 8→10. Gain 2/3 over two hours.
- Add `price-knee` after “Find basis breakpoints”. Mark x=(16−b)/3 reaching zero at 16. At 17, eight repairs leave 17−16=1 h idle. Price drops.

**Reuse `feasible-region`**. “Try 15,16,17. Where does the line flatten?” Score (32+b)/3 at 14 gives 15⅓, then 15⅔,16,16. Mark the changing corner.

## Discrete decisions

### 7. Model indivisible choices and fixed charges · `integer-models`

A depot can be open or shut. Can half its opening fee buy space?

`discrete.js:15` Write shipment ≤ capacity times the zero-or-one switch.

- Add `depot-gate` after “Link activity to an opening decision”. Draw closed and open 10 t depot. 10×0=0 versus 10×1=10 t. Opening permits shipment.
- Add `fractional-fee` after “A relaxation changes the decision set”. Plot 5 t against z≥5/10. Relaxed 100×0.5=50 versus actual 100 credits. Rounding down breaks supply.

### 8. Branch and bound with an incumbent and a gap · `branch-and-bound`

`discrete.js:35` “The best real plan sets a floor. The best remaining promise sets a ceiling.” Then name incumbent and bound.

- Add `upgrade-grid` after “Branch to cover the integer cases”. Clip unit square at x+y=1.5. (1,0.5) scores 4+1.5=5.5. Whole points cannot reach it.
- Keep `branch-and-bound` after “Keep the incumbent and open-node bounds”. Branch y=0 gives 4, y=1 bound 5. Split x to get 3 or 4 units used>3. Open gap 5−4=1 closes.

**New lab**. New step control 0–2 (1). Reveal relaxation, y branches then x leaves, mark best feasible score and highest surviving bound. “Open the last branch. When is four proved?” Start bound 5.5 with no witness shown, then [4,5], [4,4]. Fixed tree only.

### 9. Use constraint programming for finite choices · `constraint-programming`

Three sessions compete for three periods.

`discrete.js:50` Call a domain the slots still possible. Cross out slots that no complete timetable can use.

- Add `slot-elimination` after “Reduce domains using the constraints”. A,B each {0,1}, C {1,2}. A<B leaves 0,1, then C=2. Six marks shrink to three.
- Add `witness-grid` after “Interpret statuses before reading values”. Mark A0 B1 C2 on timeline. 3 distinct periods, 0<1. Compare A0 B1 C1 with only two distinct. A returned plan still needs checking.

## Networks and logistics

### 10. Conserve flow and certify a bottleneck · `network-flow`

`discrete.js:71` “Draw a boundary around the source. Add capacities only where arrows leave it.”

- Add `supply-arcs` after “Represent quantities on directed arcs”. S→A 4, S→B 2, A→T 3, B→T 5 t/h. Outbound 6 versus inbound 8. Neither alone locates the narrowest cut.
- Keep `network-flow` after “A cut bounds all source-to-sink flow”. Mark flow/capacity 3/4,2/2,3/3,2/5. Cut {S,A} crosses 2+3=5 t/h. Flow meets the ceiling.

**New lab**. A→T capacity c 0–6 (3). Thicken paths by min(4,c) and 2, highlight smaller cut. “Go to 4 then 5. Why stop gaining?” 5→6→6 t/h, two cuts tie at 4. No shared cross-links.

### 11. Plan shipments and match resources · `transport-assignment`

Deliver five tonnes to two markets as cheaply as possible.

`discrete.js:94` Write one shipment per arrow, keeping tonnes apart from credits per tonne.

- Add `delivery-cost` after “Use one variable per permitted lane”. A→X 2×1, A→Y 1×4, B→Y 2×2, B→X 0×3. Total 10 credits. Supplies 3,2 meet demands 2,3.
- Add `unit-matching` after “Assignment is a special transport model”. One unit per side on same lanes. Direct 1+2=3 versus crossed 4+3=7. Matching uses each endpoint once.

### 12. Choose paths, tours and vehicle routes · `routing`

A van returns to the depot. Did it actually visit every stop?

`discrete.js:111` A subtour is a separate loop cut off from the depot.

- Add `fastest-route` after “A path connects two places”. Draw AB4 AC2 CB1 BD5 CD8 CE10 DF2 EF3 directed minutes. Highlight ACBDF 2+1+5+2=10. C improves B. Require nonnegative times here.
- Add `broken-tour` after “A tour visits every required place”. D↔A and B↔C versus D→A→B→C→D. Four arcs each but 2 versus 1 loops. Degrees alone fail.

**New lab**. C→B time c 0–6 min (1). Settle smallest tentative time, relax outgoing arcs, keep equal predecessors. “Raise to 2 then 3. Does the best route change?” min(2+c+5+2,4+5+2) gives 10,11 tied,11 via B directly. Static times.

## Scheduling over time

### 13. Schedule work with precedence and shared resources · `resource-scheduling`

Finish setup before calibration while a spare is inspected.

`scheduling.js:14` A job ending at hour three frees its room immediately.

- Add `room-bars` after “Jobs occupy intervals”. A [0,3), C [3,5), B [0,2) in room two. 3+2=5 h elapsed. Adjacent jobs fit.
- Add `room-bound` after “Lower bounds make a schedule more informative”. Seven hours of work over two rooms need at least ceil(7/2)=4 h. Chain 3+2=5 is stronger.

**Reuse `schedule-search`**. Rooms 1–2 (2), B release 0–4 (0), deadline 3–9 (7), budget 0–450 (450). Enumerate latest starts first, reject overlaps beyond room count and C before A ends. Minimise last finish. “Remove a room then restore it and delay B to 4.” Bars end 5,7,6. Deadline 5 fails since 4+2>5. Separate incomplete search. Whole hours only.

### 14. Schedule a tournament with venue and rest constraints · `tournament-scheduling`

`scheduling.js:66` Say “A team that plays now must sit out the next period.”

- Add `pair-wheel` after “Separate match coverage from resource rules”. Four teams round a square with diagonals. 4×3/2=6 matches, three colours plus patterns for AB/CD, AC/BD, AD/BC. Each round covers all four.
- Add `court-rest` after “Encode rest in the time windows”. Two court rows with rounds 1,3,5 then 1,4,6. Cross out 3. Three games plus two rests need 5 slots and the only five-slot pattern is blocked.

**New lab**. Toggle period 3 closed (on). Enumerate earliest three non-adjacent allowed periods from 1–6. “Reopen both courts. Can you finish a period earlier?” 6 becomes 5. Fixed pairings, both courts move together.

### 15. Optimise storage dispatch with dynamic programming · `dynamic-programming`

`scheduling.js:82` “At each hour, compare today’s cost plus the cheapest way to finish.” Introduce V as remaining cost.

- Add `battery-states` after “A state retains the information needed later”. Draw empty/full 0,1 kWh nodes. Charge 1 kW×1 h=1 kWh. Energy carries the past forward.
- Add `tariff-tree` after “Work backward from the terminal condition”. From empty branch to wait then pay 4 or charge for 1 then pay 0. min(4,1)=1. Require an empty finish.

**New lab**. First tariff 0–6 (1) credits/kWh. Highlight cheapest path using min(tariff,4). “Raise to 4 then 5. When do both paths work equally well?” 1,4 tie,4 wait. Lossless store only.

## Continuous decisions

### 16. Recognise convex structure in a nonlinear model · `convexity`

`continuous.js:16` “Walk straight between two allowed plans. Is every step allowed?” Explain a chord before curvature.

- Add `segment-test` after “Line segments test sets and functions”. On x+y=3 connect (3,0),(1,2), both cost 9. Midpoint (2,1) costs 4+2=6. Below chord.
- Add `bowl-slice` after “A curvature test for smooth functions”. Plot x²+2(3−x)²=3(x−2)²+6 over 0–3. Curvature 6 positive. The line minimum differs from the free bowl.

**Reuse `objective-search`**. “Remove the load rule for this lab. Compare opposite starts.” Bowl first move (−1.2,0.5)→(−0.96,0.3), cost 1.94→1.1016. (1.2,−0.5) mirrors it. Both approach free minimum 0.

### 17. Explore objective surfaces and gradient search · `gradient-search`

`continuous.js:38` Use a downhill walk to explain why direction alone cannot set the stride.

- Add `first-stride` after “Direction and step size play different roles”. On wells contour at (−1.2,0.5), gradient (0.44×−3.8,2). Subtract 0.1 times it to reach (−1.0328,0.3). Both coordinates change.
- Add `two-valleys` after “Nonconvex starts can pick different basins”. Slice at y=0, minima at ±1, saddle at −0.25. Height difference 2/3−(−2/3)=4/3. Flat slope can hide a better basin.

**Reuse `objective-search`**. “Start at (−1,0), then (1,0). Does stopping prove the same thing?” Both stop immediately at costs 2/3 and −2/3. Also try (1.5,0) and a=0.6, proposal 1.5−0.6×8.75=−3.75 exits.

### 18. Certify a constrained optimum with KKT · `lagrange-kkt`

`continuous.js:60` Explain stationarity as a balance of slopes. State the sign convention g≤0 before multipliers.

- Keep `lagrange-kkt` after “Compare an interior point with a constrained boundary”. Plot (x−1)² and shade x≥2. Move 3→2, cost 4→1. Continuing left is forbidden.
- Add `balanced-normals` after “Four conditions at the candidate”. At (2,1) draw (4,4)+4(−1,−1)=0 on x+y=3. Product 4×0=0. A tight boundary can balance a non-zero slope.

## Trade-offs and uncertainty

### 19. Find Pareto trade-offs before setting weights · `pareto-tradeoffs`

Is a cheaper design also cleaner?

`uncertainty.js:15` Dominance requires no worse on either measure and better on at least one.

- Add `design-cloud` after “Dominance compares each objective”. Plot cost, emissions A(2,8) B(5,6) C(8,2) D(6,7). B saves 1 on each against D. Mark D dominated.
- Add `unsupported-middle` after “Use an objective cap to recover an efficient option”. Draw AC midpoint (5,5), one below B. Cap 6 excludes A, B beats C by 8−5=3. A cap can recover B.

**Reuse `pareto-front`**. Weight 0–1 (0.5) or emissions cap 0–9 (6). Minimise w cost+(1−w) emissions or cheapest eligible. “Switch to cap then lower to zero.” A,C tie at 5 versus B 5.5. Cap 6 selects B then none. Four fixed designs.

### 20. Choose a policy under uncertain demand · `stochastic-robust`

Order kits before tomorrow’s demand is known.

`uncertainty.js:39` Recourse means the emergency purchase still possible afterwards.

- Add `kit-tree` after “Separate commitment and recourse”. Reserve 4 at 8 credits. Demand 4 or 8 adds 0 or 4×6=24. Expected 8+0.25×24=14. Late purchases cost more.
- Add `worst-kit` after “Robustness describes a guarantee on a set”. Compare worst 32 with 8×2=16 guaranteed. Worst-case choice differs from the average.

**New lab**. High demand probability p 0–1 (0.25). Plot 8+24p versus 16. “Try half. Which reserve costs less on average?” 14 versus 16 becomes 20 versus 16, tie at 1/3. Guaranteed emergency supply.

### 21. Evaluate service capacity with queues and Monte Carlo · `queues-monte-carlo`

`uncertainty.js:59` “Waiting ends when service begins. Time in the system ends when service finishes.”

- Add `desk-time` after “Define the queue boundary and check stability”. At 8 arrivals/h split 60/(10−8)=30 min into 24 waiting and 6 service. At 12/h split 15 into 10+5. Only second wait clears 12.
- Add `desk-queue` after “Simulate a changed operating regime”. Timeline arrivals 0,0.2 h and 0.5 h service each. Second starts 0.5, waits 0.3 and leaves at 1. Overlap creates waiting.

**New lab**. Service rate μ 8–16/h (10). Redraw stacked minutes 60/(μ−8) less 60/μ for waiting. “Raise to 12 then try 8.” 24→10 min then no finite stationary mean. Single server, Poisson arrivals, independent exponential service.

## Optimization practice

### 22. Compare heuristics under a fixed search budget · `heuristic-search`

Why would a driver accept a longer route for one move?

`practice.js:19` Temperature here controls the chance of taking a worse route. Give it distance units.

- Add `tour-flip` after “Choose a neighbourhood that respects the model”. Trace 0–1–2–4–3–0 with distances 3+4+8+6+2=23 km. Reverse last pair for 3+4+5+6+7=25. Feasible can be worse.
- Add `uphill-draw` after “Simulated annealing can accept a worse move”. Plot exp(−2/T) with draw 0.4. T=1 gives 0.135, T=4 gives 0.607. Same move changes decision.

**New lab**. T 0.5–8 km (4). Shade draws below threshold. “Cool to 1. Is 0.4 still accepted?” Yes then no using values above. Single proposal, no optimality guarantee.

### 23. Choose a solver and read its evidence · `solver-selection`

`practice.js:52` Explain the difference between checking a route and finding the cheapest one before complexity classes.

- Add `search-growth` after “Complexity is about growth with input”. Four choices produce 2⁴=16 subsets versus 4×3×2×1=24 ordered visits. Different search spaces grow differently.
- Add `upgrade-witness` after “Model with a library, solve with a backend”. Plot four binary points. Costs 0,2,2,4 against capacity 3 with rewards 0,4,3,7. Best feasible is 4. Independently check the solver.

### 24. Verify the model and validate the decision · `model-verification`

`practice.js:108` “A timetable can pass the maths and fail the duty roster.” Bring the room bars back.

- Add `witness-check` after “Verify against the intended formulation”. Align two-room schedule at 5 h with chain bound 3+2=5. Gap zero proves the model result.
- Add `roster-change` after “Validate the model for a named decision”. Cross out second room and move B to [5,7). 3+2+2=7 h. A changed resource invalidates the promise.
