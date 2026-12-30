# Fieldbook design language for illustrations and interactive labs

Use this guide when planning, building, revising or reviewing a course visualisation. A learner should be able to **see what changes, explain why, and connect it to a measurement or decision**. The paused or printed view should still teach the central idea.

Start with the [Space Systems ground track](../src/courses/orbital-mechanics-space-systems/labs/GroundTrackLab.jsx) for how two views explain one event, and the [spacecraft drawings](../src/courses/spacecraft-systems-engineering/Illustration.jsx) for how to label physical geometry. Keep the subject recognisable. A cloud request should look like a route through services. A material test should show the specimen and how it was measured.

## Choose the picture from the question

| Learner’s question | Show | Example to inspect |
| --- | --- | --- |
| Where does the force or signal act? | Draw the body, boundaries and reference direction. Place the arrow at the point of action. | [Forces and motion](../src/courses/physics-for-engineers/labs/MechanicsLabs.jsx) |
| How does a measurement arise? | Put the instrument and specimen beside the trace. Mark the feature that produces the selected reading. | [Pulse echoes](../src/courses/materials-characterization-failure-analysis/labs/Ultrasound.jsx) |
| What changes with time or phase? | Use one clock. Match the moving geometry, plot cursor and numerical readout at each instant. | [Phasors and waveforms](../src/courses/electrical-engineering-fundamentals/labs/ResponseLabs.jsx) |
| Where did a process stop? | Show the route, active step, first block and unreached steps. Distinguish the paths for commands and data. | [Archive request](../src/courses/infrastructure-cloud-architecture/labs/TopologyLab.jsx) |
| Which constraint matters? | Compare demand with a labelled limit on a common scale. Identify the binding constraint and the remaining capacity or shortfall. | [Pod scheduling and rollouts](../src/courses/kubernetes-orchestration/labs/Stages.jsx) |
| What evidence supports this conclusion? | Pair the conclusion with the underlying counts, observations and uncertainty. Show what is still unknown. | [Latency buckets](../src/courses/observability-reliability-engineering/labs/HistogramLab.jsx) |

Use a static diagram for a fixed relationship, structure or sequence. Use a lab when a learner can make a prediction, change an input and inspect the result. Use a table for exact lookup. A definition alone may need only a sentence.

## Plan the default and one revealing change

Before drawing, record these decisions in the course plan or a linked design note. For an existing lesson, open the published route first and repeat the original prompt. Identify what a learner has trouble seeing. Retain useful behaviour, notation, defaults, controls and evidence.

- **Question.** What can the learner explain after using the visual?
- **Default.** Which objects, values and units establish the starting case? Which feature deserves the strongest emphasis?
- **Action.** What single change should the learner try, and what should stay fixed?
- **Evidence.** Which visible feature moves or changes state? What number, observation or limiting case independently checks the result?
- **Limits.** What is schematic, exaggerated, sampled, simulated or uncertain? What happens at zero, at the boundary and beyond the model’s range?
- **Small screen.** What stays directly labelled, what moves into a key and in what order do paired views stack?

For example, in the [paired burn-rate lab](../src/courses/observability-reliability-engineering/labs/ServiceLevelLabs.jsx), start with both windows above 14.4×. Reduce failures in the recent five minutes from 20 to 14 while keeping 160 earlier failures. The short bar falls to 14×, the hourly bar stays at 14.5×, and the page clears. Align both bars to the same threshold so the learner can explain why one high rate is insufficient.

## Compose the lesson

1. **Introduce the action.** Use the lesson’s `labPrompt` to name the control, the comparison and what to watch. Put a static figure next to the concept it explains.
2. **Lead with the subject.** Put the physical object, system or observed data in the main drawing area. Use the stage header for a short relationship and the current condition. Keep long equations and definitions in the lesson.
3. **Connect complementary views.** Use a second view when it answers a second question. Align shared axes, units and reference marks. A selected point, cursor or highlighted path should identify the same event in both views. Keep a single view when it explains the relationship on its own.
4. **Keep actions close.** Place playback by the moving view, then group parameters by the decision they control. Give each input a visible name, unit and current value. Preserve a logical keyboard order as the layout changes.
5. **Explain the result.** Show the few values needed for the comparison. Write one plain-English sentence that interprets the current state. State assumptions and limits where they affect interpretation. Keep longer calculations or exact data available in a labelled disclosure.

For a static figure, give the drawing a descriptive title and use the caption to explain the mechanism or consequence. A reader should understand the main finding from the caption and surrounding prose without decoding colours or opening the expanded view.

