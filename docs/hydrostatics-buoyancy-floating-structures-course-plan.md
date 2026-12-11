# Hydrostatics, Buoyancy & Floating Structures

Course ID `hydrostatics-buoyancy-floating-structures`. Batch 17, Physics, Mechanics & Materials. Entry level is Foundations. The audience is STEM professionals learning civilian marine hydrostatics outside their specialty. Use SI units and international English. The baseline is `e6283f7c`. The [Batch 17 preflight](batch-17/preflight.md) governs sibling boundaries and supplies the initial pontoon witness. The live registry, roadmap status and release integration belong to the integration lead.

## Curriculum references

Inspected on 11 December 2026. The OpenStax and USNA references are independently authored curricula. MIT supplies a third cross-check on the marine treatment of pressure and the boundary with moving fluids.

| Reference and inspected material | Course use |
| --- | --- |
| Samuel J. Ling, Jeff Sanny and William Moebs, OpenStax, *University Physics Volume 1* (2016), [§14.1 Fluids, Density, and Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure), [§14.2 Measuring Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-2-measuring-pressure), [§14.3 Pascal’s Principle and Hydraulics](https://openstax.org/books/university-physics-volume-1/pages/14-3-pascals-principle-and-hydraulics), [§14.4 Archimedes’ Principle and Buoyancy](https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy). Contents, pressure gradient derivation including variable density, average-pressure example, pressure references and buoyancy force balance. | Unit 1, displacement basics and layered water. A water-column gauge and Pascal’s principle give short pressure context in Unit 1. Hydraulic machinery goes to mechanical and fluid engineering. §§14.5–14.7 cover moving fluids and go to Fluid Dynamics. |
| US Naval Academy Department of Naval Architecture and Ocean Engineering, [EN400 *Principles of Ship Performance*, Summer 2020 course notes](https://usna.edu/NAOE/_files/documents/Courses/EN400/EN400_Course_Notes_Summer_2020June.pdf#page=2). Contents, ch. 2 hull geometry and centres, ch. 3 hydrostatics and shifts, ch. 4 stability including righting curves and §4.8 free surface. [Separate ch. 10 handout](https://usna.edu/NAOE/_files/documents/Courses/EN400/02.10_Chapter_10_July20_.pdf#page=18) covers submerged stability principles. | Ch. 1 units and moments are prerequisite refreshers. Chs. 2–4 and labs 1–5 supply the applied spine, transferred to synthetic civilian cases. Chs. 5–6 and lab 6 go to Mechanical Engineering and Advanced Materials. Chs. 7–9 and labs 7–10 go to Fluid Dynamics or specialist vessel dynamics. Ch. 10 contributes the submerged force and rotation concepts only. Tables, curves and labs for specific vessels remain outside the course. |
| Alexandra Techet, MIT OCW 2.016, *Hydrodynamics* (Fall 2005), [Reading 2, Hydrostatic Pressure](https://ocw.mit.edu/courses/2-016-hydrodynamics-13-012-fall-2005/2005reading2.pdf), pp. 1–9. [Readings index](https://ocw.mit.edu/courses/2-016-hydrodynamics-13-012-fall-2005/pages/readings/) transitions from hydrostatics to flow and wave loads. | Pressure distribution and integrated loads. Flow, waves and drag provide context and are deferred. |
| Thompson Rivers University, [ARET 3400, Fluid Statics, §3.4, pp. 27–28](https://faculty.tru.ca/eahmed/Chapters/ARET%203400%20-%20Chapter%203.pdf#page=11). | Introductory horizontal projection and vertical water-weight method for a curved gate in Unit 1. |
| Walt Musial et al., [*Considerations for Floating Wind Energy Development in the Gulf of Maine*](https://docs.nlr.gov/docs/fy23osti/86550.pdf#page=26), National Renewable Energy Laboratory report NREL/TP-5000-86550 (2023), §3.1, pp. 12–13. | Semisubmersible waterplane and spar ballast strategies. The deployment and operating conditions motivate further analysis. |
| International Maritime Organization, [Resolution MSC.267(85), *International Code on Intact Stability, 2008*](https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267%2885%29.pdf#page=12), Part A §2.2, pp. 11–12 and Part B §3.1, pp. 38–39. | Context for initial GM, righting arm, peak and curve area criteria, conditional on the covered vessel and applicable rules. The course compares geometry and explains how criteria work. |

## Preparation and progression

- Required on entry. Read a linear graph, convert metres and kilograms, multiply a rectangle's sides and rearrange a one-step equation. The opening teaches density, pressure and forces from a physical case.
- Foundations first use a weighted average and a force times a perpendicular arm. Refresh these in `how-water-pushes` and `balance-and-displacement`, with optional published Physics lessons `pressure-and-buoyancy` and `rigid-body-rotation`. The sign convention starts with which side goes down.
- Engineering practice needs a plan view, a cross section and basic sine and tangent. The unit on initial stability teaches area moments before using them. The finite-angle orientation explains body versus world coordinates, radians, aiming a force vertically, and finding a crossing by halving an interval.
- Advanced practice first uses polygon clipping in `submerged-section-geometry` and weighted numerical sums in `integrate-hull-stations`. Teach both locally, with optional published Computational Geometry `polygon-containment` and Numerical Methods `numerical-quadrature`. Mechanical Engineering supplies statics and reference frames as further study. The submerged-instrument lesson links to Fluid Dynamics’ `flow-case-briefing` as further study for observing flow around a sensor. Sibling courses supply no prerequisites.
- 24 readings and practice lessons. Target 280 minutes in lessons (six 4-minute introductions, 16 standard 14-minute lessons, two 16-minute lessons), plus 100 minutes for six unit checks and the capstone. No software installation, measurements or equipment are needed.

## Ordered lesson and coverage map

Every unit starts with an explanation-only reading (I). Subsequent lessons apply the vocabulary and close with a scored unit check. The first practice lesson links its unit introduction. Every technical lesson has a worked example and revealable practice. F marks a lazy static figure and L marks a lazy lab.

| Group and unit | Lesson ID | Opening problem and coverage | Media |
| --- | --- | --- | --- |
| Foundations · Water at rest | `how-water-pushes` | Explain why a low window feels a larger push. Define density, pressure and vertical depth. | I, F |
| | `density-and-depth` | Read a depth sensor in two liquids. Define specific gravity and gauge versus absolute pressure. Read a U-tube as a pressure difference. | L |
| | `loads-on-plane-surfaces` | Size the resultant load on a flat inspection plate. Explain force normal to the plate and depth at the area centroid. Use a curved gate to introduce separate horizontal and vertical components. | F, L |
| | `centre-of-pressure` | Place the support for a wet hatch. Balance moments of the pressure distribution and distinguish its centre from the area centroid. | L |
| Foundations · Finding equilibrium | `balance-and-displacement` | Explain how a payload lowers a pontoon. Separate force balance from moment balance. | I, F |
| | `archimedes-and-draft` | Find how much of the pontoon goes underwater. Define volume and mass displacement, draft and freeboard. | L |
| | `weight-ledger-and-moments` | Move a 600 kg load. Find the centre of mass, its gravity equivalent in uniform gravity, and offset moments. | L |
| | `submerged-equilibrium` | Find whether an instrument rises, sinks or needs restraint. Separate vertical equilibrium from orientation. | F, L |
| Engineering practice · Upright response | `why-a-float-returns` | Explain why a wider waterline can resist a tiny tilt. Introduce the waterplane, centroid and first response. | I, F |
| | `waterplane-and-metacentre` | Calculate the restoring response of a 6 m × 3 m pontoon. Define waterplane second moment, metacentre, radius and height. | L |
| | `heel-and-trim` | Work out which end goes down after a move. Separate heel, list, trim and reference drafts. | L |
| | `ballast-and-free-surface` | Compare fixed ballast with a slack tank. Apply the small-angle free-surface correction and compare divided tanks. | F, L |
| Engineering practice · Finite heel | `beyond-the-first-degree` | Compare two pontoons with equal initial stiffness and different tops. Teach fixed/body axes and the bracket for the waterline. | I, F |
| | `submerged-section-geometry` | Find the wet portion of a rolled section. Clip the polygon and locate its area centroid while preserving displaced volume. | L, 16 min |
| | `righting-arms-and-moments` | Find the horizontal separation of vertical forces. Convert it to a restoring moment and account for a transverse load offset. | L |
| | `reading-stability-curves` | Compare initial slope, ascending and descending portions, peak, first zero and deck wetting. Treat any sign change as conditional on the model scope. | L |
| Advanced application · Model evidence | `from-sections-to-a-hull` | Explain why a research vessel's wide middle and narrow ends cannot be replaced by one cross section. Introduce stations, estimates and witnesses. | I, F |
| | `integrate-hull-stations` | Estimate volume from measured-in-principle areas. Compare trapezoids and Simpson pairs with a closed-form quadratic hull. | L, 16 min |
| | `stratified-water` | Track a scientific instrument through two layers. Integrate pressure and the weight and first moment of displaced mass. | L |
| | `verify-and-validate` | Compare numerical error with independent observations. Use limits, refinement, a residual and an uncertainty-aware comparison. | L |
| Advanced application · Engineering decisions | `a-hydrostatic-review` | Plan a review after equipment or a tank changes. State the loading case, output and evidence boundary. | I |
| | `flooding-and-compartments` | Compare water retained aboard and an open compartment. Explain lost buoyancy, permeability, downflooding and progressive flooding at concept level. Compare symmetric lost buoyancy. | F, L |
| | `offshore-platform-tradeoffs` | Compare a research vessel, a wide column-supported platform and a deep-ballasted offshore wind spar. Read screening evidence and identify missing checks. | F, L |
| | `review-a-loading-change` | Compare a research pontoon load change and instrument deployment. Record what can be concluded and what observation would change the conclusion. | L |

## Synthetic inputs and analytical witnesses

All dimensions, loading data, water densities and comparison observations are constructed for teaching. Fresh water is 1,000 kg/m³, denser water is 1,025 kg/m³ and local gravity is fixed at 9.81 m/s². Any illustrative observed value is labelled synthetic and carries a stated uncertainty, datum and load state.

- **Pressure panel.** A 1 m wide vertical plate from 0 to 2 m in fresh water with atmospheric pressure on both sides has resultant 19.62 kN at 1⅓ m below the surface. At uniform pressure the resultant tends to the centroid. A zero-height panel has zero force and no centre of pressure. The lab shows gauge pressure and moments for a one-sided water load. At 30° above horizontal the same plate starting at the surface carries 9.81 kN, with the same along-face centre of pressure as in the vertical case.
- **Research pontoon.** Sealed rectangular prism 6 m long, 3 m wide and 1.20 m deep by default. The centred fixed mass is 8,400 kg at 0.80 m above the keel. The centred test load is 600 kg at 1.55 m. At baseline 9,000 kg, volume 9 m³, draft 0.50 m, buoyancy centre at 0.25 m, gravity centre at 0.85 m, transverse waterplane moment 13.50 m⁴, metacentric radius 1.50 m, height 0.90 m. Longitudinal waterplane moment 54 m⁴ and longitudinal metacentric height 5.40 m. Moving the 600 kg load 1.5 m sideways moves G 0.10 m and gives a local list estimate of 6.34°. At a 0.75 m hull depth, with 4,000 kg fixed ballast and the package 3 m towards the bow, the upright draft is 0.722 m. The local trim estimate would put the bow above its 0.75 m draft limit, so withhold both end drafts and the trim angle. Add 1,000 kg of centred ballast and the 2 m × 2 m slack surface reduces fixed-load GM by 0.13333 m. Split into two independent equal-width surfaces, its correction falls to 0.03333 m at the same displacement.
- **Finite heel.** Clip a rotated convex section at a trial horizontal waterline and bisect against required wet area. Use signed polygon moments for the centroid. The baseline is symmetric, with odd righting arms and exact upright area 1.50 m². For symmetric loading before either top or bottom corner meets the line, independent wall-sided geometry gives GZ = sin(heel) × [GM + BM × tan²(heel)/2]. At ±90° the section is a side strip and GZ is ±(hull depth/2 − KG). A 0.75 m depth has the same upright GM but a first top-edge wetting at about 9.46°, versus a later wetting on the deep case. At a 1.50 m hull depth, the Batch 17 comparison emerges at the high-side bottom corner at 18.43°, has GZ = 0.33868 m at 20°, and first wets the deck at 36.87° using the triangular section. Plot beyond wetting only for the sealed idealisation. At the mass of a fully immersed hull, report a degenerate float with zero reserve. Above it, report no surface equilibrium.
- **Flooded pontoon.** A symmetric 1.50 m long, full-width midship compartment at 95% permeability removes 2.1375 m³ of buoyancy at the intact draft. The remaining effective area 13.725 m² gives a new draft of 0.65574 m at 9.00 m³ required displacement. The model closes at the deck limit without continuing to assign equilibrium draft.
- **Section integration.** An upright flared-in-plan toy vessel uses width 3 − (2x/6)² metres at coordinate x from −3 to 3 m, vertical sides and draft 0.50 m. Analytical volume is 8 m³, the longitudinal centroid is at x = 0 by symmetry and KB is 0.25 m. Two trapezoids give 7.5 m³, four 7.875 m³ and two Simpson intervals give 8 m³. A truly constant width checks both rules without discretisation error.
- **Submerged instrument.** A rigid vertical 1 m tall prism with 0.10 m² section and mass 101.25 kg is fully submerged. Half its height in each layer displaces 101.25 kg. Net upward force is −12.2625 N fully in fresh water and +12.2625 N fully in denser water. At neutral translation, the denser lower layer moves the effective buoyancy line's point on the vertical axis down by about 3.09 mm from the volume midpoint. In a uniform layer a centred, freely submerged body's rotational stiffness is set by the vertical B–G separation, with no waterplane term.

## Media and assessment

Use five shared-API labs (Pressure panel, Loading and ballast, Finite-angle stability, Hull stations and Layered instrument) with scoped controls and figures, plus ten lazy static figures. Use the shared PlotKit, StaticFigure, theme tokens and LabCard reset. Apply the shared and Hydrostatics sections of [Batch 17 visual direction](batch-17/visual-design.md) at integration commits 66f6c75f and e858f090. The reference file lives on the integration branch. Preserve the authored 1.20 m baseline, 0.75 m comparison and 1.50 m cross-check case. Use longitudinal station areas for quadrature, with a closed-form parabolic width law. Put slack-liquid effects and symmetric flooding in the loading lab, and keep the finite-angle curve a fixed-load calculation. Retain the separate two-layer instrument lab to cover the approved submerged and variable-density cases. Label axes and forces, distinguish series by dashes/shapes and text, and provide labelled tables with exact displayed values. Use native inputs with keyboard and touch parity, and no continuous animation. Test 320 and 1280 CSS px, both themes, text at 200% and reduced motion.

Each unit uses two scored transfer questions with item-level linked feedback. Each technical lesson has a scored check for its main skill. The capstone asks the learner for a reproducible review of a loading change and the instrument deployment, including model inputs, force and rotational equilibrium, an independent geometry witness, finite-angle evidence, and observations needed by an engineering team. Closed questions score interpretation. The narrative is self-reviewed against explicit criteria.

## Notation and boundaries

Use p for pressure (Pa), rho for density (kg/m³), g for gravitational acceleration (m/s²), m for mass (kg), h for downward depth (m), A for area (m²), V for displaced volume (m³), W and F_B for weight and buoyant force (N), and M_R for righting moment (N·m). K is the keel datum, G the centre of gravity, B the centre of buoyancy, F the centre of flotation and M the initial metacentre. Use KG, KB, BM, GM and GZ in metres, with x_G and x_B for world horizontal coordinates and x_{G,0} for the upright sideways gravity offset in the initial guide. Use I_T and I_L for waterplane area moments (m⁴), and theta for heel, in radians in derivatives and degrees in readouts. Positive heel lowers the right-hand side of the drawn section. For positive heel, positive GZ denotes a restoring moment. Show vertical forces and signed lever arms in world coordinates.

Deferred specialist topics include applying statutory criteria for certification, regulatory load-case inventories, detailed damage stability and progressive flooding prediction, pressure-vessel design, class-approved inclining procedures, three-dimensional coupled heel and trim, dynamic capsize, wave response, drag, mooring and rotor loads, computational fluid dynamics and real operational decisions. The course gives learners a reproducible comparison they can hand to a qualified marine engineer.


## Implementation acceptance

### Maintainability review

11 December 2026, Codex/Sol author review of all 24 lessons and 25 scored activities. Checked first-use concepts, SI quantities and sign conventions, the progression from preparation to practice, prompt/answer alignment, citations and every worked numerical case. The plan-order test indexes the manifest alongside the 80-course baseline and checks the backward lesson links, entry readings, assessment count and media IDs. Shared catalog, rendering and lab components are reused. Models import no browser APIs, and the production build emitted five separate lazy lab chunks. The course has 22 revealable practice questions, 34 scored items and 40 glossary terms.

Source review independently checked OpenStax and USNA EN400 and followed MIT’s pressure derivation, the offshore typology in NREL/TP-5000-86550 and the original International Maritime Organization resolution. The course implements the initial-stiffness and closed-form geometry witnesses from the Batch 17 notes and independently covers the 90° side strip and boundary cases. The independent technical, curriculum, visual and editorial review is recorded below. Human marine engineering approval remains pending.

### Desktop acceptance

Production Chromium and WebKit on port 4201. At 1280 CSS px in both themes, visited every lesson, all figures and labs, glossary and sources, and opened and scored the capstone. Checked domain navigation, study preparation, search, feedback, guest score and completion persistence, and all six introduction-to-practice routes. Used keyboard reset, figure expand/close, glossary focus return, table scrolling and range controls. A learner route at 3 m beam, 1.50 m hull depth and 20° heel displayed a plotted point at 0.33868 m, predicted deck contact at 36.87°, and listed 18.43° first bottom-corner emergence and 9.00000 m³ displacement.

### Mobile acceptance

Production Chromium and WebKit at 320 CSS px in light and dark, plus iPhone SE touch emulation in both engines. Exercised the figure dialogs, glossary, worked practice, saved scores, lab controls and labelled table access. At 320 px and 200% text, touch selected −90° in the finite-angle lab and displayed 0.25000 m for the deep sealed box, then Reset restored +30°. All ten figure label bounding boxes fit their frames at both widths and themes with text enlarged.

### Adversarial UI testing

Both engines passed 20 focused cases each on the production build. The lab matrix exercised 200% text, reduced motion, keyboard Home and End on every slider, alternative select options, reset, focus and horizontal scrolling inside data tables. Explicit cases confirmed zero-length pressure panel without a resultant location, zero station volume without a relative error, flooding at the deck limit without a fabricated draft, and an overloaded box without a righting curve. No page-level overflow or error console messages occurred in those matrices. One Chromium production spot check at 320 px under fourfold CPU throttling measured six events between 15 and 31 ms from input to the second animation frame. This timing is specific to the local host and the held-angle and beam controls.

Type checking and production build passed with temporary registration. The initial broad Node run with temporary registration hit three baseline assertions for exact course lists and planned-status fixtures. These fixtures belong to release integration. The temporary import and registry entry were reverted after learner-route validation. With the registry restored, the full Node suite passed 897 tests and skipped three PostgreSQL-dependent suites. The 13 focused course tests passed in the restored checkout.

## Independent review resolution

The [Batch 17 independent review](batch-17/reviews/hydrostatics.md) was integrated at `8f16cffd`. Reviewer Gemini 4 Neon checked all 24 lessons, 10 figures, five lab models and the assessment in commit `c9aefb92` on 11 December 2026. The fixes below were made from integration base `ce604f32` against the requested Course 6 syllabus. Human marine subject-matter approval is pending.

| Finding | Disposition |
| --- | --- |
| HYD-1 | The upright and 14° static sections now share the sealed-box solver. Both show equal wet areas, the rotated gravity centre, the wet centroid and its vertical buoyancy line. In the heeled view that line intersects the rotated centreline above gravity and the diagram marks the horizontal restoring arm. |
| HYD-2 | The inclined pressure prism reserves space for the normal arrows below the face. Zero panel length leaves no prism, force arrow or pressure centre. |
| HYD-3 | The offshore report uses the laboratory’s current domain. PDF page 26 is printed page 12, within §3.1, with the three platform types. The native IMO PDF opens at §2.2 on PDF page 12, printed page 11. Part B §3.1 starts on PDF page 39, printed page 38. All 13 lesson source entries returned HTTP 200 on 11 December 2026. |
| HYD-4 | Added a U-tube reading and a sentence on Pascal’s principle to the pressure lesson, checked against OpenStax §§14.2–14.3. Added one worked curved-gate comparison to the flat-panel lesson, checked against ARET 3400 §3.4. A 1 m wide quarter-cylinder with 1 m radius gives 4,905 N horizontally and about 7,705 N downwards in fresh water. These are short additions to two existing lessons. |
| HYD-5 | The draft and weights views surface the reserve and gravity readings named in their prompts. The initial metacentre has its own view. The trim view shows list and end drafts together, and the upright and finite-angle diagrams keep G and M labels apart at zero initial stiffness. |
| HYD-6 | The model suppresses all trim estimates when an end reaches the keel or deck boundary. The profile then shows the upright draft alone. The pressure model rejects negative or nonfinite lengths. The lesson and stability lab give the sine-based initial guide and distinguish the upright sideways offset from the world-frame coordinate. |
| HYD-7 | Spelled out the flagged terms at first use, added notation to the pressure-centre derivation and wall-sided check, and wrote the seven force, pressure and moment calculations through their base-unit results. |
| HYD-8 | Used both neutral-buoyancy forms and named the free-surface effect where it is taught. The earlier newline repair in `3a17b98` is present in the plan. |
| HYD-9 | The spar wet fill reaches the waterline. The instrument labels its buoyancy and weight forces. The loading and stability lab limits explain the exaggerated 16.05 m package height. |
| HYD-10 | Balanced the two sets of answer choices and typeset both world-frame coordinates in the finite-heel assessment. IDs, correct choices, score meanings and revision numbers were preserved. |
| HYD-11 | Added direct wall-sided and local-guide numerical checks, trim boundary and pressure input tests, and browser cases for wet-section geometry, 30° and maximum-depth pressure geometry, zero force, visible trim and list, separated G/M labels and KaTeX. The active stability chart point uses a data attribute for the geometry check and its value is in the chart’s accessible name. |

### Resolution maintainability review

Rechecked the 14 revised lesson texts, the pressure-centre derivation, figure captions and assessment wording against the plain-English and equation standards. The lesson sequence, duration, 24 lesson IDs, 25 assessment IDs and 34 question IDs and answer indices match `ce604f32`. The figure reuses the pure section model, the labs retain shared controls and exact-value tables, and the course modules remain lazily loaded. The submerged-instrument lesson links to Fluid Dynamics as further study. The rendered hash matches the `flow-case-briefing` lesson in the integration branch, with no new overview prerequisite. Author-independent findings and human approval status are recorded separately above.

### Resolution desktop acceptance

Exercised all 24 lesson routes at 1280 CSS px in light and dark. The course suite checked introduction and practice routes, figure controls, Sources, search, scoring, completion and keyboard lab controls. The loading view showed 0.611 m bow draft with the package 3 m forward. A lateral move changed list from 0.00° to 6.34° with the bow estimate steady. Shallowing the hull and adding 4,000 kg ballast withheld all trim estimates while retaining 0.722 m upright draft. Removing the ballast restored the end-draft estimates.

### Resolution mobile acceptance

Exercised the 320 CSS px routes in both themes, including 200% text and iPhone SE touch emulation with no page overflow. The pressure worked example at 30° showed 29.43 kN. At maximum depth and panel length the arrows stayed above the legend. Touch moved the stability model to −90°, opened its values table and reset the held angle.

### Resolution adversarial UI testing

The static checks independently read SVG hull and force coordinates to verify the wet centroid, equal wet areas, rotated centreline and restoring lever. Browser checks exercised maximum pressure geometry at 30° and 90°, the zero-length panel at maximum depth, and coincident G and M at zero initial stiffness. They also opened the centre-of-pressure equation tooltip by keyboard and rendered the finite-heel assessment coordinates through KaTeX. Axe-core 4.10.3 found zero `aria-prohibited-attr` violations in the five stability views at 320 and 1280 CSS px.

### Resolution test results

- `node --test test/hydrostatics-{course,models}.test.js` passed all 15 focused tests. The new pressure and trim assertions reproduced both model defects before the fixes.
- The temporarily registered production build passed all 50 Playwright course cases on port 4214, 25 in Chromium and 25 in WebKit. Chromium also passed all 25 cases against the Vite dev server on port 4201. The full catalog browser matrix belongs to release integration.
- `npm test` during temporary registration passed 919 tests, skipped three PostgreSQL suites and reported three shared catalog fixture mismatches for domain counts, planned listings and legacy collections. After restoring the registry it passed 922 tests with zero failures and the same three skips. `npm run typecheck` and `npm run build` passed with both registry states.
