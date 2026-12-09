# Batch 11 verification register

The [expansion preflight](../batches-11-14/preflight.md) records the frozen target, database setup and append-only compatibility check. The [visual design](visual-design.md) records Gemini's primary recommendations, the accessibility contract and source-verification states. Each course plan is the source of truth for the curriculum map and assumptions implemented in the course.

## Compression reference checks

| Fixture | Independent check | Result |
| --- | --- | --- |
| Four symbols, eight repetitions apiece | Fixed table lengths 1, 2, 3 and 3 bits. Four run pairs cost 16 bits each. | Prefix payload 72 bits, runs 64 bits, raw 256 bits. The model excludes table transfer for the shared prefix table. |
| Haar [6, 2] | Square `(6 + 2)/√2` and `(6 − 2)/√2` separately. | Coarse energy 32 and detail energy 8, total 40. Both coefficients reproduce the input. |
| Flat image at 128 | Level shift makes all 1,024 coefficients zero. Five runs are required when a record can describe no more than 255 zeros. | Four header bytes and ten run bytes. The decoder recovers all 1,024 samples exactly. |
| Synthetic point source | Sum background-subtracted codes within a three-pixel radius around column 15, row 16. Use the same fixed background in both sums. | Cosine blocks at step 20 use 0.4453 bits/pixel. Global PSNR is 46.17 dB, and the aperture sum falls from 158 to 115 level-pixels (−27.2%). |
| One-dimensional shifted block | Directly subtract equal five-sample windows at the correct displacement. | All nine shifts from −4 to +4 produce zero matching error for the clean example. Occluding the middle sample leaves nonzero residual. |
| Temperature alarm at 21.6 °C | List original and rounded values under the threshold. At 21.5 °C, rounding to 22 °C changes the decision. The same happens at a later sample. | A 0.1 °C quantiser preserves the fixture. A 1 °C quantiser changes two flags and reaches the 0.5 °C rounding bound. |

The tests re-decode 72 complete image streams, check both endpoints of motion search, apply the coefficient energy identity across different signals, and test truncated or malformed image data. The default and extreme settings stay deterministic. Compression's image lab combines Gemini's original/reconstruction/error hierarchy, scanline and operating-point plot in one view. The measurement lab uses a threshold and a finite difference. Both record equivalent numerical values using expandable tables.

An independent Python implementation used a direct two-dimensional cosine projection rather than the separable JavaScript routine. It reproduced the aperture sums and the mean squared error of 1.5693359375 after specifying a common final tie policy. Before that correction, binary rounding near half-grey-level boundaries produced different global mean squared errors even though the aperture sum agreed. The model now treats a computed value within 1e-10 of a half level as an exact tie.

The first registered course passed 624 PostgreSQL-backed Node cases with fresh fixture databases, type checking, and the production build. It passed 14 production checks per browser in Chromium and WebKit, covering responsive lessons, keyboard interaction, touch reset, the aperture witness and scoped scoring. The Chromium landing and Sensors & Aerospace regression run passed all 54 checks. The optional bundled Firefox attempt failed during browser startup because its headless profile was unavailable. No Firefox learner flow ran.

## Independent compression review

Gemini 4 Carbon (High) independently reviewed the course. See the [findings and integration disposition](reviews/digital-image-signal-compression.md) for the equation, assessment, lab, figure and source corrections. The release candidate retains the numerical witnesses above. The frozen-catalog replay still resolves all 2,116 original bookmarks and all 1,200 saved assessment records.

- **Maintainability review.** The fixes remain inside the compression course and its tests. Lab views reuse the shared plotting controls, and the marker and aperture calculation use the same coordinates. The sources panel keeps the course bibliography and omits the internal design link. Existing route and assessment identifiers are preserved.
- **Desktop acceptance.** The production Chromium and WebKit runs tested 1,280 px layouts in both themes, including keyboard-operated lesson navigation, reference equation legends, transform changes and assessment scoring.
- **Mobile acceptance.** The production runs covered 320 px in both themes and reset using emulated Pixel 7 and iPhone 13 touch input. The scanline, byte counts and maximum error are available through labelled controls and tables.
- **Adversarial UI testing.** Both engines exercised the lab limits with Home and End, opened data disclosures at 200% text, and checked page width and numerical readouts. The Node suite also checks malformed image payloads and exact round trips.

For this disposition, 624 PostgreSQL-backed Node tests, type checking, the production build, and 32 production browser checks passed. The browser checks split evenly between Chromium and WebKit.

## Provider handoff and inherited model checks

Claude's usage limit stopped all four remaining Batch 11 workstreams after the first implementations were written. Each course moved to a separate Codex worktree with the existing course-owned files. Gemini's saved visual design remains the common reference. The original worktrees were preserved for comparison.

The following checks apply to the inherited model files. Final checks use the integrated course manifests and views.

| Course | Independent integration check | Result |
| --- | --- | --- |
| Computer Architecture | Six RV32I instruction words, a direct-mapped address collision with a two-way control, and one ideal five-stage timeline | The six words match their expected encodings. The direct-mapped trace records two compulsory and two conflict misses. The two-way control records two compulsory misses and two hits. The five independent instructions complete in nine cycles. |
| Programming Languages & Compiler Engineering | 59 preset inputs and 102 independently calculated arithmetic, loop-carried assignment, print-order and short-circuit cases | Interpreter, IR, SSA, optimized SSA, out-of-SSA IR, bytecode, optimized bytecode and the simulated machine agree. The four invalid presets produce front-end diagnostics. |
| Antenna & Microwave Engineering | Empty WR-90 guide and circular-to-linear polarization witnesses | At 10 GHz the fundamental cutoff is 6.5571 GHz and guide wavelength is 39.707 mm. The normalized phase and group velocities multiply to one. The circular-to-linear power transfer is one-half. The inherited vertical receiver trace drew horizontally and the exact-cutoff label conflated cutoff with below-cutoff attenuation. Both findings went to the implementation workstream. |
| Mechanical Engineering & Materials Science | Four analytical beam witnesses and 18 constant or tapered bar solutions | A 4 m beam at 10 kN and 1.6 MN·m² rigidity gives 8.333 and 5.208 mm for simple supports and 133.333 and 50.000 mm for cantilevers with point and uniform loading respectively. The tapered-bar series solution agrees with the assembled stiffness solve. |

## Compiler course integration

Programming Languages & Compiler Engineering is registered in the software domain. The catalog resolves its graph-representation refresher through the shared prerequisite mapping. The course contains 43 lessons in 10 units, nine figure placements, nine labs used across 24 lessons, and 42 scored questions across 19 assessments. The [course plan](../programming-languages-compiler-engineering-course-plan.md) links both curriculum maps and identifies the Calx target limitations. Gemini's independent review is underway.

The integration checkout has 56 registered courses. All 661 PostgreSQL-backed Node tests passed with dedicated databases, and type checking and the production build passed. The combined compression and compiler production run passed 64 browser checks in Chromium and WebKit, including 320 px and 1,280 px layouts, both themes, 200% text, keyboard and touch, and handling of invalid Calx source. The compatibility replay preserved 2,116 bookmarks and 1,200 saved records from the 54-course baseline.

A catalog probe at 56 courses transferred 2,754,427 compressed JavaScript bytes on initial load, up from 2,669,978 in the same baseline run. The subsequent Radar lab navigation added 44,666 bytes versus 44,663 at baseline. Median first-card time was 184 ms versus 196 ms over five fresh local contexts per build. The local timing observations overlap and do not establish a speed change. All 16 compiler Chromium checks also passed with the repository's default test timeout.