## Draw with a consistent visual vocabulary

| Element | Treatment |
| --- | --- |
| Structure | Use a quiet plot surface, thin neutral outlines and restrained grid lines. Draw only boundaries, guides and reference points that support the explanation. |
| Main quantity | Use a firm stroke, a direct label and a visible marker or arrowhead. Use a second colour and a different line pattern or marker for comparison. Keep the same meaning across the diagram, graph, legend and readouts. |
| Reference or limit | Use a labelled dashed or dotted line. Use a lightly filled band with a clear boundary for an interval or uncertainty. Show a threshold crossing in words as well as colour. |
| Direction and scale | Anchor arrows to the relevant body or connection. Use dimensions and angle arcs for geometry. Keep vector lengths proportional when magnitude matters. Label direction-only arrows, unequal axes, magnified deformation and slowed time. |
| Text | Use short labels near the feature. Match the halo to the surface behind the text. Keep leader lines clear of other labels, symbols and plotted points. Put units on the quantity they describe. |
| State | Use words such as “Ready”, “Blocked” or “No observations” with shape or pattern cues. Keep inactive paths visible when they explain what did not happen. Reserve strong warning colours for meaningful changes. |

Use [theme tokens](../src/styles/theme.css) and [lab surface colours](../src/styles/labs.css). In `FigureKit.svgColors`, `primary` is chart blue, `accent` is the warm chart accent, and `secondary` is teal. When you draw packets or messages, use `layerTone` and `exchangeTone` from [SystemFigure](../src/components/lab/SystemFigure.jsx) so that a layer keeps its colour in every figure and lab: application accent, transport teal, internet violet and link blue. A request is accent and its reply teal. Preserve established course conventions such as Radar’s outgoing accent and returning secondary signal. Use `ink` for essential text. Test both themes, including thin outlines, labels over filled surfaces, muted states and focus indicators.

For an SVG around 400–450 units wide, start with 14–16 unit labels, 1.5–2 unit structural strokes and a slightly heavier main line. Check the **rendered** size inside the lesson. A wide viewBox or a transform can shrink text even when the font setting looks large. Use a numbered key, break a diagram into stages or simplify labels when space runs out.

## Implement with the shared components

