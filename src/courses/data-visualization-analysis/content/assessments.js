function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

function lessonCheck(lessonId, prompt, choices, correct, explanation) {
  return {
    id: lessonId + '-knowledge-check',
    title: 'Check your understanding',
    questions: [item('reasoning', lessonId, prompt, choices, correct, explanation)],
  };
}

export const lessonChecks = {
  'questions-and-hypotheses': lessonCheck('questions-and-hypotheses',
    'Which question asks for a prediction about future readings?',
    ['How many readings were missing yesterday?', 'How warm will the sensors be at noon tomorrow?', 'Does adding shade reduce the sensor temperature?'], 1,
    'A prediction estimates an unknown outcome. An inventory describes observations and an intervention question asks about a causal effect.'),
  'show-uncertainty': lessonCheck('show-uncertainty',
    'Which interval would you use to describe the uncertainty of a single future reading under the lab assumptions?',
    ['An interval for the mean response', 'The interval used to indicate instrument resolution', 'A prediction interval'], 2,
    'A prediction interval includes variability for a new individual observation as well as uncertainty in its fitted mean.'),
  'link-filters-and-details': lessonCheck('link-filters-and-details',
    'You filter to Ridge and then brush hours 2–3. What should change when you clear just the brush?',
    ['The Ridge filter remains and the linked highlights clear', 'All terrain returns and the current highlight remains', 'The Ridge filter and linked highlights both clear'], 0,
    'The filter defines which rows are eligible. The cleared brush stops highlighting rows without changing eligibility.'),
};

export const questionsAssessment = {
  id: 'audit-observations',
  title: 'Audit the evidence before analysis',
  questions: [
    item('independence', 'observation-grain-and-scale', 'Shade was randomly assigned per station. Six stations each contribute ten hours. How many units were independently assigned?', ['6 stations', '60 station-hours', '10 hours'], 0, 'Assignment is at station level. Hours are repeated measures.'),
    item('coverage', 'missing-outliers-and-normalization', 'A station has 20 scheduled hours, 15 valid, 2 suspect, 1 null and 2 absent. What is valid coverage?', ['15/18', '15/20', '17/20'], 1, 'The schedule includes absent hours. The valid numerator excludes unresolved suspect readings.'),
  ],
};

export const encodingAssessment = {
  id: 'audit-visual-encoding',
  title: 'Defend a visual comparison',
  questions: [
    item('histogram', 'distribution-displays', 'Five of 20 readings fall in a 2 K bin. What is its probability density height?', ['0.5 per K', '0.25 per K', '0.125 per K'], 2, 'Area is 5/20 = 0.25. Dividing by 2 K gives 0.125 per K.'),
    item('axes', 'axes-and-aggregation', 'Both sites use the same unit, but each chart uses independently scaled axes. What supports a direct comparison of amplitude?', ['Use aligned domains and axis units', 'Remove axis ticks from both', 'Compare the heights of equal-size panels'], 0, 'An aligned domain makes the same distance correspond to the same change.'),
  ],
};

export const associationAssessment = {
  id: 'interpret-an-association',
  title: 'Interpret a pooled reversal',
  questions: [
    item('reversal', 'regression-and-confounding', 'Shade minus open is −2 K in each terrain. You standardise both arms to 50% Ridge. What is the contrast?', ['+4 K', '−2 K', '0 K'], 1, 'A common weighted average of two identical contrasts is the same contrast.'),
    item('comparison', 'questions-and-hypotheses', 'Which next step tests the claim that adding shade reduces temperature?', ['Plot all existing points with a trend line', 'Pool more hours from the same sites', 'Randomise shade at eligible stations within terrain and compare at the assignment grain'], 2, 'The design supplies an intervention comparison and keeps the analysis aligned to assignment.'),
  ],
};

export const temporalAssessment = {
  id: 'diagnose-sampled-signals',
  title: 'Diagnose timing and spectral evidence',
  questions: [
    item('clock', 'align-time-series', 'At minute 12, a backward match with a tolerance of 5 minutes sees records at minutes 6 and 13. Which are eligible?', ['Neither record', 'Minute 6', 'Minute 13'], 0, 'Minute 6 is six minutes away and minute 13 is later than the query time.'),
    item('alias', 'sample-and-read-spectra', 'At a sampling rate of 12 Hz, where does a zero-phase cosine at 8 Hz appear?', ['8 Hz', '4 Hz', '6 Hz'], 1, 'The frequency folds to |12 − 8| = 4 Hz, below the 6 Hz Nyquist limit.'),
    item('window', 'time-frequency-views', 'The hop falls from 0.5 s to 0.1 s with a fixed one-second window. What changes?', ['Windows become five times shorter', 'Frequency resolution becomes five times finer', 'Columns are more closely spaced and more overlapped'], 2, 'Hop sets adjacent column spacing. The one-second windows are unchanged.'),
  ],
};

export const spatialAssessment = {
  id: 'read-fields-and-projections',
  title: 'Read fields and projections',
  questions: [
    item('colour', 'colour-and-accessibility', 'What colour domain best supports comparing signed errors between two simulations?', ['A shared diverging domain centred at 0 K with missingness separately marked', 'A separately stretched scale for every simulation', 'A categorical palette for all positive values'], 0, 'The common centre and endpoints keep the mapping comparable, and missingness remains visible.'),
    item('support', 'scalar-and-vector-fields', 'Two winds are +4 m/s and −4 m/s in the east component, with zero north component. What is the speed of their mean vector?', ['4 m/s', '0 m/s', '8 m/s'], 1, 'Components cancel. The mean of the individual speeds is 4 m/s.'),
    item('projection', 'high-dimensional-views', 'Two records overlap in the first two principal components. Which conclusion is supported?', ['Their omitted values must match', 'They share the same original variables', 'They overlap in this retained projection'], 2, 'Differences can exist in the omitted directions or in original variables.'),
  ],
};

