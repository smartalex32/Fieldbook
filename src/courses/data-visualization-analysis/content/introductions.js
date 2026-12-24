export default {
  'questions-and-observations': {
    title: 'What question can these readings answer?',
    summary: 'Start with a concrete decision and check what one sensor record describes.',
    preparation: 'Start with everyday tables, an average and a graph. Statistical refreshers appear before model comparison and intervals.',
    intuition: 'You put a thermometer in the garden shade and another by the sunny wall. The wall reads 4 degrees more. Is that the sun, the warm bricks, or a cheap thermometer? The two numbers alone cannot say. This course is about asking a question that the numbers can answer, and then drawing them so that others see the answer too.',
    figures: { 'Start with the decision': 'cells-needed', 'Check what a row represents': 'hour-of-slots' },
    concepts: [
      ['Start with the decision', 'The course follows a made-up weather study in a valley called Cedar Basin. The team there wants to know whether shade changes the temperatures it measures.\n\nFirst decide which temperatures, sites and times you can compare. A claim about the same sites at midday needs only a few readings. A claim about the entire basin over a year needs far more.'],
      ['Check what a row represents', 'A table row might be one expected reading, one reading that passed a check, or the average of several readings in an hour. You cannot tell from the number alone.\n\nAn empty field and an expected row that never arrived also tell different stories. In the first case the sensor was talking but had no value. In the second it was silent. Record that difference before you calculate a summary.'],
    ],
  },
  'visual-encoding-and-exploration': {
    title: 'What does a chart ask the eye to compare?',
    summary: 'Choose a visual comparison for a question before adjusting colours or axes.',
    preparation: 'Bring the idea of what one row stands for, and the quality flags, from Questions and observations.',
    intuition: 'Ask two children to stand back to back and you see at once who is taller. Ask them to stand on different steps and you have to guess. A chart works like the floor they stand on. It decides which comparisons are easy, which are hard and which go wrong.',
    figures: { 'Choose what each mark represents': 'position-or-length', 'A summary can hide useful variation': 'same-mean-spread' },
    concepts: [
      ['Choose what each mark represents', 'A **mark** is any shape that carries data, such as a dot, a bar or a line. Two dots on the same scale let you compare positions. Two bars invite you to compare lengths, starting from the line they stand on.\n\nBefore you choose, decide what you want to show: a difference between groups, the range inside one group, or a change over time.'],
      ['A summary can hide useful variation', 'Two stations with the same mean can behave very differently. One stays nearly constant and the other swings from cold to hot. A chart of the means shows them as equal.\n\nLook at the individual readings as well as at the summary. Drawing each reading as a dot is often enough.'],
    ],
  },
  associations: {
    title: 'Why can grouped and pooled views disagree?',
    summary: 'Compare terrain groups before interpreting a relationship between shade and temperature.',
    preparation: 'Bring group averages and visual comparison. The regression lesson fits a straight line and shows why the context matters when you read it.',
    intuition: 'Hospital patients are ill more often than people at home. That does not mean hospitals make people ill. Those who go there were ill already. Whenever two groups differ in more than one way, a simple average can point at the wrong reason.',
    figures: { 'Group composition can change the comparison': 'mix-of-places', 'A relationship suggests what to check next': 'like-with-like' },
    concepts: [
      ['Group composition can change the comparison', 'Suppose most shaded readings come from the hot ridge, and most open readings come from the cool valley. An average over all places then mixes two things: the shade and the kind of place.\n\nChange the mix and the overall average changes, even if nothing changes at any single station.'],
      ['A relationship suggests what to check next', 'Draw the groups separately and compare like with like: ridge with ridge, valley with valley. If the difference stays the same in every group, you have found a reliable **association**, which means that two things occur together.\n\nTo say that shade causes the difference, you also need to know how the sites were chosen.'],
    ],
  },
  'time-and-signals': {
    title: 'What does the time axis represent?',
    summary: 'Trace a time stamp and consider what a sampling clock can miss.',
    preparation: 'Bring the distinction between scheduled and observed records. The [event-time refresher](#course/data-engineering/de-event-time) helps before aligning two streams.',
    intuition: 'A postcard written on Monday may arrive on Friday with three others. If you file your friend’s holiday by arrival date, everything seems to happen on Friday. Sensor readings travel too, and each one can carry both dates.',
    figures: { 'Record when the event happened': 'event-or-arrival', 'Samples leave gaps in the record': 'slow-from-sparse' },
    concepts: [
      ['Record when the event happened', 'A sensor can store its readings and send them later, for example when a radio link comes back. A chart drawn by arrival time then shows the broken link. A chart drawn by measurement time shows the weather.\n\nKeep both times. You need the first to study the air and the difference between them to study the delay.'],
      ['Samples leave gaps in the record', 'A recorder looks at the signal only at certain moments, called **samples**. Between two samples anything can happen. If a change repeats quickly and the recorder looks rarely, the dots can trace out a slow swing that does not exist.\n\nLater in this unit you will count how often a pattern repeats, which is its **frequency**, and find out when that pattern changes.'],
    ],
  },
  'spatial-and-multivariate-data': {
    title: 'Where did a value come from?',
    summary: 'Keep location, direction and missing coverage visible when drawing a field.',
    preparation: 'Bring visual encodings and observation grain. Coordinates and relative directions support the field and map exercises.',
    intuition: 'A weather map paints the entire country in smooth colours, but the thermometers stand in only a few places. Everything between them is calculated. That is useful, as long as you can still see where the thermometers are.',
    figures: { 'A surface can imply values between measurements': 'between-measurements', 'Choose an encoding for the kind of value': 'number-or-arrow' },
    concepts: [
      ['A surface can imply values between measurements', 'A **field** gives a value to every position, such as the temperature at every point of a valley. You never measure all of them. The values between stations come from a rule or a model.\n\nA smooth picture hides this. Show where the readings were taken, and leave a visible gap where nothing supports a value.'],
      ['Choose an encoding for the kind of value', 'Temperature is a **scalar**, a single number at each position. Wind also has a direction, which makes it a **vector**. A colour works well for the first and an arrow for the second.\n\nShow units and the plus or minus sign in writing too, so that nobody depends on colour alone.'],
    ],
  },
  'comparison-and-uncertainty': {
    title: 'What does the uncertainty band describe?',
    summary: 'Separate uncertainty about a mean from spread in new readings.',
    preparation: 'Bring grouped comparisons and residuals as observed minus predicted. Review [confidence intervals](#course/probability-statistics-data-analysis/confidence-intervals) before computing the interval widths.',
    intuition: 'You know quite well how long your trip to work takes on average. You still cannot say how long it will take tomorrow. Both statements deserve a range, and the second range is much wider.',
    figures: { 'Name the target before drawing the band': 'mean-or-next', 'Keep the comparison paired': 'average-hides' },
    concepts: [
      ['Name the target before drawing the band', 'A shaded band around a line can mean two very different things. It may show how well you know the **mean** of many readings. Or it may show where a **single new reading** is likely to fall.\n\nThe second band is wider, because a single reading scatters. A reading outside the narrow band is therefore no surprise and no proof that the forecast is wrong.'],
      ['Keep the comparison paired', 'To compare two versions of a forecast, let both predict the same readings, at the same times and places. This is a **paired** comparison.\n\nThen look inside the average. A new version can improve the overall score and still get worse in calm weather. Show the groups, and say which mix of weather the overall number stands for.'],
    ],
  },
  'analytical-dashboards': {
    title: 'What should change when a reader makes a selection?',
    summary: 'Follow a filter and a highlight across two linked views.',
    preparation: 'Bring chart selection, time alignment and the meaning of one record. JavaScript is used later to implement shared selection state.',
    intuition: 'In a photo album you can take out all pictures without your sister, or you can put a sticky note on every picture that shows her. Afterwards the album looks very different. A dashboard offers the same two actions, and readers have to know which one they used.',
    figures: { 'A filter and a selection have different jobs': 'filter-or-highlight', 'The user needs a way back': 'cleared-or-all' },
    concepts: [
      ['A filter and a selection have different jobs', 'A **dashboard** is a page with several charts of the same data that react to the reader.\n\nA **filter** removes readings. If you choose only the ridge, the valley readings leave every chart. A **selection** marks some readings and keeps the others as background. All charts on the page must agree on what was removed and what is marked.'],
      ['The user needs a way back', 'No selection and a selection of every hour can look almost alike. They are different states, and they react differently when the filter changes.\n\nSay in words which state applies. Let people set the selection with the keyboard, and make the button that clears it easy to find.'],
    ],
  },
  'evidence-and-release': {
    title: 'What must a reader be able to verify?',
    summary: 'Link a report claim to its figure, input and measured limitations.',
    preparation: 'Bring the observation audit, uncertainty comparison and dashboard state. This unit asks you to explain what those pieces establish.',
    intuition: 'A good recipe lists amounts, oven heat and time, so that a stranger can bake the same cake. “My cake is the best” is no recipe. A report should be written like the recipe: another person can repeat the steps and see whether the result comes out.',
    figures: { 'Make the claim specific enough to check': 'vague-or-checkable', 'Make the result possible to repeat': 'moving-input' },
    concepts: [
      ['Make the claim specific enough to check', '“The new forecast is better” cannot be checked. Better at what, by how much, compared with what and on which cases?\n\nName the measure, the unit, the comparison and the conditions. If the new version gets worse in calm weather, say so next to the good news. If you draw a band, say what it means.'],
      ['Make the result possible to repeat', 'Keep a copy of the data as it was on that day. Record the cleaning rules, the units, the settings of the software and the selection behind each figure.\n\nThen another person can produce the same figure. If they get another result, they can find out whether the data, the rules or the settings differ.'],
    ],
  },
};
