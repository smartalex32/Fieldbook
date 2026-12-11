# Materials Characterization & Failure Analysis course plan

## Audience and scope

Batch 18, `materials-characterization-failure-analysis`, Physics, Mechanics & Materials. Approved Course 15 and sections 7–11 govern the work. Start at Foundations for STEM practitioners who can read axes and slopes, convert SI prefixes, square a number, take a square root and rearrange a ratio. No laboratory experience, crystallography, statistics course or calculus is required. Readings take about six minutes. Applied and advanced lessons take 16–22 minutes, unit reviews eight minutes and the capstone 50 minutes.

An environmental instrument programme provides four synthetic case families. **C** is a glass-fibre laminate mounting plate. **E** is an intermittently open electronics connector. **A** is a civilian research-aircraft enclosure and its metal fastening bracket. **N** is a development batch of graphene-bearing films. The cases connect to physical measurements, material choice and evidence without assuming batch peers are published. Instrumentation owns calibration systems, Advanced Materials owns emerging properties and uses, Mechanical Engineering owns structural and material design foundations, Statistics owns inference and Root Cause Analysis owns the general investigation method. This course owns specimen-level experimental choices and the limits on conclusions about failure.

The capstone takes the laminate through custody, a positive setup check, a face A map, a face B inspection, a controlled load test, a post-load map and a registered cut. The final report records the hold and what remains to be established. The as-made scan lacked insert coverage. Keep the part, coupon and field identifiers distinct. Record acquisition time and processing revision beside each observation. Ask separately what failed, how it failed, and why the contributing conditions existed.

## Preparation by stage

| First use | Skill needed | Local preparation and optional published refresher |
| --- | --- | --- |
| `specimens-and-controls` | Match a specimen to a material, lot, location and direction | `start-with-the-decision`; Root Cause Analysis `preserve-evidence` |
| `sampling-and-uncertainty` | Distinguish independent pieces, repeated readings, bias and spread | Matched specimens before quadrature; Instrumentation `read-a-calibration-curve`, Statistics `variation-and-uncertainty` |
| `optical-microscopy` | Read a scale bar and recognise grains, pores and interfaces | `what-an-image-shows`; Advanced Materials `grains-defects-and-interfaces` |
| `x-ray-diffraction` | Read an angle in degrees, picture parallel planes and invert a sine | `crystal-planes-and-wave-paths` with right-triangle example and no index calculation required |
| `raman-and-infrared` | Read a baseline, peak and axis units | `read-a-pattern` with a control trace and local inverse centimetre explanation |
| `differential-scanning-calorimetry` | Turn heat flow over time into energy | `what-heating-reveals` uses a constant-rate rectangle before curve area |
| `tensile-stress-strain` | Divide force by original area and extension by gauge length | `choose-a-load-test`; Mechanical Engineering `tensile-test-and-stress-strain-curve` |
| `fracture-toughness` | Compare two values with the same crack/loading convention | `tensile-stress-strain`, then local crack length, force mode and square-root reminder; Mechanical Engineering `stress-concentration-and-fracture` |
| `fatigue-testing` | Read log-spaced cycles, stress amplitude and a runout | Local equal-ratio tick bridge after single-load crack resistance |
| `ultrasonic-inspection` | Halve a round-trip distance and attach a reference to a detection claim | `look-before-cutting` with a wall echo example |
| `trace-the-root-cause` | Separate chronological observations from competing explanations | `investigate-with-the-piece-intact`, then degradation and fracture surface interpretation; Root Cause Analysis `preserve-evidence` |
| `qualification-decision` | Apply a pre-set criterion at the correct scale with uncertainty and coverage limits | `compare-delamination-evidence` and `trace-the-root-cause`; Advanced Materials `evidence-across-production-lots` |

## Sources and boundary cross-check

Inspected 11 December 2026. The Indian Institutes of Technology Madras and Guwahati supply independent curricula. MIT supplies another lab sequence and mechanics references. Lab records and figures are original teaching material, including the fracture-face drawing. The tensile lesson also includes three unaltered NIST measurements in its worked comparison.

