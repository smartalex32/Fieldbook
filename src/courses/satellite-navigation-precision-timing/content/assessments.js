import { item } from './lesson.js';

const questions = {
  'receiving-review': [
    item('segments', 'environmental-station', 'Ground monitors update orbit and clock information sent to satellites. Which segment performs this work?',
      ['Space', 'Control', 'User', 'Local survey'], 1, 'The control segment monitors the satellites and supports updated estimates. Receivers use the broadcast information.'),
    item('mask', 'satellites-and-visibility', 'A south-facing ridge blocks elevations below 25°. Which named direction is rejected there?',
      ['South at 40°', 'South at 30°', 'South at 12°', 'South at 80°'], 2, 'Only 12° falls below the southern cutoff.'),
    item('time', 'pseudorange-and-clock', 'A one-way reading has exactly 50 ns of extra receiver time and no extra satellite time. How much apparent range does it add?',
      ['About +7.5 m', 'About −15 m', 'About +30 m', 'About +15 m'], 3, 'Multiply 50 ns by about 0.3 m/ns for +15 m. This is a one-way measurement.'),
  ],
  'position-review': [
    item('height', 'frames-and-epochs', 'A mark is 44 m above the ellipsoid and the compatible geoid is 6 m above it. What is the approximate orthometric height?',
      ['38 m', '50 m', '44 m', '−6 m'], 0, 'Subtract the +6 m geoid separation from 44 m ellipsoidal height.'),
    item('overhead', 'range-rows', 'A local update is +2 m Up and +0.5 m clock range. What is the predicted change for a satellite overhead?',
      ['+2.5 m', '−1.5 m', '+1.5 m', '−2.5 m'], 1, 'The Up step shortens the path by 2 m. Add +0.5 m of clock range, giving −1.5 m.'),
    item('rank', 'geometry-and-dop', 'Six satellites have exactly the same elevation and there is no outside constraint. Which two changes are inseparable in the local model?',
      ['East and north', 'East and clock', 'Up and clock', 'North and time scale'], 2, 'The Up entries are identical across rows, as are the clock entries. A change in one can compensate for the other.'),
  ],
  'errors-review': [
    item('clock', 'range-errors', 'A satellite clock error contributes −5 m to the code observation. Which correction term removes it?',
      ['−5 m', '+2.5 m', '−2.5 m', '+5 m'], 3, 'Remove a signed negative contribution by adding its magnitude.'),
    item('spread', 'uncertainty-budget', 'What combined standard deviation comes from independent zero-mean 5 m and 12 m contributions?',
      ['13 m', '17 m', '60 m', '7 m'], 0, 'Their variances add to 25 + 144 = 169 m². Its square root is 13 m.'),
    item('residual', 'residuals-and-integrity', 'A full-rank four-row fit has zero residuals. What evidence is missing for a residual warning?',
      ['The sign of receiver clock bias', 'A redundant observation or independent constraint', 'The original code units', 'An exact fit to the existing observations'], 1, 'Four unknowns can fit four independent observations exactly. A spare constraint is needed for this consistency check.'),
  ],
  'corrections-review': [
    item('local', 'shared-errors-and-augmentation', 'A raw rover error of +9 m includes a perfectly shared +7 m term measured at the base. What remains after correction?',
      ['+16 m', '−2 m', '+2 m', '+7 m'], 2, 'Subtract the +7 m base estimate. A +2 m local error remains.'),
    item('ambiguity', 'phase-and-ambiguity', 'An ideal continuous phase record uses a 0.20 m wavelength. How much does choosing a three-cycle larger starting count change distance?',
      ['+0.067 m', '−0.60 m', '+0.20 m', '+0.60 m'], 3, 'The change is +3 cycles × 0.20 m per cycle.'),
    item('link', 'rtk-and-ppp', 'What is a direct dependency of local real-time kinematic positioning in the connected rover case?',
      ['Timely carrier observations from a compatible surveyed base', 'A new civil time scale at the rover', 'A long postprocessing run without contemporaneous data', 'A coarse almanac with no phase measurements'], 0, 'The relative carrier solution uses simultaneous base and rover observations, with a live link or service for the immediate result.'),
  ],
  'timing-review': [
    item('rate', 'clock-rates-and-scales', 'A clock initially 4 ns behind gains 0.5 ns/s for 20 s. Where is its offset now?',
      ['−14 ns', '+6 ns', '+14 ns', '−6 ns'], 1, 'It gains 10 ns. Add this to −4 ns to get +6 ns.'),
    item('common', 'synchronize-stations', 'Two stations report local-minus-reference readings of +45 ns and +15 ns. The first is raised by 5 ns relative to the second by equipment. What is first minus second after correction?',
      ['+35 ns', '−25 ns', '+25 ns', '−35 ns'], 2, 'Subtract the readings to get +30 ns. Then subtract the +5 ns differential equipment contribution.'),
    item('hold', 'clock-holdover', 'The initial allowance is 20 ns and the rate bound is 5 ns/s. What is the last whole second inside the inclusive 100 ns limit?',
      ['15 s', '17 s', '20 s', '16 s'], 3, 'The 80 ns remaining margin lasts 80/5 = 16 s, including equality.'),
  ],
  'assurance-review': [
    item('drift', 'inertial-and-independent-checks', 'A maintained acceleration bias stays constant and the gap triples. How does its isolated position drift change?',
      ['It grows ninefold.', 'It grows threefold.', 'It grows sixfold.', 'It stays constant.'], 0, 'Velocity error grows in proportion to time and its integrated position error grows with time squared.'),
    item('recovery', 'passive-resilience', 'A receiver marks itself valid after a gap. Which observation supports restoring synchronized timestamps?',
      ['An old low residual alone', 'Sustained agreement with an approved independent time reference', 'A larger number of displayed decimal places', 'A reduced number of independent checks'], 1, 'Verify recovery of the service the instrument uses before accepting fresh receiver updates.'),
    item('alerts', 'station-acceptance', 'An independently measured 60 ns error triggers a warning under an inclusive 100 ns requirement. How should that labelled case be counted?',
      ['A missed alert', 'An unavailable independent label', 'A false alert', 'A detected exceedance'], 2, 'The independent error is inside the allowed magnitude, so the alert is false for this stated requirement.'),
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
    'The survey rover reports +12 m east, −8 m north and +5 m Up relative to a known local origin. The independent benchmark survey gives +11 m east, −8 m north and +4.5 m Up in the same frame and epoch. Use an inclusive 1.5 m horizontal requirement. The reference has no stated uncertainty. The current fit uses four independent observations. A repeat uses five rows and has a 2.0 m peak residual. The local diagnostic limit is 1.50 m.',
    'The timing station reached +20 ns magnitude allowance at the last accepted update. Its tested maximum rate error is 2 ns/s for outages up to 120 s. It is now 41 s since acceptance and the receiver’s new report is inconsistent. The timestamp requirement is an inclusive 100 ns. An independent instrument gives reliable labels on three held-out cases. Absolute errors of 25, 125 and 60 ns are paired with timely alert flags no, no and yes. A fourth time request is unlabelled because no reading is available.',
    'Prepare a decision memo with the two service states, measured agreement and calculated uncertainty. Explain when the site could use local carrier-based positioning, a precise satellite product or an independent timing source. Specify evidence to check on recovery and state the limits of the three labelled tests. All figures here are synthetic. The questions grade selected calculations and decisions. Use the criteria separately to review the memo.',
  ].join('\n\n'),
  criteria: [
    'Report +1.0 m east, 0 m north, +0.5 m Up and 1.0 m horizontal discrepancy. The comparison lies within the stated horizontal limit. Record the unstated reference uncertainty, unavailable independent checks for other sites, and what repeat surveys would add.',
    'Explain why the four-row fit cannot provide a residual warning. Treat the repeat’s 2.0 m peak residual as an inconsistency to investigate. Compare the two at a compatible datum and epoch and request fresh independent control evidence.',
    'Compute 20 + 2 × 41 = 102 ns. Withhold the suspect synchronized timestamps and retain raw measurements with a quality flag, or use a qualified independent source. Specify agreement, age and uncertainty checks before recovery.',
    'Count one missed timely alert, one false alert, one unlabelled unavailable request and one confirmed usable request. Identify the support and explain why the sample provides no evidence about rare-event rates or long-term continuity.',
    'Compare the rover’s dependence on a surveyed base link and validated continuous phase with a stationary station’s possible use of compatible precise orbit and clock products after convergence.',
  ],
  questions: [
    item('horizontal', 'station-acceptance', 'What is the rover’s horizontal discrepancy against the supplied reference?', ['0.5 m', '1.0 m', '1.12 m', '1.50 m'], 1, 'East differs by 1 m and north by zero. Up is a separate vertical component.'),
    item('consistency', 'residuals-and-integrity', 'How should you interpret the 2.0 m peak residual from the repeat?', ['It proves 2.0 m of horizontal error.', 'It proves the north satellite is faulty.', 'It exceeds the consistency screen and calls for a check.', 'It proves all reports before the repeat are accurate.'], 2, 'The diagnostic checks observations against a model. Position accuracy and cause need other evidence.'),
    item('time', 'clock-holdover', 'What is the holdover allowance at the decision time?', ['82 ns', '100 ns', '61 ns', '102 ns'], 3, 'The starting 20 ns and the 82 ns accumulated allowance add to 102 ns.'),
    item('miss', 'station-acceptance', 'Which labelled case missed a timely alert?', ['125 ns', '25 ns', '60 ns', 'The unlabelled request'], 0, 'The 125 ns case exceeds 100 ns and had no timely warning.'),
    item('recovery', 'passive-resilience', 'Which next step supports safe timing recovery?', ['Continue on the suspect receiver until it reports valid.', 'Check the actual recorded time against a verified independent reference.', 'Apply the last satellite time without a quality flag.', 'Accept the last holdover estimate indefinitely.'], 1, 'Independent time evidence and an application-specific recovery check are needed before returning to normal use.'),
    item('method', 'rtk-and-ppp', 'The stationary station logs continuously without a nearby reference link. Which source supports precise point positioning after recording?', ['A short code-only correction from the unavailable base', 'A copy of the last real-time rover fix', 'Compatible precise orbit and clock products and continuous recorded observations', 'A second clock with no antenna position'], 2, 'A single user receiver can combine its continuous observations with network-derived precise products.'),
  ],
};
