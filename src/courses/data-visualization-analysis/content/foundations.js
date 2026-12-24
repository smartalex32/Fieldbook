import { codeBlock, lesson } from './lesson.js';

export const questions = lesson({
  id: 'questions-and-hypotheses',
  title: 'Turn a decision into an analytical question',
  summary: 'Specify the population, comparison and evidence a decision would need.',
  outcome: 'Write an answerable descriptive, predictive or causal question and a practical decision threshold.',
  figureAfter: 'Match the question to the claim',
  conceptFigures: { 'Define the target before looking': 'practical-threshold', 'Distinguish exploration from confirmation': 'explore-confirm' },
  intuition: '“Is this café good?” is hard to answer. “Was the coffee hot on ten visits?” is easy. A vague question becomes useful once you say what you would count. In Cedar Basin, the staff can pay for a small forecast trial or for another season of measurements. Three people ask whether the ridge runs hotter, whether tomorrow’s peak can be predicted, and whether shade makes a station cooler. Each question needs its own evidence.',
  concepts: [
    ['Match the question to the claim', 'A **descriptive question** summarises observations you have. How warm was the ridge last week?\n\nA **predictive question** asks how well a method estimates something not yet seen, such as tomorrow’s peak.\n\nA **causal question** asks what would change if you did something, for example if you added shade to a station. An archive of shaded and open sites can describe how they differ. It does not show that shade is the reason, because the shaded sites may differ in other ways too. For that you need a comparison in which shade is the only important difference.'],
    ['Define the target before looking', 'The **target population** is everything your claim should cover, for example all afternoons at the monitored stations. A comparison then names the outcome, the groups or the method to beat, the period and the unit.\n\nA **hypothesis** is a statement you can test. A **null hypothesis** is the plain starting point, often “there is no difference on average”.\n\nA **practical threshold** is the smallest difference that would change your decision. Take it from the work itself, such as costs or safety, before you see the result. Fieldbook writes temperature differences in kelvins (K). A difference of 1 K is the same size as a difference of 1 °C.'],
    ['Distinguish exploration from confirmation', '**Exploration** looks for leads. You try plots, checks and different groupings.\n\n**Confirmation** tests one comparison that you fixed in advance, using data that played no part in finding it. Before you start, write down the outcome, the rules for leaving data out, the threshold and the data you will use. If you change anything later, record the change and the reason.\n\nThis matters because a wide search nearly always finds something that looks striking.'],
  ],
  examples: [['Specify the pilot question', 'For held-out afternoon station-hours in the monitored terrain, compare forecast absolute error against the current baseline on the same available cases. Require a mean improvement of at least 0.5 K before recommending a pilot. The threshold is a fictional operational requirement, and the estimate still needs uncertainty and coverage context.']],
  questions: [
    ['Rewrite “Does shade work?” as a descriptive question answerable from a station-temperature archive.', 'Ask how mean afternoon station-hour temperature differs between shaded and open stations on a specified set of dates. State the terrain and coverage so the comparison describes the available archive.'],
    ['You chose the noon endpoint after seeing all 24 hours. How can you test the noon hypothesis?', 'Label the discovery exploratory. Freeze noon, the comparison and the threshold, then evaluate them on new eligible days or an untouched block.'],
  ],
  sourceKeys: ['eda', 'abstraction', 'asa'],
});

