import { item } from './lesson.js';

const questions = {
  'receiving-review': [
    item('segments', 'environmental-station', 'Ground monitors update orbit and clock information sent to satellites. Which segment performs this work?',
      ['Space', 'User', 'Control', 'Local survey'], 2, 'The control segment monitors the satellites and supports updated estimates. Receivers use the broadcast information.'),
    item('mask', 'satellites-and-visibility', 'A south-facing ridge blocks elevations below 25°. Which named direction is rejected there?',
      ['South at 12°', 'South at 25°', 'South at 26°', 'South at 30°'], 0, 'Only 12° falls below the southern cutoff.'),
    item('time', 'pseudorange-and-clock', 'A one-way reading has exactly 50 ns of extra receiver time and no extra satellite time. How much apparent range does it add?',
      ['About +7.5 m', 'About −15 m', 'About +30 m', 'About +15 m'], 3, 'Multiply 50 ns by about 0.3 m/ns for +15 m. This is a one-way measurement.'),
  ],
  'position-review': [
    item('height', 'frames-and-epochs', 'A mark is 44 m above the ellipsoid and the compatible geoid is 6 m above it. What is the approximate orthometric height?',
      ['50 m', '38 m', '44 m', '−6 m'], 1, 'Subtract the +6 m geoid separation from 44 m ellipsoidal height.'),
    item('overhead', 'range-rows', 'A local update is +2 m Up and +0.5 m clock range. What is the predicted change for a satellite overhead?',
      ['−1.5 m', '+2.5 m', '+1.5 m', '−2.5 m'], 0, 'The Up step shortens the path by 2 m. Add +0.5 m of clock range, giving −1.5 m.'),
    item('rank', 'geometry-and-dop', 'Six satellites have exactly the same elevation and there is no outside constraint. Which two changes are inseparable in the local model?',
      ['East and north', 'East and clock', 'North and Up', 'Up and clock'], 3, 'The Up entries are identical across rows, as are the clock entries. A change in one can compensate for the other.'),
  ],
  'errors-review': [
    item('clock', 'range-errors', 'A satellite clock error contributes −5 m to the code observation. Which correction term removes it?',
      ['−5 m', '+5 m', '+2.5 m', '−2.5 m'], 1, 'Remove a signed negative contribution by adding its magnitude.'),
    item('spread', 'uncertainty-budget', 'What combined standard deviation comes from independent zero-mean 5 m and 12 m contributions?',
      ['17 m', '8.5 m', '13 m', '7 m'], 2, 'Their variances add to 25 + 144 = 169 m². Its square root is 13 m.'),
    item('residual', 'residuals-and-integrity', 'A full-rank four-row fit has zero residuals. What evidence is missing for a residual warning?',
      ['An extra observation or independent constraint', 'A second fit to the same four unchanged observations', 'An updated trial position with the same four observations', 'An alternative sign convention for the four residuals'], 0, 'Four unknowns can fit four independent observations exactly. A spare constraint is needed for this consistency check.'),
  ],
  'corrections-review': [
    item('local', 'shared-errors-and-augmentation', 'A raw rover error of +9 m includes a perfectly shared +7 m term measured at the base. What remains after correction?',
      ['+16 m', '−2 m', '+7 m', '+2 m'], 3, 'Subtract the +7 m base estimate. A +2 m local error remains.'),
    item('ambiguity', 'phase-and-ambiguity', 'An ideal continuous phase record uses a 0.20 m wavelength. How much does choosing a three-cycle larger starting count change distance?',
      ['+0.60 m', '−0.60 m', '+0.20 m', '+0.067 m'], 0, 'The change is +3 cycles × 0.20 m per cycle.'),
    item('link', 'rtk-and-ppp', 'What is a direct dependency of local real-time kinematic positioning in the connected rover case?',
      ['Current code observations from a compatible surveyed base', 'Older carrier observations from a compatible surveyed base', 'Current carrier observations from a base with unknown coordinates', 'Current carrier observations from a compatible surveyed base'], 3, 'The relative carrier solution uses simultaneous base and rover observations, with a live link or service for the immediate result.'),
  ],
  'timing-review': [
    item('rate', 'clock-rates-and-scales', 'A clock initially 4 ns behind gains 0.5 ns/s for 20 s. Where is its offset now?',
      ['−14 ns', '+6 ns', '+14 ns', '−6 ns'], 1, 'It gains 10 ns. Add this to −4 ns to get +6 ns.'),
    item('common', 'synchronize-stations', 'Two stations report local-minus-reference readings of +45 ns and +15 ns. The first is raised by 5 ns relative to the second by equipment. What is first minus second after correction?',
      ['+25 ns', '−25 ns', '+30 ns', '+35 ns'], 0, 'Subtract the readings to get +30 ns. Then subtract the +5 ns differential equipment contribution.'),
    item('hold', 'clock-holdover', 'The initial allowance is 20 ns and the rate bound is 5 ns/s. What is the last whole second inside the inclusive 100 ns limit?',
      ['15 s', '17 s', '16 s', '20 s'], 2, 'The 80 ns remaining margin lasts 80/5 = 16 s, including equality.'),
  ],
  'assurance-review': [
    item('drift', 'inertial-and-independent-checks', 'A maintained acceleration bias stays constant and the gap triples. How does its isolated position drift change?',
      ['It grows threefold.', 'It grows sixfold.', 'It grows ninefold.', 'It stays constant.'], 2, 'Velocity error grows in proportion to time and its integrated position error grows with time squared.'),
    item('recovery', 'passive-resilience', 'A receiver marks itself valid after a gap. Which observation supports restoring synchronized timestamps?',
      ['Repeated agreement with a second logger driven by the same receiver', 'A single matching reading from an approved independent time reference', 'Repeated low position residuals with the recovered satellite observations', 'Sustained agreement with an approved independent time reference'], 3, 'Verify recovery of the service the instrument uses before accepting fresh receiver updates.'),
    item('alerts', 'station-acceptance', 'An independently measured 60 ns error triggers a warning under an inclusive 100 ns requirement. How should that labelled case be counted?',
      ['A missed alert', 'A false alert', 'A detected exceedance', 'A correct decision to leave the alert clear'], 1, 'The independent error is inside the allowed magnitude, so the alert is false for this stated requirement.'),
  ],
};

