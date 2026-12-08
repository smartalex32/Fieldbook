import { codeBlock, lesson } from './lesson.js';

export const alignment = lesson({
  id: 'align-time-series',
  title: 'Align observations and forecasts in time',
  summary: 'Compare measurements from different clocks, intervals and forecast issue times.',
  outcome: 'Write a temporal matching rule and count unmatched rows without leaking future information.',
  prerequisites: ['exploratory-workflow'],
  illustration: true,
  figureAfter: 'Choose a clock and a support',
  intuition: 'A thermistor is read at 12:07. Forecasts verify at 12:00 and 12:10, and the latest message arrived at 12:09.',
  concepts: [
    ['Choose a clock and a support', 'Event time is when a measurement applies. Arrival time is when it reaches the consumer. A forecast issue time is when the forecast was produced, and its valid time is when its prediction applies. Preserve all three where relevant. Use a common time standard such as Coordinated Universal Time (UTC) and document clock corrections. A trailing hourly mean ending at 13:00 and an instantaneous 13:00 reading describe different support.'],
    ['Match with a stated direction and tolerance', 'An **as-of join** matches records from the same station by time, even when the timestamps differ. Use backward matching when only information available by the comparison instant is allowed, with an explicit time tolerance and a separate issue/arrival eligibility check. Nearest matching can be appropriate for retrospective co-location and may choose a later record. Report unmatched counts and time offsets. If more than one forecast is eligible for a valid time, fix the permitted lead or issue-selection rule first.'],
    ['Aggregate before comparing when support differs', 'Resampling changes the time grid. A window aggregation needs exact endpoints, units and minimum coverage, such as four of six scheduled samples in a half-open ten-minute bin. For irregular sampling, a sample mean weights records equally and can over-represent dense bursts. A time-weighted mean requires a support or interpolation assumption. Show gaps for periods with missing support unless a justified interpolation applies.'],
  ],
  examples: [
    ['Align a reading at 12:07', 'With a five-minute tolerance, a backward match to 12:00 is seven minutes away and fails. A retrospective nearest match can use 12:10 at three minutes distance, while an online rule limited to 12:07 cannot use a message arriving at 12:09. Log absence separately from a numeric discrepancy.'],
    ['Keep unmatched station rows', codeBlock('python', `
import pandas as pd

observed = pd.DataFrame({"station": ["R", "R"], "minute": [7, 12]})
available = pd.DataFrame({"station": ["R", "R"], "sample_min": [0, 10],
                          "temperature_c": [22., 23.]})
# The fixture assumes samples were available immediately.
pairs = pd.merge_asof(observed.sort_values("minute"),
                      available.sort_values("sample_min"),
                      left_on="minute", right_on="sample_min", by="station",
                      direction="backward", tolerance=5)
assert pairs["temperature_c"].isna().tolist() == [True, False]
`)],
  ],
  questions: [
    ['Why might matching on arrival time move the apparent physical peak?', 'Transmissions can arrive late or in batches. The receive clock describes channel delay and cannot substitute for when the physical temperature occurred.'],
    ['Two models were published at different times but predict the same 14:00 reading. What should you compare?', 'Match both to the same observed grain and choose a common forecast lead or issue eligibility rule. Score the common valid cases and publish any differences in coverage separately.'],
  ],
  sourceKeys: ['pandasJoin', 'eda', 'abstraction'],
});