export const grain = lesson({
  id: 'observation-grain-and-scale',
  title: 'Observation grain and measurement scales',
  summary: 'Separate rows, independent units, measurement scales and spatial support.',
  outcome: 'Write a grain and coverage contract that determines valid comparisons.',
  prerequisites: ['questions-and-hypotheses'],
  figureAfter: 'Write what one row means',
  conceptFigures: { 'Write what one row means': 'assignment-units', 'Ask what operations the scale allows': 'scale-types', 'Match measurement support and coverage': 'point-and-cell' },
  lab: 'row-meaning',
  labPrompt: 'Start with one row for each reading. Switch to A station and then to A terrain. Watch the number of rows, the highest value and the dashed mean.',
  labModelNote: 'The lab uses the 21 accepted readings of the Cedar Basin study data. Each row gets the same weight in the mean, however many readings it holds.',
  intuition: 'A pile of 24 receipts can be one person’s month or 24 people’s lunch today. The pile looks the same, but you can learn different things from it. Two files here each hold 24 temperatures. One covers 24 stations at noon. The other covers one station across a day.',
  concepts: [
    ['Write what one row means', '**Observation grain** says what one row stands for. One row per station and hour is a different table from one row per station. Write the grain down in a single sentence.\n\nThe **experimental unit** is the thing that received the treatment on its own. If shade was given to whole stations, the station is the unit. Its hourly readings describe that one station in detail, and they share its place, its sensor and its weather. More hours do not make more stations.\n\nKeep an identifier for each event, the station’s position, the units, the calibration version and the time that each reading covers.'],
    ['Ask what operations the scale allows', 'A **nominal scale** only names things, such as terrain types. An **ordinal scale** adds an order, such as poor, fair and good, but the steps have no fixed size.\n\nAn **interval scale** has steps of equal size and a zero that was simply agreed on. Degrees Celsius work this way. A rise of 6 °C is a real difference of 6 K, but 20 °C is not twice as hot as 10 °C.\n\nA **ratio scale** also has a true zero, as elapsed seconds do. Only there does “twice as much” make sense. Station numbers such as 1, 2 and 3 remain names, even though they look like numbers.'],
    ['Match measurement support and coverage', '**Measurement support** is the area or the time span that one value covers. A thermometer measures one point. A weather model may give the mean of a square that is 1 km wide. The two can differ although both are perfectly correct, so state how you match them.\n\n**Coverage** is the share of expected readings that you have. Compare the table with the schedule to find rows that never came.\n\nA mean over all readings gives more weight to stations that report more often. A mean over station means treats every station the same. Say which one you used.'],
  ],
  examples: [['Identify the experimental unit', 'Six stations each send 24 readings after shade is assigned to three stations. There are 144 rows, six assignment units and repeated measurements within each unit. If one station reports 12 hours, its coverage is 12/24 = 50%. The station’s mean and the count of valid hours belong together.']],
  questions: [
    ['Why is a station’s noon air temperature an imperfect check of a one-hour model-cell mean?', 'It has different spatial and temporal support. Align height, position and time support where possible and describe the mismatch that remains.'],
    ['Can 300 repeated hours from a single shaded station establish the variability across shaded stations?', 'The 300 hours describe one instrument and site across time. Between-station variability requires observations from multiple appropriately sampled stations.'],
  ],
  sourceKeys: ['abstraction', 'spatial', 'eda'],
});

