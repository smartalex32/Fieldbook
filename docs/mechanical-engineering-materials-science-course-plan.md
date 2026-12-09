# Mechanical Engineering & Materials Science course plan

## Audience and scope

The course starts with STEM professionals who can solve a linear equation, read a graph, use scientific notation and convert SI units. For the first calculations they should be able to resolve a vector, sketch applied forces and explain how force changes motion. This applies the course brief’s default audience, public authoritative source hierarchy and foundations-to-practice scope. The roadmap supplies the course ID and emphasizes load paths, structural response, material choice, manufacture and validation. The course uses SI and international English. The review checkpoint is off.

The ten units progress from free-body diagrams to a comparative design review. Scenarios, test curves, edge cases and material presets are synthetic or rounded teaching representations. They illustrate physical relationships and evidence requirements. Use them as classroom models only. An operating limit, inspection schedule, material allowable, fabrication instruction or approval requires application-specific evidence and the governing standards.

The overview estimates 638 minutes, including 533 minutes across 47 lessons (four minutes per unit introduction, five per mathematical bridge, and 11–20 per technical lesson), six minutes per unit assessment and 45 minutes for the capstone. The applied work foregrounds beams, stress–strain, deformation, fatigue and material comparison. Dynamics uses Physics for Engineers for introductory motion and develops the resulting loads on structures. Numerical Methods and Verification, Validation & Accreditation retain the general-purpose numerical and credibility frameworks.

## Preparation by stage

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Resolve forces and compute turning moments | `equilibrium-and-free-bodies` and `trusses-and-internal-forces` | Start with algebra, trigonometry and vector components. Review [Forces and friction](../src/courses/physics-for-engineers/course.js) and [Vectors and projections](../src/courses/applied-engineering-mathematics/course.js) through the overview links. The Statics introduction also links directly to Rigid-body rotation. |
| Apply Newton’s second law, energy balance and spring response | `inertial-and-rotating-loads`, then `impact-and-vibration` | Dynamics introduction links to Work, energy and power and Driven response and damping in Physics for Engineers. The learner applies these ideas to a cable, rotating imbalance and an idealised impact. |
| Convert N/mm² to MPa and read a slope | `normal-stress-and-strain`, then `hookes-law-and-elastic-constants` | Stress and strain introduction links to Units and scaling and Rates and derivatives. The axial lesson teaches original-area and original-length measures before the modulus and tensile-test lessons. |
| Resolve shear, use torque and rotate axes | `shear-stress-and-connections`, then `torsion-of-circular-shafts` and `combined-stress-and-yield-criteria` | Shear and torsion introduction links to rotation and vectors. The connections lesson distinguishes average stress, strain and bearing before shaft torsion and transformed stresses. |
| Read slopes and signed areas, then distinguish curvature from sag | `shear-and-moment-diagrams`, then `beam-deflection` | `slopes-and-areas-in-beam-diagrams` precedes the diagram calculation and links to Rates and derivatives and Accumulation and balance. Read section shape and stress before integrating curvature or interpreting a deflection formula. |
| Read logarithmic axes and use simple rate and scatter reasoning | `fatigue-life-and-sn-curves`, then `crack-growth-and-damage-tolerance` | Failure introduction links to Variation and uncertainty, Rates and derivatives, and Exponentials and logarithms. Learn crack intensity first, constant-amplitude fatigue next and crack growth last. |
| Recognise atoms, repeating patterns and mixtures, then read mass fractions | `bonding-and-crystal-structures`, then `phase-diagrams-and-microstructure` | School chemistry suffices to start. The atomic introduction links to MIT’s solid-state chemistry syllabus. The crystal and defect lessons precede the calculation of phase fractions from a tie line. |
| Compare specific properties using ratio and direction | `metals-and-alloys`, then `composites` | Material families introduction points back to bonding, defects, tensile response and fracture toughness. Use volume fractions for the aligned composite example. |
| Read log–log guides and compare candidate scores | `material-selection-indices` | Selection introduction links to Exponentials and logarithms and Trade studies. Earlier lessons distinguish yield, flexure, tensile fracture and fibre-direction data so differences in the synthetic strength metric stay visible. |
| Assemble linear equations, read mesh error and compare an independent measurement | `finite-element-fundamentals`, then `verification-and-validation-of-structures` | `from-springs-to-a-mesh` introduces displacement compatibility and nodal balance. The unit introduction links to Direct linear solvers, Error and convergence, and Verification and validation. Use the overview link to Numerical verification for more on evidence. |

