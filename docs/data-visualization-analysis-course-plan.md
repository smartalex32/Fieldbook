# Data Visualization & Analysis course plan

## Audience and scope

Course ID `data-visualization-analysis`. Applied entry in Modeling & data science for STEM practitioners and engineers with algebra, descriptive statistics and basic data literacy. Optional examples assume Python or JavaScript syntax. Use SI units and international English in prose and retain the catalog title. No review checkpoint was requested. The study estimate is 452 minutes, with 23 lessons at 15 minutes each, eight four-minute introductions, eight unit assessments at five minutes each and 35 minutes for a first capstone pass. A publication-quality project will take longer.

The running case is a fictional Cedar Basin monitoring study. Analysts examine temperature, wind and coverage across valley and ridge stations, check whether shade is associated with a practical cooling effect, and decide whether a forecast is ready for a limited pilot. Keep separate fixtures for an observational comparison, a paired experimental/model comparison, a fast bench signal and a simulated grid. Each has its own grain and units. These fixtures teach methods and do not represent physical or field evidence.

Link directly to Probability, Statistics & Data Analysis for inference, Data Engineering for data contracts and release provenance, UX Design & Human-Computer Interaction for evaluating interface usability, Computer Graphics & Visualization (catalog ID `gfx`) for projection and rendering, and Scientific & High-Performance Computing (catalog ID `hpc`) for scientific execution and scale. The course owns analytical choices, encoding and evidence communication. The linked courses own the deeper inference, source pipeline, user-research, rendering and compute mechanics.

## Sources inspected before authoring

Accessed 7 December 2026. Topic mappings below use the NIST detailed chapter outline and Munzner's complete chapter list. The lecture and figure inventories support the visualization cross-check. Exact book-body pages and the blocked publisher TOC were not inspected. The USGS catalog entry was inspected for projection families and application examples. Its full manual derivations were not inspected.

