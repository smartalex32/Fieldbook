import { codeBlock, lesson } from './lesson.js';

export const linked = lesson({
  id: 'link-filters-and-details',
  title: 'Link filters, brushes and details across views',
  summary: 'Use one selection and a stable record identity to coordinate several analytical views.',
  outcome: 'Define the effect of a filter, brush, legend and detail action on a shared state.',
  prerequisites: ['high-dimensional-views', 'axes-and-aggregation'],
  lab: 'linked-views',
  labPrompt: 'Filter to Ridge, drag over hours 2–3 in the upper view, then change the same bounds with the keyboard controls. Check the highlighted records in both plots and the detail list. Try Ridge and Open at hour 4 for an active range with no eligible matches.',
  labModelNote: 'Both plots use complete pairs. Missing wind and unresolved temperature flags remove a record from the eligible set.',
  intuition: 'A forecaster sees four hot readings in a scatter plot and wants to find out when and where they happened.',
  concepts: [
    ['Separate filtering, highlighting and details', 'A filter removes records from the active population. **Brushing** means selecting a range or region directly in a chart. Linked highlighting marks the selected records in other views while retaining context. Details on demand reveal values and metadata for a particular case. Use stable observation identities across every view, and key aggregates by the same group, window and data revision.'],
    ['Store selections in data coordinates', 'A pointer brush starts in screen coordinates. Convert it back through the scale to the original units and define inclusive or exclusive boundaries. Keep the range in state. A resize, zoom or changed panel scale can redraw the brush without changing which records match. Decide what a cleared brush, a range with no matches and an active singleton mean. Provide labelled native controls as a keyboard equivalent.'],
    ['Make legends and scales part of the interaction contract', 'State whether clicking a legend entry filters rows, hides a series locally or merely highlights it. Report active filters, row counts and empty states. Use fixed or explicitly rescaled axes. If a chart rescales after filtering, communicate that the same screen distance now means a different data difference.'],
  ],
  examples: [
    ['Invert a D3 brush', codeBlock('js', `
import { brushX } from "d3-brush";

export function attachTimeBrush(group, x, width, height, setBrushRange) {
  const brush = brushX().extent([[0, 0], [width, height]]);
  group.call(brush.on("end", ({ selection, sourceEvent }) => {
    if (!sourceEvent) return; // A programmatic redraw does not edit the range.
    setBrushRange(selection ? selection.map(pixel => x.invert(pixel)) : null);
  }));
  return brush;
}
`) + '\n\nHere group is a D3 selection for an SVG group translated to the plot origin, x is an invertible ascending scale, and width and height are the plot extents. Use the returned brush to move its display from the shared range after a resize or keyboard edit. Skip republishing programmatic moves to avoid an update cycle.'],
    ['Declare a linked predicate in Vega-Lite', codeBlock('js', `
const x = { field: "hour", type: "quantitative" };
const y = { field: "temperatureC", type: "quantitative" };
const values = [
  { hour: 1, temperatureC: 20, windMs: 1 },
  { hour: 2, temperatureC: 22, windMs: 3 },
  { hour: 3, temperatureC: 21, windMs: 2 },
];
const spec = {
  data: { values },
  vconcat: [
    {
      mark: "point",
      params: [{ name: "brush", select: { type: "interval", encodings: ["x"] } }],
      encoding: { x, y },
    },
    {
      mark: "point",
      encoding: {
        x: { field: "windMs", type: "quantitative" },
        y,
        opacity: { condition: { param: "brush", empty: false, value: 1 }, value: 0.45 },
      },
    },
  ],
};
`) + '\n\nPass spec to a Vega-Lite embedder. This sketch defines the pointer interaction. A published dashboard should also expose an equivalent range control and textual details.'],
  ],
  questions: [
    ['A brushed range remains the same after a narrow-screen reflow but the rectangle changes pixel width. Should membership change?', 'Membership follows the stored data bounds. Recompute the rectangle from the new scale and keep the same records highlighted.'],
    ['How can a learner distinguish cleared from an active range with zero matches?', 'Show the active bounds separately from count. A cleared state has no bounds. An active range can report zero matching records and still be editable.'],
  ],
  sourceKeys: ['interaction', 'd3', 'vega', 'keyboard'],
});