export const sampling = lesson({
  id: 'sample-and-read-spectra',
  title: 'Sampling, aliasing and amplitude spectra',
  summary: 'Connect time samples to the frequency content a real-valued instrument can resolve.',
  outcome: 'Predict an alias and verify it against a one-sided spectrum.',
  prerequisites: ['align-time-series'],
  lab: 'sampling-spectrum',
  labPrompt: 'Start with a 7 Hz signal sampled at 10 Hz. Compare the sampled points and spectrum peak, then switch the sample rate to 20 Hz.',
  labModelNote: 'The lab uses one ideal cosine, a two-second rectangular record, a uniform clock and no analogue anti-alias filter. The spectrum shows one-sided amplitude in K.',
  intuition: 'A bench temperature-channel simulator emits a 7 Hz test tone. A digital logger shows a slower oscillation even though its clock is stable.',
  concepts: [
    ['A sample clock limits distinguishable frequencies', 'Sampling records a continuous signal at discrete times. For a real signal sampled uniformly at rate $f_s$ in Hz, the Nyquist frequency is $f_s/2$. Energy above it can fold to a lower apparent frequency, an alias. At 10 samples/s, a 7 Hz cosine has the same samples as a 3 Hz cosine with the same zero phase. Use an analogue low-pass filter before digitising or a digital low-pass filter before decimating already sampled data. The exact Nyquist case is phase-sensitive. Leave margin for real filters.'],
    ['Read the frequency grid and the units', 'A discrete Fourier transform (DFT) compares a sampled record against sinusoids on a frequency grid. A fast Fourier transform (FFT) computes the same coefficients more efficiently. For $N$ samples at $f_s$ Hz, the grid spacing is $\\Delta f=f_s/N$ Hz. A one-sided amplitude spectrum doubles the magnitudes for mirrored interior bins after dividing by $N$. Leave the direct current bin at zero frequency and the Nyquist bin for even $N$ undoubled. This convention gives physical amplitude for a bin-centred cosine with a rectangular window.'],
    ['Read peaks with their acquisition context', 'A non-bin-centred tone spills energy into nearby bins, a phenomenon called spectral leakage. A taper downweights the ends of the record and changes both amplitude calibration and peak width. Zero-padding displays a finer grid but leaves the waveform duration and its resolving power unchanged. Preserve raw samples, units, window and rate. For gaps or irregular timestamps, use a justified specialised method or establish a uniform support and disclose how it was created.'],
  ],
  examples: [
    ['Check a 7 Hz fixture', 'At 10 Hz, 20 samples cover two seconds by the DFT convention and the bins are 0.5 Hz apart. The peak appears at 3 Hz. Sampling at 20 Hz raises Nyquist from 5 Hz to 10 Hz and reveals 7 Hz. The fixed two-second record keeps the bin spacing at 0.5 Hz.'],
    ['Compute the same one-sided amplitude in NumPy', codeBlock('python', `
import numpy as np

rate = 10
time_s = np.arange(2 * rate) / rate
signal_k = np.cos(2 * np.pi * 7 * time_s)
frequency_hz = np.fft.rfftfreq(signal_k.size, d=1 / rate)
amplitude_k = np.abs(np.fft.rfft(signal_k)) / signal_k.size
amplitude_k[1:-1] *= 2  # This fixture has an even sample count.
assert frequency_hz[np.argmax(amplitude_k)] == 3
assert np.isclose(amplitude_k.max(), 1)
`)],
  ],
  questions: [
    ['The true input is 13 Hz and sampling is 10 Hz. At what frequency does an ideal cosine appear?', 'It appears at 3 Hz, the distance from one multiple of the sample rate. A physical 3 Hz tone and this alias cannot be distinguished from the sample record alone.'],
    ['You append 80 zeros to a 20-sample record at 10 Hz. Is the resolving scale now 0.1 Hz?', 'The displayed bin grid becomes 0.1 Hz. The two-second observed record still has a rectangular-window characteristic resolving scale near 0.5 Hz.'],
  ],
  sourceKeys: ['fft', 'stft', 'eda'],
});

export const timeFrequency = lesson({
  id: 'time-frequency-views',
  title: 'Spectrograms and changing signals',
  summary: 'Select a window and hop that make changes in frequency visible without overclaiming resolution.',
  outcome: 'Choose a time–frequency representation for a signal whose frequency changes over time.',
  prerequisites: ['sample-and-read-spectra'],
  illustration: true,
  figureAfter: 'Choose window, hop and colour scale independently',
  intuition: 'The test rig runs at 3 Hz early and 7 Hz later. One spectrum shows two peaks but gives no transition time.',
  concepts: [
    ['Read a spectrum as a statement about a window', 'A **short-time Fourier transform** (STFT) breaks the time record into short, sometimes overlapping stretches and computes a spectrum for each one. A spectrogram commonly displays squared magnitude or calibrated spectral power with time on one axis, frequency on the other and magnitude encoded by colour. Label the representation, units and any decibel reference. A full-record spectrum and a spectrogram answer different questions about when a component occurred.'],
    ['Choose window, hop and colour scale independently', 'The window controls how much time contributes to each spectrum. Longer windows can discriminate closer steady frequencies and smear abrupt changes across time. A hop is the step between window centres. Reducing the hop gives more columns and overlap but does not make individual windows shorter. A heatmap represents numeric values in a two-dimensional grid using colour. Use a shared colour range across runs and mark windows with missing support.'],
    ['Separate grid resolution, detection and power', 'At 40 Hz a 40-sample window uses one second of observations. A 40-point transform has 1 Hz bin spacing. Padding to 80 points halves the bin spacing without changing the data duration. A Hann taper can reduce sidelobes while broadening the main lobe relative to a rectangular window. Edges may use padding or partial support, so label the convention before comparing feature timing.'],
  ],
  examples: [['Localise a frequency switch', 'With a one-second window centred at 1.0 s, the view uses data from about 0.5 to 1.5 s. If the source switches at 1.1 s that window can contain both components. A hop of 0.1 s spaces display columns by 0.1 s. It does not establish transition timing with 0.1 s precision.']],
  questions: [
    ['Two runs use separately auto-scaled spectrogram colours. Can the brighter pixel be read as a larger amplitude?', 'Only after reading each legend and the numerical units. Set a common scale and reference for a direct comparison.'],
    ['A 7 Hz band in the spectrogram disappears after a rate change. What else should be checked before concluding it is physical?', 'Check the new Nyquist limit, analogue filtering and effective alias frequencies, as well as window duration, support and colour scaling.'],
  ],
  sourceKeys: ['fft', 'stft', 'eda', 'colour'],
});

