# Batch 11 completion report

Advanced Engineering registers five courses. The catalog grows from **54 to 59 courses**, from **1,340 to 1,536 lessons**, and from **1,200 to 1,282 scored assessments**. The 11 reservations for Batches 12–14 would bring the registered total to 70. Review dispositions are recorded below. Human subject-matter approval remains pending for all five.

| Course and plan | Groups | Units | Lessons | Figure placements | Labs | Scored assessments | Scored questions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Computer Architecture](../computer-architecture-course-plan.md) | 5 | 10 | 41 | 11 | 9 | 19 | 62 |
| [Programming Languages & Compiler Engineering](../programming-languages-compiler-engineering-course-plan.md) | 3 | 10 | 43 | 9 | 9 | 19 | 42 |
| [Antenna & Microwave Engineering](../antenna-microwave-engineering-course-plan.md) | 3 | 9 | 45 | 13 | 8 | 11 | 32 |
| [Mechanical Engineering & Materials Science](../mechanical-engineering-materials-science-course-plan.md) | 3 | 10 | 47 | 14 | 7 | 24 | 39 |
| [Digital Image & Signal Compression](../digital-image-signal-compression-course-plan.md) | 3 | 4 | 20 | 61 | 14 | 9 | 19 |
| **Batch total** | **17** | **43** | **196** | **108** | **47** | **82** | **194** |

The assessments include 43 unit reviews, 34 knowledge checks and five capstones. There are 364 glossary entries and 74 lesson routes with labs. Course overviews link to 18 optional preparation lessons. Each unit opens with an explanation-only lesson before guided practice.

## Coverage and sources

| Course | Coverage and capstone | Deferred depth | Independent curriculum sources |
| --- | --- | --- | --- |
| Computer Architecture | Trace RV32I logic, instruction encoding and execution, then compare pipelines, prediction, memory, coherence, vector and accelerator performance. The capstone compares machine choices under measured throughput, power and thermal constraints. | Circuit-level logic design, multicycle control and microcode design, full floating-point units and kernel policy. | Berkeley CS 61C, MIT 6.004 and MIT 6.823. The RISC-V ISA and ABI documents support the instruction, register and address translation models. |
| Compilers | Follow Calx from tokens, grammars and type checks through an interpreter, SSA, optimization, allocation and executable bytecode or WebAssembly. Extend the language and submit reproducible traces. | Production native code emission for arbitrary learner programs. The LLVM view identifies the remaining trap and calling-convention work. | Stanford CS143 and MIT 6.035, supported by Cornell's compiler projects, LLVM documentation and the WebAssembly specification. |
| Antenna and microwave | Interpret patterns, polarization, gain, guided modes, matching, two-port networks, passive components and calibration. The capstone tests a receiver design for a radio telescope. | Full cavity and multisection synthesis, advanced filter transformations, and equipment-specific electromagnetic validation. | University of Arizona ECE 484, IIT Palakkad EE3507 and Ellingson's open textbook. Public IEEE metadata anchors terminology, and IIT Madras lecture notes support the polarization convention. |
| Mechanical and materials | Follow loads through statics, beams, elasticity, plasticity and failure. Relate microstructure and manufacturing to properties, then screen a structure with finite elements and test evidence. | Operational certification, production inspection schedules and detailed nonlinear or component-level analysis. | MIT 2.001 and IIT Madras NPTEL 113106032. The course plan records how textbook and public standards sources support the material data and examples. |
| Compression | Compare exact codes, transforms, quantization, image, audio, video, data and point-cloud formats. The capstone uses a separate limit for measurement fidelity alongside a stored-rate constraint. | Full codec conformance, advanced entropy-coder implementations, neural codecs and field-calibrated scientific tolerances. | Stanford EE398A and Brandeis data-compression lessons. ITU-T, CCSDS and original metric papers support the format and measurement sections. |

The linked plans document verified sources, coverage at lesson level, prerequisite sequencing, assumptions and the limits of each model. Examples use original synthetic fixtures or public educational references. The course plans distinguish checked public material from references available only through publisher metadata.

## Provider assignments and design