export const dashboard = lesson({
  id: 'design-responsive-dashboards',
  title: 'Design responsive analytical dashboards',
  summary: 'Separate data queries, view state and rendering so a dashboard keeps one meaning across devices.',
  outcome: 'Design a state and layout contract for an accessible monitoring task.',
  prerequisites: ['link-filters-and-details', 'colour-and-accessibility'],
  intuition: 'A researcher compares linked views side by side at a desk. A field operator checks the same threshold on a phone.',
  concepts: [
    ['Make a coherent view state', 'Keep selected station, time bounds, data revision and applicable domain policy in one state. Derive visible series, totals and legends from it. Response metadata should include units, time zone, support, quality and coverage. When a user rapidly switches ranges, cancel obsolete requests or reject their response by identity. Update related panels as one revision so a new total never appears beside an old trace.'],
    ['Reflow the task and preserve its meaning', 'On narrow screens, stack the main trend, linked comparison and details in reading order. Keep current time selection and important units close to the view. Resize plotting ranges, use concise tick labels and let the legend wrap. Retain the same data domains unless the user asks to zoom. Provide focus order, native controls and a details view. Keep empty, loading, stale and failed states distinguishable.'],
    ['Give rendering a measured budget', 'Measure query time, payload size, parse and transform time, and time until the interaction is drawn. An SVG scene with one node per mark is convenient for sparse views. Canvas or WebGL can reduce overhead for dense marks but still needs textual or programmatic access to important values. Preview aggregate data above a size threshold and retrieve detail on request. Decide based on measured performance at a target device and density.'],
  ],
  examples: [['Define the phone workflow', 'At 320 px a user can choose Ridge, set a time range, read selected count and latest valid time, and find one observation’s residual without horizontal page scrolling. Preserve selection after rotating the device or resizing the window. Compare the resulting row IDs with those on desktop.'],
    ['Publish one coherent response', codeBlock('ts', `
type Query = { station: string; fromHour: number; toHour: number };
type Snapshot = {
  revision: string;
  rows: readonly { id: string; temperatureC: number | null }[];
  expectedRows: number;
};

let latestRequest = 0;

export async function refresh(
  query: Query,
  fetchSnapshot: (query: Query) => Promise<Snapshot>,
  publish: (snapshot: Snapshot) => void,
  showError: (error: unknown) => void,
) {
  const request = ++latestRequest;
  try {
    const snapshot = await fetchSnapshot(query);
    if (request === latestRequest) publish(snapshot);
  } catch (error) {
    if (request === latestRequest) showError(error);
  }
}
`) + '\n\nCall refresh from one dashboard instance. A single snapshot carries both the plot rows and the coverage denominator. Invalidate its request on teardown. A larger dashboard can also abort obsolete network calls to save bandwidth.'],
  ],
  questions: [
    ['Requests for two ranges return out of order. Which result should appear?', 'Publish only the response matching the current selection, and keep its revision coherent across views. An earlier stale result can be cached under its own query key.'],
    ['Should a phone view silently drop the lower end of the y-axis to increase contrast?', 'Retain the declared domain for cross-device comparison. Offer a labelled zoom if the user needs a local inspection.'],
  ],
  sourceKeys: ['interaction', 'keyboard', 'plotly'],
});