export const quality = lesson({
  id: 'missing-outliers-and-normalization',
  title: 'Missing values, outliers and normalisation',
  summary: 'Audit gaps and extreme readings while preserving the data needed to compare policies.',
  outcome: 'Produce a reconciled quality summary and choose a transformation that preserves the intended comparison.',
  prerequisites: ['observation-grain-and-scale'],
  figureAfter: 'Track how observations become missing',
  conceptFigures: {
    'Track how observations become missing': ['three-kinds-missing', 'heat-failure'], 'An outlier is a question about evidence': 'outlier-fences',
    'Choose the reference for a transform': ['standard-score', 'range-on-new-data'],
  },
  lab: 'gap-choices',
  labPrompt: 'Station R1 has no value for hour 5. Try all four rules and watch the line and the dashed mean. Then switch off Keep the suspect 35 °C and compare again.',
  labModelNote: 'The readings are those of station R1 in the study data. The suspect value has not been explained yet, so the lab shows both choices.',
  intuition: 'A guest list has three kinds of silence. One person replied “not sure”, one reply card came back blank, and one never came back. Counting all three as “no” would be a mistake. Sensor data has the same problem. A logger on the ridge goes offline during a hot afternoon. Its last value is 31 °C and the next expected record is blank.',
  concepts: [
    ['Track how observations become missing', 'Keep three cases apart: a row that never arrived, a row that arrived without a value (a **null**) and a value that failed a check.\n\nThen ask why values are missing. They may be **missing completely at random**, as when a parcel of loggers is dropped by chance. They may be **missing at random**, a confusing name that means the gaps depend only on things you did record, such as the terrain. Or they may be **missing not at random**, when the lost value itself is the reason, as when heat switches a logger off.\n\nThe values you have cannot tell you which case applies. Try more than one believable assumption about the lost values, and always report how many readings were expected.\n\nFilling a gap with a guess, such as the mean or the median of the other readings, is called **imputation**. The filled values all sit in the middle, so the data looks calmer than it was. If the lost hours were the difficult ones, a forecast also looks better than it is.'],
    ['An outlier is a question about evidence', 'An **outlier** is a value far from the pattern you expect. It may be a broken sensor or the most important reading of the year. Check the sensor’s limits, the neighbouring stations, the time and the maintenance log before you decide.\n\nTo find candidates, sort the values. A quarter of them lie below the 25th percentile and a quarter above the 75th. The distance between these two is the **interquartile range (IQR)**, which holds the middle half. Values more than 1.5 IQR beyond it are worth a look.\n\nKeep the original value and your reason. Show the result with and without a case you cannot settle. The **median**, the middle value of the sorted list, moves little when one value is extreme.'],
    ['Choose the reference for a transform', 'Rescaling helps you compare quantities with different units or levels. “Normalised” can mean several things, so say which one you used.\n\n**Standardisation** subtracts a reference mean and divides by a reference **standard deviation**, the typical distance from that mean. The result counts spreads. If the reference values are all equal, the spread is zero and the score is undefined.\n\n**Min–max rescaling** puts a chosen range on a scale from 0 to 1. New data can fall outside. A **rate** divides by the amount of observation, such as alarms per station-hour.\n\nWork out the reference from the data you are allowed to know. If you include the readings you later test on, the test has already seen its answers.'],
  ],
  examples: [
    ['Keep quality disposition separate', 'Of 12 scheduled readings, nine pass, one is suspect, one arrives blank and one never arrives. Accepted coverage is 9/12 = 75%. If a documented check clears the suspect reading, accepted coverage becomes 10/12, about 83%. The two unavailable outcomes still represent scheduled hours.'],
    ['Count scheduled rows and observed values separately', codeBlock('python', `
import pandas as pd

data = pd.read_csv("observations.csv")  # Copy it from the course Sources page
assert not data.duplicated(["station", "hour"]).any()
accepted = data["temperature_c"].where(data["quality"].eq("valid"))
summary = data.assign(accepted=accepted).groupby("terrain")["accepted"].agg(
    scheduled="size", valid="count", mean_c="mean", median_c="median"
)
summary["coverage"] = summary["valid"] / summary["scheduled"]
print(summary)
`)],
  ],
  questions: [
    ['A reference temperature distribution has mean 20 °C and spread 2 K. What standardized score does a reading of 24 °C receive?', 'The difference is 4 K. Divide by 2 K to get a dimensionless score of 2.'],
    ['What standardized score does the usual mean-and-spread formula give when the reference spread is zero?', 'The score is undefined because its denominator is zero. Report a constant reference or use an alternative comparison that supports constant inputs.'],
    ['Why can median imputation make a forecast comparison look better?', 'It inserts artificial central values, reduces variability and may erase difficult periods. Compare candidates on the same verified outcomes and report the gaps.'],
  ],
  sourceKeys: ['eda', 'missingness', 'pandasMissing'],
});

