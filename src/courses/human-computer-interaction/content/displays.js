import { lesson } from './lesson.js';

export const visualisation = [
  lesson('data-dense-tables-workflows', 'Dense tables and dashboard workflows',
    'Choose the density and table behaviour that fit station triage and detailed analysis.', {
      after: ['interaction-fitts-hick-laws', 'accessibility-wcag-audit'],
      outcome: 'Design a usable overview and a detail view that preserve actionable exceptions.',
      refs: ['UX-01', 'UX-04', 'UX-06', 'UX-19'],
      lab: 'dashboard-density', labPrompt: 'Compare all columns with triage columns. Filter to stale entries, then expand a station’s technical details.',
      labModelNote: 'Four synthetic stations and static observation ages. The table demonstrates search structure and semantics without estimating human scan speed.',
      concepts: [
        ['Density serves a task', 'Density is how much useful information fits in the space available. For shift triage, station, observation age and status support a rapid exception scan. A scientist comparing instruments may need wind, temperature and calibration metadata side by side. Provide separate overview and detail density, preserving station identity and filters across views. Avoid averaging away an exception when grouping sites.'],
        ['Make rows and columns readable', 'Use a caption, scoped headings and units. Align comparable numeric values by their digits, keep identifiers stable while sorting, expose the active sort in both visual and semantic form and distinguish missing values from zero. Filter feedback should show active predicates, a count and a clear reset. Keep the station identifier visible if the table uses a horizontally scrolling region.'],
        ['Preserve access as complexity grows', 'A native table is a good start for reading tabular data. Put sort buttons within headers and expose sort state on the sorted header. An editable grid requires an explicit keyboard interaction model and additional testing. Virtualised rendering can remove rows from assistive technology, browser search and copy workflows. Offer pagination or a complete data export when appropriate, and avoid shortcuts that intercept native controls.'],
      ],
      practice: [['A dashboard adds seven diagnostics to the main triage table. Which should be visible by default?', 'Keep columns required to decide which station to inspect and allow operators to disclose secondary details. Verify that stale and unknown states remain easy to distinguish and that detail is still reachable by keyboard.']],
      check: ['Filtering removes every row. Which feedback best supports recovery?', ['A blank table with no explanation', 'Replace it with a generic service error', 'Show zero matches, the active filter and a way to clear it'], 2, 'This distinguishes a valid empty result from loading or failure and lets operators change the query.'],
    }),
  lesson('scientific-viz-marks-channels', 'Scientific dashboards, time series and maps',
    'Match chart encodings to the question and communicate age, scale and missing measurements.', {
      after: ['data-dense-tables-workflows'], outcome: 'Select a coordinated table, map and trend view for station diagnosis.',
      refs: ['UX-06', 'UX-11'],
      illustration: true,
      concepts: [
        ['Begin with the decision and the data', 'On a station chart, a dot can stand for one reading. Its horizontal position can show time and its height can show temperature.\n\nA mark is a plotted object such as a point, line or area. A channel is a property such as position, length, hue or size. In Munzner’s framework, expressive encodings represent the data type, and effective encodings suit the comparison task. Position on a common scale supports precise magnitude comparisons. Hue can distinguish categories. Start with the question “Which station changed and when?” to choose the marks.'],
        ['Use the time axis honestly', 'Show times, units, aggregation, observation cadence and gaps. A connected line across an outage implies knowledge of intermediate behaviour. Prefer aligned small multiples on shared time axes to overlapping series with unrelated vertical scales. If axes differ, label them clearly and avoid implying a magnitude comparison. A selected point should also be available through a table or textual summary.'],
        ['Coordinate map, table and trend', 'Use mapped position to answer where and a table to compare exact values. Locate North 07 with a labelled symbol, then maintain selection and the same time filter in its trend. Include the timestamp for the map snapshot and distinguish background context from measurement values. A map footprint or sensor coverage region is distinct from the uncertainty of a measurement.'],
      ],
      practice: [['North 07 reports 10 m/s at 09:00 and 15 m/s at 09:05, with a known outage in between. How should the trend represent this?', 'Plot both observations, show the gap, and keep times, units and quality visible. The end points do not establish that wind rose smoothly.']],
      check: ['What is best for comparing exact wind speeds across four stations at a common time?', ['A table or position on a common scale', 'A hue wheel with one hue per decimal', 'A 3D pie with perspective'], 0, 'A table supplies exact readings, and aligned position supports magnitude comparison.'],
    }),
  lesson('colormaps-perceptual-uniformity', 'Scientific colormaps and missing data',
    'Choose a scale for ordered measurements, meaningful deviations or categories.', {
      after: ['scientific-viz-marks-channels'], outcome: 'Select and defend a colour scale and a missing-data cue for an atmospheric map.',
      refs: ['UX-04', 'UX-06', 'UX-23'],
      illustration: true,
      concepts: [
        ['Match scale to semantics', 'Wind speeds go from low to high, so they can use a scale that gets steadily lighter or darker. For values above and below normal, give the reference value a clear centre.\n\nUse a sequential scale for ordered wind speeds, a diverging scale for departures around a meaningful centre such as zero, and distinguishable categorical hues for types without order. Set the range and units on the legend. A change in scale between adjacent views can make equal values look different, so make any rescaling explicit.'],
        ['Inspect perceptual behaviour', 'A monotonic lightness ramp gives viewers another cue to order. Rainbow ramps can create sharp visual boundaries where the data vary smoothly and weak boundaries where the underlying change matters. Viridis and cividis are sequential candidates. Palette suitability depends on the display, task and background. Spot-check grayscale and colour-vision simulations, then evaluate quantitative readings and relevance with people.'],
        ['Reserve a separate cue for quality', 'No observation and low wind speed need separate encodings. Use a labelled pattern or outline for unavailable cells, keep a clearly labelled legend and expose alternative structured values. Use discrete bins when decisions depend on categories and annotate boundaries so readers can map colour back to value.'],
      ],
      practice: [
        ['An interpolated wind map uses the same colour for sensor outage and 0 m/s. How should it encode an observed 0 m/s?', 'Place the valid zero measurement at the low end of the labelled sequential wind scale.'],
        ['How should a wind map encode a missing observation during a sensor outage?', 'Give it a distinguishable symbol or pattern and define that cue in the legend. Label estimates if the map interpolates across the outage.'],
      ],
      check: ['Which scale fits wind speed departure from a meaningful zero reference?', ['Unordered colours with no legend', 'A diverging scale centred at zero', 'A colour assigned randomly per reading'], 1, 'The two sides encode the sign of departure and the centre marks the reference.'],
    }),
  lesson('uncertainty-visualization', 'Intervals, distributions and threshold decisions',
    'Show how different uncertainty displays answer different questions about a wind forecast.', {
      after: ['scientific-viz-marks-channels', 'colormaps-perceptual-uniformity'],
      outcome: 'Connect an uncertainty display to a probability question and state the model and its limits.',
      intuition: 'The North 07 operator wants to know whether the next wind reading might cross 15 m/s. A forecast of 12 m/s gives a centre, but the possible readings on either side determine the chance of crossing.',
      refs: ['UX-06', 'UX-24'],
      illustration: true,
      figureAfter: 'Two views of the same forecast',
      lab: 'uncertainty', labPrompt: 'Switch between an interval and equal-probability dots. Move the threshold from 12 to 15 m/s and compare dot counts with the model probability.',
      labModelNote: 'A single future observation follows an illustrative normal distribution with mean 12 m/s and standard deviation 3 m/s. The 20 dots are midpoint quantiles, with 5% mass represented by each. The probability uses a numerical normal CDF approximation.',
      concepts: [
        ['Two views of the same forecast', 'Suppose the next wind reading $X$ has a normal forecast distribution with centre $\\mu=12$ m/s and spread (standard deviation) $\\sigma=3$ m/s. A **prediction interval** describes plausible values for the next reading. The shaded axis below covers the central 90%. The normal model puts 90% of outcomes within 1.645 standard deviations of the centre, leaving 5% on each side. Multiply 1.645 by 3 m/s and subtract and add that distance to 12 m/s for bounds of about 7.1 to 16.9 m/s. In the second view, each dot stands for one 5% slice of the same forecast, placed at that slice’s midpoint in probability.'],
        ['Translate the decision threshold', 'The threshold 15 m/s lies $(15-12)/3=1$ standard deviation above the centre. A normal table gives about 84.1% of outcomes at or below that distance, leaving $100\\%-84.1\\%=15.9\\%$ above. Three of the 20 dots are above the line, a visual estimate of $3/20=15\\%$. The dots approximate the numerical probability because a threshold may cut through a slice. For an operator choosing what to do, show the exceedance probability with the horizon and model assumptions. See [Density, tails and the normal model](#course/probability-statistics-data-analysis/continuous-models) for an optional refresher on reading a normal table.'],
        ['Match the coverage to the time question', 'A band drawn around a forecast can answer a question about one time. A different question is whether all the future readings stay inside their respective bands together.\n\nA fan chart can show pointwise prediction intervals at several forecast times. A 90% **pointwise** band covers the reading at each named time with 90% probability under the model. **Whole-trajectory** coverage is the chance that all readings lie inside their bands together. For two independent horizons it would be $0.9\\times0.9=0.81$ for the two pointwise bands. For correlated readings, use the joint forecast to compute coverage. Hypothetical outcome plots can show sampled trajectories that retain those correlations. Include a static view and label which coverage you are showing.'],
      ],
      practice: [
        ['A fan chart shows that the 90% band crosses 15 m/s. Does that identify the exact chance of exceedance at that horizon?', 'The band gives two quantiles. Read or calculate exceedance from the full distribution, then name what was forecast and the horizon.'],
        ['An operator needs to know whether wind could exceed the limit at any of the next six readings. Would you show just the 90% pointwise band?', 'Show the forecast probability that at least one of the six readings exceeds the limit, calculated using their joint distribution. Label that event and time window. Six individually calibrated bands alone do not give the probability of the combined event.'],
      ],
      check: ['Which uncertainty summary helps directly with “How often might North 07 exceed 15 m/s?”', ['An unlabelled shaded band', 'The model exceedance probability with horizon and assumptions', 'The forecast mean by itself'], 1, 'Exceedance depends on the distribution relative to the threshold.'],
    }),
];

