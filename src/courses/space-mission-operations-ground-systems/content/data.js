import { intro, practice, refresher, unit } from './lesson.js';
import { bulletinC, ccsdsOverview, dataLevels, ecss, navigation, pus, soa, spacePacket, timeCodes, tmFrame } from './citations.js';

export const trackingAndCommand = unit('telemetry-tracking-command', 'Telemetry, tracking and command',
  'Use the evidence from a pass to check commands, interpret measurements and update the orbit estimate.',
  intro('ttc-orientation', 'Telemetry, tracking and command', 'Explain the three jobs a contact performs and how each feeds the next decision.', [
    ['Hear what the spacecraft reports', 'How do you know a remote camera actually took a photo? First check when the readings were taken. **Telemetry** reports state. Routine readings such as battery voltage are called housekeeping telemetry. If the camera reports its status at 10:00 and you receive it at 10:02, the report is already two minutes old.', 'health-age'],
    ['Measure where it is and direct its work', 'Tracking makes observations about the spacecraft’s motion, such as distance or a change in radio frequency. Flight dynamics uses those measurements to improve the orbit estimate. A telecommand is an instruction sent from the ground, for example a request to collect an image in the afternoon. These three jobs together are called telemetry, tracking and command (TT&C).'],
    ['Close the loop with evidence', 'The team gives each request an identifier, such as C42. A reply saying “accepted” is like a shop confirming an order. To check the outcome, look for a new file in the recorder with a matching time and request. If the reply is missing, the result is unknown.', 'loop-evidence'],
  ], [ecss('§4.3.4 Ground station system'), soa('§11.5 Ground station components'), pus('§6.1 Request verification')]),
  practice('commanding-safely', 'Sending commands safely', 'Distinguish command acceptance, execution and the evidence that the intended result occurred.', {
    outcome: 'Use reports and fresh spacecraft state to identify which milestone a tagged command has reached.',
    teach: [
      ['Prepare and authorise the request', 'A booking system says “received”. Is a seat reserved? On Larkspur **acceptance** means that the request passed initial checks. Before issuing a command, the team checks the plan, the spacecraft settings and the required approval. An immediate command asks to run on receipt. A time-tagged one asks to run later.\n\nC42 goes out at 12:10. The reply comes at 12:11, but the camera is due to start at 13:40, another 89 minutes later.', 'issue-clock'],
      ['Follow several kinds of report', 'The spacecraft can report acceptance, start, progress and completion. The mission specifies which reports to expect. A report about the command and evidence of its effect answer different questions. If the team has acceptance but no matching file, only one of its two checks is complete.', 'receipt-ladder'],
      ['Handle ambiguous replies deliberately', 'A lost report makes the result unknown. A retry can repeat an effect. First check the request identifier, current state and any stored reports. Use the mission’s approved retry rules. Some hazardous operations require two separate decisions or a second authorised action before completion. Those controls are mission-specific.'],
    ],
    examples: [['Read the history of one imaging request', 'Request C42 was issued at 12:10 and accepted at 12:11 for a 13:40 image. The recorder report later shows no new file. The only verified step is acceptance. Check the execution report for C42 and the recorded instrument mode at 13:40. If the report says the request failed because the instrument was unavailable, the recovery starts with that evidence and a revised plan.']],
    questions: [
      ['A command reports completion and the expected temperature change is missing. What evidence should the controller inspect?', 'Check fresh telemetry, its time and validity, the command identifier, and the procedure’s expected physical response. Completion confirms a request stage. The intended effect still needs its own evidence.'],
      ['No reply arrives for a request that would write another 36 Gbit. Why check the recorder and request history before retrying?', 'If the first request ran, a second can add another 36 Gbit. Checking status and state reduces the chance of duplicating the operation.'],
    ],
    check: ['A tagged request is accepted for tomorrow. What is verified now?', ['The spacecraft started the imaging operation', 'The spacecraft accepted the tagged request', 'The spacecraft stored the requested image'], 1, 'Acceptance is a milestone before the later execution and outcome.'],
    review: ['Which record best confirms that an imaging request produced its intended file?', ['A transmission log for the same imaging request', 'An acceptance report for the same imaging request', 'A new recorder entry linked to the imaging request'], 2, 'The recorder entry ties the actual result to the request.'],
    sources: [pus('§6.1 Request verification and §6.11 Time-based scheduling'), ecss('§5.8 Operations execution and Annex I Operations procedures')],
  }),
  practice('telemetry-parameters', 'From raw counts to engineering values', 'Convert a raw parameter to engineering units and preserve its validity and origin.', {
    minutes: 18, lab: 'calibration', labOptions: { initialCount: 2731 },
    labPrompt: 'Compare counts 2,000 and 2,731. Mark the second reading invalid. What temperature can you report?',
    labModelNote: 'One sensor and one conversion rule.',
    outcome: 'Apply a calibration to a raw count and name the quality and version information needed to reproduce the result.',
    teach: [
      ['Decode the count before interpreting it', 'A thermometer sends 2,731. Is that hot? A **count** is the raw number in a data field. **Calibration** is the rule that turns it into a measurement with units. For this sensor multiply by 0.02 and subtract 40 to get degrees Celsius. A count of 2,000 gives 0 °C. A count of 2,731 gives 14.62 °C.', 'count-curve'],
      ['Carry the quality alongside the value', 'A **validity flag** records whether a sample passed the required checks. Suppose the first reading is valid and a second fails. Keep both times but use only the first temperature. Keep the raw count, source and version of the calibration too. Even a valid sample may be too old for the current decision.', 'quality-gap'],
      ['Sample for the question you need to answer', 'Sampling rate is the number of readings per second. A housekeeping report can combine different parameters and repeat on a schedule. A one-minute report can miss a five-second event. An event report or a faster stored series can help reconstruct that event.'],
    ],
    examples: [['Turn count 2,731 into temperature', 'In this case the approved conversion is 0.02 °C per count with an offset of −40 °C. Multiplying 2,731 by 0.02 °C gives 54.62 °C, and adding the offset gives 14.62 °C. Keep that number with the raw count and calibration version. At shift turnover a two-hour-old 14.62 °C reading says what was measured two hours ago.']],
    questions: [
      ['What temperature does 2,900 counts represent under the rule 0.02 °C per count minus 40 °C?', '2,900 × 0.02 °C = 58 °C. Subtract 40 °C to get 18 °C.'],
      ['A missing sample appears as 0 °C on the display. Which record should the ground tool keep?', 'Keep a missing-sample flag with its time and source, with no temperature value. Zero is a legitimate measurement and would change later decisions.'],
    ],
    check: ['What lets you reproduce a calibrated historical reading after a database update?', ['The raw count and the current calibration', 'The displayed value and its configured limit', 'The raw count and the calibration version used'], 2, 'The version identifies the conversion applied to that count.'],
    review: ['A report period is 60 s and a fault lasts 5 s. What statement is supported by no sample crossing the limit?', ['The fault could have fallen between reports', 'The fault would have appeared in the reports', 'The reports show the fault cleared within 5 s'], 0, 'The fault may lie between sampled times.'],
    sources: [pus('§6.3 Housekeeping and §6.5 Event reporting'), ecss('§§5.3–5.4 Production and validation of mission operations data')],
  }),
  practice('tracking-data', 'Tracking data and orbit updates', 'Separate measured range and motion from the orbit products used by station planners.', {
    outcome: 'Compute an observed-minus-predicted range residual and identify the orbit estimate that planning should use.',
    teach: [
      ['Read the actual measurements', 'How far away is something if its echo comes back in eight milliseconds? In **two-way ranging** a station times the outward signal and the return. Subtract known delays in the equipment first. If eight milliseconds remain, the outward trip takes about four. At about 300,000 km per second that is 1,200 km. A shift in received frequency, called Doppler shift, also tells us about motion along the line of sight.', 'echo-clock'],
      ['Fit an orbit across observations', 'In a flat slice, draw a circle 1,200 km from the first station. A second station’s circle can cut it twice. To learn which way the spacecraft is moving, collect more readings from different places and times.\n\nOrbit determination estimates the state, for example position and velocity at a reference time, by comparing measurements with model predictions. A residual is the observed value minus its model prediction. Consistent residual patterns can indicate a timing or station issue as well as orbit error. Keep the measurement time, station and quality to help distinguish them.', 'range-shell'],
      ['Deliver a versioned planning product', 'Flight dynamics can issue an ephemeris, a table or function giving predicted positions and velocities over time. For planners, record its version, validity period and reference frame, the coordinate system in which the positions are expressed. Contact forecasts derived from it are estimates. Log actual acquisition times separately so the next prediction can be checked.'],
    ],
    examples: [['Estimate one range', 'A corrected round trip takes 8.00 ms, which is 0.00800 s. With about 300,000 km/s light speed, the total path is about 2,400 km. Dividing by two gives a station-to-spacecraft range of about 1,200 km. This is one measured constraint. Several geometries and times help determine the orbit.']],
    questions: [
      ['A corrected round trip takes 4.0 ms. What is its approximate one-way range at 300,000 km/s?', 'Multiply 0.0040 s by 300,000 km/s and divide by two. The one-way range is about 600 km.'],
      ['A new orbit file changes tomorrow’s rise time by 12 s. What evidence distinguishes a measured change from a revised forecast?', 'Both predicted rise times are estimates. The station’s timestamp of actual acquisition is an observation that can be compared against either estimate.'],
    ],
    check: ['What is an ephemeris used for in this course?', ['Reconstructing the history of command approvals', 'Predicting positions and times for station contacts', 'Reconstructing the record of raw instrument data'], 1, 'It gives an orbit estimate over a stated time span.'],
    review: ['A residual is 25 m when measured range is 1,000,025 m. What is the predicted range?', ['1,000,000 m', '1,000,025 m', '1,000,050 m'], 0, 'Observed minus predicted is 25 m, so subtract 25 m from the observation.'],
    relevance: refresher('orbital-mechanics-space-systems', 'orbit-determination', 'Revisit how orbit fits combine measurements across a pass.'),
    sources: [navigation, ecss('§4.3.2 Flight dynamics and §4.3.4 Ground station system'), soa('§11.5.1 Ground station operation')],
  }),
);