export const marks = lesson({
  id: 'marks-and-chart-choice',
  title: 'Choose a chart by the comparison it supports',
  summary: 'Use marks and channels to show category magnitude, temporal change and association.',
  outcome: 'Choose a bar, line or scatter view from one declared analytical task.',
  prerequisites: ['observation-grain-and-scale'],
  figureAfter: 'Separate marks from visual channels',
  conceptFigures: { 'Make the intended comparison visible': 'line-or-bars', 'Preserve comparisons under crowding': ['overplotting', 'facet-scales'] },
  lab: 'chart-axes',
  labOptions: { task: 'choose' },
  labPrompt: 'Four questions and three charts give twelve combinations. For each question, guess which chart fits best, then try all three. Bars suit the question about wind better than the one about warmth. Find out why. Read what one mark stands for each time.',
  labModelNote: 'All twelve charts use the accepted readings of the Cedar Basin study data. Rings are open stations and diamonds are shaded ones. Dots are moved a little sideways so that equal values stay visible.',
  intuition: 'A hammer, a saw and a screwdriver are all good tools, and each is hopeless for the wrong job. Charts are the same. The operations lead has three jobs: compare two terrains, follow the warming of an afternoon, and see whether windy hours are cooler. No single chart does all three well.',
  concepts: [
    ['Separate marks from visual channels', 'A **mark** is a shape such as a point, a line or an area. A **channel** is a property of that shape which can carry a value: its position, length, angle, size or colour. **Encoding** means choosing which channel shows which data.\n\nChannels are not equally precise. Most people compare two positions on one shared scale very well. Lengths come next. Angles, areas and shades of colour are much harder to judge.\n\nSo give the most important number a position or a length. Use colour to tell groups apart.'],
    ['Make the intended comparison visible', '**Bars** show size as a length from a starting line. They suit amounts with a true zero, such as counts or wind speeds, for a few named groups. For temperatures in degrees Celsius use dots, because 0 °C is only an agreed point. Put the groups in a useful order.\n\n**Lines** join values that follow each other, usually in time. The line says that there is something between two points. Leave a gap where you do not know.\n\n**Scatter plots** place one dot for each pair of measurements, such as wind and temperature. They show whether two quantities move together, how much they spread, and which points are unusual.'],
    ['Preserve comparisons under crowding', '**Overplotting** means that marks cover each other. Make the dots see-through, or count them in small squares and colour the squares by the count.\n\nYou can also split the chart into **facets**, which are small copies of the same chart, one for each group. Give all facets the same scale if readers should compare sizes. If each facet has its own scale, say so clearly, because equal-looking slopes may then mean very different changes.'],
  ],
  examples: [['Match three views to their grain', 'Use two dots on a shared scale for two station mean temperatures with stated weights, one line of consecutive point readings for the afternoon trace and one scatter dot per time-aligned wind and temperature pair. The two means conceal the spread from hour to hour, so use the trace or distribution for questions about daily extremes.']],
  questions: [
    ['A chart connects Valley, Ridge and Marsh in alphabetical order. What would support a magnitude comparison?', 'Use bars from a meaningful zero or points on a shared scale. The labels do not imply continuous intermediate terrain classes.'],
    ['Two facets have the same visual slope but one spans twice the vertical range. Can you compare warming directly?', 'Compare numeric change per unit time or redraw with shared domains and compatible aspect. Apparent slope depends on both axis scales and plot geometry.'],
  ],
  sourceKeys: ['abstraction', 'encoding', 'interaction'],
});

export const axes = lesson({
  id: 'axes-and-aggregation',
  title: 'Axes, denominators and aggregation traps',
  summary: 'Audit geometric baselines, logarithms, averaging weights and misleading comparisons.',
  outcome: 'Explain which chart changes alter the displayed inference and how to repair them.',
  prerequisites: ['marks-and-chart-choice', 'missing-outliers-and-normalization'],
  figureAfter: 'Choose a baseline consistent with the mark',
  conceptFigures: {
    'Choose a baseline consistent with the mark': 'line-range', 'Read logarithms and dual axes carefully': ['log-scale', 'two-axes'],
    'Name the denominator and weighting rule': 'two-denominators',
  },
  lab: 'chart-axes',
  labOptions: { task: 'axis' },
  labPrompt: 'Move Axis starts at from 0 to 9 and watch the two bars. The counts stay at 10 and 11. Then switch on Draw dots instead of bars and compare.',
  labModelNote: 'The bars count the accepted readings of the Cedar Basin study data in each terrain. A count has a true zero, so with the full axis the bar lengths have the same ratio as the numbers. Temperatures in °C have no true zero, so the lab does not draw them as bars.',
  intuition: 'Hold a ruler against two children and cover the lowest metre with your hand. The part you can still see makes one child look twice as tall as the other. A report does the same when it cuts off the lower part of a bar chart. A difference of one reading has not changed, but it suddenly looks huge.',
  concepts: [
    ['Choose a baseline consistent with the mark', 'The **baseline** is the value at which the axis starts. A bar speaks through its full length, so its axis starts at zero. Cut the axis and the lengths no longer match the numbers.\n\nA dot or a line is read by its position. Its axis may cover a narrower range, so that small changes can be seen. Print the range, and do not zoom in so far that ordinary noise looks like a disaster. If two charts show swings, give them the same range before you compare their **amplitude**, the height of a swing above its middle line.\n\nIf zero has no real meaning, as with degrees Celsius, dots are often the better choice.'],
    ['Read logarithms and dual axes carefully', 'On an ordinary axis equal steps add the same amount. On a **logarithmic axis** equal steps multiply by the same factor. The distance from 1 to 10 is the same as from 10 to 100. This suits values that grow by a percentage. Zero and negative values have no place on it, so say what you did with them.\n\nA chart with **two vertical axes** is risky. You can slide and stretch one axis until any two lines seem to move together or to cross. Use two panels, one above the other, instead.'],
    ['Name the denominator and weighting rule', 'A percentage needs a “percent of what”. That is its **denominator**. A **pooled** rate puts all hours into one pot, so large sites count for more. An average of site rates treats every site as equal. Both can be right, and they answer different questions.\n\n**Aggregation** means replacing many values with one, such as a daily mean. It can hide small groups, short peaks and changes in who took part. Show the parts beside the total, over the same period, with the number of readings.\n\nAn **anomaly** is the difference from a reference. Say whose reference it is: one for all stations, or one for each.'],
  ],
  examples: [['Two coverage summaries', 'Valley reports 9 of 10 hours and Ridge reports 50 of 100. Pooled availability is 59/110 ≈ 54%. Equal-site availability is (90% + 50%)/2 = 70%. Use the first for a randomly drawn scheduled hour and the second for a randomly drawn site followed by a randomly drawn scheduled hour within it.']],
  questions: [
    ['A figure places 2, 4 and 8 on a log axis. Which changes have equal spacing?', 'The 2-to-4 and 4-to-8 changes both multiply by two. Equal differences of two original units would give different spacing.'],
    ['A daily mean is flat while a station briefly exceeds its limit. Which view should accompany the mean?', 'Show at least window maxima or observed points/intervals with the threshold, compatible time support and coverage. The daily mean cannot answer whether any sampled excursion happened.'],
  ],
  sourceKeys: ['encoding', 'abstraction', 'eda'],
});

