# Hydrostatics, Buoyancy & Floating Structures · visual and language plan

24 lessons. Drawings 10 → 51. Lessons with a lab 18 → 18.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/hydrostatics-buoyancy-floating-structures/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** The list estimate now stops when either side reaches the keel or deck. Trim keeps its own limit and tangent relation. [`labs/models.js:73`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/models.js#L73) · [`labs/LoadingLab.jsx:174`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/LoadingLab.jsx#L174) · [`labs/LoadingLab.jsx:277`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/LoadingLab.jsx#L277) · [`labs/LoadingLab.jsx:285`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/LoadingLab.jsx#L285)
  - Before — `labs/models.js:73–82,89–92` and `labs/LoadingLab.jsx:277–280` guard end drafts but report an initial list even past deck contact. In trim mode set hull depth 0.75 m, package height 6.35 m, sideways 1.50 m. Ran pontoonLoading, deckContactAngle and heeledPontoon. GM=0.58 m gives atan(0.10/0.58)=9.7824°, inside the 10° guard but past contact at 9.4623°. Clearance is −8.57 mm. Flag the change of geometry and withhold that local prediction when a corner crosses. Keep the held-angle solution.
  - Check — With the stated hull depth, either direction of offset stops at 6.05 m package height and stays outside the estimate at 6.35 m. Trim remains zero.
- **Corrected.** Specified the sideways correction and the effect of zero permeability. [`labs/LoadingLab.jsx:81`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/LoadingLab.jsx#L81) · [`labs/LoadingLab.jsx:128`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/LoadingLab.jsx#L128)
  - Before — `labs/LoadingLab.jsx:81,128`. The free-surface statement needs an axis. Splitting the 2 m width quarters transverse correction but leaves the fore-and-aft correction unchanged, since 2×1×2³/12=2×2³/12. In flooding mode the lost waterplane area is weighted by permeability. At permeability zero a 1.5 m compartment removes 0 m² and draft stays 0.50 m. Say “Only the accessible fraction stops excluding water.”
  - Check — The tank comparison uses transverse moments. At zero permeability the effective waterplane remains 18 m².
- **Corrected.** The takeaway now follows the zero-force state. [`labs/PressureLab.jsx:107`](../src/courses/hydrostatics-buoyancy-floating-structures/labs/PressureLab.jsx#L107)
  - Before — `labs/PressureLab.jsx:107–108` still describes a force below the centre at length zero. With area zero the model has zero force and no application point. Replace the takeaway for this case.
  - Check — Setting panel length to zero removes the diamond and gives no resultant.
- Scored items. No wrong key established. Do not turn an illustrative requirement into a pass decision.

## Sequence and shared models

Show pressure arrows before moments, then distinguish B (centre of displaced volume) from G (centre of mass) at 5. At 9 explain M as the intersection of neighbouring buoyancy lines in hull coordinates before using GM. Use one section at 14 before integrating many at 18. At 20 solve a known shape before using an observation. Share datum, wet polygon, centroids, lines of action, arm dimension, section strip and linked curve dot. Use g=9.81 m/s² and metres. These are the control and equation specifications for the prompts below.

- Panel 2–4. Density 1000 (default), 1025 or 1200 kg/m³. Top d 0–6 (0), length L 0–3 (2), slope θ 30–90 (90°), width 1. Draw normal pressure p(s)=ρg(d+s sinθ), F=Lp(L/2), arm from top L/2+L²sinθ/[12(d+L sinθ/2)]. At L=0 no centre. Static, same air pressure either side.
- Loading 6–12. Fresh 1000 first or 1025. Box length 6, beam b=3, depth H 0.75–1.5 (1.2), fixed ballast w 0–9000 (0 kg), package z 0.05–16.05 (1.55), sideways x ±1.5 (0), forward y ±3 (0). Draft uses H,w. Weights z,x. Metacentre z. Trim all. Ballast H,w and fixed first, slack or split from 1000 kg. m=9000+w, V=m/ρ, T=V/(6b), KG=(6720+600z+0.15w)/m. G offsets 600(x,y)/m. M height T/2+I/V with I=6b³/12 transverse or b×6³/12 longitudinal. Subtract KG and liquid correction 1000i/m, i=0 fixed or n×2(2/n)³/12 transverse with n=1 or 2 cells. Longitudinal slack i=2×2³/12. Draw actual waterline and G beside changing result. Local angles atan(offset/corrected GM) only for positive stiffness within 10° and valid side cuts. At V≥6bH separate zero reserve from overload.
- Stability 14–16, 23–24. Fresh, same z,x,w,H, b 2–5 (3), held heel ±90° starting as listed. Rotate corners and G clockwise positive, clip below horizontal trial line. Bisect between lowest and highest corner 40 times for wet area V/6. With signed edge cross products c, B=Σ[(pᵢ+pᵢ₊₁)cᵢ]/(3Σcᵢ). Plot GZ=Bx−Gx and mgGZ. Match waterline and curve cursor. No ingress, trim or waves. Flag wet deck. All angles use degrees at controls.
- Instrument 8,19. Centre offset d ±1 (0), mass 98–105 (101.25 kg), lower density r 1000–1040 (1025). Lower fraction f=clamp(0.5+d,0,1). Draw prism across 3 m interface, plot upward force g[0.1(1000+(r−1000)f)−m]. Fixed volume, no mixing.
- Stations 18,20. Even intervals 2–24 (2), taper k 0–1 (1), draft T 0–1 (0.5). Match sections to plot A=T(3−k(x/3)²), x=−3 to 3. Spacing 6/n. Use trapezoid half end weights and Simpson 1,4,2,…,4,1 divided by 3. Exact volume 6T(3−k/3). Zero volume has no centroid. Upright only.
- Flooding 22. Same ambient choices and H. Flooded length l 0–6 (1.5), permeability p 0–1 (0.95). Draw symmetric lost strip, plot draft V/[3(6−pl)]. Stop for zero area or draft reaching deck. No progressive flooding.

## Public evidence and limits

- 1–24. All hulls, densities, loading, tank geometry and observations are synthetic. Checked section numbers with the existing model and independent limiting rectangles. No inclining experiment or real openings verified.
- 21–24. [IMO Resolution MSC.267(85), original Part A §§2.2.2 and 2.2.4](https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267%2885%29.pdf#page=12) confirms the 0.20 m at ≥30° and 0.15 m initial examples. No current consolidated amendments, vessel applicability or compliance established.

## Drawing and interaction contract

Read with the [course plan](hydrostatics-buoyancy-floating-structures-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/hydrostatics-buoyancy-floating-structures/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Water at rest

### 1. How water pushes · `how-water-pushes`

Which aquarium window needs the stronger frame?

`foundations.js:11` Separate pressure from resultant force. “Pressure is push per unit area. Force counts the whole push.”

- Keep `how-water-pushes` after “Two windows”. Equal panes at 1 and 2 m centre depth, gauge 9.81×depth=9.81 and 19.62 kPa. Depth changes pressure.
- Add `pane-area` after “From a point reading to a force”. Pair 0.1 and 0.2 m² centred at 1 m. 9.81×area=0.981 and 1.962 kN. More area takes more force.

### 2. Read pressure at a depth · `density-and-depth`

Why does a diver feel more pressure lower down?

`foundations.js:27` Distinguish gauge and absolute readings. “Gauge pressure counts only the extra push above the air pressure.”

- Add `depth-ruler` after “Follow the vertical water column”. Side section vertical 2 m versus slant 4 m at 30°. 4 sin30=2 m. Same pressure.
- Add `column-pair` after “Read a liquid column”. Open tube reference and water head 19620/9810=2 m. A height reads a pressure.

**Reuse `pressure-panel`** Panel. “Lower the top from 0 to 1 m. Compare both ends.” Gauge pairs 0/19.62→9.81/29.43 kPa. Difference constant.

### 3. Find the force on a flat panel · `loads-on-plane-surfaces`

Does tilting a hatch change the load?

`foundations.js:48` Locate the centroid before applying pressure. “The centre of area is the balance point of a thin, uniform copy of the hatch.”

- Keep `loads-on-plane-surfaces` after “Add the small pushes”. Normal arrows on 1 m wide vertical hatch. Triangle ½×2×19.62=19.62 kN. Lower strips count more.
- Add `tilt-hatch` after “Keep slope and depth distinct”. Mark 1 m top depth, 2 m at 30°. Mid-depth 1+sin30=1.5 m, 9.81×1.5×2=29.43 kN. Measure vertically.

**Reuse `pressure-panel`** Panel. “Shorten the vertical panel to 1 m at the surface. What happens to force?” 19.62→4.905 kN, a quarter.

### 4. Find where the water force acts · `centre-of-pressure`

Where should one push to mimic the water on a gate?

`foundations.js:69` Explain moment about a hinge. “Match the turning effect about the top hinge as well as the push.”

- Add `gate-arm` after “Find the turning effect”. 19.62 kN normal at 4/3 m. 19.62×4/3=26.16 kN·m. Midpoint would understate turn.
- Add `gate-centres` after “A triangle of pressure”. Draw pressure triangle then trapezoid. Depth offsets from midpoint 4/(12×1)=0.333 and 4/(12×4)=0.083 m. Added uniform pressure closes gap.

**Reuse `pressure-panel`** Panel. “Lower the top to 3 m. Do the centre marks meet?” Absolute depths 1 and 1.333→4 and 4.083 m. Keep marks distinct at zoom.

## Floating and submerged equilibrium

### 5. What keeps a platform afloat? · `balance-and-displacement`

How much water does a toy boat push aside?

`foundations.js:90` Describe displacement as excluded volume. “Displacement volume is the space under water that the boat keeps dry.”

- Keep `balance-and-displacement` after “Water moves out of the way”. Hatch 6×3×0.5=9 m³. Replace submerged box with equal water block. Mass 9000 kg.
- Add `float-lines` after “Two points to track”. Show 88.29 kN up and down, horizontal gap 0 then 0.1 m. Equal forces can still turn by 8.829 kN·m.

### 6. Calculate displacement and draft · `archimedes-and-draft`

Why does the same raft sit higher in salt water?

`foundations.js:103` Set the draft datum. “Draft is the distance from the bottom of the hull to the waterline here.”

- Add `raft-depth` after “Use the hull shape”. Show 9000/1000/18=0.5 m, 9000/1025/18=0.488 m. Magnify gap.
- Add `reserve-slice` after “Check reserve”. Shade 18(1.2−0.5)=12.6 m³ above water. Reserve shrinks with load.

**Reuse `loading`** Loading, draft. “Add 900 kg in fresh water. Watch the dry strip.” Draft 0.50→0.55 m, reserve 12.6→11.7 m³.

### 7. Track where the weight acts · `weight-ledger-and-moments`

What happens when you move a toolbox to the rail?

`foundations.js:122` Explain mass moment before the sum. “A mass moment is mass times its signed distance from the chosen zero.”

- Add `keel-scale` after “Set coordinates before weighing”. Mark 8400 at 0.80 and 600 at 1.55 m. G=(6720+930)/9000=0.85 m. Heavy structure dominates.
- Add `package-shift` after “Distinguish a move from an addition”. Plan, 600×1.5/9000=0.10 m. G moves less than the box.

**Reuse `loading`** Loading, weights. “Move 1.5 m right then raise to 3.05 m.” G coordinates (0,0.85)→(0.10,0.85)→(0.10,0.95) m. Mass stays 9000 kg.

### 8. Balance a submerged instrument · `submerged-equilibrium`

Will a sealed camera sink in the lake?

`foundations.js:142` Separate vertical balance from orientation. “Even with zero net force, separated vertical forces can turn the instrument.”

- Replace `submerged-equilibrium` after “A fully wet body displaces its outside volume”. Draw 0.10 m²×1 m prism, 100 versus 102.5 kg water displaced. Compare 101.25 kg.
- Add `tether-pull` after “Forces a tether can supply”. Opposite anchor positions. 1.25×9.81=12.26 N required up in fresh and down in dense water. Rope only pulls.

**Reuse `instrument`** Instrument. “Set lower density to 1000 and lower the camera by 0.5 m.” At interface default net 0, then −12.26 N in both uniform positions despite rising pressure.

## Upright response

### 9. Why a float returns after a small tilt · `why-a-float-returns`

Why does one canoe spring upright more readily?

`stability.js:10` Locate the waterplane in plan. “Waterplane means the flat shape cut out at the surface.”

- Keep `why-a-float-returns` after “Look down at the waterline”. Plan and side, 6×3=18 m² waterplane versus 18×0.5=9 m³ displaced. Keep area and volume distinct.
- Add `top-load` after “The height of the load matters”. Upright G at 0.85 and 0.95 below M at 1.75 m. Gap 0.90→0.80 m. Higher load weakens return.

### 10. Calculate initial stability · `waterplane-and-metacentre`

Why does moving buoyancy outwards matter?

`stability.js:22` Explain why the outer strips matter. “Count each patch of surface more heavily when it lies farther from the roll axis.”

- Add `outer-strips` after “Area weighted by squared distance”. Equal strips at 0.5 and 1 m, ratio 1²/0.5²=4. Outer strip counts more.
- Add `height-stack` after “Build a height from the keel”. Keel, B=0.25, G=0.85, M=0.25+13.5/9=1.75 m. GM=0.9 m marks initial response.

**Reuse `loading`** Loading, metacentre. “Raise package to 15.05 m. Where does G meet M?” GM 0.90→0 m. At 16.05 m, −0.0667 m. Exaggerated lever.

### 11. Predict which side or end sits deeper · `heel-and-trim`

Will a load at the bow lower both ends?

`stability.js:40` Distinguish transverse and longitudinal tilt. “Heel is sideways tilt. Trim describes the difference between the end drafts.”

- Add `list-cut` after “Find a local balance”. Show transverse shift 0.10 m and slope 0.1/0.9. Angle atan=6.34° right down.
- Add `trim-profile` after “Read the drafts at named positions”. Side view, 600×2.7/9000=0.18 m forward. Ends 0.50±3×0.18/5.4=0.60,0.40 m. Mean unchanged.

**Reuse `loading`** Loading, trim. “Slide towards bow to 2.7 m. Compare ends. Then try the shallow case above.” Ends 0.5/0.5→0.6/0.4 m. Suppress invalid list independently.

### 12. Compare fixed ballast with liquid ballast · `ballast-and-free-surface`

Why can a partly full tank make a raft less steady?

`stability.js:60` Identify the moving surface. “The free surface is the liquid surface that can move across the tank.”

- Add `ballast-depth` after “Ballast changes both balances”. 10000/18000=0.556 m draft. KG=(7650+150)/10000=0.78 m. Ballast lowers G but raises waterline.
- Keep `ballast-and-free-surface` after “Why a partly filled tank matters”. Show liquid wedge transfer in 2×2 m tank. Correction 1000×(2×2³/12)/10000=0.1333 m. Keep real G fixed.
- Add `split-tank` after “Split the width”. Two sealed widths 1 m. 2×1³/2³=¼ correction. Narrowing helps.

**Reuse `loading`** Loading, ballast 1000 kg. “Switch fixed to slack to split. Which mark stays put?” GM 0.8478→0.7144→0.8144 m. KG stays 0.78 m. Small-angle approximation.

## Finite heel

### 13. Beyond the first degree · `beyond-the-first-degree`

Do identical waterlines guarantee identical behaviour in a large tilt?

`stability.js:80` Mark freeboard before rotation. “Freeboard is the dry height up to the deck edge.”

- Keep `beyond-the-first-degree` after “Same starting cut, different tops”. Overlay 0.75 and 1.2 m depths at 0.50 m draft. Dry 0.25 versus 0.70 m. Tops differ.
- Add `equal-area` after “Balance volume at every angle”. Upright and 30° sections, hatch 9/6=1.50 m² each. Waterline shifts to conserve area.

### 14. Find the wet shape at an imposed heel · `submerged-section-geometry`

How much of a tilted lunchbox stays wet?

`stability.js:95` Explain clipping without polygon terminology. “Keep the part of each edge below the water. Join the crossing points.”

- Add `tilt-axes` after “Rotate the box in a vertical slice”. Rotate right corner (1.5,0) by 30° down, z=−1.5×0.5=−0.75 m. Water stays level.
- Add `side-strip` after “Solve one variable at a time”. At 90° depth across side 1.50/1.20=1.25 m. Same wet area fits a new rectangle.

**Reuse `stability`** Stability at 25°. “Try 0 and 90°. Check area after each turn.” Areas all 1.50 m², GZ 0.40059→0→−0.25 m. Keep sealed beyond deck contact.

### 15. Read the lever arm between the two forces · `righting-arms-and-moments`

Where is the lever when a boat leans?

`stability.js:112` Define the horizontal arm. “Measure sideways between the vertical lines through B and G.”

- Add `arm-gap` after “Measure across the force lines”. At 30° project computed wet centroid 0.84993 m and G at 0.85×0.5=0.425 m. Gap 0.42493 m.
- Add `arm-turn` after “Multiply by weight”. Opposite 88.29 kN arrows at gap, 88.29×0.42493=37.52 kN·m. Wider means more turn.

**Reuse `stability`** Stability at 30°. “Move the package 1.5 m right. Which force line moves?” Subtract 0.10 cos30=0.08660 m. Arm 0.42493→0.33833, moment 37.52→29.87 kN·m.

### 16. Read the full righting-arm curve · `reading-stability-curves`

Which deck edge goes under first?

`stability.js:130` Give slope its angular unit. “Initial slope means change in arm per radian at upright.”

- Add `tangent-start` after “Start with the slope”. Common tangent 0.9×π/180=0.0157 m per degree. Near zero curves almost coincide.
- Add `sealed-curves` after “Read the rest of the curve”. Plot 40° arms 0.38383 and 0.04699 m. Gap 0.33684 m despite matching starts.
- Add `deck-wet` after “Treat the openings as part of the case”. Mark first contact atan(0.5/3)=9.46° shallow and atan(1.44/3)=25.64° deep. An opening changes the case.

**Reuse `stability`** Stability at 40°. “Reduce hull depth to 0.75 m. Watch both deck and dot.” Use curve values above, GM stays 0.90 m, clearance −0.344→−0.998 m.

## Model evidence

### 17. From sections to a hull · `from-sections-to-a-hull`

Can a few cross-sections tell you how much a boat displaces?

`applications.js:10` Explain a station as a slice location. “A station is a place along the hull where we measure a slice.”

- Keep `from-sections-to-a-hull` after “Sample along the vessel”. Plan and cuts x=−3,0,3 m spaced 6/2=3 m. Match each to one section.
- Add `slice-volume` after “Add up the slices”. Prismatic slab 1.5 m²×3 m=4.5 m³. Narrow ends need smaller slices.

### 18. Estimate displacement from station areas · `integrate-hull-stations`

How much detail do you lose by measuring only three widths?

`applications.js:24` Separate stations from intervals. “An interval is the gap between two measured slices.”

- Add `trapezoid-plan` after “Average pairs of nearby sections”. Join 1,1.5,1 m². Two trapezoids give 2×3×1.25=7.5 m³. Chords cut below curve.
- Add `simpson-plan` after “Fit a curved piece”. Shade parabola through same samples. 3(1+4×1.5+1)/3=8 m³. Midpoint counts more.

**Reuse `stations`** Stations. “Double intervals to four. Then remove narrowing.” Trapezoids 7.5→7.875→9 m³, Simpson 8→8→9.

### 19. Follow an instrument through two water layers · `stratified-water`

Can a sensor float between two layers of water?

`applications.js:42` Count contributions above and below the boundary. “Add the pressure gains for each layer you pass through.”

- Add `layer-taps` after “Add pressure through the column”. Pressure at 3.5 m, 9.81(3000+512.5)=34457.6 Pa. Slope changes at 3 m.
- Add `split-volume` after “Weigh each part of the displaced water”. 0.05×1000+0.05×1025=101.25 kg. Both layers contribute.

**Reuse `instrument`** Instrument. “Move half a metre above and below the boundary.” Net upward −12.26,0,+12.26 N at −0.5,0,+0.5 m. Denser lower layer restores position.

### 20. Check the computation and the physical model · `verify-and-validate`

How can you check a hull calculation without launching anything?

`applications.js:62` Explain independence of the check. “Use a second calculation that does not share the same construction.”

- Add `wall-check` after “Use an independent geometric test”. Overlay 15° polygon and sin15°(0.9+0.75 tan²15°)=0.24687 m. Agreement before corner emergence checks geometry.
- Add `observed-draft` after “Validate against a physical observation”. Plot assumed measured 0.51±0.02 m and predicted 0.50. Gap 0.01 m fits band. One comparison has limits.

**Reuse `stations`** Stations. “Find the first even count with error under 0.01 m³.” Error 2/n² m³. 2 gives 0.5, 14 gives 0.01020, 16 gives 0.00781. Numerical check only.

## Engineering decisions

### 21. Review a change to a floating structure · `a-hydrostatic-review`

What should you record before moving a deck load?

`applications.js:80` Introduce the case before regulations. “A loading case is a snapshot with a named hull and a list of weights and positions.”

- Add `case-register` after “Write the loading case”. Section with 600 kg at 1.55 m, 8400 at 0.8. Sum 9000 kg. Show datum at keel.
- Add `rule-curve` after “Reference criteria”. Mark original code examples 0.15 m initial slope per radian and 0.20 m arm at ≥30°. Sketch 0.9−0.15=0.75 m difference on separate slope scale. One check cannot approve a hull.

### 22. Trace what changes when water enters · `flooding-and-compartments`

Is a leak the same as carrying a tank of water?

`applications.js:95` Separate trapped water from open flooding. “Water connected to the sea takes away space that used to keep water out.”

- Keep `flooding-and-compartments` after “Know how water enters”. Cutaway breach below water, 2×0.75=1.5 m³ accessible. Hatch inaccessible quarter.
- Add `lost-volume` after “Choose the accounting for the water”. Two sections, 1.5×9810=14715 N buoyancy lost versus 1500 kg trapped. Never count both.

**Reuse `loading`** Flood mode. “Close the gap by reducing flooded length to zero.” 13.725→18 m² effective area, draft 0.65574→0.50 m.

### 23. Compare ways to steady an offshore platform · `offshore-platform-tradeoffs`

Why spread floating supports apart?

`applications.js:115` Explain the offset term in the second moment. “Each column contributes its own shape and an extra amount for its distance from the axis.”

- Keep `offshore-platform-tradeoffs` after “Choose a hull shape for the work”. Compare broad raft and two isolated 4 m² cuts. 2×4=8 m². Only surface intersections count.
- Add `column-spacing` after “Place some of the waterplane farther out”. Move centres ±2→±3 m. 2×4×(9−4)=40 m⁴ added, 40/100=0.40 m gain. Distance matters.

**Reuse `stability`** Stability at 10°. “Raise package to 3.05 m then restore and lower deck to 0.75 m.” Arm 0.16033→0.14297→0.15972 m. Last deck wets. Box comparison only.

### 24. Write a reproducible hydrostatic review · `review-a-loading-change`

What changes if the sampling rig moves to the rail?

`applications.js:133` Distinguish imposed angle from equilibrium. “Compare held tilt separately from the angle reached after release.”

- Add `shift-case` after “Freeze a before and an after”. Plan, 600×1.5=900 kg·m extra transverse moment. Total mass unchanged.
- Add `shift-curve` after “Carry checks with the results”. Overlay signed arms at 0° and 30°, centred 0→0.425 m and shifted −0.10→0.338 m. Upright no longer balances.
- Add `opening-test` after “Say what would change the decision”. Mark low corner at 30°, clearance −0.105 m and deck contact 25.64°. 30−25.64=4.36° past contact. Check openings.

**Reuse `stability`** Stability at 30°. “Move right 1.5 m. Compare displacement and moment.” Volume 9 m³ both within 10⁻⁸, 37.52→29.87 kN·m. Separate local release estimate 6.34°.
