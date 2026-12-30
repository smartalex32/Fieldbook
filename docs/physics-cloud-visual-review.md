# Physics and cloud lab and illustration review

> This records the first pass, merged in [#112](https://github.com/smartalex32/Fieldbook/pull/112). The full rebuild in [#149](https://github.com/smartalex32/Fieldbook/pull/149) replaced many of these drawings and labs. See the [current counts](visual-refresh.md#where-things-stand).

The design reference is the Space Systems course set, including the paired orbit and ground track views and the spacecraft engineering diagrams. The lesson plans, model assumptions, controls, defaults, and published IDs remain the contract for this pass.

## Visual direction

- Put the phenomenon or system first. Show the apparatus, path, or sequence that produces the readout. Draw it from the same model state as the chart. Where motion explains a process, let learners pause, step, and reset it. Provide a useful still view.
- Use the [shared lab controls](../src/components/lab/LabBench.jsx) and [plot components](../src/components/lab/PlotKit.jsx). Pair complementary views when each answers a different question. Keep the quantity, unit, and decision or limiting case close to the plot.
- Use the [figure primitives](../src/components/lab/FigureKit.jsx) for legible, expandable technical drawings. Label the important physical features or paths directly. Use patterns, arrowheads, and words alongside color. Keep explanations in plain English and identify schematic scales.
- On phones, stack complementary views, fit axes to available space, and move long annotations into visible keys. Check narrow layouts and both themes with the actual fonts and with enlarged text.

## Course brief from Gemini’s design review

The original cloud labs often ended with a number or a list. Several physics labs plotted a curve without showing what produced it. Use the following examples where the existing model supports them. Keep precise tables, keyboard controls and analytical limits intact.

| Course plan | Design priorities |
| --- | --- |
| [Physics](physics-for-engineers-course-plan.md) | Show the forces on the body, projectile velocity, and spring motion alongside the graphs. Connect a pipe or piston to its pressure and work. |
| [Electrical](electrical-engineering-fundamentals-course-plan.md) | Label circuit nodes and current direction. Connect phasor rotation to the waveform and mark cutoffs on response plots. |
| [Mechanical](mechanical-engineering-materials-science-course-plan.md) | Pair the rotated stress element with Mohr’s circle. Align beam loads and bending, distinguish crack and fatigue regimes, and explain material selection slopes. |
| [Fluid dynamics](fluid-dynamics-computational-fluid-dynamics-course-plan.md) | Show flow around a cylinder, velocities across a pipe and boundary layer growth. Keep the numerical stability limit visible while advancing transport. |
| [Hydrostatics](hydrostatics-buoyancy-floating-structures-course-plan.md) | Retain the pressure and hull diagrams. Link heel and righting arm to the curve, with clear dimensions and stability state. |
| [Advanced materials](advanced-materials-nanotechnology-course-plan.md) | Pair the data with the lattice, subdivided cube, confined wave or fibre cross-section. |
| [Characterization](materials-characterization-failure-analysis-course-plan.md) | Relate detector depth, diffraction angles and ultrasonic echoes to specimen and instrument geometry. |
| [Containers](containerization-course-plan.md) | Distinguish cached and transferred layers. Show node fit and rollout limits. Draw filesystem layers, isolation boundaries and routes. |
| [Cloud architecture](infrastructure-cloud-architecture-course-plan.md) | Trace each gate, identify the limiting storage or compute resource, separate data loss from outage time and break down costs. |
| [Kubernetes](kubernetes-orchestration-course-plan.md) | Show the control loop, placement constraints, old and new replicas, traffic through ready endpoints and the recovery sequence. |
| [Observability](observability-reliability-engineering-course-plan.md) | Link trace spans to dependencies. Show histogram thresholds, queues, operating intervals, remaining budget and both alert windows. |

Prefer fitted axes with horizontal units and explicit arrowheads that survive diagram expansion. Match each label halo to its background and distinguish series with patterns. Keep tested control names, roles and the order needed for keyboard operation.

## Integrated review

The two domains contain 337 lessons in 11 courses. Of these, 183 lessons use at least one visual. The 67 distinct labs appear in 93 lessons, and 113 lessons have an expandable illustration. Some lessons have both.

### Maintainability review

- Kept course-specific models and drawings in their owning course. Preserved all published lesson and course IDs, saved progress keys, references and assessments. Course content still loads through the existing lazy entry points.
- Shared the paired layout and playback clock through [LabBench](../src/components/lab/LabBench.jsx). [Apparatus](../src/components/lab/Apparatus.jsx) draws schematics and synchronized traces. [SystemPlot](../src/components/lab/SystemPlot.jsx) measures the available width for system diagrams and timelines. The optional phone layout for [StaticFigure](../src/components/StaticFigure.jsx) applies only to courses that opt in.
- Added model checks for the layer transfer clock, rollout capacity and availability, cylinder pressure at the zero crossings, and oscillator phase. The [browser regression tests](../browser/physics-cloud-visuals.spec.js) check all 183 visual lessons at 375 px, a blocked request path, flow playback, paired layout, a stationary oscillator and a window with no traffic.

### Desktop acceptance

In Chromium at 1280 × 860 in both themes, inspected the inline diagrams and plots for clipping, collisions and invalid readouts. Checked side-by-side plots, changed parameters, followed a blocked request, and reset the labs. Opened and zoomed all 113 diagrams using the keyboard in light mode. Panned with Home and End, closed with Escape and checked that focus returned to the trigger.

### Mobile acceptance

In Chromium with touch emulation at 320 × 860 and 375 × 860 in both themes, checked the same 183 lessons, including diagrams inside concept cards. Tested stacked views and touch controls. Opened, zoomed and closed all 113 diagrams by touch at 320 px in dark mode. Checked the expanded drawings for clipped labels and duplicate SVG identifiers.

### Adversarial UI testing

- Exercised 553 changes to sliders, selects and checkboxes at each of 320 px dark and 1280 px light, including extrema and resets. The final checks found no clipped or overlapping SVG labels, horizontal overflow or invalid numeric results.
- Repeated interactions at 200% text size for all 67 labs on 320 px dark, 375 px light and 1280 px in both themes. Tested playback where available, keyboard operation on desktop, taps on phones, reset behaviour and zoom. All four runs passed.
- Fixed cases exposed by those checks, including cloud recovery tick spacing, coincident gravity and metacentre labels, the steel label on the material selection chart, transfer status during playback and the filter reference tick. Static and moving states use the same input values. A missing observation window or zero-length cycle has an explicit empty state.

### Independent design review

Gemini approved the integrated work across all 11 courses, including all Codex implementations, with no blocking objections. The review used representative rendered examples in both themes, the implementation and the validation evidence. The [visualisation design language](visualization-design-language.md) distils the reusable decisions and checks for future work.

### Validation results

Type checking and the production build passed. The Node suite passed 980 tests with three skips. The repository-wide Chromium run passed 1,153 of 1,155 tests on the first pass. A reload interrupted one navigation check and the filter chart needed a larger axis title and a retained reference tick. Both recorded failures passed on a fresh server after the correction. The final visual regression suite passed all 16 tests, including two added during the broader run.

The six-layout sweep covered 1,098 lesson renders. All 183 visual lessons passed at 320, 375 and 1280 px in light and dark themes. The checks used Chromium with touch emulation on phones. Physical devices and other browser engines were outside this run.
