import { scored } from './lesson.js';

const reviews = {
  'foundations-review': [
    ['scope', 'define-the-measurand', ['A team wants the ten-minute water temperature mean 0.30 m below the surface at a marked point. Which record measures that quantity?', ['Readings from an immersed probe at that point and depth over the ten minutes', 'Readings from an infrared detector aimed at the surface over the same window', 'Readings from an immersed probe at that point and depth over the whole day'], 0, 'Use a thermal probe that responds to the water at the specified location and depth, then average over the specified window. The surface detector observes a different layer.']],
    ['scatter', 'compare-readings', ['A probe repeatedly reads 20.39–20.41 °C at a 20.00 °C reference. What does this test show?', ['Wide scatter and a mean close to the reference', 'Narrow scatter and a positive mean error', 'Narrow scatter and a negative mean error'], 1, 'The range is 0.02 °C and the indicated mean is above the reference by about 0.40 °C.']],
    ['chain', 'trace-the-reference', ['A logger receives a different probe. Which action restores the working calibration link?', ['Retain the old probe conversion and update the logger date', 'Copy the old certificate and add the new probe serial number', 'Verify the new probe’s calibration and apply its recorded conversion'], 2, 'Link the result to the calibration for the instrument actually used.']],
  ],
  'calibration-review': [
    ['invert', 'fit-and-check-calibration', ['A line predicts V = 0.60 + 0.050T, with V in volts and T in degrees Celsius. What temperature maps to 1.85 V?', ['13.0 °C', '25.0 °C', '37.0 °C'], 1, 'Subtract 0.60 V and divide the remaining 1.25 V by 0.050 V/°C.']],
    ['direction', 'separate-hysteresis-and-drift', ['At the same stable reference, the rise/fall gap holds steady while both readings move up over several days. What does the midpoint shift suggest?', ['A changing display code width', 'A disappearing directional effect', 'A time-related shift in indication'], 2, 'A common movement of both readings shifts their midpoint. Fixed conditions help test whether the instrument is drifting.']],
    ['cross', 'design-a-measurement-study', ['How should two operators compare two probes to separate operator and probe effects?', ['Have each operator use each probe at the same reference', 'Assign one probe permanently to each operator', 'Have each operator choose a different reference for each probe'], 0, 'Crossing operators and probes supplies both comparisons at the same reference.']],
  ],
  'acquisition-review': [
    ['lag', 'measure-step-response', ['A short temperature peak is already attenuated at the probe output. What does raising only the sample rate change?', ['It restores the original temperature peak', 'It records the attenuated output more densely', 'It shortens the thermal time constant'], 1, 'The probe’s time response precedes the logger. A faster clock describes the signal present at the converter input.']],
    ['interference', 'sample-and-quantize', ['A 10 samples/s logger must preserve real 3 Hz motion, but 7 Hz interference folds to the same apparent frequency. Which change can reduce the interference while keeping the sample rate?', ['Apply a digital low-pass filter to the recorded samples', 'Reduce the amplifier gain for both input frequencies', 'Filter the input before conversion to pass 3 Hz and weaken 7 Hz'], 2, 'A suitable analogue filter can separate the frequencies before sampling. Once both contribute to the same sampled pattern, a digital filter cannot separate them using that record alone.']],
    ['timing', 'design-data-acquisition', ['Which measurement supports comparing event times across two loggers?', ['Clock and channel delays measured against a common event', 'Maximum daily levels measured separately by each logger', 'Display resolution measured at equal indicated levels'], 0, 'A common input event exposes timing differences between the two capture paths.']],
  ],
  'uncertainty-review': [
    ['repeat', 'evaluate-standard-uncertainty', ['A mean comes from 16 independent stable readings with standard deviation 0.40 °C. What is its Type A standard uncertainty?', ['0.10 °C', '0.20 °C', '0.40 °C'], 0, 'Divide the standard deviation by √16 = 4 for this independent-reading model.']],
    ['common', 'propagate-inputs', ['Two temperatures have independent 0.10 °C standard uncertainties and share the same 0.30 °C additive uncertainty. What is the combined standard uncertainty of their difference?', ['About 0.30 °C', 'About 0.14 °C', 'About 0.45 °C'], 1, 'The shared additive shift cancels. The independent effects combine as √(0.01 + 0.01) °C.']],
    ['report', 'build-an-uncertainty-budget', ['What does a report need before interpreting its factor of 2 as about 95% coverage?', ['Evidence that every input uncertainty was estimated from repeats', 'Evidence that no individual input uncertainty dominates the budget', 'Evidence for a suitable output distribution and uncertainty estimate'], 2, 'The multiplier fixes the width. Repeated measurements alone can leave a small sample or a skewed result. A budget with no dominant row can still have dependence or a poorly determined spread. Check the distribution and the uncertainty estimate before claiming coverage.']],
  ],
};