| Key | Source and inspected material |
| --- | --- |
| IITM | S. Sankaran, IIT Madras and NPTEL, *Material Characterization*, [archived course layout, weeks 1–12](https://onlinecourses-archive.nptel.ac.in/noc19_mm08/preview). Optical imaging and preparation, SEM contrast and spectroscopy, X-ray scattering and Bragg geometry, powder patterns and line width, TEM imaging and diffraction. |
| IITG | Indian Institute of Technology Guwahati, Department of Chemical Engineering, [CL 513 and CL 514 course structure, PDF pp. 11–12](https://www.iitg.ac.in/chemeng/pdf/ceb972ed64430a4f444128e76aa760ca-02-33-53.pdf#page=11). Adds molecular spectroscopy, thermal stability and mechanical properties to structure and microscopy. |
| MIT | F. Stellacci, L. Hobbs and S. Gradečak, MIT OpenCourseWare 3.014 (Fall 2006), [*Materials Laboratory*, lab schedule](https://ocw.mit.edu/courses/3-014-materials-laboratory-fall-2006/pages/labs/). Crystal structure by XRD, polymer vibrations by FTIR and DSC temperature scans. |
| Mechanics | J. Vander Sande and K. van Vliet, MIT OpenCourseWare 3.032 (Fall 2007), [*Mechanical Behavior of Materials*, lecture notes](https://ocw.mit.edu/courses/3-032-mechanical-behavior-of-materials-fall-2007/pages/lecture-notes/). Stress and strain, plasticity, creep, fracture and fatigue. See also D. Roylance, MIT OpenCourseWare 3.11, [tensile response and yield/fracture modules](https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/pages/modules/). |
| GUM | Joint Committee for Guides in Metrology, [JCGM 100:2008, §5.1–5.2](https://doi.org/10.59161/JCGM100-2008E), propagation of uncorrelated and correlated standard uncertainties. |
| NIST | D. R. Black et al., [*The Certification of Standard Reference Material 660c for Powder Diffraction*](https://www.nist.gov/publications/certification-standard-reference-material-660c-powder-diffraction), instrument line position and line shape. |
| NPL | National Physical Laboratory and National Graphene Institute, [Good Practice Guide 145 landing page](https://www.npl.co.uk/resources/gpgs/graphene-structure-characterisation), complementary techniques for graphene and related materials, including microscopy and Raman. |
| EDS | JEOL, [Energy dispersive X-ray spectroscopy](https://www.jeol.com/words/semterms/20121024.013500.php) and [Backscattered electron](https://www.jeol.com/words/emterms/20121023.083257.php), characteristic energy and sampled volume, orientation and composition contrast. |
| NDE | P. A. Howell, NASA Langley, [*NDE Methods and Capabilities Handbook – Resources for the Composites NDE Community*](https://ntrs.nasa.gov/citations/20205002325) (2020), application, reference specimens and flaw-specific limits. NASA Langley, [Nondestructive Damage Characterization](https://ddtrb.larc.nasa.gov/damage-characterization/), sequence of impact, ultrasonic and X-ray characterisation, and compression tests. |
| Ultrasound and detection | [ISO 16810:2024, edition 2, public abstract](https://www.iso.org/standard/86362.html) gives general ultrasonic testing principles. [NASA-STD-5009C, document scope](https://standards.nasa.gov/node/249) concerns fracture-critical metallic components and detection performance. The laminate and its 90% teaching gate are synthetic. |
| Point counting | Stereology Society, [Point Counting for Volume Fraction Estimation](https://www.stereologysociety.org/stereology/methods/point-counting/), sections on the point fraction and sampling field locations. |
| Fracture and fatigue | [ASTM E399-24, public significance and scope](https://store.astm.org/e0399-24.html) describes linear-elastic plane-strain toughness of metals. [D. Roylance, *Fatigue*, pp. 1–3](https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/f678e01017186c53d45845ad93c07938_MIT3_11F99_fatigue.pdf#page=2) covers stress–life and scatter. [ASTM E647-24, public scope §1.1](https://store.astm.org/e0647-24.html) describes fatigue crack-growth rate. [NIST/SEMATECH §8.2.1.5](https://www.itl.nist.gov/div898/handbook/apr/section2/apr215.htm) covers survival estimation with censoring. |
| Thermal | International Union of Pure and Applied Chemistry, [*Gold Book*, thermogravimetry](https://goldbook.iupac.org/terms/view/T06324), mass measured under a controlled temperature programme. |
| Surface | NASA Kennedy Space Center, [Forms of Corrosion](https://public.ksc.nasa.gov/corrosion/forms-of-corrosion/), galvanic attack, local pitting and corrosion evidence. NASA [CR-2166, abstract](https://ntrs.nasa.gov/api/citations/19730006841/downloads/19730006841.pdf#page=2), natural and damaged fracture-surface observations and limits. |

The public standards pages support scope and terminology. The numeric fixtures teach interpretation and decision-making with stated assumptions. MIT’s crystal, thermal and molecular measurements inform selected examples.

## Coverage and lesson sequence

A foundation, applied or advanced group contains one or more units. Each unit opens with a reading and ends with a cumulative scored review. Each other lesson provides a worked example, transfer practice and a scored check. Every row gives the scope destination, opening problem, first-use idea and preparation. **F** is a contextual figure, **L** an interactive lab.

| Unit / lesson ID | Approved coverage and opening problem | Preparation / media |
| --- | --- | --- |
| **Foundations · Design the evidence** | | |
| `start-with-the-decision` | Reading. A stopped instrument leaves four very different suspects. Introduce characterisation objectives and the structure → property → performance chain. | Entry |
| `specimens-and-controls` | Specimen preparation and controls. A connector gap appears after cutting. Define specimen, coupon, control, artefact and evidence lineage. | `start-with-the-decision` · F |
| `sampling-and-uncertainty` | Sampling and measurement uncertainty. Repeated readings from one coating patch disagree less than readings from two lots. Separate independent sampling from repeatability and combine independent terms. | `specimens-and-controls` |
| **Applied · Compare images** | | |
| `what-an-image-shows` | Reading. A bright patch could be a raised ridge or a different material. Define scale, contrast, resolution and sampled region. | Specimen preparation |
| `optical-microscopy` | Optical microscopy. A laminate surface looks smooth while a cut section shows pores. Compare lighting, polishing, field selection and area estimates. | `what-an-image-shows` · L |
| `scanning-electron-microscopy` | SEM. The same connector cross-section looks different with two detectors. Distinguish shape, composition and charging. | `optical-microscopy` · L |
| `transmission-and-force-microscopy` | TEM and AFM. A graphene film has a step and overlapping layers. Contrast thin-section projection, local height, probe width and substrate bias. | `scanning-electron-microscopy` · F |
| **Applied · Identify phases and chemical signals** | | |
| `read-a-pattern` | Reading. Two traces have peaks at similar positions. Introduce spectra, scattering, reference patterns, background and peaks. | Image contrast |
| `crystal-planes-and-wave-paths` | Crystallography bridge. Two waves reflect from adjacent planes. Count repeat distances, half angles, and complete wavelengths. | `read-a-pattern` · F |
| `x-ray-diffraction` | XRD and phase identification. A bracket powder line fits two candidates. Compare a second line, overlap, reference offsets and synthetic width. | `read-a-pattern`, `crystal-planes-and-wave-paths` · L |
| `raman-and-infrared` | Spectroscopy fundamentals, Raman and infrared. An apparent carbon signal sits on a support signal. Compare scattering shift and absorption using matched blanks. | `read-a-pattern`, `transmission-and-force-microscopy` · L |
| `elemental-x-ray-spectroscopy` | Energy-dispersive X-ray spectroscopy. A bright residue contains a second element. Account for interaction volume, overlaps and chemistry limits. | `scanning-electron-microscopy`, `read-a-pattern` |
| **Applied · Test thermal history** | | |
| `what-heating-reveals` | Reading. A coating softens or loses mass during heating. Introduce a temperature ramp, heat flow and a control run. | Signal basics |
| `differential-scanning-calorimetry` | DSC. Film N-04 absorbs heat on first heating. Explain transitions and integrate a baseline-corrected heat-flow feature. | `what-heating-reveals` · L |
| `thermogravimetric-analysis` | TGA. A warm film gets lighter. Compute initial-mass loss, compare atmosphere and identify unknown volatiles with another method. | `differential-scanning-calorimetry` |
| **Applied · Test mechanical response** | | |
| `choose-a-load-test` | Reading. A bracket can bend, dent, break or deform slowly. Name force, stretch, stiffness and resistance to each damage mode. | Structure/property chain |
| `tensile-stress-strain` | Mechanical and tensile testing. Two coupon sizes carry different force. Compare engineering stress, strain, elastic slope, offset yield, ultimate strength and necking. | `choose-a-load-test` · L |
| `compression-hardness-and-impact` | Compression, indentation hardness and impact tests. A composite plate buckles, a bracket dents and a notched coupon breaks on impact. Choose fixtures, condition and comparators. | `tensile-stress-strain` |
| `fracture-toughness` | Fracture toughness. A crack near a bracket edge grows under a load the smooth coupon survived. Compare crack driving force with an appropriately qualified toughness. | `tensile-stress-strain` · F |
| `fatigue-testing` | Fatigue behaviour. A bracket fails after many smaller loads. Define stress amplitude, stress ratio, lives, runouts and scatter. | `fracture-toughness` · L |
| `creep-testing` | Creep. A warm clamp slowly loses dimensional margin. Compare stages, strain rate, stress relaxation and limits on extrapolation. | `tensile-stress-strain`, `what-heating-reveals` |
| **Advanced · Inspect without cutting** | | |
| `look-before-cutting` | Reading. A moved laminate looks intact. Introduce nondestructive testing, indications, controls and coverage. | Specimen preparation |
| `ultrasonic-inspection` | Ultrasonic inspection. An early echo arrives before the back face. Estimate depth and check coupling, orientation and missed regions. | `look-before-cutting` · L |
| `radiographic-inspection` | Radiographic concepts. A projected dark mark could be a void or a thinner section. Compare projection, direction and CT. | `look-before-cutting` · F |
| `compare-delamination-evidence` | Composite delamination and material defect identification. A pre-test indication grows after compression. Distinguish delamination, voids, disbond and timing. | `ultrasonic-inspection`, `radiographic-inspection`, `compression-hardness-and-impact` · F |
| **Advanced · Investigate and decide** | | |
| `investigate-with-the-piece-intact` | Reading. A coastal electronics enclosure fails after handling. Preserve the evidence and distinguish mechanism from root cause. | Nondestructive inspection and specimen preparation |
| `corrosion-and-degradation` | Corrosion and degradation. A metal fastener pits and a nearby polymer softens. Separate exposure, electrical contact and measured property loss. | `investigate-with-the-piece-intact`, spectroscopy and thermal units |
| `fractography-and-failure-surfaces` | Fractography and surface interpretation. Bands and dimples occupy different regions of a fractured bracket. Look for origin, growth and final separation. | `investigate-with-the-piece-intact`, `fracture-toughness`, `fatigue-testing` · F |
| `trace-the-root-cause` | Evidence-based failure analysis and root cause investigation. A pre-load indication and a handling report yield competing histories. Test alternatives and preserve a missing-record state. | `compare-delamination-evidence`, `fractography-and-failure-surfaces` · L |
| `qualification-decision` | Material qualification and validation. A reference flaw was found, but load retention fell below the criterion. Separate method demonstration, method qualification and engineering disposition. | `trace-the-root-cause`, `sampling-and-uncertainty` |

### Syllabus topics and destinations

| Anchor and source topic | Lesson or scope decision |
| --- | --- |
| IIT Madras weeks 1–3 · optical imaging and specimen preparation | [Specimens and controls](#course/materials-characterization-failure-analysis/specimens-and-controls) and [optical microscopy](#course/materials-characterization-failure-analysis/optical-microscopy). Detailed lens design and advanced contrast modes are deferred. |
| IIT Madras weeks 4–6 · scanning electron images, detectors and spectroscopy | [Scanning electron microscopy](#course/materials-characterization-failure-analysis/scanning-electron-microscopy) and [elemental X-ray spectroscopy](#course/materials-characterization-failure-analysis/elemental-x-ray-spectroscopy). Lens aberration correction is deferred. |
| IIT Madras weeks 7–9 · X-ray scattering, Bragg geometry, line profiles and powder methods | [Crystal planes](#course/materials-characterization-failure-analysis/crystal-planes-and-wave-paths) and [X-ray diffraction](#course/materials-characterization-failure-analysis/x-ray-diffraction). Indexing, quantitative refinement and residual-stress analysis are deferred. |
| IIT Madras weeks 10–12 · transmission electron imaging and diffraction | [Transmission and force microscopy](#course/materials-characterization-failure-analysis/transmission-and-force-microscopy). Reciprocal-space derivations and advanced transmission diffraction modes are deferred. |
| IIT Guwahati CL 513 C and CL 514 · structural and morphological characterisation | [Optical microscopy](#course/materials-characterization-failure-analysis/optical-microscopy), [scanning electron microscopy](#course/materials-characterization-failure-analysis/scanning-electron-microscopy), [transmission and force microscopy](#course/materials-characterization-failure-analysis/transmission-and-force-microscopy) and [X-ray diffraction](#course/materials-characterization-failure-analysis/x-ray-diffraction). Scanning tunnelling microscopy is outside scope. |
| IIT Guwahati CL 513 A and CL 514 · spectra and thermal stability | [Raman and infrared](#course/materials-characterization-failure-analysis/raman-and-infrared), [heat flow](#course/materials-characterization-failure-analysis/differential-scanning-calorimetry) and [mass change](#course/materials-characterization-failure-analysis/thermogravimetric-analysis). Ultraviolet–visible, X-ray photoelectron and atomic or plasma spectroscopy, separation methods, particle sizing, small-angle scattering and high-pressure thermogravimetry are outside scope. |
| IIT Guwahati CL 513 B and CL 514 · tension, compression, hardness, toughness and fatigue | [Tensile response](#course/materials-characterization-failure-analysis/tensile-stress-strain), [compression and hardness](#course/materials-characterization-failure-analysis/compression-hardness-and-impact), [fracture toughness](#course/materials-characterization-failure-analysis/fracture-toughness) and [fatigue](#course/materials-characterization-failure-analysis/fatigue-testing). Rheology is outside scope. |
| IIT Guwahati CL 513 D and CL 514 · surface area, chemisorption and interfacial tension | Outside the approved characterisation and failure-analysis scope. |

## Models, provenance and independent witnesses

The media use Fieldbook's lazy lab and figure paths. Original schematic geometry accompanies text descriptions; no apparent micrograph should be read as instrument output. All plotted inputs will be stored with stable specimen and record labels. Keep units, series identity and missing data visible. Table values provide the same answer independently of colour and plot access. Use 320/1280 CSS px, both themes, 200% root text, keyboard, touch and reduced motion in focused acceptance. The final media incorporate the integrated design handoff.

| Lab or lesson | Independent witness and limits |
| --- | --- |
| Microstructure comparisons | In a 240 µm-wide section, a 60 µm region is one quarter of the width. A length calibration stays fixed when comparing schematic detector views. Bright on a composition-sensitive view is also compatible with orientation or surface effects. |
| Diffraction | Python `degrees(2*asin(.15406/(2*.2027)))` gives 44.6698100146°. Wavelength equal to twice the spacing yields 180°, the edge of the ideal geometric model. For larger wavelength no real angle exists. Phase candidates must have separate distinguishable lines. The trace uses declared line centres, Gaussian broadening, a fixed baseline and declared noise treatment. |
| Raman and infrared | A synthetic paired trace taking values 0.70 and 0.20 at the same coordinate gives a difference of 0.50 signal units. Restrict subtraction to matched scales. Teach coincidence and baseline with separate axes and no quantitative chemistry calibration. |
| Thermal | Two 40 s intervals average 3 mW each after baseline correction. Their total of 0.240 J represents 24 J/g on the starting mass of 10 mg. A fall from 10.0 to 8.2 mg is an 18% loss. The rate and baseline are part of the trace. A blank or zero sample mass has no normalised enthalpy. |
| Stress and strain | Python gives 100 MPa and 0.0005 for 2,000 N over 20 mm² and 0.025 mm over 50 mm, yielding 200 GPa in the linear region. Original area must be positive. A synthetic load record cannot establish a material allowable. |
| Fatigue | At maximum 180 MPa and minimum 20 MPa, amplitude is 80 MPa and the stress ratio is 1/9. A test discontinued at a million cycles supplies a lower bound on life under those conditions. Plot runouts separately from failures and do not extend a fit past the available data. |
| Fracture and echoes | Python `1.12*80*sqrt(pi*.002)` gives 7.1022825 MPa√m for the stated small-edge-crack approximation. A 2.0 µs echo at 2.8 mm/µs lies 2.8 mm from the probe face. A coincident back-wall arrival precludes a distinct depth call. |
| Dossier | For 216 kN collapsed load and 320 kN matched reference, retention is 67.5%. The 304 kN alternative yields 95%. The teaching gate is 90%; satisfying it does not supply the independent production evidence. With U1 withheld, O1 still records a response at 09:50 before the 10:20 load. A return at 6⅔ µs gives 10 mm from face B, the same plane as 15 mm from face A in the ideal 25 mm section. The 24 mm² baseline and the 36 mm² mapped increase require U1. The 11:35 cut establishes separation at the sampled location and leaves its onset and cause open. |

Synthetic numerical checks use direct arithmetic, Python's independent standard-library functions and stated tolerances. Notation uses original area `A₀`, original gauge length `L₀`, force `F`, engineering stress `σ`, strain `ε`, modulus `E`, diffraction spacing `d`, wavelength `λ`, angle to planes `θ`, diffraction order `n`, crack length `a`, geometry factor `Y`, crack driving value `K_I`, sound speed `v`, round-trip time `t_e` and depth `z`. Use a subscript for maximum/minimum and steel-like synthetic coupon traces without assigning an alloy grade.

## Review handoff

Plan and numerical comparators precede authoring. Author validates focused Node models and production learner routes with a temporary registration restored before handoff. Integration owns permanent registration, shared acceptance and independent technical and instructional review. Human materials subject-matter approval is pending.

## Future candidates

Instrument-specific quantitative phase refinement, line-profile methods and orientation mapping, full fatigue statistical design, creep life extrapolation and quantitative probability-of-detection experiment design.

## Excluded topics

Instrument operation procedures, radiation or laser settings, independent laboratory certification and sector-specific product releases.

## Implemented media and source records

The shared Batch 18 design at `docs/batch-18/visual-design.md` came from the separate Codex visual/curriculum session at integration commit `c0f127d`. Its fixtures and semantic marks are applied at the points where learners first need them:

| Shared design | Course implementation and verified changes |
| --- | --- |
| M1 | Optical practice counts 8/100 and 20/100 in prepared laminate fields, with a combined 28/200. A scale-missing copy retains the count fraction and withholds physical length and area. An unreadable field is excluded. The adjoining electron lesson compares three detector views of a registered connector field. The force and transmission comparison uses its own section geometry. |
| M2 | X-ray diffraction uses the shared A and B spacings and Raman model centres. The additional diffraction centres are 61.798942485° and 64.178736510°, replacing the early plan’s illustrative 55° and 65° second lines. Assigned sticks stay at their positions while offset and width change the model curve. The molecular lesson keeps a separate paired Raman and infrared blank exercise, with 0.70 − 0.20 = 0.50 at 1,580 cm⁻¹. |
| M3 | The tensile and fatigue views are in separate lessons so the difference between initial curve, test lifetime and crack growth can be taught explicitly. The fixed tensile record reaches 240 MPa on the default section. Fatigue group 120 MPa has one failure and two right-censored runouts. The three complete observations at 180 MPa have a median of 300,000 cycles. Individual specimen rows avoid superimposing identical stopping points. |
| M4 | The ultrasound lab uses the shared 25 mm section, 3 mm/µs speed and 10 µs early return. It reports 15 mm, withholds a distinct depth at the back wall and withholds an in-part location for the 20 µs return. The 2.8 mm preflight witness remains a separate worked transfer. The dossier follows distinct records and timelines for composite, electronics and civilian aerospace specimens. The composite sequence gives the matched positive setup check, face A map, face B scan and matched sound comparator before the 10:20 compression records, then the post-load map and section. A coincident wall return uses one mark at 16⅔ µs. |
| Thermal comparison | Two axes use the same 20 °C sampling intervals at 30 °C/min. The 80–120 °C corrected heat feature brackets a 6 mW centre with zero endpoints, for 0.240 J and 24 J/g on the 10 mg specimen. The higher-temperature feature accompanies a fall to 8.2 mg. The second teaching scan starts with the remaining 8.2 mg and has zero additional loss. The two aligned N-04 traces are synthetic and their atmosphere is unspecified. |

Habib, Weaver, Mates and Levine, National Institute of Standards and Technology (2022), *AM Bench 2022 ASTM E8 Macroscale Tension at Different Strain Rates on As-built IN625*, v1.0.0. The lesson displays three adjacent, unaltered rows surrounding the maximum engineering stress in specimen T3. I independently counted the 688 rows, checked the CSV hash `74700113e9862d4a7e40b183168262d261922a4279b8d303d301e238bdb798cf` and found the maximum 1038.563785 MPa at strain 0.264489 and time 275.9756 s. The README describes the room-temperature as-built specimen and 25.4 mm virtual gauge. The study cites ASTM E8/E8M-21 for its subsize geometry. The T3 condition of 0.001 s⁻¹ appears in [Summary Table 3](https://data.nist.gov/od/ds/mds2-2760/SUMMARY_AMBench_2022_Tensile_data.pdf#page=4). [Dataset DOI](https://doi.org/10.18434/mds2-2760) · [CSV](https://data.nist.gov/od/ds/mds2-2760/SpecimenT3_stress_strain.csv) · [README](https://data.nist.gov/od/ds/mds2-2760/README_AMBench_2022_Tensile_data.txt) · [NIST Open License](https://www.nist.gov/open/license)

The companion paper is Habib, Zuback, Weaver, Mates and Levine (2024), *Heterogeneous Deformation of As-Built Nickel Alloy 625 with Checkered Columnar Grains at Different Strain Rates (AMB2022-04)*. Its tensile test methods, Fig. 1(e) and reference 25 support the description of the specimen geometry and strain measurement. [NIST publication record](https://www.nist.gov/publications/heterogeneous-deformation-built-nickel-alloy-625-checkered-columnar-grains-different) · [Paper DOI](https://doi.org/10.1007/s40192-024-00384-0)

Additional sources inspected during implementation support the instrument comparisons. [NIST TN 2158 §3, Charpy impact](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.2158.pdf#page=10) · [NIST SRM 2831, Vickers certificate](https://tsapps.nist.gov/srmext/certificates/2831.pdf) · [ISO 16810:2024 public scope](https://www.iso.org/standard/86362.html) · [ASNT radiography principles](https://www.asnt.org/what-is-nondestructive-testing/methods/radiographic-testing)

## Author acceptance evidence

### Maintainability review

The manifest owns all seven units and fixes their order. Figures, Sources and nine labs use the existing lazy entry points. The model module has no browser imports, external fetches, random data or timers. Node validates the plan order, published refresher routes, assessment targets and independent numerical and limiting witnesses. Every lesson was checked during authorship for local definitions, stated preparation, a traceable comparison and limits on the inference. The NIST excerpt is in the tensile lesson. All fracture, microscopy and inspection drawings are original teaching schematics.

### Desktop acceptance

The production learner flow was exercised in Chromium and WebKit at 1,280 CSS px in Field Paper and Blueprint Dark. It covered domain entry, preparation, search, all lesson routes, glossary and figure controls, practice reveal, score and progress persistence, references, Sources and capstone. The 200% text lab matrix used keyboard controls, reset and keyboard-pannable exact-value tables. A separate Chromium sweep submitted all 30 assessments through the learner interface. An additional Chromium check opened the equation legends from the six numerical lessons.

### Mobile acceptance

The same production learner flow was exercised at 320 CSS px in both engines and themes. With root text at 200%, the lab matrix exercised both themes, and a dark-theme route check verified diagram and chart labels within their frames after advancing the dossier to its echo stage. Touch-emulated checks at 320 and 390 CSS px toggled a native overlay, opened the exact-value table and reset the lab in each engine and theme. Testing used desktop-hosted browser emulation.

### Adversarial UI testing

The production checks used reduced motion, native keyboard bounds, all available default-view selection states, multiple case records, a missing-scale field, a field with zero usable cells, unresolved fatigue life, a late out-of-section echo, and a withheld earlier record. They checked focus, finite readouts, reset, exact-value table access, and page width. Aborting the lazy diffraction asset demonstrated that the lesson and worked practice remained available and that reload recovered the lab. Touch tests use a locator that waits for the lazy control to mount. This avoids the shared helper’s initial race between checking whether a checkbox exists and the lab’s import finishing. The trace plots and exact tables were checked without adding any shared app changes.

Independent technical and instructional review, physical-device testing, human subject-matter approval and the integrated Batch 18 regression matrix are tracked separately by integration.

The temporarily registered production build and typecheck passed. The focused Node suite passed 9 tests, and the production browser suite passed 34 tests, 17 per engine. After restoring the original registry and planned-course list, the repository Node run passed 943 tests and skipped three PostgreSQL-dependent suites. The restored-registry production build also passed. The temporary registration and generated candidate build were replaced by the baseline registration and build.

## Independent review remediation

11 December 2026 · Codex · Registered integration base `c0c9ebdbba021e52c05e223856e34430c5ba1ac7`. The dispositions below address the [eight independent review findings](batch-18/reviews/materials-characterization.md#findings).

| Finding | Disposition |
| --- | --- |
| 1 · Dossier timing | The lab and capstone share the specimen records. The 10:20 load results become available at step 3, before the 11:35 map and cut at step 4. Withholding U1 removes its baseline and the area change. The independently referenced face B inspection still dates a response to 09:50. The cut confirms local separation at 11:35 and leaves onset and cause open. REF-P1 checks a known reflector. C-18 supplies the matched sound insert and the compression comparison. Retention, hold, independent method and production evidence, and release approval each have their own basis. |
| 2 · Scored evidence | The tensile key uses maximum load divided by original cross-sectional area. Reviewed all 52 items and their feedback. The correct option is strictly longest in 3 of 22 lesson checks and 3 of 24 unit questions. Authored key positions break the recurring sequence. The tensile check and capstone advance to revision 2 with the same assessment and question IDs. |
| 3 · Radiography | Parallel rays project a void and a recess in the entry wall onto one detector band. With the rays angled, the wall band and the void band separate. The schematic tests the value of another registered view alongside the known wall geometry. |
| 4 · Pulse echo | The shared plot uses a single Wall + return mark for the 16⅔ µs coincidence and labels mark heights as illustrative. A separate late return stays visible as a time record with in-part depth unavailable. |
| 5 · Registration and geometry checks | Registration had landed on the integration base. The author validation commit already used transformed label bounds and advanced the dossier to an echo stage. The focused Node and browser tests now require the permanent registration. The browser suite covers normal navigation, search, saved scores, completion and all 16 media routes. |
| 6 · First-use preparation | Added the 0.5-to-30° degree-mode inverse-sine bridge and distinguished the plotted double angle. Explained shared calibration, scope of sampling, common imaging terms, new capstone glossary terms and the two stress limits. Corrected the uncertainty example’s TeX unit. |
| 7 · Record and plot conventions | The optical selector names both fields and explains the unitless point count. Fatigue fixtures have six distinct IDs and use the complete-data sample median. Diffraction names component full width at half maximum and distinguishes display sticks from model heights. The aligned heat and mass traces are synthetic, with atmosphere unspecified and a linked N-04 mass-loss example. |
| 8 · Sources | Mapped both curricula by topic and documented the public scope of method references. S. Sankaran was already corrected in the author validation commit. Added the stable National Physical Laboratory guide link and corrected the plan’s JEOL path. Kept the NIST specimen rows and data attribution, verified Summary Table 3 and the cited ASTM E8/E8M-21 geometry, and listed the companion paper separately. |

### Remediation maintainability review

Compared the loaded manifests on the base and remediation branches. The course, 30 lesson IDs, 30 assessment IDs and all 52 question IDs match. The Sources view still uses the plan’s coverage headings. The lab and capstone use the same course-owned composite records, and the media retain their lazy entry points. The focused Node suite passed 10 tests. The full Node run passed 970 tests and skipped three suites that require dedicated PostgreSQL databases. Typecheck and production build passed. Downloaded the NIST CSV again and verified all three displayed rows, the 688-row count and the SHA-256 recorded above.

### Remediation desktop acceptance

Playwright 1.65.2 used Chromium 159.0.8154.6 and WebKit 27.2 with the registered production bundle. At 1,280 CSS px the tests covered normal entry, preparation links, curriculum search, lesson navigation, score and completion persistence, references, Sources, capstone and the media in both themes. The dossier witness checked release of the load records before the post-load observations, the normal and withdrawn map states, retained O1 evidence and a passing coupon with release pending.

### Remediation mobile acceptance

The two browser engines exercised all 16 media routes at 320 CSS px. The dark 200% text sweep checked transformed figure labels and advanced the dossier to its echo view. Both themes exercised controls and exact-value tables at 200% text and touch at 320 and 390 CSS px. These were browser-emulated mobile checks.

### Remediation adversarial UI testing

The tests used reduced motion, slider endpoints, reset, keyboard table panning, figures, unreadable fields, missing map evidence, the back-wall coincidence, late echoes and right-censored fatigue. The aborted diffraction import left other lesson content available and the lab recovered on reload. All 36 production course tests passed, 18 per engine. Four targeted development tests passed in Chromium for numerical outputs, dossier timing, radiography and narrow figures. The shared Batch 18 browser acceptance run and human materials review remain integration work.