export const colour = lesson({
  id: 'colour-and-accessibility',
  title: 'Colour, contrast and accessible encodings',
  summary: 'Choose a palette that preserves order and sign, then add independent ways to read the result.',
  outcome: 'Set a palette, domain, midpoint and missing treatment consistent with the analytical task.',
  prerequisites: ['marks-and-chart-choice', 'distribution-displays'],
  lab: 'colour-encoding',
  labPrompt: 'Switch from diverging to sequential, narrow the domain and toggle labels. Find zero, the two clipped extremes and the missing cell.',
  labModelNote: 'This example teaches palette semantics and saturation. Its small fixed palette does not simulate a colour vision condition or measure compliance.',
  intuition: 'A field display uses blue for cooler-than-model cells, orange for warmer-than-model cells, and blank space for missing data.',
  concepts: [
    ['Match the palette to data semantics', 'A **sequential palette** shows ordered values by moving steadily from light to dark or dark to light. A diverging palette uses two sequential arms around a meaningful midpoint such as zero error, with distinguishable signs and comparable magnitude emphasis. A qualitative palette distinguishes unordered classes. A cyclic scale wraps phase or direction continuously so the endpoints meet. An arbitrary rainbow for magnitude can create false boundaries or hide intervals of equal change.'],
    ['Make domains and missingness explicit', 'Map colour from a data domain with labelled endpoints and units. For signed residuals, a symmetric domain around zero makes equal magnitudes comparable. Values beyond bounds saturate at the endpoints, so mark clipping and show exact values or allow a domain change. Give missing cells a separate hatch, label or mask. Faceted model comparisons should share their colour mapping when comparing magnitude.'],
    ['Colour carries meaning alongside other channels', 'Use labels, shapes, patterns or position to convey the same distinction. Check contrast against surrounding surfaces, at 320 px, in both themes and in grayscale. Supply meaningful plot descriptions and the data behind an essential trend or threshold. Provide keyboard access to selections and details. A common colour-blind-friendly palette is a starting point for testing, and feedback from users still matters.'],
  ],
  examples: [['Choose a signed error scale', 'Use a fixed −4 to +4 K scale with the neutral centre at 0 K and signed labels. A +6 K cell saturates at the +4 K colour and needs a clipping indicator. Missing cells carry “No data”, so the neutral colour keeps its numeric meaning.']],
  questions: [
    ['A map shows categories 1, 2 and 3 for instrument types. Should their colour lightness imply order?', 'Use a qualitative palette or distinct symbols. These numbers are identifiers, so ordered lightness would imply an unsupported ranking.'],
    ['How can a keyboard user read two series whose lines differ only by hue?', 'Give the lines different dash patterns or adjacent labels, and provide a keyboard-accessible view of underlying values with a chart description.'],
  ],
  sourceKeys: ['colour', 'colormaps', 'wcagColour', 'wcagContrast', 'keyboard'],
});