export const distributions = lesson({
  id: 'distribution-displays',
  title: 'Read histograms, densities, boxes and violins',
  summary: 'Use distribution displays to compare shape, spread, tails and sample support.',
  outcome: 'Compare distributions using common bins and report sensitivity to an unusual reading.',
  prerequisites: ['missing-outliers-and-normalization', 'marks-and-chart-choice'],
  figureAfter: 'Counts and density answer different questions',
  conceptFigures: {
    'Counts and density answer different questions': 'hidden-peak', 'Smoothing and compact summaries discard different details': ['bumps-add-up', 'box-and-violin'],
    'Check assumptions by looking at shape': 'quantile-pairs',
  },
  lab: 'distribution',
  labPrompt: 'Start with six bins and move Number of bins to both ends. Then choose Density and Smooth curve. Finally switch off Include flagged 35 °C reading and watch the mean and the median.',
  labModelNote: 'The bins always divide the range from 17 to 35 °C into equal parts, and the last bin includes 35 °C. The 12 readings are a small made-up set, separate from the 21 accepted Cedar Basin readings. The flagged reading has not been explained, so the switch compares two choices.',
  intuition: 'The average guest at a family party is 35 years old. That could be a room full of 35-year-olds, or grandparents with their grandchildren. To know, you have to look at all the ages. Valley and Ridge pose the same riddle. They have similar middle values, but one has two clusters and the other a single high spike.',
  concepts: [
    ['Counts and density answer different questions', 'A **histogram** sorts readings into ranges called **bins** and draws one bar for each bin. If the bar shows a count, its height is the number of readings.\n\nIf the bar shows a **density**, the height is the share of readings divided by the width of the bin. The area of the bar is then the share. This keeps the picture fair when bins have different widths, and it lets you compare groups of different sizes.\n\nThe number and the position of the bins can hide a peak or make one up. Try several. Use the same bins for all groups and print how many readings each group has.'],
    ['Smoothing and compact summaries discard different details', 'A **kernel density estimate** draws a small smooth bump over each reading and adds up all the bumps. The **bandwidth** is the width of a bump. Narrow bumps turn chance into peaks. Wide bumps melt real peaks into one, and they can spill over into values that are impossible.\n\nA **violin plot** shows this curve and its mirror image. A **box plot** shows the median and the middle half of the readings, with lines called whiskers for the rest. State the rule for the whiskers. Neither one shows how many readings there are, so add the count or the dots.'],
    ['Check assumptions by looking at shape', 'A **quantile** is the value below which a given share of the readings lies. The median is the 50% quantile.\n\nA **quantile–quantile plot** compares two sets of readings rank by rank. It pairs the 10% quantile of one with the 10% quantile of the other, then the 20% quantiles, and so on. You can also compare readings with a reference shape.\n\nDots near a straight line mean that the shapes are alike, even if one set is warmer or more spread out. A bend shows that one side stretches further. Small samples wobble, so treat this as a hint and check it against the time order and what you know about the station.'],
  ],
  examples: [
    ['Compare unequal bin widths', 'A sample of 10 contributes four values to a 2 K bin and six to a 3 K bin. Both density heights are 0.2 per K. Their areas are 0.4 and 0.6. Using counts as bar heights with these widths would give misleading areas.'],
    ['Draw comparable densities', codeBlock('python', `
import matplotlib.pyplot as plt

valley = [18, 19, 19, 20, 21, 22]
ridge = [19, 21, 21, 22, 24, 27]
fig, ax = plt.subplots()
for name, values in [("Valley", valley), ("Ridge", ridge)]:
    ax.hist(values, bins=[17, 20, 23, 28], density=True, histtype="step",
            label=f"{name} (n={len(values)})")
ax.set(xlabel="Air temperature (°C)", ylabel="Density (1/K)")
ax.legend()
fig.savefig("terrain-histogram.svg", bbox_inches="tight")
`)],
  ],
  questions: [
    ['A violin has a second bump that disappears with a modest bandwidth increase. What should you report?', 'Treat the apparent second mode as sensitive to smoothing. Show raw values or common-bin histograms and look for a plausible subgroup before claiming a second population.'],
    ['Why can removing one real hot reading change the mean more than the median?', 'The mean includes its full magnitude, while the median mainly depends on rank near the centre. Report which statistical target matters and why the observation was retained or examined separately.'],
  ],
  sourceKeys: ['eda', 'histogram'],
});

