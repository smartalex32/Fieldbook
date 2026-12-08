import { codeBlock, lesson } from './lesson.js';

export const questions = lesson({
  id: 'questions-and-hypotheses',
  title: 'Turn a decision into an analytical question',
  summary: 'Specify the population, comparison and evidence a decision would need.',
  outcome: 'Write an answerable descriptive, predictive or causal question and a practical decision threshold.',
  intuition: 'Cedar Basin staff can fund either a limited forecast pilot or another season of observations. Three people ask whether the ridge runs hotter, whether tomorrow’s peak can be predicted and whether shade makes a station cooler.',
  concepts: [
    ['Match the question to the claim', 'A descriptive question summarises a defined set of observations. A predictive question asks how accurately a method estimates an unseen outcome, such as tomorrow’s peak. A causal question asks what would change under an intervention, for example adding shade to the same kind of station. An archive of shaded and open sites can describe their differences. Estimating the cooling attributable to shade requires a credible comparison design.'],
    ['Define the target before looking', 'A target population is the set a claim should cover. A comparison specifies the outcome, group or baseline, period and unit that contribute evidence. A hypothesis is a testable proposed relationship. Write a null hypothesis, such as zero mean paired difference, only after defining the pairing and target. A practical threshold is the smallest difference that would change a decision. Set it from operating consequences before judging the visual result.'],
    ['Distinguish exploration from confirmation', 'Exploration generates leads through plots, checks and reasonable transformations. Confirmation evaluates a predeclared contrast on independent or prospectively collected evidence. Freeze the endpoint, exclusions, threshold and evaluation data before a confirmatory comparison. Record any later changes and what motivated them.'],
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
  intuition: 'Two files each report 24 temperatures. One covers 24 stations at noon and the other covers one station across a day.',
  concepts: [
    ['Write what one row means', '**Observation grain** says what one row stands for. A table with one row per station-hour records different evidence from a table with one row per station. The experimental unit is the entity that independently receives an intervention. Hourly repeats on a station describe its trajectory and share context. If shade was assigned per station, the station is the experimental unit even when many rows contribute measurements. Keep event identifiers, station coordinates, time support, units and calibration version.'],
    ['Ask what operations the scale allows', 'A nominal scale distinguishes categories such as terrain class. An ordinal scale adds order, for example quality ranks, without equal distances between ranks. An interval scale has meaningful differences, as in °C, with an arbitrary origin for ratios. A ratio scale additionally has a meaningful zero, as in elapsed seconds. Labels that happen to be integers remain labels. A 6 °C rise is a 6 K difference, while 20 °C is not twice as hot as 10 °C.'],
    ['Match measurement support and coverage', '**Measurement support** is the area or time span covered by one value. A point sensor and a 1 km cell average can differ even with perfect instruments. Compare them after stating how the cell is mapped to the point and window. Use an expected sampling schedule to count absent rows. A mean over reported readings weights frequent reporters more heavily than a mean giving each station equal weight.'],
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
  intuition: 'A ridge logger goes offline during a hot afternoon. Its last transmitted value is 31 °C and its next expected record is blank.',
  concepts: [
    ['Track how observations become missing', 'An absent schedule row, a received null and a quality-screened value need distinguishable flags. Missing completely at random means the mechanism is unrelated to observed and unobserved study measurements. Missing at random allows dependence on observed information after conditioning on it. Missing not at random allows dependence on a missing value even after that conditioning. A heat-triggered failure can undercount hot readings. The observed values alone generally cannot distinguish those mechanisms. Compare plausible missing-value scenarios and report the denominator.'],
    ['An outlier is a question about evidence', 'An outlier is a value far from an expected pattern. Inspect sensor limits, neighbouring stations, time context and maintenance records before labelling it invalid. The interquartile range (IQR) is the difference between the 75th and 25th percentiles. Fences 1.5 IQR outside those quartiles flag cases for inspection. Keep the original value and reason. Compare results with and without an unresolved extreme, and use the median or IQR when the goal needs a resistant summary.'],
    ['Choose the reference for a transform', 'Standardisation expresses a value as the difference from a reference mean divided by a reference standard deviation. A zero reference spread makes this operation undefined. Fitting the reference using future or held-out values leaks information into evaluation. Min–max rescaling uses a declared reference range and can produce values beyond 0–1 on new data. A rate divides by exposure, such as observations per station-hour. State which interpretation the word normalisation carries.'],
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
  lab: 'chart-axes',
  labPrompt: 'Compare the terrain bars, the ordered time series and the paired temperature–wind scatter. Identify what counts as one mark in each view.',
  labModelNote: 'The bars use illustrative category means. The line and scatter use six readings from the study fixture. A visible association in the scatter does not establish an intervention effect.',
  intuition: 'The operations lead wants to compare terrain averages, track afternoon warming and see whether the air is cooler when wind is stronger.',
  concepts: [
    ['Separate marks from visual channels', 'A mark is a geometric element, such as a point, line or area. A channel is a property such as position, length, size, hue or shape. Encoding maps data to these properties. Aligned position on a common axis normally supports more precise numeric comparisons than angle or colour. Use hue to distinguish categories and length or aligned position for quantitative comparisons when feasible.'],
    ['Make the intended comparison visible', 'A bar uses length from a baseline to compare category magnitudes. A line connects values in a meaningful order, usually time. A gap can indicate a missing interval when continuity is unsupported. A scatter plot places each paired observation at two quantitative coordinates, making associations, spread and unusual points visible. Order bars by a meaningful ordinal category or documented comparison. Avoid sorting an ordered timeline by the outcome.'],
    ['Preserve comparisons under crowding', 'Overplotting occurs when marks hide one another. Try transparent marks, aggregation into bins with clear counts, or facets. A facet repeats a chart for each subgroup. Share axis domains when the viewer should compare magnitudes across panels. An independently scaled panel may show local shape more clearly, so disclose local scales and provide an aligned comparison for absolute values.'],
  ],
  examples: [['Match three views to their grain', 'Use two bars for two station means with stated weights, one line of consecutive point readings for the afternoon trace and one scatter dot per time-aligned wind and temperature pair. The aggregate bars conceal hourly variance, so use the trace or distribution for questions about daily extremes.']],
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
  lab: 'chart-axes',
  labPrompt: 'In the bar view, switch the baseline from 0 °C to 18 °C. Compare the readout for the same 20 °C and 22 °C values.',
  labModelNote: 'The bars intentionally use °C to isolate a display effect. Ratios of drawn lengths are not ratios of thermodynamic temperature.',
  intuition: 'A report makes an unchanged 2 K difference look much larger by cutting away the lower part of the bar chart.',
  concepts: [
    ['Choose a baseline consistent with the mark', 'A bar communicates a difference from its starting position. Truncating that origin changes the apparent length ratio. Use zero when showing magnitudes whose meaningful reference is zero, or choose a point plot or labelled deviations when the origin is arbitrary. A time-series line can use a limited vertical range to resolve variation. State the range and avoid letting an extreme crop imply a large absolute change.'],
    ['Read logarithms and dual axes carefully', 'Equal positive intervals on a base-10 log axis represent equal ratios. Values 1, 10 and 100 are equally spaced. Plain logarithms require positive inputs, so disclose any exclusion or alternate transform. Two independently scaled axes can make unrelated lines appear to align. Prefer aligned small multiples, or a documented common reference when relative changes are the question.'],
    ['Name the denominator and weighting rule', 'A pooled rate is total events divided by total eligible exposure. Averaging site rates with equal site weight answers a different question. Aggregation can hide small groups, brief peaks and changes in who contributed. Compare stratified and pooled views on the same windows and label the coverage. A per-station anomaly requires an explicit shared or station-specific reference.'],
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
  lab: 'distribution',
  labPrompt: 'Start with six bins in count mode. Switch to density, change the bin count, then exclude the flagged observation. Watch how the spread and mean change relative to the median.',
  labModelNote: 'The histogram domain stays fixed. It includes the flagged observation whenever the checkbox is on. Bin density integrates to one over the displayed domain.',
  intuition: 'Valley and Ridge have similar medians. One terrain has two clusters and another has a single high spike that could be genuine.',
  concepts: [
    ['Counts and density answer different questions', 'A histogram groups values into intervals called bins. With counts, height is the number of values in a bin. With density, height is count divided by sample size and bin width. Bin area is then a probability fraction, even with unequal widths. Bin width and origin can hide or suggest modes. Hold edges fixed between groups and add sample sizes.'],
    ['Smoothing and compact summaries discard different details', 'A **kernel density estimate** draws a small smooth bump around each reading, then adds the bumps to show where readings cluster. Its bandwidth is the width of those bumps and controls visible detail. Small bandwidth can make noise look like modes. Large bandwidth can merge real peaks or smooth across a physical boundary. A violin shows mirrored density and can hide unequal group sizes. A box plot shows median and quartiles, and its whisker rule must be stated. Add raw marks or counts for small samples.'],
    ['Check assumptions by looking at shape', 'A **quantile–quantile plot** compares values at the same percentiles. For example, pair the value that 10% of the readings fall below with the 10th-percentile value from the reference distribution. An approximately straight comparison against a reference supports similar shape up to shift and scale. Curvature can reveal skew or tail differences, and small samples can wander even when the reference is reasonable. The display is diagnostic evidence alongside the grain, time order and a plausible mechanism.'],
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
  intuition: 'The basin-wide average is steady. A run-order plot shows that one instrument stepped upward exactly when its calibration file changed.',
  concepts: [
    ['Start with a coverage and shape inventory', 'Exploratory data analysis (EDA) uses plots and summaries to uncover patterns and assess assumptions. Count expected and observed rows by station and time, check domains and duplicates, then compare distributions with shared bins. Record whether a value was raw, derived, flagged or imputed. Preserve views for both the full eligible set and declared subsets.'],
    ['Check time order and dependence', 'Plot values in sequence to find drift or a persistent step. A lag plot pairs each value with a previous value at a stated lag. For regularly spaced records, concentration around a diagonal can reflect serial dependence. Cycles and trends can also create that shape. A four-plot combines run order, lag, histogram and a reference probability plot so that failures of stability, independence or distribution shape become visible together.'],
    ['Pair every lead with a diagnostic and a decision', 'Plot temperature against wind and condition on terrain or time. A new pattern can come from an instrument change, a selected subset or a physical process. Write down the candidate explanation, a disconfirming check and which analysis would change. Save the query, data version, intended scale and figure parameters so another analyst can regenerate the evidence.'],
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
  lab: 'confounding',
  labPrompt: 'Read the pooled comparison, then select By terrain. Return to Pooled and set the open group’s ridge share to 80% to match the shaded group.',
  labModelNote: 'Group means are fixed and only composition changes. The controls describe an observational comparison with no randomised assignment.',
  intuition: 'Shade looks warmer when all stations are combined. Within both Ridge and Valley, shaded readings are cooler.',
  concepts: [
    ['A regression line summarises an association', 'Simple linear regression describes a response as a fitted intercept plus slope times a predictor. Ordinary least squares chooses coefficients that minimise the sum of squared vertical residuals. A residual is observed minus predicted. A predictor value far from the rest can have high leverage, meaning it can strongly affect the estimated slope. Inspect points and residuals by time and terrain. A slope describes the represented range and covariates.'],
    ['Confounding can change the pooled story', 'A confounder is a variable that can affect both exposure and outcome and thereby distort a causal comparison. Terrain can influence where shade structures are placed and the underlying temperature. Compare within terrain and standardise to a stated common terrain mixture. A reversal between pooled and subgroup comparisons is often called Simpson’s paradox. Selection can also bias results when eligible hours or stations are disproportionately missing.'],
    ['Adjustment needs a causal and sampling story', 'A within-terrain association can still reflect wind, station placement or outage patterns. Check whether both exposure groups are represented within each relevant terrain and time band. A model extrapolates where a group has no comparable observations. Adjusting for a consequence of the intervention may remove part of the effect of interest, so choose variables using study design and subject knowledge. A randomised or otherwise credible comparison supports a stronger causal claim.'],
  ],
  examples: [['Reconcile a reversal', 'Valley open and shaded means are 18 and 16 °C. Ridge means are 28 and 26 °C. With 20% ridge in open, its pooled mean is 20 °C. With 80% ridge in shade, its pooled mean is 24 °C. Shade minus open is +4 K pooled and −2 K in each terrain. Standardising both groups to 50% ridge gives 21 and 23 °C for shade and open respectively, restoring −2 K as a standardised association.']],
  questions: [
    ['A year with no open Ridge station still yields a regression coefficient for shade. What does the data lack?', 'Direct shaded-versus-open overlap in Ridge. A Ridge-specific comparison would rely on assumptions about the response elsewhere or need additional measurements.'],
    ['A fitted wind slope is −0.8 K per m/s. How do you read a 2 m/s predictor increase?', 'The fitted mean response is 1.6 K lower over that interval under the stated model and covariates. A causal interpretation needs further assumptions about the data-generating mechanism.'],
  ],
  sourceKeys: ['eda', 'residuals', 'abstraction', 'asa'],
});