export const fields = lesson({
  id: 'scalar-and-vector-fields',
  title: 'Scalar fields, contours and wind vectors',
  summary: 'Compare grid values, equal-level contours and vector glyphs without confusing them with observations.',
  outcome: 'Select field encodings that make a station-model comparison interpretable.',
  prerequisites: ['colour-and-accessibility', 'align-time-series'],
  illustration: true,
  figureAfter: 'Use different marks for level and direction',
  intuition: 'Cedar Basin’s simulation outputs one temperature and two horizontal wind components per model cell.',
  concepts: [
    ['Start with grid support and coordinates', 'A scalar field assigns one value to each position. A vector field assigns components that together describe magnitude and direction. Distinguish cell averages from values at grid nodes and from the exact location of a station. A raster draws one value per cell. Interpolation estimates values between known samples, and its output depends on the spatial assumptions and mask. Mark missing cells and overlays as separate layers.'],
    ['Use different marks for level and direction', 'A contour connects locations at a given scalar level based on a grid and interpolation. Tighter contour spacing indicates a steeper gradient when contour levels have a common interval and map distance is meaningful. Wind arrows show vector direction and can show speed by length against a reference arrow. Dense arrows obscure the field. Thin on a known grid or aggregate components first. A streamline is tangent to a vector field at one instant and is generally different from a parcel trajectory in unsteady flow.'],
    ['Inspect grid and display choices independently', 'Check equal axis aspect for direction and distance in local metres. Show the raster with contours or the source cells where boundaries matter. Disclose interpolation and contour levels because a smooth boundary can imply unsupported precision. For a time-varying comparison fix the palette and model grid, or remap conservatively when conservation of a cell-integrated quantity is required.'],
  ],
  examples: [['Interpret a reference arrow', 'For local east and north components of 3 and 4 m/s, speed is $\\sqrt{3^2+4^2}=5$ m/s. A 2 m/s reference arrow should be 40% as long on a linearly scaled glyph display. A 22 °C contour crossing nearby says nothing by itself about the wind direction.']],
  questions: [
    ['A contour connects values across a masked water cell. What do you need to verify?', 'Inspect source cell coverage and interpolation behaviour. Mask unsupported regions in the contour computation or mark the estimate and its interpolation path explicitly.'],
    ['Two equal winds point east and west. Why average components before drawing a mean arrow?', 'Their east components cancel, producing zero mean vector even though mean speed is positive. These summaries answer different questions.'],
  ],
  sourceKeys: ['spatial', 'colour', 'eda'],
});

export const maps = lesson({
  id: 'maps-and-three-dimensions',
  title: 'Geospatial maps, slices and three-dimensional views',
  summary: 'Choose a map projection and a volume or surface view by what needs to stay comparable.',
  outcome: 'Explain the trade-offs between a projected map, a slice, a height surface and a volume view.',
  prerequisites: ['scalar-and-vector-fields'],
  intuition: 'The team has station coordinates, a 2D temperature surface and a simulation with several vertical levels.',
  concepts: [
    ['Choose the spatial transformation by task', 'A coordinate reference system ties coordinates to a datum and, for projected coordinates, a planar map construction. A map projection changes some combination of area, shape, direction or distance. Use an appropriate equal-area projection for direct area comparisons. Use a compatible local projection or geodesic calculation for distance. Reproject datasets into a common reference before alignment, then check axis order, extent, resolution and missing mask.'],
    ['Compare values at compatible spatial units', 'Station point symbols show readings at locations. A choropleth fills regions with values and is most useful for comparable rates or proportions. Counts often follow population or region size, so choose a denominator or a proportional symbol. Overlay station points and share scales between simulation maps. A cell mean and a point sample still have different support after reprojection.'],
    ['Use a three-dimensional view when depth is evidence', 'A height surface uses a scalar as vertical displacement over a 2D domain. Perspective, camera angle, exaggeration and occlusion can distort apparent gaps and slopes. A slice shows values on a specified cross-section of a volume. An isosurface traces a scalar level through a volume, and volume rendering combines contributions along viewing rays. For quantitative comparison pair 3D context with aligned slices or profiles, visible units and fixed view parameters.'],
  ],
  examples: [['Choose a view for each question', 'To compare the area above 24 °C, use an area-suitable projection and compare cells with their area weights. To compare temperature at 2 m and 10 m above terrain, show aligned slices using the same bounds, support and colour domain. A rotated surface can supplement the slices when depth context helps.']],
  questions: [
    ['A surface doubles its vertical scale and appears to have a sharper front. What changed?', 'The display’s vertical exaggeration changed. Compare gradients using quantitative axes or aligned profiles in common units.'],
    ['Why use a distinct symbol for point observations on a gridded simulation map?', 'A symbol preserves the observation location and keeps support differences visible. The simulated cell and the station can disagree because of the scale of the measurement.'],
  ],
  sourceKeys: ['spatial', 'maps', 'colour'],
});