export const exploration = lesson({
  id: 'exploratory-workflow',
  title: 'An exploratory workflow that leaves a trail',
  summary: 'Cross-check summaries, distributions, run order and paired views before committing to a model.',
  outcome: 'Write an exploratory data analysis plan with documented diagnostic branches.',
  prerequisites: ['distribution-displays', 'axes-and-aggregation'],
  figureAfter: 'Start with a coverage and shape inventory',
  conceptFigures: { 'Check time order and dependence': 'lag-pairs', 'Pair every lead with a diagnostic and a decision': 'step-in-order' },
  lab: 'order-in-time',
  labPrompt: 'Read the histogram, then choose Drift, Step and Wave. The histogram never changes. Decide from the two upper charts what happened each time. In Wave, set the lag to 4 and then to 8.',
  labModelNote: 'The lab uses one set of 24 invented readings and only changes their order. The correlation r runs from −1 to +1. Values near +1 mean that the pairs rise together, and values near 0 mean that there is no straight-line pattern.',
  intuition: 'A detective does not start with a theory. They walk through every room, note what is there and what is missing, and write it all down. Exploring data works the same way. In Cedar Basin the average looks steady. Only when someone draws the readings in the order they were taken does it show that one instrument jumped, exactly when its calibration file changed.',
  concepts: [
    ['Start with a coverage and shape inventory', '**Exploratory data analysis (EDA)** means getting to know data through simple charts and summaries before you trust it.\n\nBegin with what is missing. Count expected and received rows for each station and hour, and look for duplicates and impossible values. Then compare the shapes of the groups with the same bins.\n\nNote for every value whether it is raw, calculated, flagged or filled in. Keep the picture of all data next to any picture of a part.'],
    ['Check time order and dependence', 'Draw the readings in the order in which they were taken. This is a **run-order plot**. It reveals a slow drift or a sudden step that no histogram can show.\n\nA **lag plot** pairs each reading with an earlier one. If the dots gather along a rising diagonal, neighbouring readings resemble each other. This is called **serial dependence**. Trends and cycles can cause it too.\n\nThe **four-plot** puts four views side by side: run order, lag plot, histogram and a quantile plot against a reference shape. If something is wrong, it usually shows in one of them.'],
    ['Pair every lead with a diagnostic and a decision', 'A new pattern can come from the weather, from an instrument or from the way you chose the rows. For each lead, write down three things: what might explain it, what would prove you wrong, and what you would do differently.\n\nSplit the chart by terrain or time to see whether the pattern holds in each part.\n\nSave the query, the data version and the chart settings, so that somebody else can draw the same picture.'],
  ],
  examples: [['Diagnose the step', 'At 13:00 the raw Ridge series jumps 2 K while the neighbouring stations remain stable. Mark the maintenance time, compare their pre/post differences at aligned timestamps and check the calibration version. Preserve the series and annotate the event while the cause remains open.']],
  questions: [
    ['A histogram looks symmetric while the run-order trace drifts. Can a stable independent model be taken for granted?', 'The marginal shape hides time order. Investigate drift and serial structure, and use a validation design that preserves time dependence.'],
    ['What evidence should survive a rejected exploratory plot?', 'Keep the data revision, filter and transform, observed pattern, reason the view was rejected and any consequences for later confirmatory work.'],
  ],
  sourceKeys: ['eda', 'residuals', 'reproducibility'],
});

