# Space Mission Operations and Ground Systems · visual and language plan

45 lessons. Drawings 15 → 93. Lessons with a lab 11 → 20.

Read alongside the [course plan](space-mission-operations-ground-systems-course-plan.md). All line numbers refer to the current [content folder](../src/courses/space-mission-operations-ground-systems/content). Keep published order, routes, lesson and assessment identifiers, choices and keys. Use the opening as a lead or shorten an equivalent one already there. Each line note names a reading obstacle and gives replacement or bridging words. Expand abbreviations again on direct entry. Keep maths after the physical example.

Each bullet specifies one in-flow drawing immediately after the quoted concept. Keep means retain the existing subject and ID with the indicated changes. Replace retires that lesson’s previous drawing. Use the short quantity and object names as labels. Put arithmetic in the text alternative and the finding in the caption. Insert any extra comparison numbers into the surrounding example as illustrative inputs. Use the same pure calculation for the drawing and lab. Unless a lab is listed, the fixed comparison suffices.

Follow the [visual guide](visualization-design-language.md) and the Photonics and SAR pattern of a local diagram catalogue, subject parts and shared model functions. Use StaticFigure and FigureKit, direct ink labels, solid primary marks, dashed comparisons with different markers and hatched limits. Keep sentences outside the artwork. At 320 and 375 px stack the subject above its plot, then controls and reading. Keep units and the deciding tick visible. Use LabBench with keyboard controls, one paused clock, step and reset. Show missing evidence separately from zero. Test each pair below before rounding, include extremes and coincident marks, then check inline, zoom, focus return and 200% text in both themes on phone and 1280 px desktop. These are handoff checks. No app or test suite was run for this plan.

## Sequence and common views

Carry a single flood image through planning, capture, return and acknowledgement. At 1 call it Larkspur Operations, 600 km, separate from Larkspur Concept. Before 7 explain logarithmic ratios. At 9 draw a local horizon before orbital geometry. At 13 distinguish scheduled, usable and delivered time. At 18 use a plain receipt before packet fields. At 26 distinguish acquisition from arrival. At 30 compare samples with a ruler before fitting a line. At 38 reuse the network outage from 8. Keep roles, alarms and permissions explicitly local to this case.

Share a station cross-section and map, time lanes with one clock, queue fills with lost volume hatched, word strips, receipt markers and fitted lines. Use existing labs/models.js fixtures for exact event order and random seeds. For 9–17 use R=6378.137 km, μ=398600.4418 km³/s², r=R+600 km, P=2π√(r³/μ)=5801.23 s. Orbit point Rz((.98565°/day−Earth spin)t) Rx(97.8°) r(cos u,sin u,0), u=2πt/P, Earth spin 7.292115×10⁻⁵ rad/s. Rotate consistently in radians. At station subtract its position, elevation=asin(local up component/range). Highmoor (68°,20°), Calder (45°,−75°), Southreach (−35°,140°), latitude north and longitude east positive. Network means any one or all three. Uniform spin, spherical Earth, fixed drift. No booking or terrain inferred.

## Standards and confidence