| Source | What was inspected and how it is used |
| --- | --- |
| NIST/SEMATECH, *e-Handbook of Statistical Methods*, [Chapter 1 table of contents](https://www.itl.nist.gov/div898/handbook/eda/eda_d.htm) and [§1.3.5.2 Confidence Limits for the Mean](https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm) | Independent statistical spine covering exploration, assumptions, graphical and quantitative techniques, case studies and interval meaning |
| Tamara Munzner, *Visualization Analysis and Design*, CRC Press, 2014, [author's chapter and lecture inventory](https://www.cs.ubc.ca/~tmm/vadbook/) and [chapter figure inventory](https://www.cs.ubc.ca/~tmm/vadbook/figures.html) | Independent visualization spine with data and task abstraction, marks and channels, spatial views, colour, interaction and validation |
| NIST/SEMATECH, *e-Handbook*, [§4.4.4 Model adequacy](https://www.itl.nist.gov/div898/handbook/pmd/section4/pmd44.htm) and [§4.1.3.2 Prediction](https://www.itl.nist.gov/div898/handbook/pmd/section1/pmd132.htm) | Graphical residual diagnostics and uncertainty for an individual prediction |
| American Statistical Association, [Statement on Statistical Significance and P-Values release](https://www.amstat.org/asa/files/pdfs/P-ValueStatement.pdf), 2016, pp. 1–3 | Statistical significance, effect size and full reporting |
| National Academies of Sciences, Engineering, and Medicine, *Reproducibility and Replicability in Science*, 2019, [Chapter 3](https://www.nationalacademies.org/read/25303/chapter/6) and [Chapter 4](https://www.nationalacademies.org/read/25303/chapter/7) | Definitions, computational reproducibility and independent replication |
| John P. Snyder, U.S. Geological Survey Professional Paper 1395, [*Map Projections: A Working Manual*](https://www.usgs.gov/publications/map-projections-a-working-manual), 1987 | Projection choices and application trade-offs |
| World Wide Web Consortium WAI, WCAG 2.2, [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) | Redundant encodings, graphical and control contrast, and keyboard equivalents for pointer features |
| National Research Council, *The Prevention and Treatment of Missing Data in Clinical Trials*, 2010, [Chapter 4, Missing Data Mechanisms](https://www.nationalacademies.org/read/12955/chapter/6) | Missingness assumptions and sensitivity to incomplete data |
| pandas developers, [Working with missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html) and [merge_asof](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html) | Missing-value masks, aligned comparisons and backward joins with tolerance |
| NumPy developers, [Discrete Fourier Transform](https://numpy.org/doc/stable/reference/routines.fft.html), and SciPy developers, [ShortTimeFFT](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.ShortTimeFFT.html) | Frequency bins, real transforms and window/hop trade-offs |
| Matplotlib developers, [Choosing Colormaps](https://matplotlib.org/stable/users/explain/colors/colormaps.html) and [hist](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.hist.html) | Quantitative palettes and density normalisation |
| Observable, [D3 brush](https://d3js.org/d3-brush), Vega project, [Vega-Lite Selection Parameters](https://vega.github.io/vega-lite/docs/selection.html), and Plotly, [Plotly.js Function Reference](https://plotly.com/javascript/plotlyjs-function-reference/) | Domain-space selection, declarative predicates, and bounded chart updates |
| scikit-learn developers, [Decomposing signals in components, §2.5.1](https://scikit-learn.org/stable/modules/decomposition.html#pca) | Centring, scaling choices and the limits of linear projection |

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Goals, graphics, analysis questions and case-led workflow | NIST §§1.1, 1.3.1–2, 1.4 and Munzner chs. 1, 3, 15 | `questions-and-hypotheses`, `exploratory-workflow`, `publish-reproducible-evidence` |
| Grain and abstraction of items, attributes and ordered/quantitative data | Munzner ch. 2 | `observation-grain-and-scale` |
| Four levels of validation, design rules | Munzner chs. 4, 6 | `marks-and-chart-choice`, `evaluate-a-dashboard` |
| Assumptions, four-plot, run order and lag, location and scale shifts | NIST §§1.2, 1.3.3.1, .15, .25, .32–33, 1.3.5.12 | `exploratory-workflow`, `align-time-series`, `compare-models-and-experiments` |
| Bihistogram, box plots, histogram families, probability/quantile plots, location, scale, shape | NIST §§1.3.3.2, .7, .14, .21–24, 1.3.5.1, .6, .11, 1.3.6.1–4, .6 | `distribution-displays`, `missing-outliers-and-normalization`. Distribution families serve as interpretation examples. The probability gallery and lookup tables are deferred to Statistics. |
| Bootstrap, mean uncertainty and comparison of means | NIST §§1.3.3.4, .20, 1.3.5.2–3 | `show-uncertainty`, `compare-models-and-experiments`. Formal test derivations are deferred to Statistics. |
| Block, designed-experiment and grouped diagnostics, scatter and fit summaries, spread and conditioning | NIST §§1.3.3.3, .11–13, .16–19, .26, .28, .31 and 1.3.5.4–5, .18 | `regression-and-confounding`, `compare-models-and-experiments`. Formal factorial analysis and Yates algorithms are deferred. |
| Contours, spatial tables, fields, map projections and surfaces | NIST §1.3.3.10, Munzner ch. 8, Snyder | `scalar-and-vector-fields`, `maps-and-three-dimensions` |
| Spectral plot and sinusoidal/time structure | NIST §1.3.3.27, NumPy, SciPy | `sample-and-read-spectra`, `time-frequency-views`. Complex demodulation (§1.3.3.8–9) is deferred to Digital Signal Processing. |
| Transformation selection, distribution fitting, spread and goodness-of-fit tests, runs and formal outlier tests | NIST §§1.3.3.5–6, .30, 1.3.5.7–10, .13–17, 1.3.6.5, .7 | `missing-outliers-and-normalization`, `compare-models-and-experiments` teach diagnostic intent. Formal tests, Box–Cox selection and full parametric fitting belong in Statistics. |
| Marks, channels, tables, chart grammar and colour | Munzner chs. 5, 7, 10, W3C and Matplotlib | `marks-and-chart-choice`, `axes-and-aggregation`, `distribution-displays`, `colour-and-accessibility` |
| Matrix, star and other multi-attribute views | NIST §§1.3.3.26.11, .29, Munzner chs. 7, 13 and scikit-learn | `high-dimensional-views`. Star glyphs are deferred given the emphasis on directly comparable axes. |
| Networks and trees | Munzner ch. 9 | Deferred. The study uses keyed observations and fields, with no graph-structured outcome. |
| Manipulation, multiple views, reduction, focus and context | Munzner chs. 11–14 and D3, Vega-Lite, Plotly | `link-filters-and-details`, `design-responsive-dashboards`, `stream-and-reduce-data`. Nonlinear distortion lenses are deferred. |
| Problem-category summaries and case-study evidence | NIST §§1.3.4, 1.4.1–3 | `exploratory-workflow`, `compare-models-and-experiments`, `publish-reproducible-evidence`. NIST's original domain datasets stay in the handbook. |
| Explicit practical threshold, reporting, reproducibility | ASA and National Academies chs. 3–4 | `questions-and-hypotheses`, `show-uncertainty`, `communicate-evidence`, `publish-reproducible-evidence` |

## Prerequisite-first outline

The [lesson concept map](batch-09/lesson-flow.md#data-visualization--analysis) puts each orientation and its preparation before the practice lessons below.

| Group and unit | Lesson ID | Earlier lesson preparation | Outcome and planned media |
| --- | --- | --- | --- |
| Foundations / Questions and observations | `questions-and-hypotheses` | Entry | Translate a monitoring decision into a descriptive, predictive or causal question. |
| | `observation-grain-and-scale` | questions-and-hypotheses | Specify a grain, scales and denominator. |
| | `missing-outliers-and-normalization` | observation-grain-and-scale | Reconcile coverage, investigate flagged values and compare transformations. |
| Foundations / Visual encoding and exploration | `marks-and-chart-choice` | observation-grain-and-scale | Choose a mark for comparison, trend or association. Chart and axis lab. |
| | `axes-and-aggregation` | marks-and-chart-choice, missing-outliers-and-normalization | Audit truncation, transformations and weights. Chart and axis lab. |
| | `distribution-displays` | missing-outliers-and-normalization, marks-and-chart-choice | Read a distribution under alternate binning and outlier policies. Distribution lab. |
| | `exploratory-workflow` | distribution-displays, axes-and-aggregation | Design a multi-view exploratory data analysis and record the decision trail. |
| Foundations / Associations | `regression-and-confounding` | exploratory-workflow | Interpret a line and compare pooled and stratified associations. Confounding lab. |
| Scientific analysis / Time and signals | `align-time-series` | exploratory-workflow | Align station and model times within a documented tolerance. Alignment figure. |
| | `sample-and-read-spectra` | align-time-series | Distinguish a physical tone and an alias. Sampling and spectrum lab. |
| | `time-frequency-views` | sample-and-read-spectra | Set a time–frequency window and distinguish bin spacing from resolution. Figure. |
| Scientific analysis / Spatial and multivariate data | `colour-and-accessibility` | marks-and-chart-choice, distribution-displays | Choose a meaningful colour midpoint, domain and redundancy. Colour lab. |
| | `scalar-and-vector-fields` | colour-and-accessibility | Read levels, direction and grid support. Field figure. |
| | `maps-and-three-dimensions` | scalar-and-vector-fields | Choose projection, slices or a 3D surface for a comparison. |
| | `high-dimensional-views` | maps-and-three-dimensions, regression-and-confounding | Diagnose the effect of scaling, projection and parallel-axis order. Projection figure. |
| Scientific analysis / Comparison and uncertainty | `show-uncertainty` | regression-and-confounding | Distinguish a confidence interval for a mean, individual prediction and criterion. Model and interval lab. |
| | `compare-models-and-experiments` | show-uncertainty, align-time-series | Judge paired holdout errors, residual structure and sensitivity. Model and interval lab. |
| Interactive delivery / Analytical dashboards | `link-filters-and-details` | high-dimensional-views, axes-and-aggregation | Design auditable linked selection and an accessible alternative. Linked views lab. |
| | `design-responsive-dashboards` | link-filters-and-details, colour-and-accessibility | Design one state contract and comparable responsive views. |
| | `stream-and-reduce-data` | design-responsive-dashboards, sample-and-read-spectra | Specify a bounded update and verify which features reduction retains. |
| Interactive delivery / Evidence and release | `evaluate-a-dashboard` | stream-and-reduce-data, show-uncertainty | Write testable checks for one analytical task at four design levels. |
| | `communicate-evidence` | evaluate-a-dashboard, compare-models-and-experiments | Write a bounded claim with uncertainty, alternatives and readable evidence. |
| | `publish-reproducible-evidence` | communicate-evidence | Package a versioned, regenerable publication and identify reproducibility checks. |

## Labs, figures and verification witnesses

| Lab and controls | Independent witness and limiting case | Known reading trap |
| --- | --- | --- |
| Chart choice and axes. Compare bar, time series and scatter plot. Toggle axis baseline for fixed bar fixture. | Values 20 and 22 have length ratio 1.1 at zero and 2 at baseline 18. Point values stay unchanged. | Comparing bar lengths from a truncated baseline, connecting categories, reading scatter as a sampled path. |
| Distributions and outliers. Change bins, count/density and include a flagged reading. | Hand-count fixed edges, include the rightmost edge, sum density times bin width to 1; single-valued/empty treatment separately. | A bin count is not a density. A flagged value can be valid. Plot domains are stable while the flag is toggled. |
| Confounding. Switch pooled/terrain views and ridge share in the unshaded group. | In this synthetic fixture, the ridge means are 28 °C shaded and 30 °C open. The valley means are 18 °C shaded and 20 °C open. Shade minus open is −2 K in each stratum. With 80% ridge in shade and 20% ridge in open the pooled difference is +4 K. Equal weights restore −2 K. | Aggregation reversal motivates a stratified comparison. A causal claim requires a defensible identification or experiment design. |
| Model and uncertainty. Switch candidate, band target and held-out regime. | Compare paired absolute errors by hand. For equal tolerance, model bias and coverage can disagree. A mean band is never wider than the corresponding prediction band under the lab's known-noise assumptions; zero noise collapses both. | Symmetric illustrative Gaussian intervals assume independent errors and a specified error scale. Coverage on a toy sample has little precision. |
| Colour mapping. Choose sequential or diverging, magnitude domain and signed labels. | Endpoints, symmetric midpoint, clamping and missing are separate states. W3C distinguishes redundant labels from colour contrast. | Missing values are not zeros. Palette semantics do not certify readability. |
| Linked views. Change terrain filter and select interval using pointer or native numeric controls. | Count named row IDs at both endpoints, check cleared, zero and singleton selections, and derive the same membership in both views. | A filter changes the population. A brush highlights a subset of that population. |
| Sampling and spectrum. Change rate and tone in a fixed record with a cosine input. | A 7 Hz cosine sampled at 10 Hz equals a 3 Hz cosine at those sample instants, and at 20 Hz the peak returns to 7 Hz. The zero-frequency and Nyquist bins remain undoubled in the one-sided amplitude spectrum. | Drawing a continuous line through samples cannot recover the analogue waveform. The display reports amplitude. Power spectral density uses a different scale and units. |

Static figures use original synthetic geometry for temporal matching, segmented spectra, scalar contours with wind vectors, and alternate projections of the same records. Use course-local calculations, lazy rendering, native controls, visible units, stable plot domains, readout summaries and theme tokens. Check 320 px, representative desktop and phone widths, both themes, keyboard and touch, reset and extremes after integration. No shared changes or browser specs are part of this worktree.

## Assessment and capstone

Each of eight units has a scoreable interpretation and a transfer/diagnostic item with linked feedback. Every lesson includes independent worked practice. The capstone asks for a reproducible forecast pilot recommendation from the synthetic study. Deliver a data audit with units and exclusions, an observational contrast with the limits of causal inference, a paired holdout comparison with model uncertainty and a practical threshold, a time/space diagnostic, a linked design sketch with keyboard equivalent, and a compact publication figure, alternative text and rerun instructions. Include a baseline and a sensitivity rerun.

## Notation and limits

Use K for temperature differences and °C for absolute plotted temperatures, s for seconds, Hz for hertz, m and m/s for local position and wind. Use `y` for observed outcome, `ŷ` for predicted outcome, `e = y − ŷ` for residual, `n` for the number of valid records, `f` for frequency, `f_s` for sampling rate, `N` for sample count and `Δf` for spacing. Distinguish independent units, repeated sensor readings and model ensemble members before quantifying uncertainty. Review weightings, known-versus-estimated noise, fixed domain clipping, interpolation across gaps, and empty selections against independent witnesses.

Future candidates include graph layouts, distortion lenses, formal tests, full distribution fitting and advanced signal decomposition. No topic was excluded for safety. Human subject-matter review and integrated app acceptance remain pending at the planning checkpoint.

## Implementation and verification

### Maintainability review

The manifest contains three groups, eight units and 31 lessons, including eight orientations and 46 revealable practice questions. Eight unit assessments, three knowledge checks and the Cedar Basin capstone provide 26 scored items. Four original figures and seven lab components load lazily. The lab models and case tables use plain JavaScript, and the rendered Sources page exposes the four CSV inputs from the same study data used by the labs. The standalone manifest routes, five direct preparation links, backward lesson prerequisites and planned coverage destinations are checked through the catalog indexer. The course is registered and searchable in the integrated catalog.

The 14 focused Node tests passed. They checked clipping, empty and singleton inputs, histogram bin edges and area, the exposure-composition reversal, paired regime errors, interval limits, stable brush membership, amplitude normalisation and Nyquist limits. Independent witnesses include the known-noise prediction half-width squared of 10.8045 K², 2.5 K and 1.5 K paired mean absolute errors, −2 K within-terrain effects against a +4 K pooled contrast, and the 7 Hz cosine that produces identical 3 Hz samples at 10 Hz. All authored lesson and reference equations parsed with KaTeX. All four Python examples ran with pandas, NumPy and Matplotlib. The TypeScript example passed strict checking, the D3 brush returned the expected data-space interval, Vega-Lite compiled the linked predicate, and a Plotly test double received the expected bounded update payload.

### Desktop acceptance

A temporary production entry rendered Fieldbook’s existing App with a course fixture catalog. Chromium at 1,280 px in both themes loaded every lesson and exercised the seven labs, overview preparation, unit assessment scoring and reload, glossary, practice reveal, figure zoom and focus return, completion persistence, course isolation, reference and capstone Sources. Keyboard controls and the pointer brush agreed on selected records.

### Mobile acceptance

Chromium and WebKit loaded the full curriculum at 320 px in both themes. Pixel 7 and iPhone 13 emulation used touch to select on the plot and verified the same linked counts as keyboard range controls. The full lab interactions, practice, score and completion flows, fixture and glossary checks also passed in both emulated phone contexts and themes.

### Adversarial UI testing

The course acceptance runs covered 138 lesson loads and ten passes through the seven-lab interaction sequence across Chromium and WebKit. At 320 and 1,280 px, in both themes, the checks covered enlarged text, linked keyboard and pointer/touch selection, reset, active empty selection, singleton intervals, missing and clipped cells, slider endpoints, invalid plot values, page overflow and focus return. The 28 lab-scoped Chromium axe-core checks reported zero WCAG A/AA violations under the selected rules. The browser fixture bypasses platform authentication, and phone checks use emulation. The [Batch 9 report](batch-09/README.md) records shared registry and release search validation. Human subject-matter review remains pending.

### Repository validation

`npm test` passed 480 tests and skipped three PostgreSQL-dependent suites whose test database URLs were absent. `npm run typecheck` and `npm run build` passed. The first `npm run test:browser` run passed 357 tests. One Radar media check timed out and seven checks failed with connection refused on the test server. All 11 Radar media and Sensors & aerospace checks passed on a fresh port with two workers, including the eight failures from the first run.