Follow the [authoring guide](authoring.md#add-visuals-and-course-sources) for registration and the [development guide](development.md#keep-course-changes-local) for file ownership. Keep course-specific drawings and pure model calculations beside the course. Extend a shared component when several courses need the same behaviour.

| Need | Starting point |
| --- | --- |
| Expandable illustration | [StaticFigure](../src/components/StaticFigure.jsx) supplies the caption and zoom dialog. Use `fitPhone` when the lesson gutter wastes drawing space. [FigureKit](../src/components/lab/FigureKit.jsx) supplies `HaloLabel`, `Arrow`, `Dimension`, `AngleArc` and `LegendStrip`. |
| Lab layout and controls | [LabBench](../src/components/lab/LabBench.jsx) provides `LabInstrument`, `PlotStage`, `StagePair`, `ControlGroup`, `Segmented`, `ChipToggle` and `PlaybackBar`. Let the layout respond to the actual container. |
| Plots and values | [PlotKit](../src/components/lab/PlotKit.jsx) supplies `Axes`, `Legend`, `Metrics`, `Slider`, `Raster` and `Colorbar`. Prefer `fitContainer` with a concise horizontal `yUnit`. Include the important reference tick in `compactXTicks` and check that it survives tick spacing. |
| Physical schematic and trace | [Apparatus](../src/components/lab/Apparatus.jsx) supplies `Schematic`, `Trace` and a shared bench layout. Use the same model result for geometry, selected point and metrics. |
| Responsive system diagram | [SystemPlot](../src/components/lab/SystemPlot.jsx) supplies `SectionPlot`, measured width, chart scales and a data ledger. Reposition nodes and labels as space changes. |
| Devices, packets and exchanges | [SystemFigure](../src/components/lab/SystemFigure.jsx) supplies `Device`, `Region`, `Box`, `Fields` for packet or register strips, `Ladder` for messages between two parties, and `Tracks` for work against one clock. Use them at a width of 400 in a static figure, or inside `Drawing` in a lab. The [networking figures](../src/courses/computer-networking/figures) show each one. |
| Dense or continuously moving field | [LabCanvas](../src/components/lab/LabCanvas.jsx) and [canvasKit](../src/components/lab/canvasKit.js) handle drawing and theme-aware colours. Keep controls, the result and an accessible explanation in the document. |

Use inline arrowheads or generate IDs inside the drawing component with `useId` for patterns, masks and clip paths. The inline and expanded drawings can exist simultaneously. Give each meaningful SVG or canvas an accessible name. Provide a text equivalent or data table for information a learner would otherwise need to read from pixels.

## Keep the model and interaction honest

- Derive every view from the same inputs and model result. Keep comparisons on stable scales where possible. Explain a scale change and identify any values beyond the displayed range.
- Start with a meaningful still view. Animate when timing, propagation or sequence helps explain the result. Use `usePlayhead` for continuous playback or `usePlayback` for a custom sequence. Allow pause, single-step and reset where useful. Avoid starting motion automatically and respect reduced-motion preferences.
- Keep playback reset distinct from resetting the whole lab. Stop when motion becomes impossible, a sequence finishes or an input invalidates the trace. Let the learner inspect the final state.
- Distinguish zero from missing evidence. With no eligible requests, explain why the rate is unknown. If a route is blocked, show the first failure and mark later steps as unreached. Do not invent a measurement to fill an empty chart.
- Keep rounding in the display layer. Check units, signs and thresholds against an independent calculation or known limiting case. Preserve published course and lesson IDs, progress, assessment state and existing routes when revising a visual.

## Review the actual lesson

Use the [completion checks](development.md#completion-checks) and [validation commands](../README.md#develop-and-validate). Review the integrated result at the published route. Inspect shared labs in every affected lesson because the prompt, initial state and available width can vary.

- **Desktop.** Check a representative width such as 1280 px in light and dark. Use a pointer and keyboard. Compare the default with the planned change and verify the drawing, readout and explanation agree.
- **Mobile.** Check 320 px and a typical phone width such as 375 px in both themes. Use touch. Stack paired views in reading order. Keep controls reachable and aim for 44 px touch targets. Avoid page-wide horizontal scrolling. Give wide tables their own labelled, keyboard-accessible scroll area.
- **Stress cases.** Try 200% text, long labels, extreme values, coincident markers, missing data, paused and completed runs, and mode changes during playback. Open, zoom, pan and close the diagram. Confirm focus returns to the trigger and the drawing remains intact.
- **Regression checks.** Test model boundaries in Node. In Playwright, check chart text against the SVG frame and nearby labels as well as the page width. Verify a meaningful change and a reset. See the [cross-course visual tests](../browser/physics-cloud-visuals.spec.js) for examples.
- **Handoff.** Record the routes, widths, themes, input methods, expected result, observed result and any remaining limitations. Include representative screenshots for visual review. Ask an independent reviewer to verify the teaching claim and the drawing against the same example.

## Faults that reviews often find

Independent reviews of the published courses kept finding these. Check for each one before you ask for a review.

**Disagreement**

- The drawing, caption, lesson, practice answer and lab give different numbers, directions, orders or names.
- A caption, heading or prompt still describes the old drawing after a redraw.
- A sentence under a lab is true only at the default settings, or the takeaway ignores one of the controls.
- A lab uses different symbols from its lesson.

**A picture that misleads**

- Two curves or paths have no direct label, so a reader can swap them.
- One colour or line style has two meanings, or the caption names a shade that reverses in the dark theme.
- The picture measures the wrong thing, such as bar length showing time when the text compares power.
- Steps at the same height look simultaneous when they are not.
- An estimate is used beyond the range where it holds. Calculate the exact answer too, and say where the estimate stops being good.
- An invented teaching value is presented as a real or typical one.

**A lab that does not show the change**

- After the step in the prompt, the view rescales or moves by only a pixel or two.
- A control does nothing at one end, a curve leaves its axes, or a readout shows `NaN`.
- The lab opens in a state where the prompt cannot be followed.
- A lab shared by several lessons shows ideas that only a later lesson teaches.
- A label stays in place while the object it names moves.

**A gap in the teaching**

- The hardest paragraph in a lesson has no drawing.
- No worked example shows the skill that the lesson outcome promises.
- An everyday comparison teaches the wrong idea.
- A glossary or equation pop-up opens a different meaning of the word or symbol.

The [Physics and Cloud review](physics-cloud-visual-review.md) shows how these decisions apply across eleven courses. The [Applied Mathematics review](applied-mathematics-visual-review.md) includes examples of tied solutions, undefined angles and numerical errors that exceed the plot range. The [Computer Systems review](computer-systems-visual-review.md) covers message exchanges, timelines, state changes and drawings placed next to each concept.
