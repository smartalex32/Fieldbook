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