export const comparisonAssessment = {
  id: 'grade-held-out-evidence',
  title: 'Grade held-out prediction evidence',
  questions: [
    item('prediction', 'show-uncertainty', 'Under the known-noise calibration model, which interval addresses a single future observation?', ['The prediction interval', 'The mean confidence interval only', 'The confidence interval for the noise-free reference curve'], 0, 'Prediction includes the new observation’s variability.'),
    item('mae', 'compare-models-and-experiments', 'Residuals on the same three cases are [−2, 0, +1] K. What is the mean absolute error?', ['−1/3 K', '1 K', '3 K'], 1, 'Take magnitudes first, sum 2 + 0 + 1 and divide by 3.'),
    item('policy', 'compare-models-and-experiments', 'A candidate wins overall but loses for Calm. A new deployment has many more Calm hours. What supports a decision?', ['Reuse the headline score as written', 'Drop Calm from the report', 'Reweight or collect paired evidence for the new mix and show the regime scores'], 2, 'The aggregate score depends on the target mixture. The subgroup scores also reveal operational risk.'),
  ],
};

export const dashboardAssessment = {
  id: 'inspect-linked-view-state',
  title: 'Inspect linked dashboard state',
  questions: [
    item('brush', 'link-filters-and-details', 'The brush is active on a range with zero eligible observations. What should its text status show?', ['The active bounds and zero matching observations', 'Cleared selection', 'All visible rows selected'], 0, 'An empty result is distinct from absence of a predicate.'),
    item('update', 'design-responsive-dashboards', 'A delayed response for Valley arrives after a newer Ridge response. What should the active view display?', ['Valley until the next interaction', 'The coherent Ridge revision', 'Ridge counts with whichever chart arrived last'], 1, 'Selection and visible result must represent the same request and revision.'),
    item('peak', 'stream-and-reduce-data', 'Which reduction preserves sampled extrema per bucket?', ['Arithmetic mean', 'Every fourth reading', 'Minimum and maximum with original timestamps'], 2, 'Retaining extrema preserves peak and trough while timestamps retain their within-bucket order.'),
  ],
};

export const publicationAssessment = {
  id: 'audit-an-evidence-release',
  title: 'Audit an evidence release',
  questions: [
    item('task', 'evaluate-a-dashboard', 'What evidence checks whether a reader correctly interprets the band?', ['Results from readers explaining it during a representative task', 'A faster server response', 'The line with the fewest plot points'], 0, 'Reading and decision tasks test comprehension separately from performance.'),
    item('input', 'publish-reproducible-evidence', 'Which item lets a colleague retrieve exactly the data used for a published figure?', ['A description of the latest dashboard', 'A retained snapshot identifier and checksum', 'A screenshot at sufficient resolution'], 1, 'A retained version and digest identify and verify the specific input.'),
  ],
};

export const capstone = {
  id: 'cedar-basin-pilot',
  title: 'Cedar Basin forecast pilot review',
  description: 'Build a reproducible recommendation from a synthetic sensor archive and held-out forecasts.',
  task: [
    'Open [Cedar Basin fixture](#course/data-visualization-analysis/sources) and copy the four tables. The cases use separate studies and grains. State which table supports each claim.',
    'Recommend whether to pilot the candidate forecast for monitored afternoon station-hours. Use a mean absolute error improvement of at least 0.5 K as a practical threshold. Audit the expected station-hours and disposition flags. Show the pooled and within-terrain shade contrasts as observational evidence.',
    'Score paired baseline and candidate forecasts over all eligible cases and by wind regime. Use a residual diagnostic and check sensitivity to a Calm-heavy population. State what your uncertainty display covers and what the small sample can support. Add a mapped-field diagnostic grounded in grid.csv. Mark the missing cell and state the model grid’s support.',
    'Design a linked view with a visible range, counts and keyboard equivalent. Publish a decision figure, caption and equivalent text or table. Include a versioned rerun package with known counts, units, eligibility, chart domains and a command or documented procedure that regenerates the result.',
  ].join('\n\n'),
  criteria: [
    'The audit reconciles scheduled data, valid readings and each reason a value was withheld.',
    'Pooled and subgroup contrasts use stated weights, and the interpretation identifies the limits of the observational comparison.',
    'Both models use the same held-out cases. Regime counts, error direction, practical threshold and sensitivity are explicit.',
    'The field or signal diagnostic labels support, units and missingness or acquisition limits.',
    'Another reader can operate the selection by keyboard and regenerate the publication from retained inputs.',
  ],
  questions: [
    item('valid-count', 'missing-outliers-and-normalization', 'How many rows in observations.csv are valid under the strict quality rule?', ['21 of 24', '23 of 24', '8 of 8'], 0, 'One suspect, one blank and one absent hour leave 21 of 24 scheduled rows.'),
    item('sensitive', 'compare-models-and-experiments', 'If the deployment is 75% Calm and 25% Windy, what is the reweighted baseline-minus-candidate error improvement?', ['1.0 K', '0 K', '2.0 K'], 1, 'The regime improvements are −1 K and +3 K. Three quarters of −1 plus a quarter of +3 gives zero.'),
    item('claim', 'communicate-evidence', 'Which headline fits the forecast fixture?', ['The candidate has proved reliable on new stations', 'Shade causes the candidate to generalise', 'The candidate improves aggregate error in this fixture and worsens Calm-regime error'], 2, 'The paired witness supports a fixture-level result and shows that the choice depends on operating regime.'),
  ],
};
