# Applied Mathematics visual review

> This records the first pass, merged in [#113](https://github.com/smartalex32/Fieldbook/pull/113). The full rebuild in [#150](https://github.com/smartalex32/Fieldbook/pull/150) replaced many of these drawings and labs. See the [current counts](visual-refresh.md#where-things-stand).

The [design language](visualization-design-language.md) and the [Physics and Cloud review](physics-cloud-visual-review.md) set the reference for this pass. The seven courses have 167 lessons. Of those, 71 use one of 41 labs, 49 include static illustrations and 13 have both. Check each of the 107 distinct routes because the question, defaults and available space can vary even when the lab code is shared. The engineering functions lesson includes two drawings.

## Baseline and design decisions

At 1280 px in light mode the existing plots fit, but the controls often push the evidence out of view. At 375 px in dark mode 16 lessons contain SVG labels below 8.5 rendered pixels. Four engineering mathematics lessons clip vertical axis titles. Put the mathematical object or data first, use horizontal units and place directly labelled comparisons beside it where helpful. On phones, stack the comparison below the main view and keep long names and exact values in the key or table. Preserve the original prompts, scales where meaningful, controls and reset defaults.

| Course | Question and action | Evidence and limits |
| --- | --- | --- |
| [Engineering mathematics](applied-engineering-mathematics-course-plan.md) | What produces the trace? Move two 2 mm vibrations from 60° to 180° apart. Compare a capped outlet with a linear one at 0.65 m³/s. | Link the vector sum to displacement at one instant. At cancellation the sum has no phase. Show stored depth and discharge separately. For calibration show signed residuals against the fit, distinct from deviations from ideal. |
| [Statistics](probability-statistics-data-analysis-course-plan.md) | Which population is the denominator? Raise faults from 2% to 20%. Increase the sample from 10 to 40 at fixed probability. | Separate expected counts from the fraction among alerts. Show discrete probability mass and the halving of standard error. Compare the extra observation’s offset and its residual after refitting. |
| [Numerical methods](numerical-methods-course-plan.md) | What supports a claim of convergence? Increase bisection from two to five updates, then compare stable refinement with a large time step. | Keep bounds distinct from errors. Mark the selected iterate, sample or step. Explain the display floor, instability and differences between residual and forward error. |
| [Optimisation](optimization-operations-research-course-plan.md) | What limits the decision? Change inspection value from 3 to 4, or raise the minimum from 5 to 6. | Distinguish a whole optimal edge, a feasible line and an empty set. Identify incomplete searches and local stopping conditions. |
| [Coordinates](coordinate-systems-transformations-course-plan.md) | Which frame changes? Rotate the body from 0° to 90° with a fixed sensor reading. | Show the frame chain and the moving endpoint. Distinguish camera movement from a physical rotation and undefined angles from measured zeros. |
| [Computational geometry](computational-geometry-course-plan.md) | Which geometric test changes at contact? Move a query from a hole through its boundary. Move the fourth site to make a square. | Draw the tested boundary and the decision together. Mark ties, degenerate cases and differences between sampled and analytic geometry. |
| [Networks](graph-theory-network-science-course-plan.md) | What changes the result? Lower the capacity into T and change the cut. Remove all bridges or reduce mean degree to zero. | Connect edge, vertex and process state to the numerical certificate or series. Distinguish unreachable pairs from zero distance and one seeded run from a population claim. |

## Review examples

Gemini reviewed rendered samples from all seven courses before implementation. Its main requests were to lead with the diagram, preserve the scale of geometric shapes, pair views selectively and move long labels away from crowded marks. Claude reviewed the mathematics and the lesson prompts. Its main requests were to show what supports a result, keep off-scale values explicit, distinguish a bound from an observed error and show when a result is undefined.

Use these examples to repeat the checks. Each route starts at `#course/<course-id>/<lesson-id>`. The linked course plans give the course IDs. The [browser tests](../browser/applied-mathematics-visuals.spec.js) derive the complete route list from the live catalogue and check the text against the SVG frame and the other labels.

| Lesson ID | Action | What to look for |
| --- | --- | --- |
| `phasors-and-phase` | Step the clock, then set phase to 180°. | The cursor and vector projection move together. The sum vanishes and its phase is undefined. Playback reset keeps the phase setting. |
| `choosing-a-model` | At 0.50 m²/s, raise inflow to 0.65 m³/s. | The cap takes effect at 157.7 s. At 300 s the capped outlet reaches 1.156 m and 0.400 m³/s, leaving 0.044 m to the depth limit. The linear outlet reaches 0.527 m³/s. |
| `conditional-probability` | Raise prevalence from 2% to 20%, then try 0% and 100%. | Initially 180 of 670 alerts indicate faults. At 20% it is 1,800 of 2,200. At the endpoints the fraction is 0 or 1. |
| `regression-diagnostics` | Move the added load from 3 N to 10 N at +5 mV. | Leverage rises from 16.7% to 83.6%. The residual falls from 4.17 to 0.82 mV even as the slope changes more. |
| `direct-linear-solvers` | Set coupling to 1. | The two rows coincide. The residual is zero while the relative forward error is 0.5. |
| `stiffness-and-stability` | Set the decay rate to 6 per second with eight steps. | The forward Euler factor is −2 and RK4 gives 1.375. Both magnitudes exceed one. Backward Euler still decays. |
| `pareto-tradeoffs` | Change the rule from a weight of 0.5 to an emissions cap of 6, then 0. | A and C tie under weighting. The cap selects B, then excludes every option. |
| `cartesian-and-polar` | Take the radius to zero and change azimuth. | The point stays at the origin. Both inverse azimuth and compass bearing are undefined. |
| `delaunay-triangulations` | Move D to 2 m, then one step higher. | Both diagonals are admissible at the square, with two triangles in the chosen mesh. The tie breaks above it. |
| `spectral-partitioning` | Select the three clusters. | The B2 label stays within the frame. The caption distinguishes the partition from the eigenvalue evidence. |
| `epidemic-spreading` | Step, play and change process. | The vertex states and trace use the same step. Changing process stops playback and returns to the initial step. |

## Integrated review

### Maintainability review

The catalogue is the inventory. Counts below include every use of a lab, including different starting states. The diagrams use the existing illustration and lab entry points. No course or lesson IDs, progress keys, assessment definitions, routes or registration data changed. Each course still owns its models and loads its labs on demand. The files shared with other domains are the design guide and a browser-test helper.

| Course | Distinct labs | Lab lessons | Illustrated lessons | Distinct routes | Labs used more than once |
| --- | ---: | ---: | ---: | ---: | --- |
| Engineering mathematics | 3 | 4 | 7 | 11 | Storage pulse ×2 |
| Statistics | 3 | 3 | 5 | 8 | None |
| Numerical methods | 6 | 10 | 4 | 12 | Roots, linear systems, decay and diffusion ×2 each |
| Optimisation | 4 | 7 | 4 | 11 | Feasible region ×3, objective search ×2 |
| Coordinates | 7 | 9 | 5 | 13 | Earth frames ×3 |
| Computational geometry | 10 | 13 | 12 | 22 | Proximity, mesh and field ×2 each |
| Networks | 8 | 25 | 12 | 30 | Explorer ×7, processes ×5, random graphs ×4, flow, spectral, centrality and community ×2 each |
| **Total** | **41** | **71** | **49** | **107** | |

- Model tests now cover each course. The same outlet crossing time drives the basin annotation and the routed flow. The decay plot and its readouts share one set of amplification factors. The rod model supplies both the analytic curve and the grid samples, including the short wave in the large-step experiment.
- The [label check](../browser/fixtures/label-problems.js) is shared with the Physics and Cloud tests. It measures rendered SVG text, clipping and overlap after scaling. The optimisation plots reserve room for higher-priority annotations first. The legends and readouts remain available when space runs out.

### Desktop acceptance

- Used Chromium 159 at 1280 px in light and dark themes. Checked the 107 routes for load and console errors, page overflow, clipped and overlapping labels, tiny type and invalid readouts. All passed. Inspected rendered examples from every course.
- Used pointer and keyboard input, including Home, End and arrow keys. At 200% root text size in each theme, changed a control and reset all 71 lab placements, exercised playback in 13 placements and zoomed one diagram per course. All passed.
- Opened all 50 diagrams by keyboard in light mode, zoomed, panned with End and Home, closed with Escape and checked that focus returned to the trigger. The quadrature test also checks that the original and expanded hatch patterns have different IDs.

### Mobile acceptance

- Used Chromium touch emulation at 375 and 320 px in both themes with reduced motion. The same 107 routes passed at each size and theme. Across the three widths and two themes this covers 642 rendered route checks. No labels fell below the 8.5 px regression threshold.
- At 200% root text size, tapped sliders or changed a selection and reset all 71 lab placements at both widths in both themes. Tested playback where enabled and zoomed one diagram per course. At 320 px in dark mode, opened and zoomed all 50 diagrams by touch, closed each and checked focus return. All passed. This was browser emulation, without physical phone testing.

### Adversarial UI testing

- At 320 px dark and 1280 px light, exercised slider endpoints, selectors, checkboxes and segmented controls across the 71 lab placements. Checked 491 changes per width. Also sampled 382 intermediate and endpoint settings per width across the ten numerical methods and optimisation labs at 320, 375 and 1280 px. Rechecked the affected courses after fixing labels on the linear system, constraints and descent path.
- Checked exact cancellation, no faults and all faults, zero radius, coincident equations, growth beyond the plot range, competing optima, empty feasible regions, a four-site tie and disconnected graphs. The regression tests cover the difference between zero and an undefined result, the case where Forward Euler alternates without decay, and the moving labels that previously collided with other marks.

### Independent review

Gemini reviewed 30 rendered examples across the seven courses, including phone and desktop layouts in light and dark themes. Claude reviewed the teaching claims, model boundaries, imports, interaction code and regression tests. Both explicitly approved the integrated pass, including all Codex implementations. Neither reported a blocker.

Follow-up polish moved the RK4 label inside the axis, strengthened the stability marker and branch labels, reserved space around optimal vertices, and labelled phasor projections with their sample time. A separate check of the smallest binary64 step showed that only the positive sample rounds to the central reading. The lab now distinguishes that case from all three samples coinciding. The sample diagram reads the rounded values from the same calculation as the derivative.

### Validation results

- Type checking, the Vite production build and whitespace checks passed. The Node suite passed 1,014 tests with no skips using three isolated PostgreSQL 17 databases.
- Playwright covered all 1,181 tests in batches. The first batch passed 1,130 of 1,158 while integration was in progress. All 28 failures passed on a fresh server with three workers. A separate run passed 31 checks covering the remaining numerical methods and optimisation tests and the expanded Applied Mathematics spec, with eight tests in common with the first batch.
- The route checks used Chromium 159 with emulated touch on phones. Other browser engines were outside this run. The [Applied Mathematics spec](../browser/applied-mathematics-visuals.spec.js) runs with `npm run test:browser -- browser/applied-mathematics-visuals.spec.js`.
- After review polish, repeated the build, typecheck, database-backed Node suite and 36 focused browser tests. Rechecked the 34 visual routes in engineering mathematics, numerical methods and optimisation in all six layouts, including 200% text interactions for their 21 lab placements. The 110 control changes per width and the 382 sampled slider settings per width passed again. The control checks used 320 and 1280 px, and the slider checks also used 375 px.
