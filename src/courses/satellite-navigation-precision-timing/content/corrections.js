import { lesson, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const corrections = [
  reading({
    id: 'corrections-overview',
    title: 'Find out who measured the correction',
    summary: 'A field crew can use nearby reference observations, wide-area broadcasts or precise satellite products.',
    outcome: 'Explain when local comparison and model-based correction can help.',
    prerequisites: ['range-errors', 'residuals-and-integrity'],
    sources: [s.dgnss, s.sbas, s.rtk, s.ppp],
    concepts: [
      ['Use what the reference already knows', 'A reference station with a surveyed position can predict the distance to each satellite. Its difference from the measured range tells something about errors shared with a nearby field receiver. Comparing the two is the beginning of differential positioning. The method relies on both receivers seeing much the same errors at about the same time.'],
      ['Describe the causes over a wider area', 'A network can estimate satellite orbits and clocks and model changes in the atmosphere over a region. Products can describe the causes of errors or supply corrections for a given service area. A single reference, a regional network and a global product network offer different information and dependencies.'],
      ['Finer phase needs a count', 'A carrier phase reading measures change finely while tracking stays continuous. To turn that reading into a distance, the receiver must account for an unknown starting count of whole cycles. The next lessons show why a precise-looking result still needs a method-specific quality check.'],
    ],
  }),
  lesson({
    id: 'shared-errors-and-augmentation',
    title: 'Share a correction with a nearby receiver',
    summary: 'A control mark lets a base station estimate how far a shared code reading has shifted.',
    outcome: 'Apply a code correction and compare a local base with regional augmentation.',
    prerequisites: ['corrections-overview'],
    sources: [s.dgnss, s.sbas, s.un],
    lab: 'corrections',
    labOptions: { mode: 'reference', estimatedCommonM: 6, applied: true },
    labPrompt: 'Apply the +6 m reference estimate. Move it toward +12 m to model an overestimate and use the signed ledger to explain the remaining range error.',
    concepts: [
      ['A base estimates a shared error', 'Differential global navigation satellite system (DGNSS) positioning compares a receiver at a known reference location, called a base, with a moving or field receiver, called a rover. For a simple code correction, subtract predicted base range from observed base range after accounting for its receiver clock. The resulting signed estimate can be subtracted from the rover reading. Both measurements refer to the same satellite and compatible time.'],
      ['A correction can age or travel poorly', 'A satellite clock error can be shared, as can part of an orbit projection or an atmospheric delay. The longer the baseline between sites or the older the correction, the less similar some errors may be. A building beside only the rover can still cause multipath. A wrong base coordinate transfers error to the rover. Check the reference frame, data age and site conditions.'],
      ['A network can broadcast both corrections and alerts', 'A satellite-based augmentation system (SBAS) uses ground reference stations and a broadcast service to distribute regional corrections and integrity information to compatible users. Examples are the Wide Area Augmentation System (WAAS) in North America and the European Geostationary Navigation Overlay Service (EGNOS). Service areas and intended uses matter. A local code comparison alone does not supply the assumptions or monitoring needed for an integrity service.'],
    ],
    example: ['A base and a rover share +6 m', 'Base geometry predicts a range that is 6 m below the base’s clock-handled code reading. The rover reads 8 m above its own reference range in this synthetic case. Subtract +6 m from the rover reading. Its remaining signed error is +2 m. A correction of +12 m instead would leave −4 m, below the reference.'],
    practice: [
      ['The base estimate is −3 m and the rover raw reading is 1 m below reference. What remains if the estimate is subtracted?', 'The raw error is −1 m. Compute −1 − (−3) = +2 m. It now lies above reference.'],
      ['Would a regional broadcast guarantee removal of a nearby fence reflection?', 'A regional network estimates shared, modelled effects and sends integrity information for its service. The local reflection needs local measurement or mitigation.'],
    ],
    check: ['Which base record supports a local differential correction for the rover’s current reading?', ['The same satellite in the same frame, recorded before the correction’s validity window', 'The same satellite at the same time, with a base position in an unaligned frame', 'The same satellite at the same epoch, with coordinates in a compatible frame', 'A different satellite at the same epoch, with coordinates in a compatible frame'], 2, 'Use a timely comparison for the same satellite with a compatible base position. These conditions support estimating the shared error on that path.'],
  }),
  lesson({
    id: 'phase-and-ambiguity',
    title: 'Measure a fraction of a carrier cycle',
    summary: 'Phase can distinguish a small movement while leaving the initial whole-cycle count unknown.',
    outcome: 'Convert an illustrative cycle count to metres and explain why interrupted tracking changes the ambiguity.',
    prerequisites: ['corrections-overview', 'signal-to-observable'],
    sources: [s.observables, s.measurements, s.ambiguity],
    concepts: [
      ['A dial with no turn counter', 'Carrier phase is the position within a wave cycle. Think of a dial pointing one quarter of the way around. The pointer looks the same after one or a hundred full turns. A receiver follows later whole and fractional changes while it tracks continuously, but its initial count is unknown. The integer ambiguity is that starting number of whole wavelengths.'],
      ['A small fractional change means a small distance change', 'The wavelength is the distance per cycle. Multiplying cycles by wavelength expresses the reading in metres. A real phase model also contains distance, clock offsets, atmospheric effects and equipment biases. Use the same signed satellite and receiver clock terms as code. Add the neutral atmosphere delay to both readings. For code, add the first-order ionospheric delay in metres. For phase in metres, subtract it. Phase commonly has less random scatter than code. Hardware biases can prevent an undifferenced ambiguity parameter from being a clean integer unless they are handled consistently.'],
      ['Float and fixed describe the estimate', 'A float solution lets the ambiguity estimate have non-integer values while evidence builds. A fixed solution commits to a candidate integer under a compatible model and validation checks. Rounding one noisy estimate by itself gives little assurance. A cycle slip is a discontinuity that changes the effective count. On loss of tracking, check continuity and re-estimate the ambiguity as needed.'],
    ],
    example: ['An invented 0.19 m wavelength', 'A dial reads 0.25 cycle. If the whole count is 120, the path in this ideal dial model is 120.25 × 0.19 m = 22.8475 m. If it is 121, the same fraction instead implies 121.25 × 0.19 m = 23.0375 m. The two candidates differ by 0.19 m. A subsequent 0.10 cycle increase during continuous tracking corresponds to 0.019 m of change in the dial model.'],
    practice: [
      ['At the same wavelength, how much does a change by two whole cycles shift the implied distance?', 'Two cycles multiplied by 0.19 m per cycle give 0.38 m.'],
      ['The recorded phase suddenly jumps after an obstruction. What should the survey team check before combining the two records?', 'Check for a cycle slip or tracking restart. Treat the post-interruption ambiguity as uncertain until it is resolved and checked.'],
    ],
    check: ['A fixed solution uses the wrong integer by one cycle. What distance error term does that add in the ideal dial model?', ['One wavelength', 'One quarter of a wavelength in all cases', 'One second of light travel', 'One code-observation standard deviation'], 0, 'Each whole cycle contributes one wavelength. Precise phase fraction alone leaves the whole-cycle choice open.'],
  }),
  lesson({
    id: 'rtk-and-ppp',
    title: 'Choose a precise positioning method for the site',
    summary: 'A live rover and an isolated monitoring station can use different sources of precision.',
    outcome: 'Compare differential code, augmentation, real-time kinematic positioning and precise point positioning by their dependencies.',
    prerequisites: ['phase-and-ambiguity', 'shared-errors-and-augmentation'],
    figure: true,
    sources: [s.dgnss, s.sbas, s.rtk, s.ppp, s.ambiguity],
    concepts: [
      ['Real-time kinematic positioning needs continuity', 'Real-time kinematic positioning (RTK) uses carrier phase from a rover and a known base or network. Differences help cancel shared effects. The rover seeks a validated set of whole-cycle counts, then estimates a relative baseline and ties it to the base frame. A live data link, correction age, comparable atmospheric paths and continuous signal tracking matter. A false fix may look precise and still be offset.'],
      ['Precise point positioning needs precise products and time', 'Precise point positioning (PPP) combines a single receiver’s code and phase with precise satellite orbit and clock products derived from a reference network. It estimates effects such as receiver clock, atmosphere and ambiguity without simultaneous observations from a nearby base at the user site. Convergence is the time it takes for the estimate and its checks to settle. Some forms resolve integers when compatible bias products are available. Product availability, continuity and frame consistency matter.'],
      ['Choose evidence that matches the job', 'Code differential removes shared effects from code and provides a useful coarse comparison. Satellite-based augmentation can also communicate regional integrity information. A live RTK solution can suit a connected rover. PPP can suit a remote stationary site with longer observing time and suitable products. Check static control, independent repeat occupations and solution status after loss of tracking or products for either precision method.'],
    ],
    example: ['Two stations, two constraints', 'A crew needs immediate results while walking near a surveyed base with a reliable link. Consider RTK. Reoccupy a control mark after clearing the link outage and check the recovered result. A remote fixed science station has no live local reference link and can log several hours. Consider postprocessed PPP and record product source, frame and the interval judged converged. For each, compare the result with independent evidence before using a stated tolerance.'],
    practice: [
      ['An RTK display remains fixed after a link interruption but the last correction is stale. What evidence is needed?', 'Check correction age, tracking continuity and recovery of the solution against a control mark or independent repeat. The fixed label alone does not give acceptable accuracy.'],
      ['Why can an isolated precise point positioning receiver care about reference stations elsewhere?', 'Their observations support the provider’s orbit, clock and, where applicable, bias estimates. The user receives those products instead of directly differencing against a nearby base.'],
    ],
    check: ['A static site has a long recording and compatible precise satellite products, while its local base link is unavailable. Which approach fits the stated evidence?', ['Live RTK with current base corrections', 'Stand-alone reception with no satellite products', 'Postprocessed precise point positioning', 'One contemporaneous code difference to the offline base'], 2, 'This workflow can use one site’s saved observations plus compatible network-derived products, with convergence and validation still required.'],
  }),
];