export const streaming = lesson({
  id: 'stream-and-reduce-data',
  title: 'Stream and reduce data without hiding peaks',
  summary: 'Keep live charts bounded and choose reduction that preserves the feature a reader needs.',
  outcome: 'Choose a live update policy and verify extrema and gaps against the source.',
  prerequisites: ['design-responsive-dashboards', 'sample-and-read-spectra'],
  intuition: 'A feed delivers 120 temperature readings per second. A six-minute span contains over forty thousand points and a narrow spike.',
  concepts: [
    ['Bound live updates and separate clocks', 'Keep an explicitly sized buffer and batch redraws at an observed sustainable rate. A ring buffer reuses fixed storage for recent arrivals. Track event-time order and define how late records revise closed windows. Provide pause and resume or a fixed inspection window while arrivals continue. Show latency, effective coverage and freshness. Incremental drawing does not replace duplicate detection or archive replay.'],
    ['Pick a display reduction by invariant', 'Every-kth selection can miss a narrow peak. Bucket extrema can preserve sampled peaks and troughs within each bucket. Emit extrema in chronological order and keep gaps from becoming connected lines. A mean can smooth noise but hides excursions. For frequency analysis, decimation requires suitable anti-alias filtering before lowering the data rate. Use display reductions for the chart and retain source samples for inference.'],
    ['Verify responsiveness and fidelity together', 'Compare a display bucket against its raw values and expected count. Measure interaction latency with representative visible series and device limits. Keep the raw or queryable source for drill-down and reports. Add a stress case for bursts, out-of-order records, missing spans and larger queries. Decide whether to drop, defer or replace pending draws while retaining a coherent associated revision.'],
  ],
  examples: [
    ['Preserve the maximum of a bucket', 'The samples [20, 20, 32, 20] °C have mean 23 °C and range 20–32 °C. Showing the minimum and maximum retains the sampled excursion, while the mean or every-other sampling starting at the second value can conceal it. Label the draw as an extrema view.'],
    ['Append one verified batch to Plotly.js', codeBlock('js', `
export async function appendBatch(Plotly, graph, rows) {
  if (!rows.length) return;
  await Plotly.extendTraces(graph, {
    x: [rows.map(row => row.utc)],
    y: [rows.map(row => row.temperatureC)],
  }, [0], 600);
}
`) + '\n\nInitialise the graph and trace first. The caller must deduplicate, enforce forward time order and serialise updates. If a late point falls inside the retained window, rebuild that window from the authoritative buffer and update it with Plotly.react. A 600-point cap is a count, so variable arrival rates can change the retained duration.'],
  ],
  questions: [
    ['At 120 readings/s, how many readings does a six-minute raw window contain if there are no gaps?', '120 × 360 = 43,200 readings. Report whether storage, transport and drawing share that count or use different explicit bounds.'],
    ['Can a bucket of minima and maxima replace the original samples in a Fourier transform?', 'Those extrema have irregular effective timing and an altered waveform. Use the raw uniformly sampled data or a properly filtered and resampled series for spectral inference.'],
  ],
  sourceKeys: ['interaction', 'plotly', 'fft'],
});

export const evaluation = lesson({
  id: 'evaluate-a-dashboard',
  title: 'Evaluate dashboard tasks and visual decisions',
  summary: 'Test domain fit, data abstractions, encodings and implementation with separate witnesses.',
  outcome: 'Write a validation plan with an observable success condition at each design level.',
  prerequisites: ['stream-and-reduce-data', 'show-uncertainty'],
  intuition: 'The dashboard draws quickly, yet a forecaster repeatedly confuses a predicted mean interval with a guaranteed range for tomorrow.',
  concepts: [
    ['Check the problem and the abstraction', 'At the domain level, observe whether forecasters need to predict threshold crossing or retrospectively explain residuals. At the data and task level, check that a row, filter and comparison really represent that task. A correct interface for the wrong abstraction can lead to a confident wrong answer. Use interviews, observed tasks and a hand-counted fixture.'],
    ['Check the encoding and interaction', 'Ask representative readers to select the latest available window, find a threshold crossing and explain uncertainty. Record answer accuracy, completion time and misreadings alongside qualitative feedback. Compare variants on balanced tasks to limit learning and order effects. Check keyboard operation, screen-reader summaries and mobile reading order.'],
    ['Check the algorithm and the evidence trail', 'Use independent reference calculations for counts, marks and linked identities, then measure update latency at realistic loads. Test missing data, singletons, endpoints, reset and late data. Capture the input, state and expected outcome for each failure. A successful performance metric does not establish that readers understand the display.'],
  ],
  examples: [['Write a task witness', 'The operator must find the first selected Ridge hour above 24 °C. Use a fixture with one known crossing, another excluded by the filter and one missing reading. Record whether the operator reads the true hour and describes the missing support. Repeat on desktop and phone and compare IDs from the chosen region.']],
  questions: [
    ['All plotting calculations agree with a reference. Which evidence still tests the chart choice?', 'Observe people performing the intended comparison with the chart. Check their answers, uncertainty interpretation and interactions. Numeric correctness alone cannot establish successful interpretation.'],
    ['A user can find values with a mouse but not by keyboard. Which validation task should expose the gap?', 'Repeat the same selection and detail task with the keyboard and verify it can reach and interpret the identical rows.'],
  ],
  sourceKeys: ['abstraction', 'interaction', 'keyboard'],
});