export const review = (id, title) => ({
  id: id + '-review',
  title: 'Review ' + title.toLowerCase(),
  questions: questions[id + '-review'],
});

export const capstone = {
  id: 'river-station-capstone',
  title: 'Release the river station survey and clock records',
  description: 'Write a handoff that treats a surveyed location and a timestamp as two separate service decisions.',
  task: [
    'The survey rover reports +12 m east, −8 m north and +5 m Up relative to a known local origin. The independent benchmark survey gives +11 m east, −8 m north and +4.5 m Up in the same frame and epoch. The reference has no stated uncertainty. The current fit uses four independent observations. A repeat uses five rows and has a 2.0 m peak residual. The local diagnostic limit is 1.50 m.',
    'The site releases a final horizontal survey only after a repeat with redundant observations passes the local consistency screen and agrees with independent control in the same frame and epoch. For the release comparison, add the documented horizontal uncertainty bound of the control to the repeat’s horizontal discrepancy. The sum must be at or below 1.5 m. This is the site’s conservative comparison rule for this exercise. If any release evidence is missing or fails, keep the survey provisional.',
    'The timing station had a 20 ns magnitude allowance at the last accepted update. Its tested maximum rate error is 2 ns/s for outages up to 120 s. It is now 41 s since acceptance and the receiver’s new report is inconsistent. The timestamp requirement is an inclusive 100 ns. An independent instrument gives reliable labels on three held-out cases. Absolute errors of 25, 125 and 60 ns are paired with timely alert flags no, no and yes. A fourth time request is unlabelled because no reading is available.',
    'Prepare a decision memo with a separate action for each service. All readings are synthetic. After submitting your decisions below, use the worked capstone memo in the Practice section of the [final lesson](#course/satellite-navigation-precision-timing/station-acceptance) to review your memo.',
  ].join('\n\n'),
  criteria: [
    'Show the signed coordinate differences and horizontal discrepancy with units. Explain how the missing reference uncertainty limits the comparison.',
    'Use both fits and the release rule to justify the survey state. Specify the evidence you would require before final release.',
    'Calculate the holdover magnitude allowance in the tested interval. Use the timing requirement and receiver report to justify an action and specify checks for recovery.',
    'Account for all four time requests. Explain what the labelled sample can support about alerts and usable service.',
    'Compare positioning methods for the local rover and the remote stationary site. State what evidence each method needs before its output can be used.',
  ],
  questions: [
    item('horizontal', 'station-acceptance', 'What is the rover’s horizontal discrepancy against the supplied reference?', ['0.5 m', '1.12 m', '1.0 m', '1.50 m'], 2, 'East differs by 1 m and north by zero. Up is a separate vertical component.'),
    item('consistency', 'residuals-and-integrity', 'What should the team do with the survey after the repeat?', ['Keep it provisional and investigate the repeat’s consistency warning.', 'Release the first fit using its measured agreement with the control.', 'Release the repeat because it used one more independent observation.', 'Exclude the row with the largest residual and release the resulting fit.'], 0, 'The 2.0 m peak exceeds the 1.50 m screen. It flags disagreement without identifying a faulty row. The first fit has no spare check, and the control uncertainty is undocumented.'),
    item('time', 'clock-holdover', 'What is the holdover allowance at the decision time?', ['82 ns', '102 ns', '100 ns', '61 ns'], 1, 'The starting 20 ns and the 82 ns accumulated allowance add to 102 ns.'),
    item('miss', 'station-acceptance', 'Which request shows a missed timely alert?', ['25 ns', '60 ns', 'The unavailable request', '125 ns'], 3, 'The 125 ns case exceeds 100 ns and had no timely warning.'),
    item('recovery', 'passive-resilience', 'Which comparison best supports timing recovery over the site’s recovery interval?', ['Compare recorded event times with an approved independent clock.', 'Compare consecutive receiver time labels for a smooth increase.', 'Compare recorded event times with a logger on the same receiver.', 'Compare the recovered oscillator rate with its rated tolerance.'], 0, 'Independent time evidence at the event output and an application-specific recovery check are needed before returning to normal use.'),
    item('method', 'rtk-and-ppp', 'The stationary station logged continuous code and phase without a nearby reference link. Which products support precise point positioning after recording?', ['Broadcast orbits and clocks plus an old base correction', 'Precise orbits from the session paired with clocks from a later session', 'Compatible precise orbit and clock products covering the session', 'Precise clock products paired with unverified broadcast orbits'], 2, 'A single user receiver can combine its continuous observations with network-derived precise products. Verify compatibility and coverage for the recorded session.'),
  ],
};