export const operations = [
  lesson('multimonitor-operator-consoles', 'Live monitoring and large displays',
    'Decide what belongs on each screen and keep the screens clear about what they show and when it last changed.', {
      after: ['data-dense-tables-workflows', 'uncertainty-visualization'],
      outcome: 'Design a workstation layout and a degraded-stream state for OpenSky.',
      refs: ['UX-02', 'UX-06', 'UX-07'],
      illustration: true,
      concepts: [
        ['Organise space by viewing task', 'On a multi-monitor workstation, place frequent interactive tasks within the operator’s primary visual area. Put secondary investigation and reference material nearby. Keep a chart and its critical legend together across bezels and consider font size at actual viewing distance. A shared wall display needs aggregate status readable from afar, while a personal workstation supports selection and acknowledgement. Test glare and contrast in realistic ambient light.'],
        ['Make time semantics explicit', 'Observation time is the sensor’s data time. Reception time is when it reached the platform. Display age against a documented clock, label UTC, and surface clock skew or unknown quality. If North 07 stops reporting, freeze its last value with an age and stale label. Avoid sorting active rows out from under a pointer or focus during live updates. Offer pause or snapshot while retaining a visible indication that fresh data may be waiting.'],
        ['Coordinate updates across views', 'Sample ingestion and display refresh can operate at different rates. Preserve meaningful extrema in aggregates, separate missing values from a steady signal and disclose when a chart shows rollups. Propagate station and range across views where comparison requires it and show when a panel is frozen independently. Define a fallback sequence for losing a secondary display or the feed.'],
      ],
      practice: [['The map keeps updating while the trend is paused at 09:00 UTC. Which cues does the operator need?', 'Clearly label map time and paused trend time, preserve the shared station label, and provide a return-to-live action. If clocks differ or data are stale, show the status explicitly before the user compares values.']],
      check: ['An observation is four minutes old but arrived a second ago. Which timestamp determines the age at the station?', ['The page render time alone', 'The reception time alone', 'The observation timestamp compared with the reference clock'], 2, 'Reception marks delivery. Freshness refers to when the measurement was made.'],
    }),
  lesson('situation-awareness-endsley', 'Situation awareness and automation',
    'Support perception, comprehension and projection during interrupted monitoring.', {
      after: ['working-memory-cognitive-load', 'multimonitor-operator-consoles'],
      outcome: 'Design cues for three levels of situation awareness and a way to evaluate them.',
      refs: ['UX-02', 'UX-07'],
      illustration: true,
      concepts: [
        ['Separate the three judgements', 'A reader first notices that a station has stopped reporting, then works out what that means for the handoff, then considers what will happen if it stays offline.\n\nEndsley distinguishes perception of relevant elements, comprehension of their meaning and projection of their likely future state. In OpenSky, perceive North 07 age 180 s. Comprehend that this reading is stale and cannot support a current calm-weather claim. Project that a longer outage will make the upcoming handoff unreliable unless another valid station or source can cover it.'],
        ['Keep the operator in the loop', 'Automation can rank suspect readings and reduce scanning. A quality classifier can also fail or be applied outside its context. Show its inputs, mode and last update, and provide a route to inspect raw data and override a provisional classification where authorised. At handoff, expose both the current mode and what was done automatically.'],
        ['Evaluate against the scene', 'In a controlled replay, freeze at planned points and ask factual, comprehension and projection probes based on the scenario and the operator’s goals. SAGAT is a freeze-probe approach with scenario-based scoring. SART is a subjective rating approach. The methods sample different evidence and a high self-rating can coexist with a wrong answer about the feed. Calibrate probes and account for disruption in the study design.'],
      ],
      practice: [
        ['A station value is blank. Write a perception probe.', '“What observation time was shown for North 07?” Score the reply against what the participant could actually see.'],
        ['A station value is blank. Write a comprehension probe.', '“Do the displayed values support a current wind estimate for North 07?” Score the reply against what the scripted evidence supports.'],
      ],
      check: ['Which statement demonstrates projection?', ['“No observations arrived in the last 180 seconds.”', '“The current station value is stale.”', '“If the interruption persists, the next report will need an explicitly marked substitute source.”'], 2, 'Projection uses current understanding to anticipate a likely future consequence.'],
    }),
  lesson('alert-prioritization-isa182', 'Alarm rationalisation and alert fatigue',
    'Separate actionable alarms from events and compare what a rationalised feed reveals.', {
      after: ['situation-awareness-endsley', 'accessibility-wcag-audit'],
      outcome: 'Rationalise a noisy notification list and preserve an actionable persistent queue.',
      refs: ['UX-02', 'UX-08', 'UX-31', 'UX-04'],
      lab: 'alarm-replay', labPrompt: 'Compare raw and rationalised views of the same minute. Find the North 07 outage, acknowledge it and compare the queue with the event ledger count.',
      labModelNote: 'A deterministic one-minute fixture contrasts message counts and a persistent status. It neither measures operator performance nor tests conformance to a process-industry standard.',
      concepts: [
        ['An event records and an alarm asks for action', 'The ISA-18.2 process-industry lifecycle provides a reference for alarm philosophy, identification, rationalisation, design, implementation, operation, maintenance, monitoring, change management and audit. For each candidate document cause, consequence, operator action, allowable response time and priority. Routine successful sync can be logged. Sustained loss of the station required for handoff can merit attention with a specific response. The OpenSky example borrows lifecycle concepts for a synthetic setting.'],
        ['Control chatter and queue growth', 'Chatter happens when a reading crosses back and forth over the alarm limit, repeatedly raising and clearing the alarm. A deadband uses a different clearing threshold from the one that raises it, and a delay can require persistence. Both can delay relevant information, so evaluate excursions and time-to-respond. Group repeated messages only when the source and response are shared. Shelving is temporary operator-initiated removal from annunciation, with reason, expiry and review. Distinguish it from designed suppression under documented conditions. Preserve history and visibility of suppressed states.'],
        ['Track burden and missed response separately', 'Alert fatigue is reduced responsiveness after repeated exposure to low-value or excessive alerts. Keep an active queue with priority, elapsed time, ack state and next action. Acknowledged means seen or owned under the defined workflow. Resolution requires separate evidence. In a noisy view, observe rate, standing messages, chatter and time spent in floods over a stated window. Evaluate detection, action correctness and recovery during the scenario. Different sites require different performance targets. Use a persistent visible queue and selective announcements instead of sending every update to a live region.'],
      ],
      examples: [{ title: 'Set priority from consequence and time to respond', text: 'North 07 is the required handoff station. Continued outage makes the current report unreliable. Assign High in this fixture and have the operator check retained history and file the outage handoff before the 45-second window closes. South 01 has unknown time and is outside this handoff, but a clock fault can make later reports misleading. Assign Medium, keep status Unknown and ask the maintainer to check synchronisation before the next review in five minutes. Routine successful refresh has no action and stays in the event log. The time budgets are synthetic.' }],
      practice: [
        ['A noncritical spare station drops one packet but still reports a usable timestamp. How should the system record the event?', 'Log the dropped packet. A single drop here offers no reason to interrupt the operator.'],
        ['What would justify an alarm after drops at a noncritical spare station?', 'Sustained gaps may threaten an upcoming operational decision. Annunciate when there is a consequence to communicate and an owner can take a concrete recovery or substitution action before the deadline.'], ['North 07 generates 20 repeated messages for one outage. What should an operator see?', 'Show one active outage entry with station, age, advised action and repeat count, keeping the raw history available. If authenticated acknowledgement is recorded, keep the entry active until recovery or authorised resolution.'],
      ],
      check: ['An operator acknowledges a stale-feed alarm. What changes?', ['Observation age becomes zero', 'The alarm acknowledgement state changes while the underlying condition may persist', 'All related event history is removed'], 1, 'Acknowledgement and resolution are different state transitions.'],
    }),
];
