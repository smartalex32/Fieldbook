import { lesson, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const assurance = [
  reading({
    id: 'assurance-overview',
    title: 'Decide whether the station can use a report',
    summary: 'An operating receiver can produce an answer that still falls outside a task’s limits.',
    outcome: 'Distinguish accuracy, integrity, availability and continuity for a survey or timestamp.',
    prerequisites: ['clock-holdover', 'residuals-and-integrity'],
    sources: [s.geometry, s.sbas, s.pnt],
    concepts: [
      ['Make each requirement measurable', 'Accuracy tells how closely a report agrees with reference evidence. Integrity asks whether users are warned in time when the result may exceed an allowed error. Set separate position and time limits because they serve different jobs. A report can appear accurate in ordinary conditions and fail to flag a rare but important error.'],
      ['Expect interruptions', 'Availability is the fraction of required operating time that usable service is available. Continuity concerns whether a service that is usable at the start remains usable over a specified operation. A few short outages and one long outage can have similar availability yet affect a surveying or timing task differently.'],
      ['Define what the instrument can do next', 'A station may retain an inertial estimate of motion, an independent clock or an independently surveyed mark. The next lessons check the remaining evidence, record limits and decide whether to continue, mark data as degraded or withhold an output.'],
    ],
  }),
  lesson({
    id: 'inertial-and-independent-checks',
    title: 'Compare a satellite update with an independent prediction',
    summary: 'A moving survey crew can bridge short gaps with motion sensors while uncertainty grows.',
    outcome: 'Explain a time-aligned fusion update and estimate how fixed acceleration bias accumulates.',
    prerequisites: ['assurance-overview', 'residuals-and-integrity'],
    relevance: 'Further study. [Dead reckoning and satellite navigation](#course/guidance-navigation-control/dead-reckoning-and-gnss) · [Update a Kalman estimate](#course/sensor-fusion-state-estimation/kalman-filter)',
    sources: [s.un, s.pnt, s.geometry],
    concepts: [
      ['Predict motion between satellite observations', 'An inertial navigation system uses accelerometers to sense specific force, the push per unit mass from forces other than gravity. A resting instrument senses the support pushing against it. Gyroscopes sense rotation. The system estimates attitude, the way the instrument is tilted and turned, so it can express the measured push along common navigation axes. It adds the effect of gravity to estimate acceleration. Acceleration tells how fast velocity changes, and velocity tells how fast and in which direction position changes. Small initial errors and instrument biases grow when no independent correction is available.'],
      ['Turn a steady change in velocity into distance', 'Start from rest with a steady eastward acceleration of 2 m/s². Velocity increases by 2 m/s each second, reaching 6 m/s after 3 s. It increases evenly, so the average velocity is (0 + 6)/2 = 3 m/s east. Multiply by 3 s for 9 m east from the starting point. The same steps apply to a constant acceleration error when estimating drift.'],
      ['Compare at the same time and in the same frame', 'A solution-level combination compares inertial predictions with complete satellite position or velocity fixes. An observable-level combination uses individual measurements such as pseudoranges in the estimator. Both need consistent times, coordinates and error assumptions. The difference between measurement and prediction is called an innovation. A covariance-aware filter weighs it according to uncertainty. Suspect readings need screening so that a poor update does not suddenly pull the estimate away from independent evidence.'],
      ['Ask whether the check is independent', 'Inertial prediction may have been initialized by the same satellite solution and slowly inherit its past mistakes. A second receiver beside the first can share the same antenna blockage or service outage. An independently surveyed control mark or independently trusted clock can check different faults. State the remaining common dependencies.'],
    ],
    example: ['Drift across a short gap', 'A rover starts with zero position and velocity error in one horizontal direction. An uncorrected constant acceleration bias of 0.02 m/s² lasts 10 s. The velocity error grows to 0.02 × 10 = 0.2 m/s. The average velocity error is 0.1 m/s, since it grew linearly from zero. Position error is then 0.1 × 10 = 1.0 m along that axis. This simplified case assumes exact attitude.'],
    practice: [
      ['If the gap doubles to 20 s at the same bias, what does the position drift become?', 'The final velocity error is 0.40 m/s and its average is 0.20 m/s. Multiply by 20 s for 4.0 m. The fixed bias contributes position error proportional to time squared.'],
      ['An independent fix is newer than the inertial prediction by half a second. What must the team do before comparing?', 'Bring both estimates to a common epoch, accounting for motion and prediction uncertainty. Use the same coordinate frame and compare only then.'],
    ],
    check: ['Which pair is ready for an innovation check against expected error?', ['Estimates in the same frame with error models, but half a second apart', 'Estimates at the same epoch with error models, but in different frames', 'Estimates at the same epoch and frame with matching displayed precision', 'Estimates at the same epoch and frame with an uncertainty model'], 3, 'Align the time and axes first. Then compare the difference with the expected spread and account for sources of shared error.'],
  }),
  lesson({
    id: 'passive-resilience',
    title: 'Flag suspect input and confirm recovery',
    summary: 'Passive receiver observations and independent evidence can support a conservative decision.',
    outcome: 'Choose a safe service state and record what evidence would justify recovery.',
    prerequisites: ['assurance-overview', 'inertial-and-independent-checks', 'clock-holdover'],
    figure: true,
    sources: [s.pnt, s.measurements],
    concepts: [
      ['Read symptoms as observations', 'Obstruction, interference, equipment faults and disturbed propagation can all lead to weaker tracking, lost observations or an abrupt change in position or time. A receiver can report unavailable data or data that look plausible while disagreeing with other evidence. Keep track quality, observation count, sample age, residual warnings and independent disagreements. A symptom alone rarely identifies the cause.'],
      ['Constrain what dependent equipment can use', 'When evidence conflicts, stop accepting the suspect updates. Keep the previous accepted state with its timestamp, switch to an approved independent input, or use a time-limited local estimate with a clear quality flag. If neither meets the task limit, withhold the synchronized timestamp or position. Preserve passive logs and record the decision, tolerance and elapsed time.'],
      ['Recover on evidence', 'A return to normal-looking receiver output starts a recovery check. Compare sustained reports with the independent reference and confirm timestamps, frame, expected scatter and relevant controls. Apply the site procedure for reporting persistent anomalies and restore normal use only when the stated acceptance evidence returns.'],
    ],
    example: ['An outage at the flood station', 'The station’s last accepted clock update was 45 seconds ago. Receiver status is inconsistent and the independent logger disagrees. The 20 ns initial allowance and 2 ns/s tested rate bound give 110 ns, exceeding the 100 ns requirement. Withhold synchronized labels from the suspect receiver and preserve the raw records with degraded quality flags. Use the independent clock only if its own calibration and uncertainty meet the requirement. Require agreement on a checked interval before accepting receiver updates again.'],
    practice: [
      ['The receiver starts reporting valid again. What evidence justifies using it?', 'Check agreement with the independent reference over the site’s required recovery interval, including time labels, observation age and expected uncertainty. Document when the service returned and what was verified.'],
      ['A roof obstruction and a receiver fault both cause loss of tracking. What should the monitor report first?', 'Report loss of usable observations and the resulting service state. The tracking symptom is insufficient to select a cause. Keep the diagnostics for later investigation.'],
    ],
    check: ['A receiver continues to disagree with an approved independent clock. What should the station do?', ['Reject the updates and use a qualified fallback or withhold labels.', 'Average the two clocks and label the result as synchronized.', 'Keep using the receiver as long as it reports a stable rate.', 'Switch to another logger fed by the same receiver and clear the warning.'], 0, 'An unresolved disagreement warrants a degraded or unavailable state until independent checks satisfy the recovery procedure.'],
  }),
  lesson({
    id: 'station-acceptance',
    title: 'Compare position and time performance on held-out observations',
    summary: 'Separate performance metrics can lead to different decisions for the same receiver.',
    outcome: 'Report accuracy, alert evidence and availability separately and identify gaps in a small test.',
    prerequisites: ['assurance-overview', 'passive-resilience', 'rtk-and-ppp'],
    sources: [s.geometry, s.pnt, s.colorado],
    minutes: 23,
    concepts: [
      ['Name the reference and what was tested', 'For position, compare compatible surveyed coordinates and epochs. For timing, compare actual recorded events with an independent calibrated clock. Hold out sites, sessions or conditions from those used to set thresholds. Count expected reports, unavailable reports and reports with reference labels. Report the reference uncertainty and test conditions alongside the result.'],
      ['Separate signed shift from error size', 'For one axis or clock channel, signed error is estimated minus reference. Mean signed error can reveal bias. Root-mean-square error squares the errors, averages them and then takes a square root, giving extra weight to large errors. For horizontal error use the length of the east and north error vector. A percentile summarizes observed spread over a sample, with a declared counting convention and sample support.'],
      ['Audit warnings with and without actual error', 'Compare alerts with reference-labelled exceedances and the required warning time. A missed alert is an exceedance without a timely warning. A false alert is a warning on a reference-labelled report inside the allowed error. Availability counts usable reports out of expected ones. Four good readings in a test window cannot establish rare-fault performance or continuity for a season.'],
    ],
    example: ['Four requests, three labelled readings', 'For a 100 ns inclusive timing requirement, the held-out signed discrepancies are +30, +120 and −70 ns. The fourth request is unavailable. Only the third labelled report alerts in time. Its −70 ns error is inside the limit, giving one false alert. The +120 ns reading gives one missed alert. If alerted and unavailable readings are withheld, the receiver publishes two reports out of four, one of them outside the absolute error requirement. Only one of four requests produced a publishable report confirmed within the limit. On the three labelled readings, mean signed error is (30 + 120 − 70)/3 ≈ +26.7 ns. The root-mean-square error is √((900 + 14,400 + 4,900)/3) ≈ 82.1 ns. These metrics describe this sample.'],
    practice: [
      ['Four held-out fixes relative to independent control have (east, north) discrepancies of (+0.10, 0), (−0.10, 0), (+0.10, +0.20) and (−0.10, −0.20) m. What are the mean east error and horizontal root-mean-square error?', 'The signed east errors cancel, so their mean is 0 m. Square and add east and north for each fix. The four squared lengths are 0.01, 0.01, 0.05 and 0.05 m². Their mean is 0.03 m², so the horizontal root-mean-square error is about 0.173 m against this control. Report it for these four fixes with the reference uncertainty and test conditions. A zero signed mean can occur even when every fix disagrees with the reference.'],
      ['Six other reports lack an independent time reference. Can the team count them as accurate because they raise no warning?', 'Their accuracy is unknown. Count them in the expected reports and in receiver status summaries, then report how many readings had an independent label.'],
      ['Worked capstone memo. Open after submitting the capstone decisions.', [
        '**Survey. Keep the location provisional.** Relative to the supplied control, the first fit differs by +1.0 m east, 0 m north and +0.5 m Up. The horizontal discrepancy is √(1.0² + 0²) = 1.0 m. That measured difference is within 1.5 m, but the control has no documented uncertainty bound. The exercise’s conservative comparison is therefore incomplete. The first fit has four independent observations for four unknowns and no spare check. The repeat’s 2.0 m peak exceeds the 1.50 m screen. Investigate the observations and model, then collect a redundant repeat and document the independent control uncertainty. Release the horizontal result only when the repeat passes the screen and its horizontal discrepancy plus the control bound is at most 1.5 m in a common frame and epoch. Evaluate height separately against a vertical requirement.',
        '**Timing. Withhold synchronized labels from the suspect receiver.** At 41 s, inside the tested 120 s interval, the magnitude allowance is 20 ns + (2 ns/s × 41 s) = 102 ns. This exceeds 100 ns and the new report is inconsistent. Keep raw measurements with quality flags. Use an independent source only if its calibration and uncertainty meet the timestamp requirement. Before restoring the receiver, verify the actual recorded event time against an approved independent clock over the required recovery interval. Check the time scale, report freshness and calibration uncertainty.',
        '**Held-out requests.** The 25 ns case had no alert and is the one confirmed usable request. The 125 ns case missed a timely alert. The alerted 60 ns case is a false alert. The fourth request was unavailable and unlabelled. Three labelled readings out of four support these counts for the test window. Estimating rare-fault rates or season-long continuity would require much broader evidence.',
        '**Positioning methods.** Local real-time kinematic positioning needs timely observations from a surveyed base or network, continuous carrier tracking and independent validation. For the remote stationary site, use its continuous code and phase records with compatible precise orbit and clock products covering the session. Check convergence and validate the result against independent evidence before use.',
      ].join('\n\n')],
    ],
    check: ['A reference records 140 ns absolute error under a 100 ns inclusive limit. The only warning comes after the task’s required alert time. How is this scored?', ['A timely detection', 'A missed timely alert', 'An accurate but unavailable report', 'A false alert within tolerance'], 1, 'The exceedance needed a timely warning. A late warning fails that contract.'],
  }),
];
