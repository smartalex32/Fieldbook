import { lesson, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const timing = [
  reading({
    id: 'timing-overview',
    title: 'Compare when two stations saw the same event',
    summary: 'A difference in recorded times can come from the event, the clocks or the equipment.',
    outcome: 'Separate a clock reading difference, a rate difference and a delay through equipment.',
    prerequisites: ['pseudorange-and-clock'],
    sources: [s.sync, s.time, s.pnt],
    concepts: [
      ['What did the station timestamp?', 'A river station detects a rising edge and assigns it a time. Another station does the same downstream. The difference is useful only if both timestamps use a known time scale and comparable event definitions. The sensor, cable and input electronics may each delay the event before a timestamp is assigned.'],
      ['Offset and frequency answer different questions', 'Clock offset is the reading difference at an instant. Frequency describes how fast a clock runs. Two clocks can display the same time now and separate as one gains time. Synchronization aligns their readings. Matching their rates helps keep the readings aligned between checks.'],
      ['Position helps several timing methods', 'A fixed antenna at a surveyed position can use the known geometric path to estimate receiver time from a corrected observation. A misplaced antenna adds an error to its predicted travel time. Comparing two station clocks through a common satellite can reduce shared effects. When the reference disappears, a local oscillator carries the station for a limited time, called holdover.'],
    ],
  }),
  lesson({
    id: 'clock-rates-and-scales',
    title: 'Read the clock rate and the time scale',
    summary: 'Two readings can refer to the same instant and use different time labels.',
    outcome: 'Convert a rate offset over a stated interval and distinguish civil and navigation time conventions.',
    prerequisites: ['timing-overview'],
    relevance: 'Compare the four broadcast frames and time scales in [Put both ends of a range in the same frame](#course/satellite-navigation-precision-timing/frames-and-epochs).',
    sources: [s.relativity, s.gpsInterface, s.galileoInterface, s.glonassTime, s.beidou],
    concepts: [
      ['Atomic clocks supply stable rates', 'An atomic clock uses the repeatable frequency of an atomic transition as its reference. The ground system monitors the ensemble of clocks and publishes corrections for individual satellites. A fractional frequency offset is the rate difference divided by the reference rate. A positive 1 part per billion (ppb) gains one nanosecond (ns) per second, as long as the rate stays constant.'],
      ['Reading time requires a named scale', 'Coordinated Universal Time (UTC) gives civil time labels and includes leap seconds under its current convention. Global Positioning System (GPS) Time, Galileo System Time and BeiDou Time use continuous counts with their own origins and time relationships. GLONASS Time is steered to UTC(SU), the Russian realization of UTC, and follows its leap-second handling. Read the system-specific conversion metadata at the observation epoch. A clock offset inside a receiver is a different quantity from a stated offset between scales.'],
      ['Gravity and motion change the rate', 'A higher orbit has weaker gravity and tends to make a satellite clock run faster relative to a terrestrial clock. The satellite’s motion contributes in the opposite direction. The approximate net rate difference for the nominal GPS orbit would amount to a gain of about 38 microseconds per day without adjustment. A nominal rate adjustment and a varying correction for the changing orbit are both relevant. Consult the specific signal documentation before applying any correction, since broadcast conventions determine what is already accounted for.'],
    ],
    example: ['Gain over one minute', 'A local station clock gains time at a steady +2 parts per billion. Each second adds +2 nanoseconds. After 60 s it has gained +120 ns. If its starting offset was −35 ns, the new offset is −35 + 120 = +85 ns. To express the corresponding timestamp in a civil time label, also apply the scale conversion valid on that date.'],
    practice: [
      ['A device begins at +10 ns and loses 0.5 ns/s for 30 s. What is its final offset?', 'Its change is −0.5 × 30 = −15 ns. Add to the initial offset for −5 ns.'],
      ['Why store the time scale and the date as well as the seconds counter?', 'Time scales can use different origins and conversion rules. A declared scale and date let the reader use the conversion appropriate to that instant.'],
    ],
    check: ['Which statement describes a fractional rate offset of +3 parts per billion?', ['The clock gains 3 ns per second while that rate holds.', 'The clock is 3 ns ahead of the reference at every epoch.', 'The clock gains 3 ns in total, regardless of elapsed time.', 'The clock loses 3 ns per second while that rate holds.'], 0, 'A rate offset describes how quickly the time difference changes. The initial offset is separate.'],
  }),
  lesson({
    id: 'synchronize-stations',
    title: 'Calibrate the path from the satellite to the timestamp',
    summary: 'A receiver can agree with system time while a delayed instrument input still shifts event labels.',
    outcome: 'Compare one-way and common-view time transfer and remove a signed differential equipment delay.',
    prerequisites: ['timing-overview', 'clock-rates-and-scales', 'uncertainty-budget'],
    figure: true,
    sources: [s.oneWay, s.sync, s.measurements],
    concepts: [
      ['One way needs a known path', 'One-way time transfer compares a local clock with a reference signal after estimating how long the signal spent travelling. Given a surveyed antenna and code pseudorange with other terms corrected, subtract the geometric range and divide the remaining receiver clock range by the speed of light. Account for receiver, antenna, cable and distribution delays between that estimate and the event timestamp.'],
      ['Common view subtracts a shared clock', 'Two stations viewing the same satellite at the same time can compare their local-minus-reference observations. Subtract one station’s observation from the other. The common satellite clock contribution cancels. Unequal atmospheric paths and unequal equipment delays can remain. A calibrated difference in receive chains can remove a known relative delay.'],
      ['Verify the output the application consumes', 'A pulse-per-second output marks a second boundary. A separate time label identifies which second it is. Timing an environmental record, a scientific observation or a distributed instrument requires both. Compare the actual recorded event against an independent reference and include uncertainties from path, equipment calibration, the local oscillator and timestamp generation. Shared references can correlate very precise-looking readings.'],
    ],
    example: ['Compare the station clocks', 'After path modelling, station A’s indicated local-minus-reference offset is +52 ns and B’s is +19 ns on the same satellite at the same epoch. Their indicated difference is +33 ns. A calibration in this sign convention found that A’s indicated offset is raised by 8 ns relative to B’s by equipment. Subtract the signed +8 ns contribution to obtain A minus B = +25 ns. The 3 ns standard uncertainty of the observed difference and the 4 ns standard uncertainty of the calibration are independent in this example. Square and add them to get 9 ns² + 16 ns² = 25 ns². Take the square root to get 5 ns. Report the +25 ns estimate, 5 ns standard uncertainty, time scale and calibration configuration.'],
    practice: [
      ['The indicated A minus B is −12 ns and the equipment contributes −3 ns. What is the corrected difference?', 'Subtract the signed equipment contribution. −12 − (−3) = −9 ns. A’s reading is then estimated to be 9 ns behind B’s.'],
      ['Why compare same-satellite observations at the same epoch?', 'The common satellite clock term cancels in the difference only when it is shared. Different satellites or times introduce different clock contributions.'],
    ],
    check: ['A pulse is calibrated, but its matching civil time label is unreadable. What information is missing?', ['The time interval between successive pulses', 'The measured cable delay for that pulse', 'The specific second that the pulse marks', 'The electrical edge that marks the boundary'], 2, 'The pulse identifies a boundary. Its matching timestamp identifies the second.'],
  }),
  lesson({
    id: 'clock-holdover',
    equationNotation: {
      U: 'Upper bound on the size of the clock error after the stated time, in nanoseconds.',
      U_0: 'Initial bound on the size of the clock error when updates stop, in nanoseconds.',
      t: 'Time since the last accepted clock update, in seconds.',
    },
    title: 'Decide when a free-running clock runs out of margin',
    summary: 'An environmental station can continue briefly on its local oscillator after the reference goes away.',
    outcome: 'Compute an allowable duration from an initial time allowance and a bound on clock rate error.',
    prerequisites: ['synchronize-stations', 'uncertainty-budget'],
    sources: [s.pnt, s.sync],
    lab: 'holdover',
    labOptions: { elapsedS: 30, ratePpb: 2, receiverReport: 'unavailable' },
    labPrompt: 'Keep the rate bound at 2 parts per billion and move elapsed time from 30 s to 40 s, then 41 s. Compare the state with the 100 ns requirement. Select the inconsistent receiver report to see why the station needs a separate fallback decision.',
    concepts: [
      ['Keep time locally for a limited period', 'A disciplined oscillator uses received updates to keep its local time and rate close to a reference. Holdover starts when the station stops accepting those updates. The oscillator continues free-running from the most recent accepted estimate. Temperature, ageing and disturbances can change how far it wanders.'],
      ['Carry a conservative allowance', String.raw`Let \(U_0\) be the starting magnitude allowance in nanoseconds, \(r\) a maximum absolute rate error in nanoseconds per second and \(t\) elapsed seconds. The bound \(U(t)=U_0+rt\) follows by accumulating the worst allowed rate in the same direction as the starting error. One part per billion corresponds to one nanosecond per second. The bound applies for the stated interval and oscillator conditions. A statistical spread, a signed prediction and an integrity protection level require their own assumptions.`],
      ['Keep the elapsed time and quality status', 'Compare the allowance with the task’s timestamp requirement and mark data as holdover while using a local clock. At the limit, follow the stated inclusion rule. Once the limit passes, withhold synchronized labels or use a verified independent reference. An inconsistent fresh report requires a check before acceptance even if the previous holdover calculation still looks favourable.'],
    ],
    example: ['Forty seconds under the chosen conditions', 'The station starts at a 20 ns magnitude allowance. Characterization supplies a maximum rate error of 2 parts per billion for this run. Thirty seconds add up to 60 ns, for a total of 80 ns. At 40 s the allowance reaches 100 ns, which meets the inclusive requirement. At 41 s the allowance is 102 ns, so the timing service should degrade or switch to a verified independent reference.'],
    practice: [
      ['At 4 parts per billion with the same 20 ns initial allowance, how long can the model stay within 100 ns?', 'The margin is 100 − 20 = 80 ns. Divide by 4 ns/s to get 20 s, including the boundary.'],
      ['The local clock is still within its allowance and a new receiver timestamp disagrees with an independent clock. What should happen?', 'Keep the new report out of normal synchronized service. Mark the quality state, retain observations and compare with the approved independent reference before resuming.'],
    ],
    check: ['With a 20 ns starting allowance and 2 ns/s rate bound, what does the model report after 41 seconds?', ['A magnitude allowance of 82 ns', 'A magnitude allowance of 62 ns', 'A signed clock offset of +102 ns', 'A magnitude allowance of 102 ns'], 3, 'The allowance is 20 + 2 × 41 = 102 ns. It exceeds the 100 ns requirement and gives no sign.'],
  }),
];