export const dimensions = lesson({
  id: 'high-dimensional-views',
  title: 'Explore high-dimensional observations',
  summary: 'Compare facets, matrices, parallel coordinates and projections without losing track of original variables.',
  outcome: 'Select a multivariate view and show which structures depend on scaling or projection.',
  prerequisites: ['maps-and-three-dimensions', 'regression-and-confounding'],
  illustration: true,
  figureAfter: 'Every projection discards information',
  intuition: 'One station-hour has temperature, wind, humidity, elevation, calibration age and a model residual. Each tells part of a different story.',
  concepts: [
    ['Start with interpretable variables and a task', 'A scatterplot matrix shows each variable pair in its own panel and grows quadratically in the number of variables. Facets show the same comparison by terrain or time. A heatmap of correlations compresses pairwise linear association and can hide nonlinear structure, sample-count differences and subgroup reversals. Inspect the original pairs and use a common eligibility rule where feasible.'],
    ['Keep scales and axis order visible', 'Parallel coordinates draw one polyline per record across axes for separate variables. Adjacent axes are easiest to compare. Reordering them changes visible crossings. Keep physical units visible, disclose any direction reversal and use reference-based normalisation where shapes should be compared across units. Use highlighted groups or aggregation when individual paths overlap.'],
    ['Every projection discards information', '**Principal component analysis** (PCA) first subtracts each variable’s mean. It then finds the direction along which the points spread out most, followed by directions of less spread that are perpendicular to the ones already chosen. Scaling beforehand changes the variance criterion. Plot loadings, which describe how variables contribute to components, and report the fraction of variance shown. Nonlinear neighbourhood projections can preserve some local structure while changing global distances and cluster spacing. Verify apparent groups in held-out records or original variables.'],
  ],
  examples: [['Check retained variance', 'Suppose the first two components explain 55% and 20% of sample variance under one documented scaling. The plane shows 75%. The remaining 25% can include weak but operationally important effects. Refit with justified scaling and inspect the variable pairs behind any apparent grouping.']],
  questions: [
    ['Why does changing wind from m/s to km/h affect a PCA based on unscaled covariance?', 'The wind numeric values multiply by 3.6 and its variance by 3.6². The relative contribution of wind to the covariance changes even though the underlying observations are identical.'],
    ['Two stations overlap in the first two components. Can they be treated as identical?', 'They are close in the retained projection. Inspect omitted components and original variables before asserting similarity for the intended task.'],
  ],
  sourceKeys: ['interaction', 'encoding', 'pca', 'eda'],
});

export const uncertainty = lesson({
  id: 'show-uncertainty',
  title: 'Show what an uncertainty interval covers',
  summary: 'Distinguish uncertainty about a mean, a new observation, an instrument and a model scenario.',
  outcome: 'Choose an interval suitable for the decision and compare it with a practical threshold.',
  prerequisites: ['regression-and-confounding'],
  lab: 'model-uncertainty',
  labPrompt: 'Switch from Mean interval to Prediction interval. Compare the two widths and check what changes when the assumed noise is zero.',
  labModelNote: 'Only the intercept is estimated in the lab. The candidate response shapes are fixed, the four calibration errors are assumed independent and Gaussian, and the noise scale is specified. Interval coverage is model-dependent.',
  intuition: 'The predicted mean error seems narrowly estimated. An individual future observation can still depart markedly from that mean.',
  concepts: [
    ['Name the quantity before drawing the band', 'A confidence interval describes estimation uncertainty under a repeated-sampling procedure. A 95% confidence method covers the fixed target in 95% of repeats under its assumptions. A prediction interval targets a future observation and includes its own variability. Instrument accuracy or ensemble spread can also be displayed, with different meanings. State the method, target, level, dependence assumptions and whether a band is pointwise or simultaneous.'],
    ['Build a simple interval with explicit assumptions', 'For a known response shape with an additive offset estimated using $n$ independent Gaussian calibration errors of known standard deviation $\\sigma$ in K, the pointwise 95% mean half-width is $1.96\\sigma/\\sqrt{n}$. For an independent future error with the same variance, the half-width is $1.96\\sigma\\sqrt{1+1/n}$. Both widths are in K. Unknown variance and fitted slopes require a different calculation. Serially dependent errors cannot be counted as independent calibration units.'],
    ['Put effect, uncertainty and criterion together', 'Draw a zero line and the practical threshold on a common scale for an effect estimate. An interval entirely above zero can include effects below the practical threshold. A wide interval spanning useful and harmful effects supports further measurement. A p-value quantifies incompatibility with a specified null model and its assumptions. It cannot report the magnitude, importance or probability that a hypothesis is true.'],
  ],
  examples: [['Compare two band widths', 'With four independent calibration errors and a known spread of 1.5 K, the pointwise mean half-width is 1.96 × 1.5/2 ≈ 1.47 K. The prediction half-width is 1.96 × 1.5 × √1.25 ≈ 3.29 K. A future reading can lie outside the mean interval under the model.']],
  questions: [
    ['An estimated improvement is 0.3 K with an interval from 0.1 to 0.5 K. The pilot criterion is 0.8 K. What does the interval support?', 'The interval lies above zero and below the practical criterion. The data and method support some improvement, while values in the reported range would not justify the pilot on that criterion.'],
    ['Is a displayed 95% pointwise band a promise that an entire new trace falls within it 95% of the time?', 'No. Pointwise intervals concern each target separately. A simultaneous claim needs a construction for the entire set of times and its dependence.'],
  ],
  sourceKeys: ['mean', 'prediction', 'asa'],
});

