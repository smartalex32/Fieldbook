export const diagrams = {
  'river-request': [
    'From request to recording',
    'The request waits 4 hours 40 minutes for the image. The station must still receive it and the science team must turn it into a map for the agency.',
  ],
  'station-globe': [
    'Three places to listen',
    'Highmoor and Calder lie north of the equator. Southreach is the only southern station. The side view shows latitude and leaves out longitude.',
  ],
  'phase-strip': [
    'Where launch falls',
    'NASA Phase D continues through checkout in orbit. ECSS Phase E starts at launch and separates commissioning (E1) from routine use (E2).',
  ],
  'staffing-strip': [
    'Who needs to be on shift?',
    'Count days 4 and 25 as well as those in between. The camera team has 22 days of tests before routine work starts.',
  ],
  'delivery-clock': [
    'The six-hour delivery window',
    'Start timing when the camera records the valley. A recording at 13:40 gives the team until 19:40 to deliver the map.',
  ],
  'timely-share': [
    'Ten maps against one deadline',
    'Each dot represents one request. Nine maps arrive within six hours. The late map still counts in the total of ten.',
  ],
  'poll-clock': [
    'Four reports and one decision',
    'The four circles stand for readiness reports. The director uses them to decide whether to proceed before the pass starts.',
  ],
  'handover-ticks': [
    'An open action crosses shifts',
    'Six minutes on either side of handover give twelve minutes in all. Both rings refer to the same unresolved check.',
  ],
  'up-path': [
    'Two legs of a command',
    'The command travels over land to a station. Only the radio leg from dish to spacecraft is the uplink.',
  ],
  'down-path': [
    'An image and a reply',
    'Follow one image down by radio and on to the science archive. The archive sends a receipt back across the ground network.',
  ],
  'control-trace': [
    'A reading crosses the limit',
    'The first sample above the illustrative 26 °C limit arrives at 10:14. The controller needs to check what the camera was doing.',
  ],
  'desk-lanes': [
    'Three jobs at 10:14',
    'The temperature goes to control, the range measurement to flight dynamics and the imaging request to planning.',
  ],
  'dish-chain': [
    'From reflector to receiver',
    'The larger reflector spans about 1.46 times the diameter of the smaller one. Both direct signals to a feed. Receiver noise matters too.',
  ],
  'offer-cut': [
    'Which passes qualify?',
    'Offer B gains 3 dB in receiving quality. Its 20° rule excludes the lower pass altogether. The dashed arc never reaches that height.',
  ],
  'two-links': [
    'One pass, two links',
    'The station hears the whole nine-minute pass. The centre loses its live connection after four minutes.',
  ],
  'held-frames': [
    'What waits at the station?',
    'At one megabit each second, five minutes of local recording leave 300 megabits waiting to go to the centre.',
  ],
  'local-rise': [
    'Rising through the working horizon',
    'The angle starts at the station’s own horizontal line. The enlarged scale separates two positions only 0.4° apart. The working limit lies between them.',
  ],
  'access-cap': [
    'The part of Earth in reach',
    'A 600 km orbit and a 5° mask give 19.42° on each side of the point below the spacecraft. The highlighted arc spans 38.84° at Earth’s centre.',
  ],
  'track-seam': [
    'Two northbound crossings',
    'Follow the solid track through zero longitude. The next lap crosses 24.17° farther west. The curve continues across the map edges.',
  ],
  'lap-time': [
    'Radius starts at the centre',
    'Add the 600 km altitude to the model Earth radius. The resulting orbital radius is 6,978.137 km. One lap takes 96.69 minutes.',
  ],
  'mask-radius': [
    'How much surface remains in view?',
    'At 600 km, masks of 0°, 5° and 10° leave angular radii of 23.93°, 19.42° and 15.82°. Raising the minimum elevation reduces coverage.',
  ],
  'pass-cross': [
    'Between two readings',
    'The 5° line crosses the straight segment halfway between samples. With this approximation the signal reaches the mask five seconds after the first sample.',
  ],
  'day-gaps': [
    'Which contacts disappear?',
    'The first two short Highmoor windows vanish. Other windows shrink too. Across this day the station loses about 30 minutes of possible contact.',
  ],
  'slant-link': [
    'Two radio paths at one altitude',
    'At a 5° elevation the path stretches to 2,329 km. Straight overhead it is 600 km. The longer path adds about 11.78 dB of loss at the same frequency.',
  ],
  'link-ledger': [
    'What remains at the edge of the pass?',
    'At 5° the carrier-to-noise density ratio is 82.53 dBHz. Subtract the rate term and the receiver requirement. The enlarged scale shows a shortfall of 1.86 dB.',
  ],
  'rate-area': [
    'Only the middle carries data',
    'At 50 Mbit/s the shaded 490 seconds carry 24.5 Gbit. The empty ends of this 619.63-second pass still count as time above the mask.',
  ],
  'shared-antenna': [
    'One dish promised twice',
    'Both jobs need the antenna from 10:06 to 10:08. The hatched two minutes cannot go to both missions.',
  ],
  'plan-gap': [
    'Space between bookings',
    'Starting the second job at 10:10 removes the overlap. The station still needs until 10:13 to get ready.',
  ],
  'conflict-lanes': [
    'Ten fixed requests',
    'Pairs of rows show one station. Each dashed tail allows five minutes to reset it. The hatched part of R4 and R6 also demands Wren at two stations at once.',
  ],
  'best-subset': [
    'Which bookings change?',
    'The best weighted plan drops R2 and adds R1 and R5. Those two changes bring 17 Gbit more data and 42 more weighted units.',
  ],
  'recorder-step': [
    'A single recording',
    'The solid section shows the new 36 Gbit beside the original 40 Gbit. Together they occupy 76 Gbit of the 256 Gbit recorder.',
  ],
  'recorder-peaks': [
    'The busiest moment of the day',
    'The solid portion shows what remains at the end of the day. The open extension reaches the peak. With Highmoor alone just 16 Gbit of space remain at the peak.',
  ],
  'activity-bars': [
    'Two jobs on one supply',
    'Imaging adds 120 W to the 180 W basic load. The transmitter adds another 90 W while both run.',
  ],
  'power-cap': [
    'Time above the 360 W limit',
    'Starting both jobs at 13:40 draws 390 W for six minutes. Waiting until the image ends keeps the peak at 300 W.',
  ],
  'shadow-energy': [
    'Where the battery energy goes',
    'During the 33.34-minute eclipse the spacecraft uses 100.02 Wh. At 90% efficiency the battery supplies about 111.13 Wh. The difference is lost in conversion.',
  ],
  'image-phase': [
    'Move the same six minutes',
    'The first recording starts in sunlight. The second lies inside the shaded eclipse and costs the battery an extra 13.33 Wh.',
  ],
  'charge-floor': [
    'Lowest energy on the first lap',
    'With the early image the lowest energy is about 488.87 Wh. That leaves about 69 Wh above the 420 Wh floor.',
  ],
  'health-age': [
    'A reading ages on the way',
    'At 10:02 the controller sees what the sensor measured two minutes earlier. Check the sample time before acting.',
  ],
  'loop-evidence': [
    'A request and two replies',
    'C42 travels up. An acceptance report and a later file record travel back. Only the file record confirms that the camera stored a result.',
  ],
  'issue-clock': [
    'The wait after acceptance',
    'The controller gets a reply one minute after issue. Another 89 minutes pass before the planned image.',
  ],
  'receipt-ladder': [
    'What is still missing?',
    'Only acceptance is confirmed. Open circles mark checks still to make. The mission chooses which reports to request. A file record separately confirms the effect.',
  ],
  'count-curve': [
    'One scale for raw counts',
    'Count 2,000 gives 0 °C. The highlighted count of 2,731 gives 14.62 °C. A raw count of zero would give −40 °C.',
  ],
  'quality-gap': [
    'One good sample out of two',
    'The second slot records a failed check. Leaving the reading blank keeps a bad sample separate from a real zero.',
  ],
  'echo-clock': [
    'The time an echo takes',
    'After equipment delays are removed, the eight milliseconds cover both directions. Four milliseconds of travel put the spacecraft about 1,200 km away.',
  ],
  'range-shell': [
    'Two ranges in a plane',
    'Each circle joins positions at one distance from a station. Both highlighted intersections fit these two distances. Other observations can distinguish them.',
  ],
  'layer-cut': [
    'A packet inside one frame',
    'Six header bytes and 32 data bytes make a 38-byte packet. The frame adds its own header outside the 38 bytes.',
  ],
  'split-frame': [
    'One packet across two frames',
    'The first frame carries 20 bytes of the packet. The next carries the remaining 18. The hatched frame headers are separate from these packet bytes.',
  ],
  'hex-pair': [
    'Two digits make eight bits',
    'In hexadecimal 1F, the 1 contributes sixteen and F contributes fifteen. Together the eight bits represent 31.',
  ],
  'packet-words': [
    'Three words in the header',
    'Read the highlighted bits in each row. The last word stores 31. Add one for 32 data bytes and six more for the header.',
  ],
  'wrap-ring': [
    'The step after the maximum',
    'Follow the arc across the wrap from 16,383 to 0. The open circle at 1 shows the missing count between 0 and 2 in this ordered stream.',
  ],
  'frame-weave': [
    'Four slots on one radio link',
    'The master count advances every time a frame goes out. Two health frames surround two image frames in this example.',
  ],
  'counter-gap': [
    'Where did a count go missing?',
    'Master count 82 is absent. Health advances from 12 to 13, but image jumps from 40 to 42. In this ordered stream, the missing frame carried image count 41.',
  ],
  'file-parts': [
    'Two pieces of one file',
    'Each half contains 12 Gbit. Matching the expected 24 Gbit is a size check. The receiver still needs to check the contents.',
  ],
  'receipt-boundary': [
    'Where the evidence stops',
    'The station, file service and archive each report success. The open ring marks a customer receipt still to be found.',
  ],
  'time-offset': [
    'Seven milliseconds along the orbit',
    'At 7,500 metres per second the spacecraft moves 52.5 metres between these positions. The shift on a map also depends on the viewing angle.',
  ],
  'offset-drift': [
    'Two clocks that start together',
    'If the reference advances three extra seconds per million counted, the gap reaches 0.2592 s after 86,400 counted seconds. The difference is enlarged here.',
  ],
  'delay-ruler': [
    'Work back to the image time',
    'Subtract 1.50 ms at the station and 4.00 ms of travel from the arrival time. The signal left at 1000.00300 s on the reference clock.',
  ],
  'fit-extension': [
    'Carry the fit forward',
    'The dots compare eight corrected times with the known simulation clock. Extending the line 24 hours beyond the last pair gives a positive error of about 91 microseconds.',
  ],
  'strip-gap': [
    'A gap in the river survey',
    'Only two of the three strips arrived. The hatching records missing coverage, so it cannot be counted as dry ground.',
  ],
  'water-grid': [
    'The same patch at three levels',
    'Lighter cells sent more light to the sensor. Here water looks darker than land. Blue marks water at levels 2 and 3. Two of the three known cells are wet. The hatched cell stays unknown.',
  ],
  'delivery-retry': [
    'One missing receipt, two sends',
    'The customer stores F17 B on the first attempt. When the reply goes missing, a second copy gets a receipt without a second publication.',
  ],
  'revision-line': [
    'What makes a new revision?',
    'The first two sends carry the same revision B. Revision C has its own identity. The agency ends up with two distinct revisions.',
  ],
  'old-sample': [
    'Is either reading recent enough?',
    'At minute 7 the older sample is seven minutes old. Only the sample from minute 6 meets the two-minute rule.',
  ],
  'time-zoom': [
    'One minute out of sixty',
    'One minute at 32 °C and 59 at 20 °C average just 20.2 °C. The enlarged trace shows how long the spike lasted.',
  ],
  'settle-window': [
    'Waiting for temperatures to settle',
    'A reading one minute after the switch leaves nine minutes before the settled rule applies. Record it while you wait.',
  ],
  'mode-limit': [
    'One reading against two limits',
    'At 27 °C the reading is 5 °C below the imaging limit but 2 °C above the safe-mode limit. The dashed mark shows the reading.',
  ],
  'threshold-stair': [
    'Which samples count?',
    'The dashed line marks 26 °C. Minute 1 is the first high sample. The next reading drops below the line.',
  ],
  'run-counter': [
    'Restart the count after a dip',
    'The count returns to zero at minute 2. The next three high readings give an alert at minute 5, two minutes after the rise.',
  ],
  'trend-line': [
    'Day of crossing or days to go?',
    'The dot on day 59 marks the end of the record. At 0.06 °C per day the line reaches 26 °C on day 100, another 41 days away.',
  ],
  'slope-pivot': [
    'Two rates through one point',
    'From day 54.5 at 23.27 °C the steeper solid line gains 0.07 °C a day and reaches 26 °C on day 93.5. The dotted line gains 0.05 °C a day and arrives on day 109.1.',
  ],
  'short-return': [
    'Half the expected data',
    'The station received 12 of the planned 24 Gbit. That is 50% of the plan. The missing half gives us a question to investigate.',
  ],
  'explanation-split': [
    'Two places to investigate',
    'Check the shared dish with a second spacecraft. If Wren also had a weak return, look for a problem both contacts had in common.',
  ],
  'safe-trigger': [
    'Protection before the next pass',
    'Read down the two lanes together. After the alarm, Larkspur enters safe mode before anyone on the ground can check the cause.',
  ],
  'charge-rise': [
    'Is charge recovering?',
    'With science off in sunlight, charge rose from 72% to 78%. Those six percentage points show improvement during this interval. The original cause remains open.',
  ],
  'pass-evidence': [
    'Compare the records for pass 7',
    'A start report and normal S-band health signal can coexist with a short X-band return. Check the two links separately.',
  ],
  'prediction-grid': [
    'Which observation divides the candidates?',
    'The rings are empty before you enter any pass 7 evidence. In the dashed row, three causes predict normal transmitter power and two predict low power. Either result narrows the list.',
  ],
  'charge-gate': [
    'How far short of the target?',
    'The dot marks 78% charge. The dashed line marks 80%. A further two percentage points are needed before the next check.',
  ],
  'two-passes': [
    'One pass is still missing',
    'The open ring marks an unverified temperature. One good pass and an approval still leave the two-pass check incomplete.',
  ],
  'rehearsal-time': [
    'Room for another rehearsal',
    'The three gaps each last a month. Starting three months before launch leaves time to correct problems and repeat the exercise.',
  ],
  'test-coverage': [
    'What takes part in the test?',
    'The first test uses a simulated radio alone. Adding the real desk and team lets us check what people see and how they respond.',
  ],
  'drill-lanes': [
    'Five minutes to store at the station',
    'The radio receives for nine minutes. When the network fails at minute 4, the station must keep the remaining five minutes locally.',
  ],
  'decision-trace': [
    'Age of the last update',
    'At minute 9 the last live receipt is five minutes old. The two-minute allowance ended at minute 6. Keep the original times when replaying stored frames.',
  ],
  'source-branches': [
    'Two readings from the same source',
    'Count 2731 gives 14.62 °C under version 7. Both the archive replay and the live console should give that value for this sample.',
  ],
  'release-cut': [
    'A change between two readings',
    'The first sample uses version 7 even when replayed after version 8 takes effect. Choose by the time of measurement.',
  ],
  'auto-gates': [
    'Two out of three checks',
    'The plan is approved and the station is ready. The open ring marks missing evidence about the age of the sample. The next step stays on hold.',
  ],
  'age-rule': [
    'Keep listening during a hold',
    'A seven-minute-old sample exceeds the two-minute limit by five minutes. The dashed mark shows the limit. Reception continues while the uplink waits.',
  ],
  'fleet-identity': [
    'Two reports numbered 42',
    'Each spacecraft can send report 42. Keep Larkspur and Larkspur-B in the record so one report cannot overwrite the other.',
  ],
  'fleet-return': [
    'Which view can we use?',
    'Both views cover the valley. Cloud blocks the target in Larkspur-B’s image. Only Larkspur supplies a clear view of the river.',
  ],
  'identity-lanes': [
    'One approval for one spacecraft',
    'Larkspur accepts the approval for configuration 8. Wren refuses it because the spacecraft name differs.',
  ],
  'wren-slot': [
    'A required report comes first',
    'Missing Highmoor would put Wren two hours over its 12-hour limit. Moving Larkspur to Calder delays its contact by 90 minutes. Check its recorder can wait.',
  ],
  'river-strip': [
    'A long strip with a short deadline',
    'Each minute adds 6 Gbit. The six-minute strip needs 36 Gbit, 12 more than the contact can carry. The bracket marks the priority reach.',
  ],
  'science-cut': [
    'Keep the first four minutes',
    'The hatched last two minutes are omitted. Four minutes cover the priority reach using all 24 Gbit. Mark unobserved areas separately from cloudy ones.',
  ],
  'reserve-end': [
    'What remains after two more images?',
    'Hatching marks cycles already used. Two spare cycles minus two imaging cycles leaves no recovery time. Keeping both in reserve protects the closing plan.',
  ],
  'disposal-orbits': [
    'Two routes through the protected region',
    'Direct re-entry takes one descent. In a decay orbit, drag lowers the craft over many turns. The 25 years start at the end of the disposal phase. Dashed circles mark the upper boundary. Distances are schematic.',
  ],
  'archive-end': [
    'Checks after the last image',
    'Read down each lane for this decay orbit. The archive receipt confirms delivery. Only a separate tracking check can confirm the orbit.',
  ],
};
