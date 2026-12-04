# Batch 7 maintainability and adversarial UI review

Two independent Codex reviewers inspected `a95b4ef...cbf2472`. The standards review followed the registry through the five course manifests, content folders, lazy media and models. The spec review checked the registered catalog, course plans, learner flows and evidence in the completion report. The catalog totals and lesson coverage matched the report. Course-specific calculations and media fit their existing course folders.

## Standards

| Finding | Disposition |
| --- | --- |
| Compact tick selection removed the 1× cutoff or resonance from the electrical frequency sweep. | Both modes supply compact tick values that include 1. The regression checks the tick in both modes. |
| Robotics route labels repeated the grid key format, cell size, and speed and acceleration limits. | The lab reads the grid key and fixture constants from the route model. |
| RLC models used the same frequency terminology for radians per second and hertz. FIFO inputs left units and boundaries implicit. | The electrical model names the two quantities and the queue model documents its time units, capacity, and empty-input behavior. |
| Course-local `scored` helpers take their lesson and assessment IDs in different orders. | The helpers and callers stay within their respective course modules. Use named fields if a later change needs to share that contract. |

## Spec and UI

Chromium and WebKit exercised all 21 production labs at 320 × 568 with touch emulation, dark theme and a 200% root font, plus 1,440 × 900 with keyboard input and light theme. The probe exercised slider endpoints, alternate select values, checkboxes, reset, numerical readouts and page overflow. The development fixture covered long unbroken and multilingual text, a one-character choice, a wide equation, a long reference label, and empty, single-course and 1,001-lesson catalogs. Touch and text scaling were emulated.

The 84 lab runs stayed within the viewport and restored the initial slider values after reset. The labels and readouts showed no unexpected missing or nonfinite values. The glossary control kept the radio unchecked, and answering the stress fixture still scored 1 of 1 in all four configurations. The empty, one-course and large-curriculum states also stayed within the viewport.

| Input | Observed result | Disposition |
| --- | --- | --- |
| Resize the queue plot from 550 to 551 px. | Projected axis title size dropped from 21.23 to 8.74 CSS px. The compact y title's bounds also crossed the SVG edge. | Select the layout by chart width, give the y title a wider gutter, and check both titles and the chart frame at five viewport widths. |
| Tap the loaded divider, queue or cache checkbox label at 320 px. | The label targets measured 20–22 CSS px high. | Labels now offer a 44 px minimum height. The browser test taps each label and verifies its checkbox changes. |
| Open Software Performance Sources. | Its validation section still said integration review was pending. | Record the completed review and browser validation. Human subject-matter approval and the Linux profiling run remain pending. |
| Abort `**/assets/CircuitsLab-*.js` on a cold load of the Electrical Ohm's law lesson. | The rejected import clears the lesson. Loading the route after lifting the request block restores it. | This shared behavior was [already recorded in Batch 6](../batch-06/maintainability-and-ui-test.md#adversarial-ui-findings). Recovery still requires a reload. A lab-scoped recovery state remains open. |

To reproduce the text and catalog cases, run the dev server and open `/browser/fixtures/?data=adversarial#course/calibration-references`. Switch `data` to `empty`, `single`, or `worst` for the catalog cases. To reproduce the failed import, build and preview the site, intercept the chunk above in a fresh browser context, and open `/#course/electrical-engineering-fundamentals/current-resistance-power`. Remove the interception and reload to verify recovery.

The [development guide](../development.md#review-course-additions-before-opening-a-pull-request) now requires a pre-PR pass for readability, code quality, file ownership, documentation, compatibility and adversarial UI behavior. The [Batch 7 browser tests](../../browser/batch-7-courses.spec.js) cover the chart and touch regressions.

## Validation

- All 418 Node tests with PostgreSQL, type checking, the build, all four platform browser checks, and Node and Worker runtime smoke passed. The compatibility replay preserved 34 prior course IDs, 692 lesson IDs, 1,160 bookmarks, and 710 assessment records.
- The full Chromium regression passed all 308 checks. All 43 scoped Chromium checks passed against the production build. Axe-core 4.14.1 found zero violations across 164 production views of the overviews, references, expanded Sources, capstones and lab routes in both themes at 320 and 1,280 px.
- All 50 scoped WebKit tests passed. The scope covered Batch 7, the Robotics lab checks, and the shared responsive tests. A supplementary Firefox chart run could not start the local headless browser because Firefox could not find its temporary profile folder.
