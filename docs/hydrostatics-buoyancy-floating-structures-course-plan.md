# Hydrostatics, Buoyancy & Floating Structures

Course ID `hydrostatics-buoyancy-floating-structures`. Batch 17, Physics, Mechanics & Materials. Entry level is Foundations. The audience is STEM professionals learning civilian marine hydrostatics outside their specialty. Use SI units and international English. The baseline is `e6283f7c`. The [Batch 17 preflight](batch-17/preflight.md) governs sibling boundaries and supplies the initial pontoon witness. The live registry, roadmap status and release integration belong to the integration lead.

## Curriculum references

Inspected on 11 December 2026. The OpenStax and USNA references are independently authored curricula. MIT supplies a third cross-check on the marine treatment of pressure and the boundary with moving fluids.

| Reference and inspected material | Course use |
| --- | --- |
| Samuel J. Ling, Jeff Sanny and William Moebs, OpenStax, *University Physics Volume 1* (2016), [§14.1 Fluids, Density, and Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure), [§14.2 Measuring Pressure](https://openstax.org/books/university-physics-volume-1/pages/14-2-measuring-pressure), [§14.4 Archimedes’ Principle and Buoyancy](https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy). Contents, pressure gradient derivation including variable density, average-pressure example, pressure references and buoyancy force balance. | Unit 1, displacement basics and layered water. §14.3 Pascal's principle is background only, with hydraulic machinery deferred to mechanical and fluid engineering. §§14.5–14.7 cover moving fluids and go to Fluid Dynamics. |
| US Naval Academy Department of Naval Architecture and Ocean Engineering, [EN400 *Principles of Ship Performance*, Summer 2020 course notes](https://usna.edu/NAOE/_files/documents/Courses/EN400/EN400_Course_Notes_Summer_2020June.pdf#page=2). Contents, ch. 2 hull geometry and centres, ch. 3 hydrostatics and shifts, ch. 4 stability including righting curves and §4.8 free surface. [Separate ch. 10 handout](https://usna.edu/NAOE/_files/documents/Courses/EN400/02.10_Chapter_10_July20_.pdf#page=18) covers submerged stability principles. | Ch. 1 units and moments are prerequisite refreshers. Chs. 2–4 and labs 1–5 supply the applied spine, transferred to synthetic civilian cases. Chs. 5–6 and lab 6 go to Mechanical Engineering and Advanced Materials. Chs. 7–9 and labs 7–10 go to Fluid Dynamics or specialist vessel dynamics. Ch. 10 contributes the submerged force and rotation concepts only. Tables, curves and labs for specific vessels remain outside the course. |
| Alexandra Techet, MIT OCW 2.016, *Hydrodynamics* (Fall 2005), [Reading 2, Hydrostatic Pressure](https://ocw.mit.edu/courses/2-016-hydrodynamics-13-012-fall-2005/2005reading2.pdf), pp. 1–9. [Readings index](https://ocw.mit.edu/courses/2-016-hydrodynamics-13-012-fall-2005/pages/readings/) transitions from hydrostatics to flow and wave loads. | Pressure distribution and integrated loads. Flow, waves and drag provide context and are deferred. |

## Preparation and progression

- Required on entry. Read a linear graph, convert metres and kilograms, multiply a rectangle's sides and rearrange a one-step equation. The opening teaches density, pressure and forces from a physical case.
- Foundations first use a weighted average and a force times a perpendicular arm. Refresh these in `how-water-pushes` and `balance-and-displacement`, with optional published Physics lessons `pressure-and-buoyancy` and `rigid-body-rotation`. The sign convention starts with which side goes down.
- Engineering practice needs a plan view, a cross section and basic sine and tangent. The unit on initial stability teaches area moments before using them. The finite-angle orientation explains body versus world coordinates, radians, aiming a force vertically, and finding a crossing by halving an interval.
- Advanced practice first uses polygon clipping in `submerged-section-geometry` and weighted numerical sums in `integrate-hull-stations`. Teach both locally, with optional published Computational Geometry `polygon-containment` and Numerical Methods `numerical-quadrature`. Mechanical Engineering supplies statics and reference frames as further study. Fluid Dynamics is follow-on reading for loads in moving water. Sibling courses supply no prerequisites.
- 24 readings and practice lessons. Target 280 minutes in lessons (six 4-minute introductions, 16 standard 14-minute lessons, two 16-minute lessons), plus 100 minutes for six unit checks and the capstone. No software installation, measurements or equipment are needed.

## Ordered lesson and coverage map

Every unit starts with an explanation-only reading (I). Subsequent lessons apply the vocabulary and close with a scored unit check. The first practice lesson links its unit introduction. Every technical lesson has a worked example and revealable practice. F marks a lazy static figure and L marks a lazy lab.

| Group and unit | Lesson ID | Opening problem and coverage | Media |
| --- | --- | --- | --- |
| Foundations · Water at rest | `how-water-pushes` | Explain why a low window feels a larger push. Define density, pressure and vertical depth. | I, F |
| | `density-and-depth` | Read a depth sensor in two liquids. Define specific gravity and gauge versus absolute pressure. | L |
| | `loads-on-plane-surfaces` | Size the resultant load on a flat inspection plate. Explain force normal to the plate and depth at the area centroid. | F, L |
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
| | `flooding-and-compartments` | Compare water retained aboard and an open compartment. Explain lost buoyancy, permeability, downflooding and progressive flooding at concept level. | F |
| | `offshore-platform-tradeoffs` | Compare a research vessel, a wide column-supported platform and a deep-ballasted offshore wind spar. Read screening evidence and identify missing checks. | F, L |
| | `review-a-loading-change` | Compare a research pontoon load change and instrument deployment. Record what can be concluded and what observation would change the conclusion. | L |

## Synthetic inputs and analytical witnesses

All dimensions, loading data, water densities and comparison observations are constructed for teaching. Fresh water is 1,000 kg/m³, denser water is 1,025 kg/m³ and local gravity is fixed at 9.81 m/s². Any illustrative observed value is labelled synthetic and carries a stated uncertainty, datum and load state.

- **Pressure panel.** A 1 m wide vertical plate from 0 to 2 m in fresh water with atmospheric pressure on both sides has resultant 19.62 kN at 1⅓ m below the surface. At uniform pressure the resultant tends to the centroid. A zero-height panel has zero force and no centre of pressure. The lab shows gauge pressure and moments for a one-sided water load.
- **Research pontoon.** Sealed rectangular prism 6 m long, 3 m wide and 1.20 m deep by default. Fixed mass 8,400 kg at 0.80 m above the keel and centred; test load 600 kg at 1.55 m and centred. At baseline 9,000 kg, volume 9 m³, draft 0.50 m, buoyancy centre at 0.25 m, gravity centre at 0.85 m, transverse waterplane moment 13.50 m⁴, metacentric radius 1.50 m, height 0.90 m. Longitudinal waterplane moment 54 m⁴ and longitudinal metacentric height 5.40 m. Moving the 600 kg load 1.5 m sideways moves G 0.10 m and gives a local list estimate of 6.34°. Add 1,000 kg of centred ballast and the 2 m × 2 m slack surface reduces fixed-load GM by 0.13333 m. Split into two independent equal-width surfaces, its correction falls to 0.03333 m at the same displacement.
- **Finite heel.** Clip a rotated convex section at a trial horizontal waterline and bisect against required wet area. Use signed polygon moments for the centroid. The baseline is symmetric, with odd righting arms and exact upright area 1.50 m². For symmetric loading before either top or bottom corner meets the line, independent wall-sided geometry gives GZ = sin(heel) × [GM + BM × tan²(heel)/2]. At ±90° the section is a side strip and GZ is ±(hull depth/2 − KG). A 0.75 m depth has the same upright GM but a first top-edge wetting at about 9.46°, versus a later wetting on the deep case. Plot beyond wetting only for the sealed idealisation. At the mass of a fully immersed hull, report a degenerate float with zero reserve. Above it, report no surface equilibrium.
- **Section integration.** An upright flared-in-plan toy vessel uses width 3 − (2x/6)² metres at coordinate x from −3 to 3 m, vertical sides and draft 0.50 m. Analytical volume is 8 m³, the longitudinal centroid is at x = 0 by symmetry and KB is 0.25 m. Two trapezoids give 7.5 m³, four 7.875 m³ and two Simpson intervals give 8 m³. A truly constant width checks both rules without discretisation error.
- **Submerged instrument.** A rigid vertical 1 m tall prism with 0.10 m² section and mass 101.25 kg is fully submerged. Half its height in each layer displaces 101.25 kg. Fully in fresh water net upward force is −12.2625 N; fully in denser water it is +12.2625 N. At neutral translation, the denser lower layer moves the effective buoyancy line's point on the vertical axis down by about 3.09 mm from the volume midpoint. In a uniform layer a centred, freely submerged body's rotational stiffness is set by the vertical B–G separation, with no waterplane term.

## Media and assessment

Use five shared-API labs (Pressure panel, Loading and ballast, Finite-angle stability, Hull stations and Layered instrument) with scoped controls and figures, plus ten lazy static figures. Use the shared PlotKit, StaticFigure, theme tokens and LabCard reset. Apply [Batch 16 visual conventions](batch-16/visual-design.md) pending the Batch 17 visual direction. Label axes and forces, distinguish series by dashes/shapes and text, and provide labelled tables with exact displayed values. Use native inputs with keyboard and touch parity, and no continuous animation. Test 320 and 1280 CSS px, both themes, text at 200% and reduced motion.

Each unit uses two scored transfer questions with item-level linked feedback. Each technical lesson has a scored check for its main skill. The capstone asks the learner for a reproducible review of a loading change and the instrument deployment, including model inputs, force and rotational equilibrium, an independent geometry witness, finite-angle evidence, and observations needed by an engineering team. Closed questions score interpretation. The narrative is self-reviewed against explicit criteria.

## Notation and boundaries

Use p for pressure (Pa), rho for density (kg/m³), g for gravitational acceleration (m/s²), m for mass (kg), h for downward depth (m), A for area (m²), V for displaced volume (m³), W and F_B for weight and buoyant force (N), and M_R for righting moment (N·m). K is the keel datum, G the centre of gravity, B the centre of buoyancy, F the centre of flotation and M the initial metacentre. Use KG, KB, BM, GM and GZ in metres, I_T and I_L for waterplane area moments (m⁴), and theta for heel (radians in derivatives; degrees in readouts). Positive heel lowers the right-hand side of the drawn section. For positive heel, positive GZ denotes a restoring moment. Show vertical forces and signed lever arms in world coordinates.

Deferred specialist topics include statutory criteria and certification, regulatory load-case inventories, detailed damage stability and progressive flooding prediction, pressure-vessel design, class-approved inclining procedures, three-dimensional coupled heel and trim, dynamic capsize, wave response, drag, mooring and rotor loads, computational fluid dynamics and real operational decisions. The course gives an evidence handoff to qualified marine engineering rather than a stability approval.