- 1–8, 13–19, 30–45. [ECSS-E-ST-70C](https://ecss.nl/standard/ecss-e-st-70c-ground-systems-and-operations/) covers ground systems and operations. [ECSS training](https://www.ecss.nl/wp-content/uploads/2016/08/ECSS-Training-L2-E702016-05-23.pdf) connects preparation and execution. Did not confirm specific reporting cadence, poll hierarchy or contractual rules. Treat staffing and authorisation as local. No certification or disposal deadline inferred.
- 9–17, 21. [NGA reference parameters](https://earth-info.nga.mil/?action=wgs84&dir=wgs84) support Earth constants. Station performance, demand, orbit, traffic, clock errors and alarms are fixtures. No actual satellite, spectrum assignment or service guarantee checked.
- 18–25. [ECSS packet utilisation](https://ecss.nl/standard/ecss-e-st-70-41c-space-engineering-telemetry-and-telecommand-packet-utilization-15-april-2016/) applies to monitoring and control. [CCSDS space packets §4.1](https://ccsds.org/Pubs/133x0b2e2.pdf), [telemetry frames §4.1.2](https://ccsds.org/Pubs/132x0b3.pdf) and [file delivery guide](https://ccsds.org/Pubs/720x2g4.pdf) distinguish packet fields, channel counters and file checks. Keep eight-bit counts specific to the illustrated telemetry frame profile.
- 26–29. [NASA processing levels table](https://earthdata.nasa.gov/s3fs-public/imported/CSDWG-White-Paper.pdf#page=21) supports sensor units at 1B. Did not establish a current leap-second offset or mission product naming rule. Use dated tables. No demonstrably wrong lesson answer found. At foundations.js:59 qualify the poll question with “in this team”. No full unit or capstone audit.

## How a mission is operated

### 1. What do mission operators do? · `what-mission-operations-do`

Keep the opening.

`foundations.js:9` “Telemetry means readings sent back by the spacecraft. A prediction still needs a later check.”

- Replace `river-request` after “Follow one request through a day”. Draw river strip and lanes 09:00 request to 13:40 image, 4 h 40 min. Delivery starts later.
- Add `station-globe` after “Tour the case”. Mark three stations on globe with heights 68° N,45° N,35° S and orbit 600 km. Only one is south.

### 2. Mission phases from concept to disposal · `mission-lifecycle`

Who staffs the first shift after launch?

`foundations.js:15` “Commissioning means checking the instrument before trusting its products.” Give the example before phase letters.

- Replace `phase-strip` after “Phases give the work an order”. Align NASA D/E boundary with launch, E1 and E2 on separate European rail. Three operational intervals fit in E.
- Add `staffing-strip` after “Critical and routine phases need different staffing”. Mark days 0–3,4–25 and 26 onward. 25−4+1=22 days of instrument checks precede routine shifts.

### 3. Operations concepts, manuals and procedures · `operations-concept`

Will the flood map arrive before the next warning?

`foundations.js:33` At foundations.js:37 remove “impossible”. “A ten-hour gap can make individual deliveries late. Count affected requests before judging the 90% target.”

- Add `delivery-clock` after “An operations concept answers “how will we run this?””. Mark acquisition 13:40 and deadline 13:40+6 h=19:40. Start clock at acquisition.
- Add `timely-share` after “Requirements must be testable”. Plot ten delay dots, nine at 5 h and one at 10 h against 6 h. 9/10=90% passes.

**New lab** “Move one more delivery past six hours.” Late count 0–10 (1). Shift dots between 5 and 10 h, share (10−late)/10. One late 90%, two 80%. Ten equal requests with known outcomes.

### 4. Teams, positions and authority · `operations-teams-and-authority`

Who gets the last word when a shift is about to change?

`foundations.js:51` “Each position reports readiness. The person named in this plan decides whether to proceed.”

- Add `poll-clock` after “Separate doing from deciding”. Draw readiness ticks at 13:50 and pass at 14:02, 12 min apart. Keep decision diamond distinct.
- Add `handover-ticks` after “Hand over without losing context”. Split 12 min at 13:56 into 6+6. Carry one unresolved item across shift line. A shift change does not resolve it.

## Ground segment architecture

### 5. Follow a command and an image through the ground · `ground-segment-orientation`

Where does an image go once it leaves the camera?

`foundations.js:68` “Uplink travels to the craft. Downlink comes back.”

- Replace `up-path` after “A command travels up”. Draw control desk, dish and satellite. Two legs, first over land and second through space. Mark uplink only on second.
- Add `down-path` after “An image travels down”. Reverse radio arrow then branch to science archive. 1 image and 1 receipt move in opposite directions.

### 6. Inside a mission operations centre · `mission-control-centre`

Three messages arrive at once. Which desk needs each one?

`foundations.js:75` “A parameter is one named reading, such as battery temperature.”

- Add `control-trace` after “Monitoring and control is the core”. Plot illustrative 25→27 °C across 26 at 10:14. One crossing needs attention.
- Add `desk-lanes` after “Other functions surround it”. Three lanes at 10:14 for temperature, range and science request. One time can require three different teams.

### 7. Ground stations and antenna networks · `ground-stations-and-networks`

Is a larger dish useful if you cannot book it?

`foundations.js:92` “G/T compares antenna gain with receiver noise temperature. A 3 dB gain roughly doubles the ratio.”

- Replace `dish-chain` after “Follow the signal through a station”. Keep section through 3.7 and 5.4 m dishes with feed and receiver. Diameter ratio 1.46 alone cannot set quality.
- Add `offer-cut` after “Contact time can be owned, shared or rented”. Draw elevation arc cut at 20° beside 25−22=3 dB advantage. Lower passes disappear.

### 8. Connecting stations to the centre securely · `ground-communications-and-security`

What if a dish hears the satellite but the control room loses the network?

`foundations.js:110` “Buffer means store a temporary copy until the network returns.”

- Add `two-links` after “Stations and centres are joined by networks”. Ground fibre and sky path on separate lanes. Break ground at minute 4 of 9. Space reception continues.
- Add `held-frames` after “Plan for the network failing during a pass”. Shade 9−4=5 min locally stored after drop if outage lasts to pass end. Reception precedes replay.

**New lab** “Move the outage from minute four to eight.” Failure minute 0–9 (4). Fill station queue for 9−t min at an illustrative 1 Mbit/s, 300→60 Mbit, 0 at 9. Unlimited storage, no return during pass.

## Contacts and visibility

### 9. Why a satellite is reachable for minutes · `contact-orientation`

Keep the opening.

`planning.js:10` “Elevation is the angle above the station’s own horizontal line.”

- Replace `local-rise` after “Look up from the station”. Draw tangent and rising ray, 4.8° then 5.2°. A 5° threshold lies between.
- Add `access-cap` after “Read the footprint”. Dimension Earth-centred half-angle 19.42°, full span 38.84° at mask 5°. Ground footprint is a region.

### 10. Ground tracks for operators · `ground-tracks-for-operations`

Why is the next lap over another country?

`planning.js:17` “An ascending crossing is a trip north through the equator.”

- Add `track-seam` after “Draw the point under the spacecraft”. Map consecutive crossings 24.24−.066≈24.17° west. Split at date line. Ground moves under the orbit.
- Add `lap-time` after “Find the time for one lap”. Radius bracket 6378.137+600=6978.137 km, P/60=96.69 min. Measure from centre.
- Add `mask-radius` after “Convert the mask to an arc”. Plot λ=acos(R cos e/r)−e. At masks 0°,5°,10° read 23.93°,19.42°,15.82°. The footprint shrinks.

**Reuse `ground-track`** “Raise the mask from 5° to 20°, then change altitude.” Height 400–1200 km (600), tilt 0–180° (97.8), laps 1–6 (2), mask 0–90° (5), any station (Highmoor), clock 0 to laps×P (0). Link globe cursor and map cap with λ above. Check 5° and 10° values and 90°→0. Track unchanged by mask. Fixed drift even off design.

### 11. Predicting contact windows · `contact-windows`

When should the dish begin listening?

`planning.js:35` “A crossing occurs between the last sample below the mask and the first above it.”

- Add `pass-cross` after “Find the crossings”. At 0,10 s plot 4.8°,5.2°. Linear 5° crossing at 10×.2/.4=5 s. Samples bracket access.
- Add `day-gaps` after “Read windows with their horizon”. Highmoor strips 89.68−59.74=29.94 min lost when mask doubles. Leave unobserved time blank.

**Reuse `contact-windows`** “At Highmoor compare 5° and 10°. Which intervals vanish?” Mask 0–90° (5), network (all), hours 4–24 step 4 (24). Sample elevation every 10 s, bisect sign changes, clip to horizon. Highmoor 11 passes/89.68 min then 9/59.74, 90° none. May miss grazing passes.

### 12. What a pass can carry · `link-during-a-pass`

Why does a download slow near the horizon?

`planning.js:54` “Keep gains positive and losses negative. Compare the energy available per bit with the required amount.”

- Add `slant-link` after “Follow the distance through the pass”. Draw zenith and 5° rays, 600 and 2329 km. 20 log₁₀(2329/600)=11.78 dB more loss.
- Add `rate-area` after “Add volume only where the link supports it”. Shade fixed transfer 490×50/1000=24.5 Gbit inside 619.63 s geometric window. Edges add no fixed-rate data.

**Reuse `pass-link`** “Switch the highest Highmoor pass from fixed to adaptive. Watch both edges.” Rank among available passes (first), mask 0–90° (5), rate 10–150 (50 Mbit/s), G/T 15–35 (25 dB/K). C/N₀=10−20 log₁₀(4πr×8.2×10⁹/c)−3+G/T+228.6 with slant r in metres. Ceiling 10^((C/N₀−7.4)/10) bit/s. Fixed only if supported, adaptive 1–150 Mbit/s with zero below 1. Integrate seconds, 24.50→63.603 Gbit, usable 490→619.63 s. No overhead or acquisition.

## Scheduling and resource planning

### 13. From requests to a timeline · `planning-orientation`

Two people book the same room. Which meeting can move?

`planning.js:73` “Turnaround is the time needed to get ready for the next user.”

- Replace `shared-antenna` after “Start with everyone’s requests”. Two lanes 10:00–10:08 and 10:06–10:14 at one dish. 8−6=2 min collide.
- Add `plan-gap` after “Check the whole plan”. Move second start to 10:10. Gap 2 min versus required 5. Non-overlap alone fails.

### 14. Allocating station time · `station-scheduling`

Does choosing the most urgent job first always help?

`planning.js:80` “A weight multiplies delivered volume to express the value used in this exercise.”

- Add `conflict-lanes` after “Find pairs that cannot coexist”. Draw R1–R10 at scheduleRequests times, by station, extend tails 5 min. Hatch shared craft conflicts across rows.
- Add `best-subset` after “Compare against the best feasible set”. Compare priority R2,3,6,8,10 to best R1,3,5,6,8,10. 60−43=17 Gbit more, score 142−100=42 more. R2 drops.

**Reuse `schedule`** “Change priority to best weighted at five minutes. Which requests replace R2?” Priority default, earliest, volume or exhaustive, turnaround 0–15 (5 min). Reject overlapping craft or station including station tail, maximise sum Gbit×(4−priority). Expect 43/100 and 60/142 above, earliest 63/140. Ten fixed intervals only.

### 15. Keeping the recorder from overflowing · `onboard-storage-and-downlink`

How can a recorder overflow on a day with plenty of download time?

`planning.js:99` “Fill counts what is still waiting. Count lost data separately.”

- Add `recorder-step` after “Keep a running balance”. Show 40+6×60×.1=76 Gbit after one image. Mark 256 ceiling.
- Add `recorder-peaks` after “Check the peak as well as the daily totals”. Compare daily peak/end 127/15 all versus 240/40 Highmoor. Spare peak space falls to 16 Gbit.

**Reuse `recorder`** “Choose Highmoor, then raise imaging from six to ten minutes.” Minutes 0–20 (6), downlink 0–150 Mbit/s (100), network (all), capacity 64–384 Gbit (256), start 0–120 (40 capped to capacity), skip longest pass off/on. Every 10 s add 100 Mbit/s during capture and subtract contact flow, clamp to [0,capacity], count excess. Plot fill and loss. Both six-minute cases above lose zero. Highmoor at ten loses 144 Gbit. Ideal simultaneous flows, no overhead.

### 16. Building and checking an activity plan · `activity-planning`

Can the camera and transmitter run together?

`planning.js:117` “A precondition is something that must already be true before a job starts.”

- Add `activity-bars` after “Write activities with their preconditions”. Mark 13:40 imaging 180+120=300 W and transmitter +90 W. Overlap sums to 390 W.
- Add `power-cap` after “Run the checks together”. Stacked trace exceeds 360 by 30 W. Separate activities peak at 300 W.

**New lab** “Slide a six-minute transmission beyond a six-minute image.” Start offset 0–8 min (0). Overlap max(0,6−offset). At 0 and 6 expect 6 and 0 min above limit. Constant loads, no other constraints.

### 17. Operating within energy and other budgets · `operational-resource-budgets`

When is the worst time to run a camera on battery power?

`planning.js:133` “A watt-hour is the energy used by one watt in an hour.”

- Add `shadow-energy` after “Translate power into energy”. Battery cutaway 180×33.34/60=100.02 Wh to bus, / .9=111.13 Wh drawn. Loss matters.
- Add `image-phase` after “Use eclipse as an input to planning”. Overlay 20% and 45% starts on 96.69 min strip. Six minutes in shadow adds 120×.1/.9=13.33 Wh.
- Add `charge-floor` after “Keep an operating margin”. Line at .7×600=420 Wh. Default low 600−111.13=488.87 Wh. Minimum sets reserve.

**Reuse `energy`** “Move imaging from 20% to 45%. Then raise beta to 70°.” Beta 0–90° (30), image 0–40 min (6), start 0–95% (20), array 180–600 W (420), laps 1–6 (3). Shadow fraction acos(√(1−(R/r)²)/cos β)/π below asin(R/r), otherwise zero. Centre at half orbit, wrap activities. Add 90 W downlink at 70% for 10 min. Integrate net W×hours with .9 charge and reciprocal discharge, clip 0–600, start full. Minima 81.478→79.256%, no shadow at 70°. No ageing or separate schedule enforcement.

## Telemetry, tracking and command

### 18. Telemetry, tracking and command · `ttc-orientation`

How do you know a remote camera actually took a photo?

`data.js:7` “Telemetry reports state. Tracking measures motion. A command requests an action.”

- Replace `health-age` after “Hear what the spacecraft reports”. Draw sample and receipt two minutes apart. 10:02−10:00=2 min old on arrival.
- Add `loop-evidence` after “Close the loop with evidence”. Uplink C42 and two return marks, acceptance and file. One of two leaves completion open.

### 19. Sending commands safely · `commanding-safely`

A booking system says “received”. Is a seat reserved?

`data.js:14` “Acceptance means the request passed initial checks.”

- Add `issue-clock` after “Prepare and authorise the request”. Mark C42 issued 12:10, accepted 12:11, image due 13:40, 89 min after acceptance.
- Add `receipt-ladder` after “Follow several kinds of report”. Draw received acceptance then empty file slot. 1 confirmed stage out of 2 leaves the outcome open.

### 20. From raw counts to engineering values · `telemetry-parameters`

A thermometer sends 2731. Is that hot?

`data.js:30` “Calibration is the rule that turns a count into a measurement with units.”

- Add `count-curve` after “Decode the count before interpreting it”. Plot .02×2731−40=14.62 °C, 2000 maps to zero. A raw zero differs from zero degrees.
- Add `quality-gap` after “Carry the quality alongside the value”. Draw 14.62 °C filled mark beside hollow invalid sample. One valid value out of two. Never join across gap.

**New lab** “Change the count from 2000 to 2731, then mark it invalid.” Counts 0–4095 (2731), valid default or invalid. Cursor uses line above, 0→14.62 °C then unknown. One calibration only.

### 21. Tracking data and orbit updates · `tracking-data`

How far away is something if its echo comes back in eight milliseconds?

`data.js:46` “Subtract known equipment delays before halving the trip.”

- Add `echo-clock` after “Read the actual measurements”. Out and back 8/2=4 ms each, 300000×.004=1200 km. Two legs share one time.
- Add `range-shell` after “Fit an orbit across observations”. One 1200 km arc and a second crossing arc. Two possible points in the slice can share distances. More geometry helps.

## Space data standards

### 22. Why agencies share data formats · `ccsds-orientation`

Can two stations read each other’s parcels?

`data.js:65` “A packet carries one unit of data. A frame carries pieces across one link.”

- Replace `layer-cut` after “Agree on the boundary between systems”. Six-byte packet header plus 32 data bytes=38. Draw frame around packet with separate boundaries.
- Add `split-frame` after “Wrap each kind of data for its job”. Show 20+18 bytes across two frame payloads. One packet can straddle frames.

### 23. Decoding a space packet header · `space-packets`

What does the number on a parcel label actually count?

`data.js:72` “An octet means eight bits. Two hexadecimal digits each hold four.”

- Add `hex-pair` after “Read hexadecimal in pairs”. Expand 1F to 0001 1111, 16+15=31. Digits represent places.
- Add `packet-words` after “Split each two-byte word”. Split 0864 C02A 001F into three 16-bit strips. Application 100, count 42, data 31+1=32, total 38.
- Add `wrap-ring` after “Check the right stream”. Mark 16382,16383,0,2 on ring of 2¹⁴. Missing count 1 follows a valid wrap.

**Reuse `packet-decoder`** “Compare telemetry with idle, then replace wrap with a duplicate.” Telemetry default, command, idle or six custom hex bytes. Sequence wrap default, duplicate, reordered or ordered. Highlight lower 11 and 14 bits of first two words, total=7+last word. Default 100/42/38, idle 07FF C000 0000 gives 2047/0/7. Difference modulo 16384, 41→41 repeats. Reject malformed input. Header only, no delivery inference.

### 24. Transfer frames and virtual channels · `transfer-frames-and-virtual-channels`

A newspaper skips a page. Did you miss part of the sports section?

`data.js:90` “A virtual channel groups frames belonging to one stream on a shared link.”

- Replace `frame-weave` after “Share a radio stream with logical channels”. Interleave health and image stripes over master 80,81,82,83. Four slots share one radio.
- Add `counter-gap` after “Read two counters”. Remove 82. Master 83−81−1=1 missing, health 13−12−1=0. The gap need not belong to health.

### 25. Standard services, files and cross support · `packet-services-and-files`

The courier delivered a file to the archive. Has the customer got it?

`data.js:106` “A service specifies what a request and its replies mean.”

- Add `file-parts` after “Track files as files”. File ruler in two illustrative 12 Gbit halves. 12+12=24. Complete size still needs a file check.
- Add `receipt-boundary` after “Use cross support at the agreed boundary”. Mark frame, file and archive ticks then hollow customer receipt, 3/4 evidenced. The last transfer needs its own record.

## Time and data flow

### 26. Whose clock is right? · `time-orientation`

How far does a vehicle move while a camera clock lags?

`data.js:124` “Along track means in the direction of travel.”

- Replace `time-offset` after “Put a position beside the right instant”. Magnified track at 0 and 7 ms, 7500×.007=52.5 m. Label position difference separately from map error.
- Add `offset-drift` after “Tie the two records together”. Parallel rulers start together, 3×10⁻⁶×86400=.2592 s apart after a day. A constant correction ages.

### 27. Correlating onboard time with civil time · `time-systems-and-correlation`

Your watch gains a few seconds each week. Can two readings predict tomorrow?

`data.js:131` “Epoch means where counting started. A code tells us how the count is written.”

- Add `delay-ruler` after “Correct a received timestamp before fitting”. Reverse 1000.00850 s by 4.00+1.50 ms to 1000.00300. Reception follows measurement.
- Add `fit-extension` after “Keep fit error and extrapolation separate”. Draw paired dots and line extended 24 h, signed error arrow at far end. A two-point fit has zero residual by construction.

**Reuse `time-correlation`** “Switch off delay correction at eight pairs, then restore it with two.” Pairs 2–12 (8), hours 0–72 (24), correction on/off. Seed 16 fixture, y=arrival−range/c−.0015 when corrected. Fit b=Σ(x−x̄)(y−ȳ)/Σ(x−x̄)², predict ȳ+b(x−x̄). Plot residuals and difference from 1.000003x. On 29.28 µs RMS and +.09124 ms future error, off 1186.63 µs and +3.581 ms. Linear drift only.

### 28. From raw frames to science products · `data-processing-levels`

How does an instrument reading become a flood map?

`data.js:151` “Level names describe processing. They say nothing on their own about quality.”

- Replace `strip-gap` after “Rebuild the instrument stream”. Reconstruct three strip positions, one hatched hole, 2/3 received. A hole cannot mean dry ground.
- Add `water-grid` after “Follow the processing levels”. Show same footprint as 1B radiance, 2 water class and 3 grid. In four illustrative cells two wet, one dry, one unknown. Wet fraction among known=2/3.

### 29. Archiving and distributing products · `archive-and-distribution`

What if a download succeeds but the receipt gets lost?

`data.js:168` “An outbox records work still to be sent. An inbox records what has already been handled.”

- Add `delivery-retry` after “Record work before sending it”. F17 B sent twice, same recipient, 2−1 duplicate=1 publication. Cross lost acknowledgement.
- Add `revision-line` after “Reconcile the whole chain”. Add F17 C as separate mark. Three transmissions give two revisions. Reconcile by revision as well as file name.

**New lab** “Drop the first receipt and retry B. Then send C.” Receipt yes/no (no), revision B/C (B). Count distinct file,revision,recipient triples. B+B gives 1, B+C gives 2. Fixed recipient and reliable storage.

## Health monitoring

### 30. Is the spacecraft healthy? · `health-orientation`

Keep the opening.

`health.js:7` “Fresh means recent enough for the decision being made.”

- Add `old-sample` after “Start with what you know now”. At minute 7 show samples from 0 and 6. Ages 7 and 1 min straddle 2 min rule.
- Add `time-zoom` after “Read changes at different speeds”. Same 60 min strip and 1 min inset. A one-minute spike occupies 1/60. Averages can hide it.

### 31. Operational modes and transitions · `operational-modes`

Is a warm reading expected while the camera is working?

`health.js:14` “A mode is the set of jobs and settings currently active.”

- Replace `settle-window` after “Look for a transition and its cause”. Transition at minute 0, sample at 1, settled at 10. Nine minutes remain. Delay applying settled limits.
- Add `mode-limit` after “Use the mode to choose limits”. Show 27 °C against 32 imaging and 25 safe. Differences −5 and +2 °C reverse the result.

**New lab** “Use 27 °C in imaging then safe mode. Check minute one and ten.” Mode imaging/safe (imaging), elapsed 0–15 min (10). Display pending until 10 then compare with corresponding limit. Imaging clear, safe caution at 10. Example settled policy only.

### 32. Limit checking without alarm floods · `limit-checking`

Should a one-minute temperature spike call someone out?

`health.js:33` “Persistence counts consecutive readings strictly above the limit.”

- Add `threshold-stair` after “Choose levels that lead to actions”. Samples 25,27,25,27,28,29 °C on minutes 0–5. At 26 threshold first high is minute 1.
- Replace `run-counter` after “Wait for a run where policy allows it”. Keep aligned counts 0,1,0,1,2,3. Alert at 5, two minutes after sustained rise.

**Reuse `telemetry-limits`** “Switch persistence from one to three. Compare event times.” Persistence 1–8 (3), yellow 24–28 (26), red 29–35 (30 °C). Day 0–1439 min default, zoom 285–320 or 1090–1170, cursor starts left. Seed 7. Reset count on ≤limit, mark first required sample. One gives four false threshold events across two glitches and zero delay, three gives none and two minutes. Synthetic labels, no safety policy.

### 33. Trending telemetry to see trouble early · `telemetry-trending`

A fridge warms a little each day. When might it reach the limit?

`health.js:53` “Slope measures change per day. A projection assumes that change continues.”

- Add `trend-line` after “Fit the slope, then ask what it means”. Plot 20+.06d=26 at day 100. Mark day 59. Remaining 41 days differs from crossing date.
- Add `slope-pivot` after “Check sensitivity before changing the plan”. Pivot at day 54.5,23.27 °C. .05 and .07 give 54.5+2.73/rate=109.1 and 93.5. Changes widen with distance.

**Reuse `telemetry-trend`** “Compare the last 10 and 60 days at 26 °C.” Days 10–60 (30), threshold 22–32 °C (26). Seed 11. Fit as in 27 and cross at x̄+(limit−ȳ)/b. Fan uses b±2√(Σresidual²/((n−2)Σ(x−x̄)²)). Day 91.32 [80.16,119.64] versus 100.34 [98.12,102.70]. Flag already reached and no upward crossing separately. Sensitivity only.

## Anomalies and recovery

### 34. When something is wrong · `anomaly-orientation`

Keep the opening.

`health.js:74` “A symptom is what we noticed. Its cause is still open.”

- Add `short-return` after “Describe the surprise first”. Compare expected 24 with received 12 Gbit. 12/24=50%. Mark plan dashed.
- Add `explanation-split` after “Propose several explanations”. One weak return forks towards dish and transmitter sketches. A second mission sharing the dish offers one independent comparison.

### 35. Fault management and safe mode · `fault-management-and-safe-mode`

A laptop dims its screen to save power. Has the fault gone away?

`health.js:81` “Isolation narrows down the cause. Protective action may come sooner.”

- Replace `safe-trigger` after “Detect, isolate and respond”. At 02:15 show alarm and mode change as separate event marks. Two reports give order only at available time precision.
- Add `charge-rise` after “Know what a safe mode promises”. Draw Sun and payload off above 72→78% charge, +6 percentage points. Improvement alone cannot explain the alarm.

### 36. Investigating an anomaly with evidence · `anomaly-investigation`

Two radios use the same station. Would a second poor reception help narrow the cause?

`health.js:99` “Write what you would expect to see if each explanation were true.”

- Add `pass-evidence` after “Make a common timeline”. Align command execution, normal health signal and 12/24 Gbit on pass 7. Link evidence differs by band.
- Add `prediction-grid` after “Make each explanation predict something”. Draw five hypothesis rows by seven observations, unknown dots hollow. Transmitter output divides 3 versus 2. A balanced split tests more alternatives.

**Reuse `anomaly-diagnosis`** “Reveal transmitter output, then pointing. Try a conflicting reading.” Pointing default or battery case. Each of seven observations unknown by default, yes or no. In diagnose keep rows matching all known cells, suggest maximum min(yes,no). Five initially, three with normal output, one with normal output and bad pointing, zero if S-band also abnormal. Deterministic list, no probabilities.

### 37. Planning a recovery · `recovery-planning`

When is it reasonable to switch equipment back on?

`health.js:118` “A hold keeps the approved protective state while evidence is incomplete.”

- Add `charge-gate` after “Name the immediate goal and authority”. Plot 78 against 80% line. Two percentage points still needed.
- Add `two-passes` after “Verify the restored service across time”. Two consecutive temperature ticks and authorisation mark. One valid pass out of two cannot close the check.

**New lab** “Raise charge to 80%, then remove one temperature check.” Charge 70–90% (78), valid run 0–2 (2), approval yes/no (yes). Show first unmet condition. ≥80 AND two AND approved yields eligible, 78 or one pass yields hold. No actual command.

## Readiness and automation

### 38. How a team becomes ready · `readiness-orientation`

Keep the opening.

`operations.js:7` “A rehearsal is a timed practice using the people and tools intended for the job.”

- Add `rehearsal-time` after “Practise before the first live pass”. Mark months −3,−2,−1,0 launch, three intervals to practise. Keep a repeat before zero.
- Add `test-coverage` after “Ask how closely the test matches the job”. Compare simulated radio alone with radio plus real desk and team. 1 versus 3 participating parts changes what can be checked.

### 39. Simulators and rehearsals · `simulation-and-rehearsal`

Can the team cope with a broken link during a short pass?

`operations.js:14` “A simulator stands in for selected spacecraft behaviour.”

- Add `drill-lanes` after “Choose a setup for the question”. Nine-minute receive lane over four-minute live network lane. 9−4=5 min require local storage.
- Add `decision-trace` after “Observe decisions as well as telemetry”. Draw last fresh receipt at 4, contact end 9. Age 5 exceeds 2 min threshold. Preserve original times on replay.

### 40. Ground software architecture · `ground-software-architecture`

Which calibration applies when yesterday’s image is reopened?

`operations.js:32` “A baseline is a named set of versions approved to work together.”

- Replace `source-branches` after “Separate responsibilities by evidence”. Split one count 2731 to archive and console. Both should show 14.62 °C with the earlier curve.
- Add `release-cut` after “Release related configuration as a baseline”. Put version 7 before and 8 after a vertical change line. Two samples straddle it. Select by measurement time.

### 41. Automating routine operations · `mission-automation`

Should an automatic job run if its latest reading is stale?

`operations.js:50` “A guard is a condition checked before continuing.”

- Add `auto-gates` after “Automate a bounded sequence”. Mark plan and station ready, third freshness check open. 2/3 is insufficient.
- Add `age-rule` after “Make guards actionable”. Compare 7−2=5 min too old. Draw receive path continuing beyond hold point.

**New lab** “Change the age from seven to two minutes, then mark it unknown.” Age 0–10 (7 min) or missing, plan and station toggles (ready). All ready AND known age≤2. Seven hold, two eligible, missing hold. No action issued.

## Fleets, science and end of mission

### 42. Beyond one spacecraft · `fleet-orientation`

Two delivery vans share a depot. How do you keep their orders apart?

`operations.js:67` “A fleet shares services. Each vehicle still has its own state.”

- Add `fleet-identity` after “Share a service without sharing state”. Two orbit marks A and B both numbered 42. Two distinct records require the vehicle name.
- Add `fleet-return` after “Tie tasks to science return”. Plot two planned views over one valley with one cloud mask. 2−1=1 useful view. Count useful results.

### 43. Operating several spacecraft · `multi-spacecraft-operations`

Two craft need the same dish at ten. Which can move?

`operations.js:75` “Treat a mandatory reporting interval as a limit before comparing science value.”

- Add `identity-lanes` after “Carry the identity at each boundary”. At 10:00 label Highmoor bookings Wren and Larkspur. Two requests for one antenna cause one conflict.
- Add `wren-slot` after “Allocate the scarce service explicitly”. Compare 14−12=2 h overdue with Larkspur moved 10:00→11:30, 90 min delay. Check storage separately.

### 44. Payload and science operations · `payload-and-science-operations`

Can a shorter image still cover the flooded part of the river?

`operations.js:90` “An acquisition is one planned recording over a named area and time.”

- Add `river-strip` after “Translate the request into an acquisition”. Draw six swath minutes, bracket four priority minutes. 6×60×.1=36 Gbit versus 24 Gbit available.
- Add `science-cut` after “Decide with the mission and science teams”. Hatch two omitted minutes of strip distinctly from clouds. 4/6 coverage can still include the priority reach.

**New lab** “Shorten six minutes to four. Watch the priority reach.” Duration 1–6 (6 min), assumed priority first four. Data 6×minutes Gbit, capacity 24. Six too large, four fits, three misses part at 18 Gbit. Uniform strip only.

### 45. Ending a mission responsibly · `end-of-life-operations`

Can you keep taking pictures without using the reserve needed to finish safely?

`operations.js:106` “Close-out includes keeping evidence and ending ground services deliberately.”

- Add `reserve-end` after “Reserve enough capability to close”. Two remaining cycle slots, two proposed observations leave 2−2=0 for recovery. Reserve them explicitly.
- Add `archive-end` after “Close the ground segment on purpose”. Timeline last capture, last contact, archive receipt. Mark 2 later checks. Losing contact does not prove disposal.