export const communication = lesson({
  id: 'communicate-evidence',
  title: 'Communicate evidence and its limits',
  summary: 'Lead with a bounded claim, the comparison that supports it and the uncertainty that affects action.',
  outcome: 'Write a decision memo and a figure caption that a reader can verify.',
  prerequisites: ['evaluate-a-dashboard', 'compare-models-and-experiments'],
  intuition: 'One draft headline says “New model wins.” The crew needs to know where the candidate helps and whether it meets the pilot criterion.',
  concepts: [
    ['Make the claim checkable', 'Begin with the decision, target, comparator and magnitude in original units. Follow with the evidence and the main assumption. State whether the finding concerns observed data, an unseen prediction or an intervention. Include coverage, subgroup differences, an uncertainty description and the practical criterion. Pair terms like improvement with a direction, such as baseline absolute error minus candidate absolute error.'],
    ['Build a useful publication figure', 'Choose a chart that displays the estimate and baseline, highlight the decision threshold and show the number of eligible and analysed units. Write a caption with period, grain, transformations, grouping, interval method and data revision. Text alternatives should convey the analytical comparison, such as the direction of subgroup effects and criterion, with supporting data available.'],
    ['Red-team the visual claim', 'Check truncated bar baselines, hidden axes, independent facet scales, cherry-picked windows, changing denominators and incompatible aggregation. Show a plausible alternate plot or sensitivity calculation where the recommendation changes. Keep the source values and code alongside the figure. A negative or inconclusive result is still informative about the remaining decision risk.'],
  ],
  examples: [['Write a pilot memo', 'On eight synthetic held-out station-hours, the candidate reduces mean absolute error by 1.0 K from a baseline of 2.5 K, exceeding the 0.5 K criterion for this fixture. Calm cases worsen by 1 K and windy cases improve by 3 K. The sample is too small for a field performance claim. A windy-only pilot would need independent evidence for its own target population.']],
  questions: [
    ['A figure caption says shading means uncertainty. What else is essential?', 'Say what the band covers, its level, units, target and calculation, and whether it applies pointwise or to the whole curve.'],
    ['The strongest-looking result appears after trying six date windows. What belongs in the release?', 'Identify the search as exploratory, state the window selection and compare reasonable alternatives. Use independent data for a confirmatory claim.'],
  ],
  sourceKeys: ['asa', 'encoding', 'wcagColour', 'reproducibility'],
});

export const publication = lesson({
  id: 'publish-reproducible-evidence',
  title: 'Publish an analysis that can be rerun',
  summary: 'Package data, code, environment, chart settings and expected outputs for an independent rerun.',
  outcome: 'Produce a versioned release manifest and verify the published claim from its inputs.',
  prerequisites: ['communicate-evidence'],
  intuition: 'A colleague reruns the model comparison and gets a different recommendation because their notebook silently pulls newer station data.',
  concepts: [
    ['Pin the analysis boundary', 'Computational reproducibility means obtaining consistent results with the same inputs, procedures and conditions. Replication uses new data to study the same question. Record the input snapshot and checksum, case selection, quality flags, analysis commit, dependency versions, seeds, time reference and machine assumptions that affect outputs. When input cannot be redistributed, document how authorised readers can obtain it and provide a clearly labelled substitute fixture.'],
    ['Export the settings as well as the figure', 'A publication package includes the transformed data or a reproducible build step, axis and colour domains, labels, aggregation, interval method, a machine-readable selection specification and accessible descriptions. Save figure sources and a durable export. Re-run from a clean directory with a single documented sequence and compare tabular values and chart semantics. Pixel equality is seldom necessary if environments render fonts differently.'],
    ['Verify a result you did not generate with the same code', 'Choose a small case and calculate its expected result by hand. Use it to check counts after merging tables, signs, bins or weighted results. Record expected outputs, tolerances and units. Ask a colleague to repeat the release from the package, note mismatches and fix their source. The fixture’s agreement checks the workflow. A field claim also needs independent evidence.'],
  ],
  examples: [['Record a minimal manifest', 'Cedar Basin v1 uses four identified fixture tables, a valid-only quality rule, common case IDs, shade minus open by terrain, observed minus prediction for residuals, degrees Celsius for absolute temperature and kelvins for differences. Include the software versions, command, chart domains and expected eight paired cases, 2.5 K baseline mean absolute error and 1.5 K candidate mean absolute error.']],
  questions: [
    ['An analysis uses the same code but a mutable latest URL. What would close the provenance gap?', 'Pin a retained version or content hash, record which rows and query were used, and regenerate from that captured source.'],
    ['A clean rerun matches every number. Has the field hypothesis been replicated?', 'The same-data computation reproduced. Replication would require an independent study with new evidence for the same scientific question.'],
  ],
  sourceKeys: ['reproducibility', 'asa', 'interaction'],
});