Codex/Sol coordinated integration and authored compression. Gemini 4 Neon (High) produced the primary visual and lab specification. Claude started architecture, compilers, antenna and mechanics in isolated worktrees. Claude reached its usage limit, so four isolated Codex workstreams completed the inherited material using Gemini's saved specifications. Gemini reviewed compression and began the four other reviews before its quota interrupted them. The independent review handoffs preserve Gemini's calculations and model findings for separate Codex reviewers. The integration lead registered the courses, assigned preparation links and owns the release checks. [Visual design](visual-design.md) · [Handoff and model checks](verification.md#provider-handoff-and-inherited-model-checks)

The course-owned lab modules reuse Fieldbook's figure, plot, control, theme and assessment components. The processor trace advances by indexed cycle, and Calx presents labelled token spans, control flow and VM state. The antenna labs pair plots with reference-plane and sign conventions. The mechanics labs expose shear, moment and deflection separately. The compression lab places the original, reconstruction and error alongside a scanline and operating-point table. Controls expose numeric values and deterministic reset, and the labs can run with reduced motion. Design adaptations and theoretical assumptions live in the individual plans.

## Review and validation

Gemini 4 Carbon (High) independently checked compression and surfaced issues in math rendering, lesson checks, transform feedback, error plots, coding baselines, figures and reference links. The integration fixes preserve the course's deterministic numerical witnesses and add regression evidence. [Compression review and disposition](reviews/digital-image-signal-compression.md)

The compiler review was completed in a separate Codex session after Gemini 4 Carbon reached its quota. The completion reproduced 29,984 differential comparisons with agreement and 32 bounded VM stops. All 37 sampled LLVM listings compiled in Clang. The integration changes correct loop classification, graph routing, the concrete parse tree, capstone setup and assessment cues. [Compiler review and disposition](reviews/programming-languages-compiler-engineering.md)

Computer Architecture now shows separate datapath routes and names the supplying register in the forwarding trace. The revised assessment specifies the adjacent load and add. The capstone uses candidate measurements and records the preset lab examples separately. The repaired reference legends and Sources navigation passed narrow-screen browser checks. [Computer Architecture review and disposition](reviews/computer-architecture.md#implementation-disposition)

Mechanical Engineering & Materials Science now plots finite fatigue lives at their actual positions and identifies fit bounds and the elastic screening limit. The tensile state names the offset-proof comparison, the corrected figures show phase boundaries and physical support conditions, and the tapered-bar example assembles the equations and compares stresses at matching locations. [Mechanics review and disposition](reviews/mechanical-engineering-materials-science.md#implementation-disposition)

Antenna & Microwave Engineering now separates the short electric current-element result from other small-source directivities, uses the sum and difference of fixed magnitudes for the leakage bound, and makes the range and VNA assumptions explicit. The arrays lab follows the intended beam when aliases tie it. The simulation lesson explains why a necessary passivity bound cannot certify the full network. Four revised assessments retain their IDs and use revision 2 so scores made against the earlier draft are not counted toward readiness. The published 54-course baseline is unaffected. [Antenna review and disposition](reviews/antenna-microwave-engineering.md#implementation-disposition)

| Check | Integrated result |
| --- | --- |
| Node with fresh, dedicated PostgreSQL databases | 699 passed on the final candidate, with no skips. |
| Type checking | Passed. |
| Production build | Passed. Vite reports its existing large-entry warning. |
| Final five-course production browser matrix | 174 passed, with 87 each in Chromium and WebKit. |
| Final Chromium catalog and Sensors & Aerospace navigation | 60 passed. |
| Full browser matrix before review corrections | Chromium 625 of 625. WebKit 616 of 625, with eight reproduced baseline failures and one development-server reload. The reload case passed on retry. |
| Automated accessibility | 152 final axe-core scans across 38 labs at 320 px and 1,280 px in both themes. Five partial-obscuration flags came from a sticky header at the scan's scroll position. Targeted rechecks verified the flagged controls with the buttons in view. |
| Compatibility replay against the frozen 54-course checkout | 2,116 old bookmarks and 1,200 saved assessments resolve to the same records. |
| PostgreSQL-backed Chromium platform suite | Four passed, covering account isolation, guest progress transfer, curator updates and failed-service recovery. |
| Local Node HTTP and public and private Worker runtime smoke | All three passed. |

### Maintainability review

Registration adds five manifests and keeps cross-course preparation in the existing catalog map. Model code, media, lab controls and independent numerical tests stay with each course. Figure, lab, reference and source renderers retain lazy imports. The registration tests walk all new lesson, page and assessment routes, check the ordering of prerequisites, validate links in lesson prose and check for cycles through overview preparation.

### Desktop acceptance

Production Chromium and WebKit exercised the media and reference routes at 1,280 px in both themes, plus overview preparation, search, scoring and completion. Keyboard and pointer checks followed store and load instructions through the datapath, changed the optimization pipeline, read antenna calibration outputs and compared beam and compression traces.

### Mobile acceptance

The same engines exercised 320 px layouts and emulated Pixel 7 and iPhone 13 touch. The tests verify that headings, plots, tables, reset controls and numerical readouts stay reachable, including on routes with both a figure and a lab.

### Adversarial UI testing

Both engines exercised 200% root text, reduced motion, light and dark modes, keyboard slider limits and table disclosures. Dedicated cases include faulty Calx input, true pattern nulls and waveguide cutoff, processor dependency stalls, deformation limits and compression criteria with different fidelity thresholds. A Communications Engineering WebKit test lost its execution context when the development server reloaded the roadmap. The same case passed on the unchanged server in a focused rerun.

For the five accessibility scan flags, the focused rechecks brought the flagged reset and datapath step buttons into view. Each tested button was 44 px high and at least 89 px wide. Hit testing covered nine points across each button, and enabled targets passed Playwright's pointer actionability check. The repeated target-size rule reported no violations at those positions.

The eight frozen-baseline WebKit failures reproduced in the expanded checkout. They affect signed-in feedback, guest merge focus, five curator flows and selection of a radio label beside a long equation at 320 px. [Frozen baseline](../batches-11-14/preflight.md#validation-setup)

### Catalog performance

The production entry grew from 7,747.51 to 8,628.07 kB minified and from 2,611.59 to 2,911.55 kB gzip according to Vite. The initial catalog request group transferred 2,967,220 compressed JavaScript bytes versus 2,669,978 at baseline, an increase of 11.1%. Opening the existing Radar pulse lab subsequently added 44,705 bytes versus 44,663. The loopback probe used five fresh local Chromium contexts for each build and observed median first-card readiness at 240 ms versus 216 ms, with ranges of 232–253 ms and 206–233 ms. Other browser suites were running on the same host, so the transfer figures establish the entry cost more reliably than the timings. [Probe and baseline](../batches-11-14/preflight.md#validation-setup)

## Human subject-matter review

An expert pass remains open for CPU timing and memory-order examples, Calx semantics and executable examples, RF polarization and instrument calibration, mechanical load and failure assumptions, and compression quality thresholds. All examples are classroom models. Field instrument use, structural certification, and scientific archival policy each need evidence from the intended application. Physical-device and screen-reader checks remain separate from the automated emulation evidence.

## Optional cross-course sequences

- Take Electrical Engineering into Computer Architecture, then follow the hardware/software boundary into Linux, Embedded Systems, Concurrency, HPC or Software Performance Engineering.
- Pair Algorithms with Compiler Engineering, then compare Calx execution traces with register and memory behavior in Computer Architecture.
- Take DSP and RF into Communications and Antenna & Microwave Engineering, using the same received-power ledger to compare pattern, matching and calibration losses.
- Combine Computer Vision, DSP and Compression to compare visual artifacts with signal or measurement error. GIS and HPC supply questions about point geometry, partial access and scientific formats.
- Take Physics and Numerical Methods into Mechanical Engineering & Materials Science, then use VV&A to choose an independent structural test or convergence criterion.

## Retrospective

Course-local ownership meant the four provider handoffs could preserve authored files and test models while the integration work continued. A persistent visual specification reduced the number of design decisions that had to be repeated. The first compression review showed that a lab needs to expose the quantity a learner is asked to submit. Course reviews now check that alignment from the lesson prompt through the control and its textual readout. The fresh PostgreSQL databases prevent leftover identities from turning a prior validation run into a failure on the next one. The frozen target also makes it possible to label browser and payload differences independently of changes to the baseline.
