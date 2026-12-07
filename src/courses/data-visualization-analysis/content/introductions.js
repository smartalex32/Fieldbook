export default {
  'questions-and-observations': {
    title: 'What question can these readings answer?',
    summary: 'Start with a concrete decision and check what one sensor record describes.',
    preparation: 'Start with everyday tables, an average and a graph. Statistical refreshers appear before model comparison and intervals.',
    concepts: [
      ['Start with the decision', 'A station team wants to know whether shade changes measured temperatures. First decide which temperatures, sites and times you can compare. A claim about the same sites at midday and a claim about the entire basin over a year need different observations.'],
      ['Check what a row represents', 'A record might be one scheduled station reading, one valid reading or the hourly average of several readings. An empty field and an expected row that never arrived tell different stories. Record that difference before calculating a summary.'],
    ],
  },
  'visual-encoding-and-exploration': {
    title: 'What does a chart ask the eye to compare?',
    summary: 'Choose a visual comparison for a question before adjusting colours or axes.',
    preparation: 'Bring the observation grain and quality flags from Questions and observations.',
    concepts: [
      ['Choose what each mark represents', 'Two dots on the same scale let you compare positions. Two bars invite a comparison of lengths from their baseline. Decide whether you want to show a difference between groups, the range within a group or a change over time before choosing the design.'],
      ['A summary can hide useful variation', 'Two stations with the same mean can have very different spreads. A distribution view keeps more of that evidence. Try a view that exposes individual observations as well as one that summarises them.'],
    ],
  },
  associations: {
    title: 'Why can grouped and pooled views disagree?',
    summary: 'Compare terrain groups before interpreting a relationship between shade and temperature.',
    preparation: 'Bring group averages and visual comparison. The regression lesson uses a fitted slope and shows why context matters when interpreting it.',
    concepts: [
      ['Group composition can change the comparison', 'Suppose most shaded readings come from one terrain and most open readings come from another. A pooled average reflects both the shade comparison and the mix of places. Changing that mix can change the pooled result even when every within-terrain comparison stays the same.'],
      ['A relationship suggests what to check next', 'Plot the groups and compare like conditions. A persistent difference is useful evidence about association. A claim about the effect of the shade itself also depends on how those sites and observations were chosen.'],
    ],
  },
  'time-and-signals': {
    title: 'What does the time axis represent?',
    summary: 'Trace a time stamp and consider what a sampling clock can miss.',
    preparation: 'Bring the distinction between scheduled and observed records. The [event-time refresher](#course/data-engineering/de-event-time) helps before aligning two streams.',
    concepts: [
      ['Record when the event happened', 'A sensor can buffer a reading before sending it. A chart of arrival time could show a communications outage where a chart of observation time shows the physical event. Preserve both timestamps if latency and the phenomenon matter.'],
      ['Samples leave gaps in the record', 'A fast repeating change can look slower when the recorder observes it at widely spaced times. A frequency view measures repetition in the sampled record, and shorter intervals of that record can show when the pattern changes.'],
    ],
  },
  'spatial-and-multivariate-data': {
    title: 'Where did a value come from?',
    summary: 'Keep location, direction and missing coverage visible when drawing a field.',
    preparation: 'Bring visual encodings and observation grain. Coordinates and relative directions support the field and map exercises.',
    concepts: [
      ['A surface can imply values between measurements', 'A field assigns a value at each position under a model or sampling scheme. A contour connects positions with the same value. Leave gaps visible when interpolation has no adequate evidence, especially where the device could not measure.'],
      ['Choose an encoding for the kind of value', 'Temperature is a scalar, a single quantity at a position. Wind also has direction. A colour for speed and an arrow for direction answer different questions. Show units and sign explicitly so the reader can interpret the image without relying on colour alone.'],
    ],
  },
  'comparison-and-uncertainty': {
    title: 'What does the uncertainty band describe?',
    summary: 'Separate uncertainty about a mean from spread in new readings.',
    preparation: 'Bring grouped comparisons and residuals as observed minus predicted. Review [confidence intervals](#course/probability-statistics-data-analysis/confidence-intervals) before computing the interval widths.',
    concepts: [
      ['Name the target before drawing the band', 'A mean summarizes many readings from the same conditions. An interval for the mean describes uncertainty in estimating that expected response. A prediction interval also includes the variation of a new observation. An observation outside the mean interval can be consistent with the model.'],
      ['Keep the comparison paired', 'Compare two simulation versions against the same observations at matching times and sites. A pooled score can improve while the candidate gets worse in calm conditions. Keep the slices visible and say which deployment mix the aggregate represents.'],
    ],
  },
  'analytical-dashboards': {
    title: 'What should change when a reader makes a selection?',
    summary: 'Follow a filter and a highlight across two linked views.',
    preparation: 'Bring chart selection, time alignment and the meaning of one record. JavaScript is used later to implement shared selection state.',
    concepts: [
      ['A filter and a selection have different jobs', 'Filtering to one terrain can remove readings from both charts. Selecting hours can highlight only part of that eligible set while keeping the rest as context. The two views need to agree about which records are eligible and which are highlighted.'],
      ['The user needs a way back', 'A cleared range and a range covering every hour can look identical in the picture. Their state can behave differently when the filter changes. Label the selection, provide a keyboard way to set it and make the clear action easy to find.'],
    ],
  },
  'evidence-and-release': {
    title: 'What must a reader be able to verify?',
    summary: 'Link a report claim to its figure, input and measured limitations.',
    preparation: 'Bring the observation audit, uncertainty comparison and dashboard state. This unit asks you to explain what those pieces establish.',
    concepts: [
      ['Make the claim specific enough to check', 'A report about a better forecast needs a comparison set, an error measure and the operating conditions. Keep the regime where the candidate worsens visible alongside the overall improvement. Describe the assumptions behind any uncertainty band.'],
      ['Make the result possible to repeat', 'Record the input snapshot, cleaning rules, units, software settings and the selected view behind the figure. A reader should be able to regenerate it and see where their own configuration or data would yield a different answer.'],
    ],
  },
};
