# Batch 17 · Advanced Physical Engineering

Batch 17 registers five courses in the existing Physics, Mechanics & Materials, Electromagnetics, RF & Photonics, and Signal Processing, Sensing & Imaging domains. The 85-course release adds five courses to the 80-course Batch 16 checkpoint. Five approved Batch 18 reservations remain. [Roadmap](../course-roadmap.md#batch-17--advanced-physical-engineering) · [Preflight and case boundaries](preflight.md)

The catalog grows from 2,191 to **2,335 lessons**, 1,750 to **1,869 scored assessments** and 509 to **541 individual labs**.

| Course | Groups | Units | Lessons | Figures | Labs | Lab placements | Assessments |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hydrostatics, Buoyancy & Floating Structures | 3 | 6 | 24 | 10 | 5 | 18 | 25 |
| Fluid Dynamics & Computational Fluid Dynamics | 3 | 7 | 32 | 9 | 7 | 11 | 8 |
| Advanced Materials & Nanotechnology | 4 | 8 | 33 | 10 | 7 | 7 | 33 |
| Photonics & Laser Engineering | 3 | 7 | 33 | 7 | 7 | 7 | 32 |
| Instrumentation & Measurement Science | 3 | 4 | 22 | 9 | 6 | 6 | 21 |
| **Batch 17** | **16** | **32** | **144** | **45** | **32** | **49** | **119** |

The courses add 82 lesson checks, 32 unit reviews, five capstones, 198 scored questions and 156 revealable exercises. The CFD course concentrates scoring in its unit reviews and capstone. Lab placements count repeated use with a different problem or view.

## Curriculum and evidence

| Course | Main outcomes | Deferred specialist topics |
| --- | --- | --- |
| [Hydrostatics, Buoyancy & Floating Structures](../hydrostatics-buoyancy-floating-structures-course-plan.md) | Calculate still-water loads, float and trim a research pontoon, compare sealed righting curves, and assess simplified flooding and a layered submerged instrument. | Certification, progressive flooding, coupled three-dimensional motion, waves, drag and mooring loads. |
| [Fluid Dynamics & Computational Fluid Dynamics](../fluid-dynamics-computational-fluid-dynamics-course-plan.md) | Derive and apply conservation balances, compare flow regimes and numerical methods, and verify a station pipe, environmental tracer and published solver comparisons. | Industrial mesh and solver practice, full turbulence closure theory, large eddy or direct numerical simulation, and multiphase work. |
| [Advanced Materials & Nanotechnology](../advanced-materials-nanotechnology-course-plan.md) | Connect structure and interfaces to properties. Check how specimen scale, manufacturing variation and service conditions change a coastal instrument material decision. | Specialist synthesis, detailed microscopy, fracture analysis, statistical allowables and field-life prediction. |
| [Photonics & Laser Engineering](../photonics-laser-engineering-course-plan.md) | Reason about coherence, Gaussian beams, cavities, fibre links, detectors and interferometry in a synthetic bench and link case. | Real laser construction and operation, full-wave device design and qualified optical system alignment. |
| [Instrumentation & Measurement Science](../instrumentation-measurement-science-course-plan.md) | Build a traceable measurement chain, calibrate and sample it, propagate uncertainty and report evidence that supports a station decision. | Accreditation, specialist calibration procedures, nonlinear uncertainty methods and production measurement-system qualification. |

The plans map the authorised scope to independent curricular anchors and identify consulted primary sources, synthetic inputs and quantitative limits. The hydrostatic teaching pontoon has a 1.20 m hull. A separate 1.50 m verification fixture tests the change from the wall-sided righting calculation to a clipped immersed triangle. The CFD course reports benchmarks with their own assumptions and keeps Reynolds-number mismatches in view. Materials distinguishes a perfect lattice calculation, smaller-specimen measurements and manufactured part results. Optical teaching uses virtual benches and published measurement evidence. The station uncertainty budget states its evidence basis and coverage convention. [Numerical verification](verification.md)

## Providers and visual design

Codex/Sol integrated the release. Claude Opus 5.5 remained rate-limited at Batch 17 start after its Batch 16 workstreams. Gemini 4 Neon delivered curriculum architecture, visual direction and technical verification. Codex/Sol authored all five courses in isolated worktrees. Gemini delivered the independent Hydrostatics, Advanced Materials and Instrumentation reviews. Gemini quota interrupted CFD and Photonics review. Separate Codex sessions provided the authorised independent fallback. [Visual design](visual-design.md)

The five courses reuse the existing registry, static figure wrapper, lab card, PlotKit, disclosures, keyboard table navigation and theme. The shared application changes add five catalog entries and remove the matching reservations. Course-specific models, media, and styles stay within their course modules. Solid, dashed and dash-dot marks, captions and status labels identify physical inputs, model results, and engineering limits. Course examples declare their own constants and distinguish the station and pontoon variants. [Visual design and test matrix](visual-design.md)

## Independent reviews

| Course | Review findings addressed |
| --- | --- |
| [Hydrostatics](reviews/hydrostatics.md) | Corrected restoring geometry and the pressure-prism drawing, stopped trim calculations at the dry or submerged end limits, and checked source links, terms and selected-point labels. The ideal righting arm remains 0.33868 m at 20° in the deeper verification box. |
| [CFD](reviews/fluid-dynamics.md) | Matched the scored finite-volume sign to its worked balance, supplied calculus and element assembly preparation, reproduced comparable and deliberately unmatched external-flow observations, and made figure keys readable at 320 CSS px. |
| [Advanced Materials](reviews/advanced-materials.md) | Added carbon-unit review coverage, cleaned up answer cues and first-use terms, clarified weak interface assumptions, separated both energy levels on log axes and redrew the tensile specimen. |
| [Photonics](reviews/photonics.md) | Corrected safety classification in the design record, supplied all displayed equation definitions, varied the scored answer positions and tested the half-power crossings and detector ceiling. |
| [Instrumentation](reviews/instrumentation.md) | Split the station uncertainty budget from the physically defined paired-probe comparison, fixed source clauses and figure labels, and reconciled the capstone’s calibration correction with its uncertainty budget. |

All five reviews are author-independent AI reviews. Human subject-matter approval remains pending for all five courses. The review records and course plans document what was checked and the conditions the simplified results depend on.

## Integrated checks

The frozen application revision is `16d04631`. All 958 Node tests passed, including the account isolation and learning-path persistence tests using disposable PostgreSQL databases. Type checking and the production build passed. Four platform browser cases and all three HTTP runtime smoke tests passed. The account tests exercised guest transfer, registered progress, account separation, and a failed session lookup. The saved-record replay preserved the 80 earlier courses, 2,191 earlier lesson IDs, 3,296 earlier bookmarks and 1,750 prior assessment definitions with their scoring keys. [Compatibility replay](../batch-06/compare-catalogs.mjs)

The production suite passed 90 focused tests in Chromium and 90 in WebKit across the five new courses. Cases used keyboard input, touch emulation, light and dark themes, 320 and 1,280 CSS px, 200% root text and reduced motion. They covered figure expansion and focus return, exact-value table access, saved progress, assessment feedback, sources, preparation links and lazy-load recovery.

The first catalog-wide Chromium run passed 1,016 cases and exposed four RF domain assertions that still expected Photonics to be a reservation. The revised fixtures check the registered card and route. The final repository-wide Chromium run passed all 1,030 cases on the integrated application. Local validation used Node 26.14.0 and Playwright 1.65.2.

The production audit ran 196 axe scans across 49 lab placements at the two widths and in both themes. It found zero remaining automated violations and zero page-level overflow. The earlier candidate caught SVG mark labels with prohibited ARIA attributes in Materials and Hydrostatics. The fixes moved the selected-value descriptions to the chart’s accessible name, with underlying numbers available in the readouts and tables. All 45 static figures stayed within the visible SVG bounds in 180 checks at those widths and themes with 200% root text. All 32 labs released their tracked plot resize observers when the lesson route closed.

The source probe reached 97 of 107 distinct lesson source targets directly. Eight returned an automated access restriction and two vendor PDFs timed out in the command-line fetch. The publisher records, public document views and copies used as alternatives are identified in the plans or reviews. The outdated offshore report address and unavailable graphene paper mirror were replaced. This check establishes link provenance and documented public access where verified.

The initial hosted Linux run reported three Instrumentation failures. The 320 CSS px optical diagram needed more clearance around its detector label, and the recovery check had begun its visibility wait before the reloaded module responded. The follow-up shortens the diagram label, retains the photodiode detail in its caption, and verifies that the retried module request succeeds before checking the control and saved completion. The local delayed-response and wide-label probes reproduced both failure patterns. On the follow-up, all 25 Instrumentation development Chromium cases passed, and the three targeted production cases passed in each of Chromium and WebKit.

Firefox did not start on the local test host during the authors’ check because its profile directory could not be located. Browser mobile cases used emulation. Physical devices and screen-reader verification remain pending.

## Computational lab performance

The local production probe opened each of the 32 labs from a fresh course overview. It took 180 input-to-paint samples at each width, from native control input through two animation frames. It confirmed a new media request on every lab route. [Lab measurement script](../batch-15/measure-labs.mjs)

| Chromium setup | Route to ready, median (range) | Input to paint, median / p95 / max |
| --- | ---: | ---: |
| 1,280 CSS px | 581 ms (321–854) | 25 / 32 / 36 ms |
| 320 CSS px, 4× CPU throttling | 408 ms (392–442) | 22 / 34 / 39 ms |

The lesson route fetched 187–512 kB of decoded JavaScript and CSS, including shared Markdown and equations where the selected lesson used them. Route timings include both browser scheduling and asset loading. The visuals recompute in response to controls with bounded fixture sizes or iteration counts. The cleanup probe verified the observer lifecycle on each registered lab route.

## Catalog loading

| Frozen build | Initial JavaScript, gzip | Time to first catalog card, median (range) | Extra Radar lab JavaScript, gzip |
| --- | ---: | ---: | ---: |
| Batch 16, 80 courses | 3,737,637 bytes | 232 ms (222–233) | 45,112 bytes |
| Batch 17, 85 courses | 3,921,633 bytes | 230 ms (229–233) | 45,118 bytes |

The same local Chromium probe took five measurements per build in fresh browser contexts. Initial transfer increased by 183,996 bytes (4.9%) because the catalog entry still includes the lesson manifests. Observed times to the first card overlap. Lab, figure and source modules load on demand. [Catalog measurement script](../batches-11-14/measure-catalog.mjs)

## Cross-course routes and retrospective

The integrated route check resolved 29 overview preparation links and 35 lesson preparation and further-study links. All overview references lead to earlier courses. Three links between Batch 17 courses are point-of-use further study.

- Hydrostatics supplies the still-water and floating-body starting point. CFD follows it with moving-fluid balances and uses the difference between an analytical reference and a measured observation to teach validation. Instrumentation follows the measurement chain behind such an observation. The peer lessons are further study links and add no prerequisite edges.
- Photonics introduces the detector and phase physics for optical measurement. Instrumentation brings the calibration, sampling and uncertainty model into the same workflow. Signal Processing, Sensing & Imaging courses extend this through radar and lidar cases.
- Advanced Materials takes candidate performance from a specimen to the manufactured enclosure, then leaves investigation methods for the reserved Materials Characterization course. The station cases keep their supplied configurations and evidence separate.

Running the five course workstreams in isolated checkouts kept the shared registry and domain tests stable until integration. Independent reviews still found issues that numeric unit tests and outer SVG bounds could not reveal. The review fixes included a geometry diagram whose stability labels reversed the lesson, an assessment whose flux sign was ambiguous, and a plot whose high- and low-energy points became visually indistinguishable. The final release records both the measured engineering result and the evidence for how a learner sees it.

## Human subject-matter review

| Course | Evidence for independent human review |
| --- | --- |
| Hydrostatics | Loading and free-surface assumptions, the sealed finite-angle model, and the loss of usefulness at dry or submerged trim limits. |
| CFD | Convergence claims, benchmark comparability, transitional pipe flow, and modelling choices for the station case. |
| Advanced Materials | Transfer from ideal and specimen-scale properties to production material decisions under stated manufacturing conditions. |
| Photonics | Virtual bench assumptions, optical safety terminology, and the limits of modelled fibre and detector performance. |
| Instrumentation | Calibration evidence, traceability, propagation and coverage, and conclusions drawn from the station and paired-probe comparisons. |
