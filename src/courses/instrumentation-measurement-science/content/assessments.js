import { scored } from './lesson.js';

const reviews = {
  'foundations-review': [
    ['scope', 'define-the-measurand', ['A team wants a comparable midstream mean. Which specification supports it?', ['Mean at the marked midstream point, depth and time window', 'Mean of all samples the site uploaded that day', 'Mean of the daily maximum values from the station'], 0, 'Specify the quantity, location, depth and window so the team measures the same thing.']],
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
    ['interference', 'sample-and-quantize', ['At 10 samples/s a 7 Hz input appears at 3 Hz. Which action isolates the cause?', ['Change the output rounding and look for a rate shift', 'Change the display scale and look for a larger peak', 'Change the acquisition rate and check how the tone moves'], 2, 'The apparent alias depends on the sample rate. Check that the test input stays fixed.']],
    ['timing', 'design-data-acquisition', ['Which measurement supports comparing event times across two loggers?', ['Clock and channel delays measured against a common event', 'Maximum daily levels measured separately by each logger', 'Display resolution measured at equal indicated levels'], 0, 'A common input event exposes timing differences between the two capture paths.']],
  ],
  'uncertainty-review': [
    ['repeat', 'evaluate-standard-uncertainty', ['A mean comes from 16 independent stable readings with standard deviation 0.40 °C. What is its Type A standard uncertainty?', ['0.10 °C', '0.20 °C', '0.40 °C'], 0, 'Divide the standard deviation by √16 = 4 for this independent-reading model.']],
    ['common', 'propagate-inputs', ['Two temperatures have independent 0.10 °C standard uncertainties and share the same 0.30 °C additive uncertainty. What is the combined standard uncertainty of their difference?', ['About 0.30 °C', 'About 0.14 °C', 'About 0.45 °C'], 1, 'The shared additive shift cancels. The independent effects combine as √(0.01 + 0.01) °C.']],
    ['report', 'build-an-uncertainty-budget', ['What does a report need before interpreting its factor of 2 as about 95% coverage?', ['A reference chain that contains exactly two links', 'A converter that resolves two digits after the decimal', 'Evidence for a suitable output distribution and uncertainty estimate'], 2, 'The multiplier fixes the interval width. An interpretation in terms of coverage needs separate distributional evidence.']],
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
    'The station logs at the marked shaded point 0.30 m below the water surface during 12:00–12:10 Coordinated Universal Time (UTC). The mean indicated voltage is **1.603 V**. The endpoint references gave **1.10 V at 10.00 °C** and **2.10 V at 30.00 °C**. A different **20.00 °C** reference yields **1.62 V**. The teaching check accepts an absolute midpoint discrepancy up to **0.50 °C**, against the assigned value.',
    'For the mean, use already scaled, independent standard effects of **0.20 °C** from repeat means, **0.30 °C** from the reference chain and **0.10 °C** from the remaining enclosure effect. Use the stated teaching convention **k = 2**. The station calls a mean “below” the project threshold when the upper endpoint lies below **21.00 °C**.',
    'A separate event study uses a first-order probe model with a **5 s** time constant. A known **10 °C** pulse lasts **2 s**. To publish event height, the team requires at most **1 °C** peak error. Estimate the probe output and state what the installed-chain test would need to confirm.',
    'Write the station report, its calculation and budget, and a short validation record. Include how you would check a future two-probe difference if both probes share an equal additive reference shift.',
  ].join('\n\n'),
  criteria: [
    'Define the quantity, point, depth and window. Reproduce the endpoint fit, inversion and independent midpoint check. Identify the range and the limit of a one-point check.',
    'List the evidence and assumptions behind each budget row. Show the combined and expanded uncertainties with units and the chosen factor. State the threshold decision and the basis for any coverage claim.',
    'Compare the model pulse peak with the event-height requirement. Propose a known field input and time-aligned reference to validate the installed chain.',
    'Explain why an equal additive reference shift cancels in a difference and which independent effects remain. Name the sensor, reference, conversion, timing and raw records needed for replay.',
  ],
  questions: [
    scored('mean', 'fit-and-check-calibration', ['Which pair gives the inferred mean and the independent midpoint discrepancy?', ['20.06 °C mean and +0.40 °C discrepancy', '20.06 °C mean and +0.02 °C discrepancy', '32.06 °C mean and +0.40 °C discrepancy'], 0, 'The line has intercept 0.60 V and slope 0.050 V/°C. Invert 1.603 V to get 20.06 °C and divide the +0.02 V midpoint residual by the slope to get +0.40 °C.']),
    scored('threshold', 'validate-and-report', ['Using k = 2 and the given budget, what does the threshold rule support?', ['An upper endpoint of about 20.43 °C, with the mean below', 'An upper endpoint of about 20.81 °C, with the mean below', 'An upper endpoint of about 21.26 °C, leaving the result unresolved'], 1, 'The standard uncertainty is about 0.374 °C and the expanded half-width is about 0.748 °C. Adding it to 20.06 °C gives about 20.81 °C.']),
    scored('event', 'measure-step-response', ['What does the probe model predict for the 2 s pulse and the event-height requirement?', ['A 6.32 °C peak rise that meets the requirement', 'A 9.50 °C peak rise that meets the requirement', 'A 3.30 °C peak rise that misses the requirement'], 2, 'The predicted rise at pulse end is 10(1 − exp(−2/5)) ≈ 3.30 °C. Its peak error of about 6.70 °C exceeds 1 °C.']),
    scored('pair', 'propagate-inputs', ['The field comparison subtracts two probes that share the same additive reference shift. What should its budget do?', ['Cancel the equal common term and retain independent effects', 'Add the equal common term twice and retain independent effects', 'Cancel the equal common term and discard independent effects'], 0, 'In the difference the common term appears once with each sign. The independent terms still contribute variance.']),
  ],
};