export const spaceStandards = unit('space-data-standards', 'Space data standards',
  'Trace packets and frames across a shared contact and select the service that answers the operational question.',
  intro('ccsds-orientation', 'Why agencies share data formats', 'Explain why a packet, a transfer frame and a science product play different roles.', [
    ['Agree on the boundary between systems', 'Can two stations read each other’s parcels? They need to agree where the label ends and the contents begin. A **packet** carries a unit of application data. Its header tells software how to read it. Six header bytes and 32 bytes of data make 38 bytes. A **frame** carries data across one link and adds its own information.\n\nThe Consultative Committee for Space Data Systems (CCSDS) publishes common formats. **Cross support** means providing a service to another organisation’s mission. Both sides must agree which options and identifiers they use.', 'layer-cut'],
    ['Wrap each kind of data for its job', 'Suppose only 20 bytes fit in the current frame. The next frame carries the other 18. The station checks frames, then software puts the packet back together. A file can span many packets. The science team uses the file to produce a flood map. Each step answers a different question about delivery.', 'split-frame'],
    ['Preserve evidence through each layer', 'A good radio frame says something about the link. An accepted packet says something about its file or application stream only after more checks. The finished science product needs a record of what was received, what was missing and what the processing did.'],
  ], [ccsdsOverview('§§2–3 Space communications architectures and protocols'), spacePacket('§2 Overview'), tmFrame('§2 Overview')]),
  practice('space-packets', 'Decoding a space packet header', 'Read six header bytes and distinguish wrap, repeat and missing counts in a stream.', {
    outcome: 'Decode the primary header’s data length and explain which count is missing in a sequence that wraps.',
    teach: [
      ['Read hexadecimal in pairs', 'What does the number on a parcel label actually count? In the packet header, start with the units. A **bit** is 0 or 1. An **octet** is an eight-bit byte. A **hexadecimal** digit holds four bits. The digits 0 to 9 have their usual values and A to F mean 10 to 15. Read pairs from the left. In 1F, the first place counts sixteens, giving 16 plus 15, or 31.', 'hex-pair'],
      ['Split each two-byte word', 'Read the six header bytes as three **words** of 16 bits each. In 0864 the first three bits give the version. The next bit identifies telemetry (0) or command (1). One more says whether a second header follows. The last eleven identify the application stream, called the application process identifier (APID). Here it is 100. All ones means idle.\n\nIn C02A the first two bits tell us whether this is a piece of a longer message. Values 0, 1, 2 and 3 mean continuation, first, last and whole. The last fourteen bits give count 42. Some command formats use a name there instead.\n\nIn 001F the number 31 means 32 data octets. The stored number is one less than the length, which includes any secondary header.', 'packet-words'],
      ['Check the right stream', 'Count within one telemetry stream in delivery order. A fourteen-bit counter has 16,384 values. After 16,383 it returns to zero. If the next count is 2, look for 1. A repeat may be a duplicate. Check for reordering, restarts and replay before declaring a loss.', 'wrap-ring'],
    ],
    examples: [['Read 08 64 C0 2A 00 1F', 'The first word 0864 has version and type zero, secondary-header flag one and an application identifier of hexadecimal 064, which is 100. C02A starts with binary 11, so it is unsegmented, and the remaining count is hexadecimal 02A = 42. The length word 001F is 31; the data field has 32 octets and the packet totals 38. This header alone cannot show whether all 32 octets arrived.']],
    questions: [
      ['A length word is 00 00. How many octets does the whole packet advertise?', 'The data field length is 0 + 1 = 1 octet. Add the six-octet primary header for seven octets total.'],
      ['What count is absent in the ordered sequence 16,382, 16,383, 0, 2?', 'Count 1 is absent. The maximum-to-zero transition is an ordinary wrap.'],
    ],
    check: ['The third word is 00 0B, or eleven. What is the data-field length?', ['6 octets', '12 octets', '11 octets'], 1, 'Add one to the encoded number.'],
    review: ['Which value must match before comparing adjacent counts in two records?', ['The identity of the packet stream', 'The timestamp of packet reception', 'The station that captured the packet'], 0, 'Counts are meaningful within their own stream and mission sequencing rules.'],
    sources: [spacePacket('§§4.1.2–4.1.4 Packet structure, primary header and data field')],
    lab: 'packet-decoder', labOptions: { initialPreset: 'telemetry', initialSequence: 'wrap' }, labPrompt: 'Read the 38-octet telemetry example, then choose the idle preset. Compare the wrap and missing-count example with the duplicate and out-of-order examples.',
    labModelNote: 'The decoder labels header fields from the standard. It checks a header alone, so advertised length and type are separate from evidence that a packet arrived intact or was used.',
  }),
  practice('transfer-frames-and-virtual-channels', 'Transfer frames and virtual channels', 'Use frame identity and counters to locate a gap without confusing it with loss in a packet stream.', {
    outcome: 'Compare master and virtual channel counts to locate a missing frame in an interleaved stream.',
    teach: [
      ['Share a radio stream with logical channels', 'A newspaper skips a page. Did you miss part of the sports section? The answer depends on which section used that page. A **virtual channel** groups frames of one kind on a shared radio link. Here health and image frames share slots 80 to 83.\n\nIn the Telemetry (TM) format from the Consultative Committee for Space Data Systems (CCSDS), a six-byte frame header includes ten bits for spacecraft identity and three for the virtual channel. Idle data can fill spare space.', 'frame-weave'],
      ['Read two counters', 'The **master count** advances for each frame from this spacecraft on the link. A **virtual channel count** advances only for that channel. In this TM format both counters have eight bits and return to zero after 255. Suppose 82 is missing between 81 and 83. Health counts 12 and 13 are still consecutive.\n\nA pointer gives the position of the first new packet header in the frame when present. An optional error check can detect damage in transit. It does not establish who sent the frame.', 'counter-gap'],
      ['Match the profile to the link', 'The CCSDS Telecommand data link has its own frame format and can use a link procedure for reliable delivery. The Unified Space Data Link Protocol (USLP) provides another format covering different communication profiles. Space Data Link Security (SDLS) supplies defined link security services. A mission chooses a profile with its partners and validates each boundary, including application-level request verification.'],
    ],
    examples: [['Locate an interleaved gap', 'Observe master counts 80, 81 and 83. The health virtual channel shows counts 12 then 13 on frames 80 and 83. The master-stream gap points to missing frame 82. That health-channel sequence has no count gap, so check other virtual channels and the frame history before assigning the lost data to an application packet.']],
    questions: [
      ['One ordered virtual channel shows frame counts 254, 255, 0, 2. Which count is absent?', 'Count 1 is absent. The 255-to-zero wrap is expected for an eight-bit count.'],
      ['What does a valid frame error check say about execution of a spacecraft request?', 'It gives link-integrity evidence for that frame. Execution requires reports and state evidence associated with the request.'],
    ],
    check: ['What identifies a logical stream within one spacecraft’s TM master channel?', ['The virtual channel identifier', 'The receiving station identifier', 'The application process identifier'], 0, 'The virtual channel identifier belongs to the link layer.'],
    review: ['Two adjacent spacecraft frames belong to different virtual channels. Which count should advance across both?', ['The master channel frame count', 'The first virtual channel’s frame count', 'The application packet sequence count'], 0, 'The master count covers the interleaved stream.'],
    sources: [tmFrame('§4.1 TM transfer frame'), ccsdsOverview('§3 Space data link protocols and security services')],
  }),
  practice('packet-services-and-files', 'Standard services, files and cross support', 'Choose evidence at the request, file or station-service boundary.', {
    outcome: 'Select the transaction or service log that can confirm a file arrived or a partner station delivered frames.',
    teach: [
      ['Use shared service meanings', 'The courier delivered a file to the archive. Has the customer got it? A **service** defines what a request and its replies mean. Look for evidence from the service responsible for the step you need to confirm.\n\nThe European Cooperation for Space Standardization Packet Utilization Standard (PUS) names common spacecraft application services. Request verification is service type 1, housekeeping is 3, event reporting is 5, time-based scheduling is 11, onboard monitoring is 12, storage and retrieval is 15, test is 17, and onboard file management is 23. A mission selects services and subservices and records their options in its interface agreement.'],
      ['Track files as files', 'Suppose two transfers each bring 12 Gbit of a 24 Gbit image file. The size matches. Check also that the file contents arrived intact.\n\nThe Consultative Committee for Space Data Systems (CCSDS) defines a File Delivery Protocol (CFDP) that moves file data and related information between participating systems. Modes have different acknowledgement and recovery behaviour. Check the transaction result and file integrity under the configured mode. Onboard file management concerns files on the spacecraft. A derived product may still be in processing after its source file arrived.', 'file-parts'],
      ['Use cross support at the agreed boundary', 'Space Link Extension (SLE) services give agencies standard interfaces to certain ground station functions. A return service can deliver received frames. A forward service can support delivery of data to a station for transmission. Those outcomes refer to the agreed service boundary. To know an instrument acted or a user received a product, follow the application evidence too.\n\nIn our example the station has a frame receipt, the file service reports a checked file and the archive records the map. Only three of four steps have evidence. Ask the recipient to confirm the final delivery.', 'receipt-boundary'],
    ],
    examples: [['Find the missing completion record', 'Highmoor forwarded valid telemetry frames, the file delivery log records the image complete, and the science archive has a product entry. The hydrology agency still reports no receipt. Check the product distributor’s delivery ledger and the customer acknowledgement first. The chain through the file and archive has evidence, while the final boundary is unresolved.']],
    questions: [
      ['Which PUS service family supplies report evidence about whether a request was accepted?', 'Request verification, service type 1. Whether a mission issues a particular report is determined by the agreed profile.'],
      ['Which gap do you investigate when the receiver has some frames but file reconstruction is incomplete?', 'Check the file transaction and its missing segments, with the frame ledger available to trace the earlier link gap.'],
    ],
    check: ['Which record best establishes that an entire transmitted file arrived?', ['A valid frame check for the final file segment', 'A completed file transaction with an integrity check', 'An onboard file listing with the expected length'], 1, 'File evidence covers the entire object at its configured delivery boundary.'],
    review: ['What does a ground return service verify at its own boundary?', ['The receiving application reconstructed the complete file', 'The service made station data available to its consumer', 'The science team approved the product for distribution'], 1, 'The service carries ground link data. Later layers need separate checks.'],
    sources: [pus('§6 Service types'), ccsdsOverview('§3 Space communications protocols and cross-support services')],
  }),
);

