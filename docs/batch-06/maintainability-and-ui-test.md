# Batch 6 maintainability and adversarial UI test

The two independent Codex reviews compared `eee84d3` with the Batch 5 merge, `2691f00`. The standards review used the authoring and development guides. The spec review used the imported Batch 6 preflight and the completion report.

## Standards

| Finding | Resolution |
| --- | --- |
| Adding a Linux knowledge check also chose its figure placement by concept position. | Declare each figure placement or its omission in the lesson. Attaching checks only adds assessment content. |
| Embedded units inherited their lessons from positional slices of larger groups. | Export explicit lesson lists for each unit and keep its existing assessment. |
| An Embedded compatibility check extracted stable lesson IDs from the archived research layout. | Pin the published IDs directly in the test. |
| Graphics illustrations used separate registrations for renderers and captions. | Keep the renderer, title and caption together in one entry per illustration. |
| GIS calculated minimum terrain clearance in the view. | Move it to the terrain model and check blocked, clear and endpoint-only sightlines. |
| GIS city markers implement keyboard selection alongside the native selects. | Retain direct selection on the map and the native selects. Both are labelled and covered by the existing GIS browser test. The map hit-area limitation is recorded below. |
| The completion report misstated the split rule in Graphics and the ground model in GIS. | Record the perimeter-weighted BVH and WGS84 ground-normalized area comparison. The GIS route overlays are spherical. |

## Spec

| Finding | Resolution |
| --- | --- |
| The Graphics lighting exercise asked learners to compare changes that its text readouts could not express. | Show the angular sample count at or above half peak and the ideal mirror point on the sphere. The browser check demonstrates a change from 59 to 154 samples while peak intensity stays at 0.400. |
| The report's compatibility, automated accessibility and timing evidence lacked a replay procedure. | The catalog replay now accepts baseline and candidate checkout paths. The original accessibility and timing figures remain point-in-time measurements. |
| The report's BVH description disagreed with the implementation. | Corrected with the documentation changes above. |
| Review provenance linked only to detached worker history. | Retain source hashes and add reachable integration commits and relative links. |

### Catalog replay

Run from the candidate repository with dependencies installed in both checkouts. Use `2691f00` for the historical Batch 5 replay or `eee84d3` to compare the integrated batch with the maintainability changes.

```sh
node docs/batch-06/compare-catalogs.mjs /path/to/baseline/checkout
```

The Batch 5 replay passed for 29 courses, 604 lessons, 1,013 bookmarks and 583 saved assessment records. The Batch 6 replay passed for 34 courses, 692 lessons, 1,160 bookmarks and 710 saved assessment records. Batch 6 unit membership, unit assessment IDs and figure placements matched their pre-review values.

## Adversarial UI findings

Chromium and WebKit ran at 320 × 568 with touch and at 1,440 × 900 with mouse and keyboard. The narrow run used the dark theme and the wide run used light. The text probes used the default and 200% root font settings. The catalog fixtures cover empty, single-course and 1,001-lesson catalogs. The additional development fixture adds a long glossary-backed choice, CJK and Vietnamese text, a one-character choice, a wide equation and a long source URL. The authoring schema places no length cap on the choice text.

| Severity | Input | Observed result | Proposed fix |
| --- | --- | --- | --- |
| Broken | Abort only the production Graphics projection lab JavaScript asset at either viewport width. | The entire lesson and navigation disappear in both engines. The app gives no error or retry action. Browser reload restored the lesson after removing the request block. | Contain the failed import in the lab card. Preserve the lesson text and offer recovery. Verify that retry invalidates the failed load or reloads the page. [LabCard](../../src/app/LabCard.jsx#L22) |
| Broken | Put `Konfigurationsänderungsfreigabeprotokoll` in a glossary-linked assessment choice. | At 320 px the document grows to 373 px in Chromium and 368 px in WebKit. With the root font at 200% it grows to 711 px and 706 px respectively. The overflowing word is visually cropped in the initial viewport. Both desktop engines fit. | Let the choice-text flex item shrink and wrap the glossary button's text. Preserve the separate radio and glossary actions. [Assessment styles](../../src/styles/learning.css#L31), [Glossary styles](../../src/styles/lesson.css#L328) |
| Fragile | Tap directly on the Denver marker in the map. | The target measures about 3.3 px across at 320 px and 12 px at 1,440 px. The exact tap and native selector work. A touch 8 px to the right of the mark selected a different city in Chromium mobile emulation. A desktop click at the same offset left the origin unchanged. | Use a larger independent hit area that accounts for nearby cities. Preserve both native selectors. [Projection markers](../../src/courses/gis/labs/ProjectionLab.jsx#L91) |

All 20 Batch 6 labs loaded at both viewport sizes in both engines. Slider endpoints, where present, and reset produced no page-level horizontal overflow or uncaught errors. Opening the assessment glossary term from the keyboard left its radio unchecked. Submitting the correct answer still returned 1 of 1. The standard responsive suite covers drawer focus, empty search results, wide equation scrolling, `1000` among 1,001 entries, and the large desktop breakpoint. Touch was emulated. No physical device or native screen reader was used.

Run the existing Vite development server on port 4137 and open `/browser/fixtures/?data=adversarial#course/calibration-references`. The same route accepts `data=worst`, `data=empty` and `data=single`. To reproduce the failed lab request against `npm run preview`, open `/#course/gfx/gfx-coordinate-spaces-mvp` in a fresh browser context and block `/assets/ProjectionLab-*.js`. The three adversarial findings remain open.

## Regression results

- All 326 Node tests passed. The production build passed with its existing bundler warnings.
- All 239 development Playwright tests passed in Chromium and all 239 in WebKit. The 50 Batch 6 Chromium tests against the production build passed.
- An axe-core 4.14.1 scan found zero violations in 32 production Graphics views. It covered the course overview, all four labs, reference, Sources and capstone at 320 px and 1,280 px in light and dark themes.