export const confounding = lesson({
  id: 'regression-and-confounding',
  title: 'Regression, confounding and coverage bias',
  summary: 'Compare fitted and stratified relationships and identify when a pooled pattern can reverse.',
  outcome: 'Explain a pooled reversal using explicit group weights, then bound the observational claim.',
  prerequisites: ['exploratory-workflow'],
  figureAfter: 'A regression line summarises an association',
  conceptFigures: {
    'A regression line summarises an association': 'leverage', 'Confounding can change the pooled story': ['trend-reversal', 'terrain-behind-both'],
    'Adjustment needs a causal and sampling story': ['cause-or-step', 'no-overlap'],
  },
  lab: 'confounding',
  labPrompt: 'The ring is the mean of all open readings and the diamond the mean of all shaded ones. Raise Ridge share, open group to 80% so that both groups have the same mix. Watch the red arrow turn round.',
  labModelNote: 'The four terrain means come from a separate set of 200 historical readings in the study data. They stay fixed. Nobody assigned shade at random, so the lab shows an association.',
  intuition: 'A bakery sells more ice cream on days when more people get sunburnt. Ice cream does not burn skin. Sunny days cause both. In Cedar Basin, shaded stations look warmer when all readings are averaged. Yet on the ridge the shaded stations are cooler, and in the valley too. Something behind the scenes affects both numbers.',
  concepts: [
    ['A regression line summarises an association', '**Simple linear regression** draws one straight line through a cloud of dots. Its **slope** says how much the outcome changes, on average, when the other quantity goes up by one. That other quantity is called the **predictor**. A model may hold several, and the ones added only to make the comparison fair are called **covariates**. A **residual** is what is left: the observed value minus the value on the line.\n\nThe usual method, **ordinary least squares**, picks the line with the smallest sum of squared residuals. Squaring makes large misses count heavily.\n\nA dot far to the left or right has high **leverage**: it can turn the whole line. Look at the dots, not only at the slope. The line also says nothing about values beyond the ones you measured.'],
    ['Confounding can change the pooled story', 'A **confounder** affects both the thing you compare and the outcome. Terrain can decide where shade gets built, and it also changes the temperature.\n\nCompare within each terrain. If you need one overall number, give both groups the same mix of terrains. This is called **standardising** the groups. The groups of a study are also called its **arms**, here shaded and open.\n\nA trend that turns round when groups are combined is known as **Simpson’s paradox**. Missing data can cause a similar error, for example if the hottest hours are lost at only one kind of station.'],
    ['Adjustment needs a causal and sampling story', 'Comparing within terrain removes one confounder. Wind, the exact position or failures may still differ. Check that both groups were measured in each terrain and at each time of day. Where one group is missing, a fitted line has to guess. This is called **extrapolation**.\n\nDo not adjust for everything. If shade cools the ground and the ground cools the air, then “adjusting” for ground temperature removes part of the effect you want to see. Decide what to include from what you know about how the numbers came about. This chain of causes is called the **data-generating mechanism**.\n\nThe strongest support for a causal claim comes from giving shade to stations at random.'],
  ],
  examples: [['Reconcile a reversal', 'Valley open and shaded means are 18 and 16 °C. Ridge means are 28 and 26 °C. With 20% ridge in open, its pooled mean is 20 °C. With 80% ridge in shade, its pooled mean is 24 °C. Shade minus open is +4 K pooled and −2 K in each terrain. Standardising both groups to 50% ridge gives 21 and 23 °C for shade and open respectively, restoring −2 K as a standardised association.']],
  questions: [
    ['A year with no open Ridge station still yields a regression coefficient for shade. What does the data lack?', 'Direct shaded-versus-open overlap in Ridge. A Ridge-specific comparison would rely on assumptions about the response elsewhere or need additional measurements.'],
    ['A fitted wind slope is −0.8 K per m/s. How do you read a 2 m/s predictor increase?', 'The fitted mean response is 1.6 K lower over that interval under the stated model and covariates. A causal interpretation needs further assumptions about the data-generating mechanism.'],
  ],
  sourceKeys: ['eda', 'residuals', 'abstraction', 'asa'],
});
