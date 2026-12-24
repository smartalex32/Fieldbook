import { codeBlock, lesson } from './lesson.js';

export const linked = lesson({
  id: 'link-filters-and-details',
  title: 'Link filters, brushes and details across views',
  summary: 'Use one selection and a stable record identity to coordinate several analytical views.',
  outcome: 'Define the effect of a filter, brush, legend and detail action on a shared state.',
  prerequisites: ['high-dimensional-views', 'axes-and-aggregation'],
  figureAfter: 'Separate filtering, highlighting and details',
  conceptFigures: { 'Store selections in data coordinates': 'pixels-or-hours', 'Make legends and scales part of the interaction contract': 'axis-jumps' },
  lab: 'linked-views',
  labPrompt: 'Drag over hours 2 and 3 in the first chart and watch the second one. Then set Terrain to Ridge. Next set Exposure to Open and move both range sliders to hour 4. The brush is active, but nothing is selected. Finish with Clear brush.',
  labModelNote: 'Both charts use only accepted readings that have a temperature and a wind speed. Some dots lie on top of each other, so trust the counts and the list for the exact number.',
  intuition: 'In a phone’s photo app you tap a pin on the map and the pictures from that place light up. The map and the list are two views of the same photos. Here a forecaster sees four hot readings in one chart and wants to know when and where they happened. The second chart should answer at once.',
  concepts: [
    ['Separate filtering, highlighting and details', 'A **filter** removes readings from every view. **Brushing** means dragging over part of a chart to select it. With **linked highlighting** the selected readings light up in all other charts, and the rest stays as background. **Details on demand** show the exact values of one reading when you ask for them.\n\nFor this to work, every reading needs one fixed identity that all views share, such as station and hour. If a chart shows summaries, identify each summary by its group, its time window and the version of the data.'],
    ['Store selections in data coordinates', 'When you drag over a chart, the computer first knows only positions on the screen. Turn them back into data units such as hours at once, and store those.\n\nThen the selection survives a resize or a zoom. The rectangle is simply drawn again at its new place, and the same readings stay selected.\n\nDecide whether the end points count. Decide also what three states mean: no selection, a selection without any match, and a selection of a single hour. Offer sliders or input fields that do the same as dragging, so that nobody needs a mouse.'],
    ['Make legends and scales part of the interaction contract', 'People click on a legend and expect something to happen. State whether a click removes the readings, hides one line or only highlights it. Do the same thing in every chart.\n\nShow which filters are active and how many readings are left, even if there are none. Programmers call the condition behind a filter or a brush a **predicate**, for example “hour is between 2 and 4”. A condition that nothing meets is still a condition.\n\nKeep the axes fixed while someone filters. If a chart must change its scale, say so, because the same distance on the screen now means another difference in the data.'],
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
  figureAfter: 'Make a coherent view state',
  conceptFigures: { 'Reflow the task and preserve its meaning': 'four-states', 'Give rendering a measured budget': 'time-budget' },
  lab: 'fit-the-phone',
  labPrompt: 'The page was designed for a screen of 1200 px. On 320 px, compare Shrink, Cut off and Rearrange. Then choose Rearrange and widen the screen until two panels stand side by side.',
  labModelNote: 'The lab assumes text of 14 px and buttons of 44 px in the design. The outline is not to scale with your screen, but the text and the button below it are drawn at their real size.',
  intuition: 'A newspaper page does not fit on a postcard. You can photograph it smaller, tear off a corner, or set the articles below each other in larger type. Only the last one can be read on the bus. A researcher sees this dashboard on a large desk screen, and a field worker checks the same limit on a phone.',
  concepts: [
    ['Make a coherent view state', 'The **view state** is everything that decides what the page shows: the station, the time range, the filters and the version of the data. Keep it in one place, and let every chart, number and legend read from it.\n\nAn answer from the server should also carry its units, time zone, quality rules and coverage.\n\nIf a reader changes the range quickly, several requests are under way, and an old answer can arrive after a new one. Give each request a number and show only the answer to the latest. Update all panels together, so that a new total never stands beside an old curve.'],
    ['Reflow the task and preserve its meaning', 'On a narrow screen, put the panels below each other in the order in which people read them: first the main curve, then the comparison, then the details. This is called **reflow**.\n\nUse fewer axis labels, let the legend wrap, and keep the current time range in sight. Keep the same axis limits as on the large screen, unless the reader zooms in.\n\nThe page must work with touch and keyboard. Make four states easy to tell apart: no matching data, still loading, out of date and failed.'],
    ['Give rendering a measured budget', '**Rendering** means turning data into a picture on the screen. Measure each step from the click to the finished picture: finding the data, sending it, converting it and drawing it. Then speed up the slowest step.\n\n**SVG** keeps one object for every mark. It is convenient and easy to describe to a screen reader, but slow with many thousands of marks. **Canvas** and **WebGL** paint pixels and handle far more. The important values then need a separate description in text.\n\nWith very large data, show a summary first and load details on request. Test on the slowest device your readers use.'],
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
  figureAfter: 'Bound live updates and separate clocks',
  conceptFigures: { 'Bound live updates and separate clocks': 'late-reading', 'Pick a display reduction by invariant': 'bucket-choices', 'Verify responsiveness and fidelity together': 'gap-across' },
  lab: 'draw-fewer-points',
  labPrompt: 'With First reading the spike is lost. Move Spike arrives at to 40 s, where it survives by luck. Move it one step on. Then try Mean and Lowest and highest.',
  labModelNote: 'The lab has one made-up reading per second for 96 seconds, a spike that lasts one reading, and a stretch of 14 seconds without readings.',
  intuition: 'To describe a mountain range in ten numbers, you could note the height every ten kilometres. You might miss the highest peak. Or you could note the lowest and highest point of each stretch. A sensor feed poses the same question. It sends 120 readings per second, six minutes contain over forty thousand of them, and somewhere there is a narrow spike.',
  concepts: [
    ['Bound live updates and separate clocks', 'A live chart cannot keep everything. A **buffer** is the part of the data held ready for drawing. In a **ring buffer** the number of places is fixed, and each new reading replaces the oldest.\n\nThe screen does not need a new picture for every reading. Collect them and redraw at a rate the device can keep up.\n\nReadings may arrive late. Order them by the time of measurement, and decide how long a finished time window may still change.\n\nLet readers pause the chart while data keeps arriving. Show how old the newest reading is and how many are missing. Remember that drawing new points does not remove duplicates and does not store the data.'],
    ['Pick a display reduction by invariant', 'If there are more readings than pixels, draw fewer points. First decide what must survive. This is the **invariant**. For alarms it is the highest value.\n\nDivide the time into **buckets**, short stretches of equal length. Keeping every tenth reading is simple but can skip a narrow peak. A mean smooths noise and flattens peaks. The lowest and highest reading of each bucket keep every measured extreme. Draw them in the order of time, and leave gaps open.\n\nTo look at frequencies, use a low-pass filter before you drop samples, or an alias appears. Reduced points are for the eye only. Calculate with the original readings.'],
    ['Verify responsiveness and fidelity together', 'A fast chart that shows the wrong thing is no use, and neither is a correct one that freezes. Check both.\n\nTake one bucket and compare it with its original readings and with the number you expected. Measure how long the chart takes to react with as much data as your readers really have, on their devices.\n\nThen test hard cases: a burst of readings, late ones, a long gap and a large request. Decide which redraws may be skipped when the device falls behind. The numbers and the curve on the screen must still belong to the same version of the data.'],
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
  figureAfter: 'Check the problem and the abstraction',
  conceptFigures: { 'Check the encoding and interaction': 'reader-results', 'Check the algorithm and the evidence trail': 'edge-cases' },
  lab: 'reader-test',
  labPrompt: 'Find the first hour in which station R2 is above 24 °C. Try it with First draft and give Your answer. Then switch to Redesign and check it again. Look also at hours 3 and 5.',
  labModelNote: 'Both designs show the same Cedar Basin readings. The 35 °C at R1 has not been explained yet, so the redesign marks it and leaves it out of the line. In a real test, one person should not answer the same question twice, because the first try gives the answer away.',
  intuition: 'You can drive through your own town without looking at the signs. To test the signs, ask a visitor to find the station. The makers of a dashboard have the same blind spot. This one draws quickly, yet a forecaster keeps reading the narrow band of a mean as a promise for tomorrow.',
  concepts: [
    ['Check the problem and the abstraction', 'Start with the person and the decision. Does the forecaster want to know whether a limit will be passed tomorrow, or why last week’s forecast failed? Watch people at work and ask them.\n\nThen check whether the rows, filters and comparisons on the page fit that task. If they do not, a perfect chart leads to a confident wrong answer.\n\nUse a small data set that you have counted by hand, so that you know the right answer beforehand.'],
    ['Check the encoding and interaction', 'Give real readers a task, such as “find the first hour above the limit” or “explain what this band means”. Do not help. Record whether the answer is right, how long it took and what was misunderstood.\n\nTo compare two designs, let half of the readers start with one and half with the other. Otherwise practice favours the second design.\n\nRepeat the task with only a keyboard, with a **screen reader**, which reads the page aloud, and on a phone.'],
    ['Check the algorithm and the evidence trail', 'Calculate a few counts, positions and linked readings by a second, independent way, and compare. Then measure the reaction time with realistic amounts of data.\n\nTest the edges: no reading, a single reading, a gap, a value exactly on the limit, a reset and data that arrives late. For each failure write down the input, the state of the page and what you expected.\n\nA fast and correct program is still no proof that readers understand it. You need both kinds of test.'],
  ],
  examples: [['Write a task witness', 'The operator must find the first selected Ridge hour above 24 °C. Use test data with one known crossing, another excluded by the filter and one missing reading. Record whether the operator reads the true hour and describes the missing support. Repeat on desktop and phone and compare IDs from the chosen region.']],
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
  figureAfter: 'Make the claim checkable',
  conceptFigures: { 'Build a useful publication figure': 'caption-parts', 'Red-team the visual claim': 'picked-window' },
  lab: 'clean-up',
  labPrompt: 'Move Changes made one step at a time. Before each step, say what still bothers you in the chart. After the last step, write one sentence that the chart supports.',
  labModelNote: 'The eight Cedar Basin forecast cases stay the same through all steps. The draft is a deliberately bad example.',
  intuition: 'A good weather report does not say “great day!”. It says “dry until four, then rain in the north”. You know what to do and can check it later. One draft headline here says “New model wins.” The crew needs to know where it helps, by how much, and whether that is enough for a trial.',
  concepts: [
    ['Make the claim checkable', 'Start with the decision. Then name what you measured, what you compared it with, and the size of the difference in its original unit.\n\nAdd the evidence and the most important assumption. Say whether the claim is about data you have, about the future, or about the effect of an action.\n\nInclude how much data was missing, how the groups differ, how uncertain the result is and which threshold counts. Say which direction is good. “Improvement” here means the error of the old forecast minus the error of the new one.'],
    ['Build a useful publication figure', 'Choose the chart that shows the estimate, the comparison and the threshold together. Give the number of cases you had and the number you used.\n\nA **caption** says what one mark stands for, the period, the grouping, any transformation, what the band means and the version of the data.\n\nWrite a **text alternative** for people who cannot see the picture. It gives the main comparison in words, not a list of colours and shapes. Offer the data as a table as well.'],
    ['Red-team the visual claim', 'To **red-team** a claim means to attack it yourself before others do. Look for bars that do not start at zero, axes that are missing or differ between panels, a period chosen because it looks good, a changing number of cases, and averages over different groups.\n\nDraw at least one fair alternative. If the recommendation changes, show that too.\n\nKeep the data and the code with the figure. A result such as “we cannot tell yet” is also useful, because it shows what is still unknown before the decision.'],
  ],
  examples: [['Write a pilot memo', 'On eight synthetic held-out station-hours, the candidate reduces mean absolute error by 1.0 K from a baseline of 2.5 K, exceeding the 0.5 K criterion for this example. Calm cases worsen by 1 K and windy cases improve by 3 K. The sample is too small for a field performance claim. A windy-only pilot would need independent evidence for its own target population.']],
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
  figureAfter: 'Pin the analysis boundary',
  conceptFigures: { 'Export the settings as well as the figure': 'saved-settings', 'Verify a result you did not generate with the same code': 'hand-check' },
  lab: 'rerun',
  labPrompt: 'Your rerun does not match the published rings. Change Input data to Saved copy. The numbers now fit, but the picture still differs. Switch on Use the saved axis. Saved copy also brings up the switch Keep suspect readings. Try it and find the station it changes.',
  labModelNote: 'The published figure uses the 21 accepted readings of cedar-basin-v1. The latest feed is made up: it adds an hour 7 and a corrected value for station R1.',
  intuition: 'Grandmother’s recipe says “flour until it feels right”. She always gets the same cake and nobody else does. An analysis has such unwritten steps too. A colleague reruns the forecast comparison and gets another recommendation, because the program quietly fetched newer data.',
  concepts: [
    ['Pin the analysis boundary', '**Computational reproducibility** means that the same data and the same steps give the same result again. **Replication** means that a new study with new data supports the same conclusion. You need the first before you can discuss the second.\n\nSave a copy of the input, called a **snapshot**. Store its **checksum** with it, a short code that changes when any part of the file changes. Record which cases you used, the quality rules, the version of your code and of the software, the time zone and the start value of any random numbers.\n\nIf you may not share the data, explain who can get it and how, and add a small made-up file that lets others run the steps.'],
    ['Export the settings as well as the figure', 'A picture alone does not tell how it was made. Save the axis limits, the colour scale, the grouping, the method of the band and the selection behind it, in a file that a program can read. Add the description in words.\n\nThen run everything again in an empty folder, following your own instructions from top to bottom. Whatever you had to remember is missing from them.\n\nCompare the numbers and the meaning of the chart. The pictures do not have to match pixel by pixel, because fonts differ between computers.'],
    ['Verify a result you did not generate with the same code', 'A program repeats its own mistake every time. So take a small case and work out the answer by hand. Check the number of rows after merging two tables, the plus and minus signs, the bins and the weights.\n\nWrite down the expected values, their units and how far a result may differ.\n\nThen ask a colleague to repeat the analysis from your package alone, and repair whatever stops them. If their result agrees, the calculation works. Whether the claim holds in the field still needs independent evidence.'],
  ],
  examples: [['Record a minimal manifest', 'Cedar Basin v1 uses four identified data tables, a valid-only quality rule, common case IDs, shade minus open by terrain, observed minus prediction for residuals, degrees Celsius for absolute temperature and kelvins for differences. Include the software versions, command, chart domains and expected eight paired cases, 2.5 K baseline mean absolute error and 1.5 K candidate mean absolute error.']],
  questions: [
    ['An analysis uses the same code but a mutable latest URL. What would close the provenance gap?', 'Pin a retained version or content hash, record which rows and query were used, and regenerate from that captured source.'],
    ['A clean rerun matches every number. Has the field hypothesis been replicated?', 'The same-data computation reproduced. Replication would require an independent study with new evidence for the same scientific question.'],
  ],
  sourceKeys: ['reproducibility', 'asa', 'interaction'],
});