## Verified sources

The primary curriculum sources are independent syllabi from MIT and IIT Madras. Both were opened on 2026-12-08. The coverage map combines topics to keep each source’s full outline visible.

- Massachusetts Institute of Technology, Department of Mechanical Engineering. *2.001 Mechanics & Materials I*, Fall 2006. [Syllabus and lecture calendar](https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/pages/syllabus/) and [assigned readings](https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/pages/readings/). The calendar anchors equilibrium through torsion.
- Ranjit Bauri, IIT Madras, Department of Metallurgical and Materials Engineering. *Introduction to Materials Science and Engineering*, National Programme on Technology Enhanced Learning, course 113106032. [Syllabus and 16-lesson list](https://nptel.ac.in/courses/113106032). The sequence anchors crystal structure, defects, phase change and mechanical properties.
- Massachusetts Institute of Technology, Department of Mechanical Engineering. *2.002 Mechanics and Materials II*, Spring 2004. The syllabus and experimental programme supplement coverage of failure, properties and tests. Accessed 2026-12-08. [Syllabus](https://ocw.mit.edu/courses/2-002-mechanics-and-materials-ii-spring-2004/pages/syllabus/)
- David Roylance. *Mechanics of Materials*, MIT 3.11, Fall 1999. Stress–Strain Curves pp. 2–5 covers proof stress, unloading and necking. Pressure Vessels pp. 2–5 covers hoop stress and the closed-end force balance. Fatigue pp. 3–7 covers stress–life fits, mean stress, Miner’s rule and crack growth. Accessed 2026-12-09. [Stress–Strain Curves](https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/d4ea545640f151bb66e6d8bc0ba55ed4_MIT3_11F99_ss.pdf#page=2) · [Pressure Vessels](https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/082fcd712adffa589a670f9f8dfdd49a_MIT3_11F99_pv.pdf#page=2) · [Fatigue](https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/f678e01017186c53d45845ad93c07938_MIT3_11F99_fatigue.pdf#page=3)
- Klaus-Jürgen Bathe, MIT 2.092, Fall 2009, lecture 3 pp. 1–3, covers stiffness assembly, displacement boundary conditions and reactions. David E. Thompson, NASA/TM-2005-213453, p. 17, gives the observed order formula for three grids at a constant refinement ratio in the asymptotic range. Accessed 2026-12-09. [Analysis of Solids/Structures and Fluids](https://ocw.mit.edu/courses/2-092-finite-element-analysis-of-solids-and-fluids-i-fall-2009/d44c7a907a0577610667821c3f6f98fb_MIT2_092F09_lec03.pdf) · [Verification, Validation, and Solution Quality in Computational Physics](https://ntrs.nasa.gov/api/citations/20050199072/downloads/20050199072.pdf#page=21)
- University of Washington MSE 170, lecture 17, pp. 2 and 8–11, covers tie lines, the lever rule and the lead–tin eutectic. MIT 16.001, lectures 33–35, Column Buckling section, covers support conditions and effective length. Accessed 2026-12-09. [Phase Diagrams II](https://courses.washington.edu/mse170/lecture_notes/zhangF08/Lecture17-MR2008.pdf) · [Buckling of Beams](https://ocw.mit.edu/courses/16-001-unified-engineering-materials-and-structures-fall-2021/mit16_001_f21_lec33lec34lec35.pdf)
- Ansys Granta Selector. The loading-geometry table gives stiffness indices for ties, beams and panels. Accessed 2026-12-09. [Charts of multiple index lines](https://ansyshelp.ansys.com/public/Views/Secured/Granta/v251/en/Selector/sel_edu/multiple_index_lines.html)
- ASTM International and ASME. The public records establish the scopes of the tension, fracture toughness, axial fatigue, crack growth and computational solid mechanics verification standards. Accessed 2026-12-09. [ASTM E8/E8M-24](https://store.astm.org/e0008_e0008m-24.html) · [ASTM E399-24](https://store.astm.org/e0399-24.html) · [ASTM E466-21](https://store.astm.org/e0466-21.html) · [ASTM E647](https://store.astm.org/standards/e647) · [ASME V&V 10-2019](https://www.asme.org/codes-standards/find-codes-standards/standard-for-verification-and-validation-in-computational-solid-mechanics/2019)

The Sources page also lists the lesson citations, including OpenStax for foundational mechanics, University of Washington for the eutectic and iron–carbon examples, and primary provider data for selected material benchmarks. Physical example inputs, fatigue curves, Paris coefficients and useful load-screen thresholds are author choices. Their checking consists of arithmetic, dimensional consistency and expected qualitative relationships.

## Coverage map

| Topic | Curriculum reference | Lesson destination |
| --- | --- | --- |
| Forces, moments, equilibrium and planar trusses | MIT 2.001 lectures 1–3 | `equilibrium-and-free-bodies`, `trusses-and-internal-forces` |
| Friction | MIT 2.001 lecture 4 | Linked refresher from `statics-introduction` to Physics for Engineers / Forces and friction |
| Slender-member internal loads and diagrams | MIT 2.001 lectures 5–6 | `slopes-and-areas-in-beam-diagrams`, `shear-and-moment-diagrams` |
| Force–deformation, indeterminacy and axial material properties | MIT 2.001 lectures 7–8 | `normal-stress-and-strain`, `hookes-law-and-elastic-constants`, `from-springs-to-a-mesh`; indeterminacy introduced in `equilibrium-and-free-bodies` |
| Truss deformation and indeterminate trusses | MIT 2.001 lectures 9–10 | `trusses-and-internal-forces` for ideal member forces. Deferred for full displacement and indeterminate-truss analysis |
| Multiaxial stress, displacement and strain | MIT 2.001 lectures 12–14 | `hookes-law-and-elastic-constants`, `combined-stress-and-yield-criteria`; full strain rosettes and three-dimensional constitutive tensors deferred |
| Thermal stress and thin-walled vessels | MIT 2.001 lecture 15 | `thermal-expansion-and-stress`, `combined-stress-and-yield-criteria` |
| Rotated stresses, principal stresses and failure criteria | MIT 2.001 lectures 16–18 | `combined-stress-and-yield-criteria`, `stress-concentration-and-fracture` |
| Bending stress, curvature, deflection and superposition | MIT 2.001 lectures 20–23 | `bending-stress-and-section-shape`, `beam-deflection`; full redundant-support solutions deferred |
| Torsion and energy methods | MIT 2.001 lectures 24–27 | `torsion-of-circular-shafts`, `impact-and-vibration`; arbitrary-structure energy methods deferred |
| Quizzes | MIT 2.001 lectures 11 and 19 | Course unit checks cover statics, stress–strain, combined loading and beams |
| Orientation and history | IIT Madras lessons 1–2 | `atoms-to-microstructure-introduction` for orientation; historical survey deferred |
| Atomic structure, crystals and polycrystals | IIT Madras lessons 3–5 | `bonding-and-crystal-structures`, `defects-slip-and-strengthening` |
| Defects, diffusion, solid solutions | IIT Madras lessons 6–8 | `defects-slip-and-strengthening`, `steel-heat-treatment`, `metals-and-alloys`; quantitative diffusion deferred |
| Phase diagrams and transformations | IIT Madras lessons 9–10 | `phase-diagrams-and-microstructure`, `steel-heat-treatment` |
| Strengthening and mechanical properties | IIT Madras lessons 11–12 | `defects-slip-and-strengthening`, `tensile-test-and-stress-strain-curve`, `yield-hardening-and-necking` |
| Thermal, electrical and magnetic properties | IIT Madras lessons 13–15 | `thermal-expansion-and-stress` treats expansion. Heat transport is refreshed in Physics for Engineers. Electrical and magnetic material characterisation are deferred outside the structural scope |
| Properties and applications of materials | IIT Madras lesson 16 | `metals-and-alloys`, `polymers-and-viscoelasticity`, `ceramics-and-glasses`, `composites`, `material-selection-indices`, `manufacturing-processes` |
| Dynamic loads and elastic stability | Roadmap plus mechanics extension | `inertial-and-rotating-loads`, `impact-and-vibration`, `column-buckling` |
| Fracture, fatigue, time-dependent response | MIT 2.002 and Roylance modules | `stress-concentration-and-fracture`, `fatigue-life-and-sn-curves`, `crack-growth-and-damage-tolerance`, `creep-and-relaxation` |
| Service degradation and verification evidence | Roadmap and ASME V&V 10 scope | `corrosion-and-degradation`, `finite-element-fundamentals`, `verification-and-validation-of-structures`, `hoist-beam-design-review` |

## Outline

### Loads and deformation

Trace loads through supports and joints, then predict how the material responds.

#### Statics and load paths

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `statics-introduction` — How a structure holds still | 4 | Follow a load from where it acts, through members and joints, into the ground. | — |
| `equilibrium-and-free-bodies` — Equilibrium and free-body diagrams | 14 | Draw a free-body diagram for a simply supported beam and solve for its two support reactions. Prepare with `statics-introduction`. | Figure |
| `structural-loads-and-safety` — Structural loads, load paths and safety factors | 12 | Combine dead and live loads with illustrative factors and compute a factor of safety. Prepare with `equilibrium-and-free-bodies`. | — |
| `trusses-and-internal-forces` — Trusses and internal forces | 14 | Solve a three-member truss by the method of joints and state which members are in tension. Prepare with `equilibrium-and-free-bodies`. | Figure |

Unit check `statics-check` revisits `equilibrium-and-free-bodies`, `structural-loads-and-safety`, `trusses-and-internal-forces`.

#### Inertial and dynamic loads

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `dynamics-introduction` — When the load moves or shakes | 4 | See why a moving, dropped or vibrating load is more demanding than the same weight at rest. Prepare with `equilibrium-and-free-bodies`. | — |
| `inertial-and-rotating-loads` — Inertial loads and rotating parts | 12 | Calculate the tension in an accelerating hoist cable and the radial force from an unbalanced rotor. Prepare with `equilibrium-and-free-bodies`, `dynamics-introduction`. | — |
| `impact-and-vibration` — Impact, sudden loads and resonance | 14 | Calculate idealised sudden-load and falling-weight responses and compare a forcing frequency with the natural frequency. Prepare with `inertial-and-rotating-loads`. | — |

Unit check `dynamics-check` revisits `inertial-and-rotating-loads`, `impact-and-vibration`.

#### Stress and strain

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `stress-and-strain-introduction` — From force and stretch to material properties | 4 | Learn the two quantities that let a test on a small specimen describe a large structure. Prepare with `trusses-and-internal-forces`. | — |
| `normal-stress-and-strain` — Normal stress and strain | 11 | Calculate axial stress and strain for a bar in tension or compression, with units. Prepare with `trusses-and-internal-forces`, `stress-and-strain-introduction`. | — |
| `hookes-law-and-elastic-constants` — Hooke’s law, Young’s modulus and Poisson’s ratio | 14 | Use σ = Eε to find an extension and a lateral contraction, and compute a shear modulus from E and ν. Prepare with `normal-stress-and-strain`. | — |
| `tensile-test-and-stress-strain-curve` — The tensile test and the stress–strain curve | 16 | Identify elastic range, yield, ultimate strength and fracture on a curve and compare materials. Prepare with `hookes-law-and-elastic-constants`. | Figure and `stress-strain` |
| `yield-hardening-and-necking` — Yield, strain hardening, unloading and necking | 14 | Find the permanent strain after unloading and convert engineering stress and strain to true values before necking. Prepare with `tensile-test-and-stress-strain-curve`. | `stress-strain` |

Unit check `stress-and-strain-check` revisits `normal-stress-and-strain`, `yield-hardening-and-necking`.

#### Shear, torsion and combined loading

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `shear-torsion-combined-introduction` — Sliding, twisting and mixed loading | 4 | Extend stress to forces that slide material and to states with several stresses at once. Prepare with `hookes-law-and-elastic-constants`. | — |
| `shear-stress-and-connections` — Shear stress, bolts and bearing | 12 | Calculate average shear and bearing stress for a bolt in single or double shear. Prepare with `hookes-law-and-elastic-constants`, `shear-torsion-combined-introduction`. | — |
| `torsion-of-circular-shafts` — Torsion of circular shafts | 14 | Calculate the maximum shear stress and the angle of twist for a solid or hollow shaft. Prepare with `shear-stress-and-connections`, `inertial-and-rotating-loads`. | — |
| `combined-stress-and-yield-criteria` — Combined stress, Mohr’s circle and yield criteria | 18 | Compute principal stresses and a von Mises stress for a plane-stress point and for a thin-walled vessel. Prepare with `torsion-of-circular-shafts`, `yield-hardening-and-necking`. | Figure and `mohr` |

Unit check `shear-torsion-combined-check` revisits `shear-stress-and-connections`, `combined-stress-and-yield-criteria`.

### Structural response and materials

Estimate deflection and failure, then relate properties to structure and processing.

#### Beams and columns

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `beams-and-columns-introduction` — Bending, sag and buckling | 4 | Follow bending from the diagram of internal forces to stress, deflection and column failure. Prepare with `equilibrium-and-free-bodies`, `trusses-and-internal-forces`. | — |
| `slopes-and-areas-in-beam-diagrams` — Read slopes and areas in a beam diagram | 5 | Use the height, slope and area of a plot to follow a load into shear and bending. Prepare with `equilibrium-and-free-bodies`, `beams-and-columns-introduction`. | — |
| `shear-and-moment-diagrams` — Shear force and bending moment diagrams | 14 | Construct V(x) and M(x) for a simply supported beam and locate the maximum moment. Prepare with `equilibrium-and-free-bodies`, `trusses-and-internal-forces`, `slopes-and-areas-in-beam-diagrams`, `beams-and-columns-introduction`. | Figure |
| `bending-stress-and-section-shape` — Bending stress and section shape | 14 | Use σ = −My/I for a rectangle and compare equal-area sections. Prepare with `shear-and-moment-diagrams`, `hookes-law-and-elastic-constants`. | Figure |
| `beam-deflection` — Beam deflection and stiffness | 16 | Calculate the deflection of a simply supported or cantilever beam from a standard formula and compare a stiffness limit. Prepare with `bending-stress-and-section-shape`. | Figure and `beam` |
| `column-buckling` — Column buckling | 14 | Compute Euler’s critical load for a column and decide whether buckling or yielding governs. Prepare with `beam-deflection`. | Figure |

Unit check `beams-and-columns-check` revisits `shear-and-moment-diagrams`, `column-buckling`.

#### Fracture, fatigue and creep

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `fracture-fatigue-creep-introduction` — Failure that depends on time and flaws | 4 | Meet the three ways parts fail below their static strength: cracks, repeated loading and slow flow. Prepare with `tensile-test-and-stress-strain-curve`, `normal-stress-and-strain`. | — |
| `stress-concentration-and-fracture` — Stress concentration and brittle fracture | 15 | Use K = Yσ√(πa) and the fracture toughness to find a critical crack length. Prepare with `tensile-test-and-stress-strain-curve`, `normal-stress-and-strain`, `fracture-fatigue-creep-introduction`. | Figure and `fracture` |
| `fatigue-life-and-sn-curves` — Fatigue life and S–N curves | 16 | Read an S–N curve, correct for mean stress and a notch, and sum damage with Miner’s rule. Prepare with `stress-concentration-and-fracture`, `impact-and-vibration`. | Figure and `fatigue` |
| `crack-growth-and-damage-tolerance` — Fatigue crack growth and damage tolerance | 13 | Integrate the Paris law to find cycles to grow from an initial to a critical crack length. Prepare with `fatigue-life-and-sn-curves`. | `fracture` |
| `creep-and-relaxation` — Creep and stress relaxation | 12 | Identify when creep matters, describe its three stages and use a time–temperature trade-off. Prepare with `yield-hardening-and-necking`. | — |

Unit check `fracture-fatigue-creep-check` revisits `stress-concentration-and-fracture` and `creep-and-relaxation`. The plate scenario takes the critical crack length into the choice of fatigue growth model from `crack-growth-and-damage-tolerance`.

#### From atoms to microstructure

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `atoms-to-microstructure-introduction` — Why materials behave as they do | 4 | Connect atom stacking, defects and phases to the properties seen in the tensile test. Prepare with `hookes-law-and-elastic-constants`. | — |
| `bonding-and-crystal-structures` — Bonding and crystal structures | 14 | Count atoms in a cubic unit cell, find the packing factor and compute a density from lattice data. Prepare with `hookes-law-and-elastic-constants`, `atoms-to-microstructure-introduction`. | Figure |
| `defects-slip-and-strengthening` — Defects, slip and strengthening | 14 | Describe dislocation slip and apply the Hall–Petch relation to estimate a yield stress from grain size. Prepare with `bonding-and-crystal-structures`, `yield-hardening-and-necking`. | Figure |
| `phase-diagrams-and-microstructure` — Phase diagrams and the lever rule | 16 | Use a tie line and the lever rule on a eutectic and an iron–carbon diagram. Prepare with `defects-slip-and-strengthening`. | Figure |
| `steel-heat-treatment` — Heat treatment and microstructure in steel | 12 | Name the structures produced by slow and fast cooling and explain what tempering does. Prepare with `phase-diagrams-and-microstructure`. | — |

Unit check `atoms-to-microstructure-check` revisits `phase-diagrams-and-microstructure`, `defects-slip-and-strengthening`.

#### Material families

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `material-classes-introduction` — Metals, polymers, ceramics and composites | 4 | Compare the four main material classes before choosing among them. Prepare with `defects-slip-and-strengthening`. | — |
| `metals-and-alloys` — Metals and alloys | 11 | Calculate specific stiffness and specific strength for common alloys and explain why they rank differently. Prepare with `defects-slip-and-strengthening`, `material-classes-introduction`. | — |
| `polymers-and-viscoelasticity` — Polymers and viscoelastic behaviour | 12 | Distinguish thermoplastics, thermosets and elastomers and use a simple relaxation or creep model. Prepare with `creep-and-relaxation`, `bonding-and-crystal-structures`. | — |
| `ceramics-and-glasses` — Ceramics and glasses | 11 | Estimate the tensile strength of a ceramic from its toughness and flaw size. Prepare with `stress-concentration-and-fracture`. | — |
| `composites` — Composites and the rule of mixtures | 12 | Use the rule of mixtures for aligned fibres, and explain why composites are directional. Prepare with `metals-and-alloys`, `polymers-and-viscoelasticity`, `ceramics-and-glasses`. | — |

Unit check `material-classes-check` revisits `composites`, `ceramics-and-glasses`.

### Selection and evidence

Compare materials and manufacturing routes, then check predictions against independent evidence.

#### Selection, manufacturing and service

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `selection-and-service-introduction` — Choosing and protecting a material | 4 | Turn a requirement into a ranked shortlist and check what the environment will do to it. Prepare with `hookes-law-and-elastic-constants`. | — |
| `thermal-expansion-and-stress` — Thermal expansion and thermal stress | 12 | Calculate free thermal expansion and the stress in a fully restrained member. Prepare with `hookes-law-and-elastic-constants`, `selection-and-service-introduction`. | — |
| `corrosion-and-degradation` — Corrosion and material degradation | 12 | Identify the corrosion cell, name common corrosion forms and choose a defence for a given case. Prepare with `bonding-and-crystal-structures`. | — |
| `material-selection-indices` — Material selection and performance indices | 16 | Choose a performance index for a tie or beam and rank materials with it. Prepare with `metals-and-alloys`, `beam-deflection`. | `ashby` |
| `manufacturing-processes` — Manufacturing processes and material properties | 12 | Match a process to a part and explain how the process changes strength, defects and cost. Prepare with `steel-heat-treatment`, `material-selection-indices`. | — |

Unit check `selection-and-service-check` revisits `thermal-expansion-and-stress` and `corrosion-and-degradation`. The tie scenario applies a clearance constraint before ranking materials using `material-selection-indices`.

#### Analysis and validation

| Lesson | Minutes | Outcome or preparation | Visual |
| --- | ---: | --- | --- |
| `analysis-and-validation-introduction` — Trusting a structural calculation | 4 | See how finite element results are built, checked against evidence and used in a design review. Prepare with `hookes-law-and-elastic-constants`, `beam-deflection`. | — |
| `from-springs-to-a-mesh` — From springs to a mesh | 5 | Connect neighbouring elements with a shared displacement and a force balance. Prepare with `hookes-law-and-elastic-constants`, `analysis-and-validation-introduction`. | — |
| `finite-element-fundamentals` — Finite element analysis fundamentals | 16 | Assemble and solve a small bar model, and read a mesh convergence plot. Prepare with `hookes-law-and-elastic-constants`, `beam-deflection`, `from-springs-to-a-mesh`, `analysis-and-validation-introduction`. | Figure and `fem` |
| `verification-and-validation-of-structures` — Verification, validation and margins of safety | 14 | Estimate the order of convergence from three meshes and compute a margin of safety. Prepare with `finite-element-fundamentals`. | — |
| `hoist-beam-design-review` — Review a workshop hoist beam | 20 | Run a screening review of steel and aluminium beam options and state what evidence is still missing. Prepare with `material-selection-indices`, `fatigue-life-and-sn-curves`, `verification-and-validation-of-structures`, `beam-deflection`. | — |

Unit check `analysis-and-validation-check` revisits `verification-and-validation-of-structures`.

The capstone `hoist-beam-screening-project` combines static moment and deflection, mass, an illustrative constant-amplitude fatigue screen at a mid-span detail, and the local checks and tests needed for a structural claim. Learners report the equations, assumptions and units behind their screening table.

## Labs and model contracts

| Lab | Hand-checkable witness and boundary |
| --- | --- |
| Tensile curves and unloading | The A36 offset construction meets 250 MPa at 0.325% strain. The smooth fit already predicts about 0.09% permanent strain at 0.2% applied strain. Zero strain gives zero stress. The alumina model is linear to the surrogate fracture endpoint. Unloading applies before fracture and true stress only up to the onset of necking. |
| Beam response | A 4 m simply supported beam with a central 10 kN load, E = 200 GPa and I = 2 × 10⁻⁵ m⁴ gives 10 kN·m and 3.333 mm. The equal-area wide-flange preset has I ≈ 2.05 × 10⁻⁵ m⁴, so its starting deflection is about 3.25 mm. Zero load gives zero deflection. The plots show the linear model with a warning when elastic yield or the small-deflection screen is exceeded. |
| Mohr’s circle | At σx = 80 MPa, σy = −20 MPa and τxy = 40 MPa, the centre is 30 MPa and the radius is √4100 MPa. With equal normals and zero shear, any orientation is principal. |
| Fatigue | The synthetic steel knee is 180 MPa at 10⁶ cycles. At zero mean, increasing Kf to 1.5 moves a 150 MPa nominal amplitude from runout to 1.49 × 10⁵ cycles. The life screen stops at the preset proof stress using mean plus corrected amplitude. Actual notch yielding requires a separate local check. Aluminium at 100 and 105 MPa reads 2.10 × 10⁸ and 1.17 × 10⁸ cycles. Below 93 MPa the lab indicates a life beyond the 5 × 10⁸-cycle fit. |
| Fracture and crack growth | With Y = 1, stress 150 MPa and toughness 30 MPa√m, the critical half-crack length is 12.73 mm. At m = 3 and fixed endpoints, halving stress range multiplies the modelled time by eight. For the steel edge-crack example at R = 0, 150 MPa gives 2.82 × 10⁵ cycles to 28.2 mm. At 100 MPa the lab stops at its 50 mm model limit and gives 1.01 × 10⁶ cycles. The exercise holds the endpoint at 28.2 mm and gives 9.51 × 10⁵ cycles. |
| Ashby comparison | For a stiffness-limited tie use E/ρ. For a fixed-length beam with geometrically similar sections use √E/ρ. For a plate with fixed planform and variable thickness use ∛E/ρ. A36’s relative mass equals one for every choice. The illustrative strengths combine metal yield, ceramic flexure and directional composite strength. |
| Tapered-bar finite element model | For a 1 m uniform bar of 1000 mm², E = 200 GPa and 10 kN tip force, one element gives the exact 0.050 mm tip deflection. At a 0.5 taper ratio the exact result is 0.06931 mm and midpoint-area elements converge to it. The one-element stress is 13.3 MPa, which matches the exact stress at its midpoint. The exact root stress is 10.0 MPa. The plot shows absolute tip error, and the readout and table show signed error. |

## Design record

Section 5 of the Batch 11 visual authority at commit `f2037bfa` sets the baseline. The course retains all fourteen original SVG illustrations, with each figure caption describing the concept. PlotKit supplies responsive Cartesian charts, controls and metrics. The Mohr lab uses an original square SVG with equal scale on both axes and separate marker shapes. The beam keeps three separate stacked charts for distinct units, plus a load-position slider and a material selector. The failure exercise has separate stress–life and fracture controls so a single task stays visible. The Ashby exercise uses eight seeded points with different markers and an exact guide slope in place of hulls; the fixtures contain single values rather than fitted material-family ranges. Each lab includes a keyboard-openable numerical view.

Symbols use SI lengths and forces except where display units are given. `P` is a point load, `q` is distributed load per metre in the beam lab, `V` and `M` are internal shear and bending moment, `w` is downward deflection in that lab (some worked examples use `w` for a load intensity with its units stated), `I` is second area moment, `J` is polar second area moment, and `c` is the distance to the outer fibre. `E`, `G` and `ν` are Young’s modulus, shear modulus and Poisson’s ratio. `σ`, `τ` and `ε` are normal stress, shear stress and strain. `K_I` and `K_Ic` are Mode I intensity and toughness, `a` is the model’s crack length (half-length for a central crack), and `ρ` is density except when a curvature radius is explicitly named. Equations define reused symbols locally.

## Future candidates

Indeterminate frames and trusses, three-dimensional constitutive tensors and strain rosettes, work and energy methods for arbitrary structures, quantitative diffusion and transformation kinetics, specialised electrical and magnetic characterisation, history of materials science, and nonlinear contact, plastic or fracture finite-elements. The curriculum covers qualitative corrosion and basic test evidence while leaving application-specific life, process qualification and acceptance to specialist courses.

## Excluded topics

- Weapons and weapon components
- Operational certification and inspection schedules

## Validation evidence

### Maintainability review

The manifest uses the shared catalog, unit introduction helper, assessment routes, source document UI and lazy media. Course citations, fixture properties and pure models live with the course. The plan and test compare reading order exactly and check prerequisite and assessment destinations. Eight focused Node tests cover the seven labs and the capstone. The full Node suite in a temporary integrated copy passed 608 tests, with three configured skips. Typecheck and production build passed in that copy. The copy registered the course under Sensors & aerospace and added its ID to the domain membership expectation in `test/learning.test.js`. The integration lead owns those shared changes. Independent technical and instructional review and human subject-matter review remain pending.

### Desktop acceptance

Playwright Chromium at 1280 px, in light and dark themes, opened every lesson, figure, Sources and reference page, and submitted the capstone. Pointer and keyboard exercises covered catalog search, preparation links, progress persistence, figure expansion, glossary focus, lab comparisons and reset. An equation tooltip audit opened each interactive concept equation and resolved its displayed terms.

### Mobile acceptance

Playwright Chromium at 320 px in light and dark themes opened all lessons and media. Unit introductions and bridges led to practice through normal navigation, including direct arrivals. Pixel 7 emulation exercised touch control and reset on the beam in both themes.

### Adversarial UI testing

The 15 course-specific browser tests passed. The suite checked both themes at 320 and 1280 px, 200% root text, reduced motion, keyboard ranges at both ends, parameter reset and numerical-table disclosures without page-level overflow or invalid model readouts. It exercised fracture at the brittle tensile endpoint, fatigue beyond the synthetic tensile boundary, and a beam state outside elastic assumptions. A rendered mobile and desktop inspection also identified a clipped native option and an out-of-bounds alumina chart point. The option wording and chart domain were corrected.