export function unitReview(id, title) {
  return {
    id,
    title: title + ' review',
    questions: reviews[id].map(([questionId, lessonId, item]) => scored(questionId, lessonId, item)),
  };
}

export const capstone = {
  id: 'stream-station-report',
  title: 'Deliver the stream station report',
  description: 'Use the synthetic station evidence to report a ten-minute mean and evaluate short-event capability.',
  task: [
    'The station logs at the marked shaded point 0.30 m below the water surface during 12:00–12:10 Coordinated Universal Time (UTC). The mean indicated voltage before local correction is **1.623 V**. The endpoint references gave **1.10 V at 10.00 °C** and **2.10 V at 30.00 °C**. A different **20.00 °C** reference yields **1.62 V**. The teaching check accepts an absolute midpoint discrepancy up to **0.50 °C**, against the assigned value.',
    'A separate set of reference comparisons found a stable **+0.40 °C** error in the endpoint conversion from 19 °C to 21 °C, under conditions that match this field window. The full window falls inside that range. Apply the resulting **−0.40 °C** correction to the inferred mean. The study gives **0.30 °C** standard uncertainty for the reference chain and the remaining calibration uncertainty together, including uncertainty in the correction. Combine that row with **0.20 °C** from repeat means and **0.10 °C** from the remaining enclosure effect. These three standard effects are already scaled to temperature and independent for this exercise. Use the teaching convention **k = 2**. The station reports “below” when the upper endpoint lies below **21.00 °C**.',
    'A separate event study uses a first-order probe model with a **5 s** time constant. A known **10 °C** pulse lasts **2 s**. To publish event height, the team requires at most **1 °C** peak error. Estimate the probe output and state what the installed-chain test would need to confirm.',
    'Write the station report, its calculation and budget, and a short validation record. Include how you would check a future two-probe difference using simultaneous measurements at the same depth in one stable bath. Assume both probes share an equal additive reference shift.',
  ].join('\n\n'),
  criteria: [
    'Define the quantity, point, depth and window. Reproduce the endpoint fit, inversion and independent midpoint check. Explain the separate evidence for the local correction and restrict it to the conditions and range tested.',
    'List the evidence and assumptions behind each budget row. Explain where the uncertainty in the local correction is included. Show the combined and expanded uncertainties with units and the chosen factor. State the threshold decision and the basis for any coverage claim.',
    'Compare the model pulse peak with the event-height requirement. Propose a known field input and time-aligned reference to validate the installed chain.',
    'Explain why an equal additive reference shift cancels in a difference and which independent effects remain. Name the sensor, reference, conversion, timing and raw records needed for replay.',
  ],
  questions: [
    scored('mean', 'fit-and-check-calibration', ['Which pair gives the corrected mean and the independent midpoint discrepancy before correction?', ['20.06 °C mean and +0.40 °C discrepancy', '20.46 °C mean and +0.40 °C discrepancy', '20.06 °C mean and +0.02 °C discrepancy'], 0, 'Invert (1.623 V − 0.60 V) / (0.050 V/°C) to get 20.46 °C, then subtract the documented 0.40 °C error to report 20.06 °C. At the midpoint, divide the +0.02 V residual by the same slope to get +0.40 °C. The midpoint passes the 0.50 °C check. The separate reference study supports the correction. The calibration row includes the uncertainty in that correction.']),
    scored('threshold', 'validate-and-report', ['Using k = 2 and the given budget, what does the threshold rule support?', ['An upper endpoint of about 20.43 °C, with the mean below', 'An upper endpoint of about 20.81 °C, with the mean below', 'An upper endpoint of about 21.26 °C, leaving the result unresolved'], 1, 'The standard uncertainty is about 0.374 °C and the expanded half-width is about 0.748 °C. Adding the half-width to the corrected 20.06 °C gives about 20.81 °C. That is strictly below the project threshold, as this rule requires.']),
    scored('event', 'measure-step-response', ['What does the probe model predict for the 2 s pulse and the event-height requirement?', ['A 6.32 °C peak rise that misses the requirement', 'A 9.50 °C peak rise that meets the requirement', 'A 3.30 °C peak rise that misses the requirement'], 2, 'The predicted rise at pulse end is 10(1 − exp(−2/5)) ≈ 3.30 °C. Its peak error of about 6.70 °C exceeds 1 °C. The 6.32 °C and 9.50 °C choices use longer heating times than this pulse.']),
    scored('pair', 'propagate-inputs', ['Both probes record the same steady bath during each session. The comparison subtracts their simultaneous readings. The reference shift affects both probes equally. What should its budget do?', ['Cancel the equal common term and retain independent effects', 'Add the equal common term twice and retain independent effects', 'Cancel the equal common term and discard independent effects'], 0, 'Subtract within each session. The common term appears once with each sign and cancels. The independent terms still contribute variance to that session’s difference.']),
  ],
};