export const timeAndProducts = unit('time-and-data-flow', 'Time and data flow',
  'Align onboard samples with ground events, then preserve the evidence as data becomes a product.',
  intro('time-orientation', 'Whose clock is right?', 'Explain why onboard and ground time must be correlated before comparing events.', [
    ['Put a position beside the right instant', 'A seven-millisecond timing error can move a spacecraft position estimate about 50 m along track when it travels roughly 7.5 km/s. The position error in a final map also depends on viewing geometry and processing. The ground needs the instant the sensor exposed the image and the later instant when radio data arrived.'],
    ['Name the clocks and scales', 'Onboard time can be a counter measured from an epoch, a named starting instant. International Atomic Time (TAI) counts continuously in atomic seconds. Coordinated Universal Time (UTC) is the civil time scale. Leap seconds are adjustments to UTC’s difference from atomic time so UTC remains near the time from Earth’s rotation. Use a maintained conversion table for the observation date.'],
    ['Tie the two records together', 'Time correlation estimates how the onboard counter maps to a reference scale. Offset measures the difference at a reference point, and drift describes change in that difference. Resets can start a new correlation interval. Preserve the original counter with the converted timestamp, the conversion version and its uncertainty.'],
  ], [timeCodes('§§1.5 and 3 Time code formats'), bulletinC]),
  practice('time-systems-and-correlation', 'Correlating onboard time with civil time', 'Fit onboard clock pairs on a continuous scale and test the effect of station and travel delay.', {
    outcome: 'Correct a received timestamp for travel and equipment delay, then identify when a clock fit needs to be replaced.',
    teach: [
      ['Identify the code and epoch separately', 'The Consultative Committee for Space Data Systems (CCSDS) unsegmented time code (CUC) represents elapsed time in coarse and optional fractional units. Its level-one reference epoch is 1 January 1958 on International Atomic Time (TAI). The day segmented time code (CDS) represents a day count and time within a Coordinated Universal Time (UTC) day. A mission profile names the epoch, unit lengths and time scale it uses. The July 2026 bulletin specifies TAI ahead of UTC by 37 s throughout the December 2026 case.'],
      ['Correct a received timestamp before fitting', 'A ground arrival includes travel time, estimated as range divided by light speed, and delay in station equipment. Subtract both to estimate the event time on the ground scale. Collect pairs of onboard counter and corrected ground time across a useful span. Fit a line that minimises the sum of squared residuals, the differences between corrected readings and fitted values.'],
      ['Keep fit error and extrapolation separate', String.raw`In a short interval, use $t=a+(1+d\times10^{-6})N$. Here $t$ is elapsed reference time in seconds on a continuous scale, $a$ is the offset in seconds, $N$ is the onboard count expressed in seconds, and $d$ is the reference-time slope departure in parts per million. A positive $d$ in this convention means the onboard clock runs slow. Fit residuals describe known pairs. Extrapolation uses the fit outside those pairs, where drift changes and resets can dominate. Convert the final reference instant to UTC for display.`],
    ],
    examples: [['Correct a pair before comparing clocks', 'Signal travel over 1,200 km is about 4.00 ms at 300,000 km/s. Subtract that and the measured 1.50 ms station delay from an arrival at elapsed time 1000.00850 s. The estimated event time is 1000.00300 s for an onboard count of 1000.00000 s. A slope departure of 3 parts per million grows to 86,400 s × 0.000003 = 0.2592 s over a day if left uncorrected. Fit more pairs before using that rate.']],
    questions: [
      ['At 900 km range and 300,000 km/s light speed, how much propagation time should be removed from a one-way reception timestamp?', 'Divide 900 km by 300,000 km/s to get 0.003 s, or 3 ms. Equipment delay is an additional term.'],
      ['The clock resets between two passes. What happens to a fit built before the reset?', 'End its validity interval and collect new pairs for the new counter origin. Keep the old fit for reconstructing events in its own interval.'],
    ],
    check: ['What does a small residual on two fitted points establish?', ['The forecast is accurate for many days', 'Every station delay was removed correctly', 'The fitted line passes close to those pairs'], 2, 'Two points determine a line, so a small residual gives little evidence about later times.'],
    review: ['Range-dependent arrival delays were left in the pairs. What should you expect?', ['The delay shifts the offset by one constant amount', 'The delay matters only when converting to civil time', 'The delay can bias the fitted clock offset and drift'], 2, 'Delays vary with geometry. They can change both offset and slope in the fitted line.'],
    relevance: refresher('orbital-mechanics-space-systems', 'time-and-earth-orientation', 'Review time scales and Earth orientation before converting between clock labels.')
      + '\n\n' + refresher('probability-statistics-data-analysis', 'least-squares', 'Review the least-squares method for fitting a line.'),
    sources: [timeCodes('§3.2 Unsegmented and §3.3 Day segmented time codes'), bulletinC],
    lab: 'time-correlation', labOptions: { initialPairs: 8, initialCorrection: true, initialHours: 24 }, labPrompt: 'Turn delay correction off at eight fitted pairs. Compare the residual and the signed extrapolation error, then restore the correction and fit just two pairs.',
    labModelNote: 'The clock is linear and the fixture supplies known truth. Uniform seeded timestamp noise is bounded by ±50 µs. The displayed extrapolation difference is only available in simulation.',
  }),
  practice('data-processing-levels', 'From raw frames to science products', 'Classify a data product by what processing it has received and report its coverage and timing.', {
    outcome: 'Identify the processing level of calibrated readings and carry missing coverage into a derived flood map.',
    teach: [
      ['Rebuild the instrument stream', 'Level 0 data reconstructs raw instrument data at full resolution. The processor removes link artefacts such as duplicated transmissions and orders the data. Record gaps with their times. Ancillary data is supporting information, such as orbit, attitude or calibration records, that lets a processor interpret the instrument samples.'],
      ['Follow the processing levels', 'Level 1A keeps reconstructed instrument data with supporting information such as times, calibration coefficients and location parameters. Level 1B expresses the instrument readings in calibrated sensor units. Level 2 derives a physical quantity, such as water extent, at the instrument’s sampling locations. Level 3 maps quantities onto a common grid. Level 4 is model output or analysis using earlier data. The exact deliverables and processing definitions depend on the mission.'],
      ['Make gaps and revisions visible', 'Completeness asks how much intended coverage the product actually contains. Latency measures elapsed time from acquisition to availability. A near-real-time product may use quick auxiliary data and later get reprocessed with improved inputs. Lineage records those input versions and the processing recipe so revisions can be compared.'],
    ],
    examples: [['Classify the flood map', 'Larkspur reconstructs all received image strips and marks one missing strip at Level 0. The processor adds times and ancillary data at Level 1A, then calibrates brightness to radiance at Level 1B. A classifier labels water along the observed strip at Level 2. A daily product puts the strips on a common grid at Level 3 and carries a mask for unobserved and cloud-obscured pixels.']],
    questions: [
      ['Which level puts derived water extent onto a common daily grid?', 'Level 3 in this scheme. Level 2 derives the quantity at the original sampling locations.'],
      ['A product was acquired at 13:40 and made available at 18:10 on the same date. What is its latency?', 'From 13:40 to 18:10 is 4 h 30 min. This measures acquisition to availability, including downlink and processing.'],
    ],
    check: ['What level is calibrated radiance in this example?', ['Level 0', 'Level 3', 'Level 1B'], 2, 'Radiance is calibrated sensor data, before deriving or gridding water extent.'],
    review: ['One strip is absent. What should its downstream pixels represent?', ['Zero water extent with a dry-land flag', 'Unknown water extent with a coverage flag', 'Water extent copied from the nearest strip'], 1, 'A coverage flag preserves missing evidence.'],
    sources: [dataLevels, ecss('§4.3.3 Payload operations and data system')],
  }),
  practice('archive-and-distribution', 'Archiving and distributing products', 'Trace a product revision through archival and customer acknowledgement, including retries.', {
    outcome: 'Choose a delivery identity that survives retries and distinguishes a new revision for the same customer.',
    teach: [
      ['Preserve what makes a result reproducible', 'The archive retains inputs and products for the period in the retention policy. A catalogue helps users discover the records. Provenance is a product’s documented origin. Keep identity, revision, source files, immutable checksums, quality and missing-coverage flags, processing version and acquisition time.'],
      ['Record work before sending it', 'An outbox is a durable list of messages to send. Record an outbox item in the same database transaction as product publication. A relay can send it again if its response gets lost. An inbox is a durable record on the receiving side keyed by delivery identity. The receiver checks this identity when it writes the effect so repeats can be acknowledged without duplicating the effect.'],
      ['Reconcile the whole chain', 'A broker acknowledgement says the broker accepted a message. A customer receipt says something about customer delivery. Define a stable delivery identity for a product revision and customer, record receipt state and run a reconciliation report against intended deliveries. A revised product needs its own identity so a duplicate check does not hide it.'],
    ],
    examples: [['Recover an ambiguous delivery', 'Revision B of flood map F17 is published with an outbox item for the agency. The agency stores it, but the acknowledgement drops. A retry carries the same F17, revision B and recipient identity. The inbox recognises the completed action and acknowledges it. Revision C carries a new identity so it is handled as an intended update.']],
    questions: [
      ['The broker accepted F17 B but the agency has no recorded receipt. What should the delivery report say?', 'Broker accepted, customer receipt pending. The delivery team should reconcile the receiver state using the stable identity.'],
      ['What would go wrong if revisions B and C shared just the map identifier as the deduplication key?', 'The inbox could suppress revision C as a duplicate of B. Include the revision and receiving scope in the identity.'],
    ],
    check: ['What should be written in the same transaction as product publication?', ['An outbox record for the intended delivery', 'An inbox record confirming customer receipt', 'A receipt deadline based on the relay’s schedule'], 0, 'This keeps an intended send recoverable after a crash.'],
    review: ['A consumer stored a product, lost its reply and gets a retry with the same identity. What is the desired effect?', ['Store a second copy and issue a receipt', 'Keep the original copy and suppress the receipt', 'Keep the original copy and issue a receipt'], 2, 'The stable identity allows the receiving side to avoid a second effect and confirm the first.'],
    relevance: refresher('messaging-protocols-event-driven-architecture', 'outbox-and-inbox', 'Review durable outboxes and inboxes for the delivery pattern.'),
    sources: [ecss('§§4.3.3 and 5.8.2 Data processing and archiving'), dataLevels],
  }),
);