export const comparison = lesson({
  id: 'compare-models-and-experiments',
  title: 'Compare experiments and models on paired evidence',
  summary: 'Use held-out residuals, subgroup performance and sensitivity checks to qualify a recommendation.',
  outcome: 'Compare candidates on the same cases and identify one result that changes under a plausible sensitivity scenario.',
  prerequisites: ['show-uncertainty', 'align-time-series'],
  lab: 'model-uncertainty',
  labPrompt: 'Switch candidates and compare mean absolute error in All, Calm and Windy cases. Inspect residual signs and whether the overall result holds in each regime.',
  labModelNote: 'The held-out rows are paired across candidates. The band scale is set independently of these rows. Neither the empirical coverage nor an error on four or eight cases proves calibration.',
  intuition: 'The new simulation improves the overall score, but it may put the little-wind operating regime at greater risk.',
  concepts: [
    ['Pair cases and keep fit separate from evaluation', 'Compare baseline and candidate on the same station, valid time and observation. Hold out complete stations, periods or deployments according to the intended generalisation. A random row split leaks neighbouring conditions when measurements are correlated. For experiments, randomise or block assignment where defensible, analyse at the assignment unit and document exclusions. A paired difference subtracts the two outcomes for each same case before summarising.'],
    ['Read residual structure and more than one score', 'Residual $e=y-\\hat y$ is observed outcome $y$ minus fitted or predicted value $\\hat y$ in the same units. Mean residual indicates signed bias on the evaluated set. Mean absolute error averages $|e|$, and root-mean-square error takes the square root of the mean of $e^2$ and gives more prominence to large errors. Compare residual versus time, fitted value and site. A good total score can coexist with drift, unequal spread, a sign pattern or missed extremes.'],
    ['Run a sensitivity comparison with a decision rule', 'Sensitivity analysis changes a justified assumption or input to see whether the conclusion persists. Vary the quality rule, time tolerance, support, regime weights or threshold, one at a time before checking relevant combinations. Report which changes reverse the decision. A bootstrap approximates sampling variability by resampling the observed units with replacement and recomputing the statistic. When measurements repeat within independent stations or time blocks, resample those blocks and preserve the within-case pairing. Use a method compatible with the sampling design. With a handful of blocks, display their differences and explain how the small sample limits precision.'],
  ],
  examples: [['Verify the Cedar Basin comparator', 'In four calm cases the baseline absolute errors are 1, 1, 1 and 1 K and candidate errors are 2, 2, 2 and 2 K. In four windy cases baseline errors are 4 K each and candidate errors 1 K each. Over all eight, baseline mean absolute error is 2.5 K and candidate mean absolute error is 1.5 K, an improvement of 1.0 K. A calm-only deployment reverses the recommendation and a mixture with 75% calm cases yields no improvement.']],
  questions: [
    ['One model is missing a prediction during a hard case. How would you report a fair comparison?', 'Score the common verified cases for paired accuracy, report coverage over the eligible set for each candidate, and investigate the missing hard case separately.'],
    ['Residuals average zero and are all positive in Valley and negative on Ridge. What does the overall mean hide?', 'It hides a conditional bias. Predictions are low in Valley and high on Ridge. Plot the terrain groups using a shared zero line.'],
  ],
  sourceKeys: ['residuals', 'prediction', 'asa', 'eda'],
});
