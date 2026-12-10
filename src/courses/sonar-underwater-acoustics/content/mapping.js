import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

const mappingOpening = introduction({
  id: 'seafloor-mapping-systems-introduction', title: 'Three ways to observe the seabed',
  summary: 'Choose among depth along a line, a strip of depth points and a seabed image.',
  preparation: 'Bring the two-way travel-time conversion and the distinction between beam angle from vertical and grazing angle from horizontal.',
  concepts: [
    ['The required product determines the tool', 'At Kestrel Bay the crew checks the middle of the approach channel, maps its cross section and images a wreck nearby. A single beam gives depths along the vessel’s path. A multibeam system spreads sound and receives returns across a strip, called a swath. Side-scan builds an image from the return strength to either side.'],
    ['Observe first, reconstruct second', 'All three can supply echo times. Depth, map coordinates and image position come from combining time with sound speed and sensor geometry. The lessons use the same channel to show where the three products answer different questions.'],
  ],
  sources: [s.oceanExplorer, s.s5a('H2.2–H2.5')],
});

const single = lesson({
  id: 'single-beam-echo-sounding', title: 'Single-beam echo sounding',
  summary: 'Interpret a single sounding and check the return with a fixed-distance bar.',
  prerequisites: [mappingOpening.id], lab: 'echo-reconstruction', labOptions: { initialMethod: 'threshold' },
  labPrompt: 'Toggle the fish school and compare the first threshold crossing with the pulse-matched pick. Then change assumed speed.',
  labModelNote: 'The demo isolates timing beneath the head. A real beam footprint, sloping bottom or soft sediment can introduce several competing return peaks.',
  concepts: [
    ['Relate the return to a patch', 'A single-beam sounder on a narrow line across the channel records the echo envelope, the strength of the received signal through time. A flat bottom near the middle of the beam returns an echo near the vertical range. On a slope a stronger or nearer patch can trigger the detector first, so preserve the full envelope where possible. A split-beam system compares signals in sectors of the receiving array to estimate direction within a beam.'],
    ['Check draft and sound speed', 'Draft at the head is the distance from the surface to the transducer. Add it to depth below the head to get depth below the surface in a still-water vertical example. In a bar check lower a reflector to known distances beneath the transducer and compare its echo ranges. A constant offset suggests a timing or reference offset. A difference that grows with range suggests a sound-speed scale error. In soft sediment a high and a low frequency can return from different layers. Name the interface used for the product.'],
  ],
  examples: [['Check the sounding beneath the workboat', 'At documented speed 1500 m/s the 20 ms bottom return is 1500 × 0.020 / 2 = 15 m below the transducer. With 0.80 m draft the bottom is 15.80 m below the still surface. A bar held 5.00 m below the head gives 6.67 ms at this speed. A larger mismatch at 10 m than at 5 m suggests checking the assumed speed and any change in water properties with depth.']],
  practice: [['A bar at 6.00 m comes back at 8.00 ms. What speed does that imply if the timing and bar distance are correct?', 'Use the 12.00 m round trip in 0.00800 s. The effective speed is 1500 m/s between the head and the bar.']],
  check: ['Why preserve the full echo envelope in soft sediment?', ['Different frequencies can return from different interfaces.', 'The largest peak is always the charted seabed.', 'The envelope gives the tide directly.'], 0, 'Multiple returns may correspond to different sediment or biological layers. Their timing and strength help document the chosen interface.'],
  sources: [s.s5a('H2.2'), s.fpm('single-beam systems and sound speed')],
});

const swath = lesson({
  id: 'multibeam-swath-geometry', title: 'Multibeam swath geometry',
  prerequisites: ['refraction-through-layers', 'single-beam-echo-sounding'],
  minutes: 20,
  summary: 'Project a fan of ranges onto a cross-section and diagnose a false smile or frown.',
  figureAfter: 'Convert range and angle to position', lab: 'swath-refraction',
  labPrompt: 'Compare an unbiased swath with a surface-probe bias and with a missing cast. Check the centre and outer beams separately.',
  labModelNote: 'The seabed is flat. Per-beam path and timing errors are isolated. The vertical limit comparison is a screening exercise using true water depth as a proxy for charted depth.',
  concepts: [
    ['Convert range and angle to position', math`The Kestrel Bay multibeam measures an echo time on each receive beam. For straight paths in constant speed, a slant range $r$ metres and angle $\phi$ from vertical give depth below the head $z=r\cos\phi$ and cross-track offset $x=r\sin\phi$. Over a flat floor, a symmetric fan of half-angle $\phi_{\max}$ covers width $W=2z\tan\phi_{\max}$. Equal angular spacing gives wider ground spacing at the edges. Outer footprints also stretch because the beam meets the floor at an angle.`],
    ['Use the speed at the head and through the water', 'The speed at the array helps convert element delays into steering angles. The profile below the array is used to trace paths and relate travel time to position. The wrong steering speed changes the true beam angle. The wrong profile changes the reconstructed path and travel-time scale. These errors can create a symmetric smile or frown on an otherwise flat bottom. Amplitude detection uses the shape of the returned envelope. Phase detection can use relative phase between receive sectors to find when the wave crosses the beam direction.'],
  ],
  examples: [['Plan overlapping lines through the channel', 'If the bottom is 20 m below the head and beams reach 60° from vertical, the ideal swath is 40 tan(60°) ≈ 69.3 m. Outermost soundings are about 34.6 m either side, at 40 m slant range. Adjacent lines 50 m apart would overlap by 19.3 m in this ideal geometry. Field line spacing needs margin for weak edge beams, motion and changing terrain.']],
  practice: [['On a straight path a 30° beam gives 30 m slant range. Where does the return plot relative to the head?', 'Depth is 30 cos(30°) ≈ 26.0 m, and cross-track magnitude is 30 sin(30°) = 15.0 m. Use the sign of the beam angle to decide the side.']],
  check: ['What first check fits a symmetric edge error repeated over flat bottom?', ['Compare the array sound speed and the profile used in processing.', 'Replace the pressure reference with an air value.', 'Align the image’s colours to the grid.'], 0, 'A steering or sound-speed profile error often grows with angle. Check casts and agreement in overlap areas.'],
  sources: [s.s5a('H2.4'), s.fpm('sound speed and patch tests')],
});

const sideScan = lesson({
  id: 'side-scan-imaging-and-backscatter', title: 'Side-scan imaging and backscatter',
  prerequisites: ['reflection-and-transmission', 'multibeam-swath-geometry'],
  summary: 'Convert slant range to seabed distance and estimate object height from a shadow.',
  figureAfter: 'Project the slant range',
  concepts: [
    ['Project the slant range', math`The crew tows a side-looking instrument past the Kestrel Bay wreck. Its image stacks echo strengths from successive pings along the tow line. Backscatter is sound scattered back towards the receiver. Bright regions can mark hard, rough or directly facing surfaces. Dark areas can mark weak scattering or a shadow.

For a flat bed and a straight path, towfish altitude $H$ and slant range $r$ give ground range $x=\sqrt{r^2-H^2}$, all in metres. If an object casts a shadow of ground length $L_s$ ending at $x_e$, similar triangles give height $h=HL_s/x_e$. The shadow starts at ground range $x_e-L_s$ in this model. Measure along the same cross-track line.`],
    ['Report what the image supports', 'Across-track detail depends on pulse range resolution and ground projection. Along-track detail depends on beamwidth, range and spacing between pings. Synthetic aperture sonar combines phase-consistent measurements from successive positions to improve along-track resolution. For geology, compensate for range and incidence angle and compare backscatter with samples or other ground evidence. Use co-registered multibeam or other depth measurements to map elevations.'],
  ],
  examples: [['Read the Kestrel Bay wreck shadow', 'At 12 m altitude an echo at 20 m slant range plots at √(400 − 144) = 16 m ground range. In a nearby image row a shadow starts 18 m from track and ends at 24 m. Its length is 6 m, so under the flat-bed model the object stands 12 × 6 / 24 = 3 m high. State that estimate separately from the surveyed least depth.']],
  practice: [['A towfish at 8 m altitude records a shadow with length 5 m and end ground range 20 m. Estimate object height.', 'Use 8 × 5 / 20 = 2 m. Sloping seabed or uncertain altitude would change the result.']],
  check: ['Two patches have the same brightness. What additional evidence is useful before assigning them the same material?', ['A colour scale with more labels.', 'Incidence angle, range corrections and samples.', 'Only the frequency of the tow vessel’s engine.'], 1, 'Brightness depends on geometry and roughness as well as material.'],
  sources: [s.s5a('H2.3, H2.5 and H4.3'), s.oceanExplorer],
});

const platformsOpening = introduction({
  id: 'currents-positioning-and-platforms-introduction', title: 'Measure moving water and moving instruments',
  summary: 'Connect a pitch change, a timed reply and a position update to the survey.',
  preparation: 'Recall that Doppler measures motion along the path and echoes measure two-way travel time.',
  concepts: [
    ['A beam observes one direction', 'At the channel entrance, suspended particles drift with the water. Their echoes change frequency. Several tilted beams observe different directions, so a current profiler can estimate the sideways flow as well as vertical motion.'],
    ['A moving instrument needs its own reference', 'Survey robots use sound to exchange messages and measure distances to beacons. A timed reply, a bearing and knowledge of where the beacon is can update the robot’s position. Each observation has a frame, a time and an uncertainty.'],
  ],
  sources: [s.s5a('H1.5 and H5.5'), s.mit2011('lecture 17')],
});

const current = lesson({
  id: 'adcp-current-profiling', title: 'Measuring currents with an ADCP',
  minutes: 20,
  relevance: 'Optional refresher on map and sensor axes before the two-beam solution. [Put measurements in the same frame](#course/sensor-fusion-state-estimation/frames-and-transforms).',
  summary: 'Invert opposing Doppler beams to find current and use agreement between pairs as a check.',
  prerequisites: [platformsOpening.id], figureAfter: 'Combine opposing beams', lab: 'current-profile',
  labPrompt: 'Change flow direction and the gradient across the beam footprints. Check which readout reveals that the beams sampled different water.',
  labModelNote: 'A fixed, level, downward-looking head uses four symmetric beams and 1 m depth cells. The model combines uniform flow with an optional cross-beam gradient.',
  concepts: [
    ['Combine opposing beams', math`An acoustic Doppler current profiler (ADCP) estimates the velocity of scatterers drifting with the flow. An anchored head gives an Eulerian measurement: flow past a fixed place. A four-beam Janus arrangement uses two opposing pairs. For a pair tilted by $\phi$ degrees from vertical in the east–west plane, radial speeds $b_1,b_2$ are positive away from the head. Write $b_1=u\sin\phi+w\cos\phi$ and $b_2=-u\sin\phi+w\cos\phi$, with eastward speed $u$ and downward speed $w$ in m/s. Subtract and divide by $2\sin\phi$ to get $u$. Add and divide by $2\cos\phi$ to get $w$. The other pair supplies northward speed and a second vertical estimate.`],
    ['Locate the sample volume', 'The profiler groups returns into depth cells from echo delays and the beam geometry. It ignores the first echoes during the blanking interval while the transducer recovers. Close to the bottom, side-lobe returns can contaminate samples. Error velocity compares the two vertical estimates. A difference can flag flow variation across the beam footprints or a bad beam. A moving profiler also needs motion and heading corrections to express currents in map coordinates.'],
  ],
  examples: [['Recover a current at the channel entrance', 'At 30° from vertical, an east–west beam pair reads +0.30 and −0.30 m/s away from the head. The difference 0.60 m/s divided by 2 sin(30°) = 1 gives an eastward 0.60 m/s current. The sum is zero, giving no vertical motion in this pair. If the north–south pair also gives zero vertical velocity, the error velocity is zero. That agreement leaves other errors, such as heading bias, possible.']],
  practice: [['At 30° a north–south pair reads +0.10 and −0.20 m/s, positive away from the head. What are the northward and downward components?', 'Subtract −0.20 from +0.10 and divide by 2 sin(30°) to get 0.30 m/s northward. Their sum is −0.10 m/s. Divide by 2 cos(30°) ≈ 1.732 to get −0.058 m/s downward, or about 0.058 m/s upward.']],
  check: ['What can a growing error velocity indicate?', ['The chart datum is defined by the current.', 'The emitted frequency is a direct measure of water depth.', 'The two beam pairs see different water or a contaminated beam.'], 2, 'A difference between paired vertical estimates flags disagreement with the common-flow approximation.'],
  sources: [s.s5a('H5.5'), s.mit2011('lecture 17'), s.s44('§4.4')],
});

const positioning = lesson({
  id: 'acoustic-positioning', title: 'Acoustic positioning',
  prerequisites: ['echo-timing-and-range-resolution', 'currents-positioning-and-platforms-introduction'],
  summary: 'Remove reply delay before estimating range and explain how bearing error grows with distance.',
  figureAfter: 'Measure distances or a bearing',
  concepts: [
    ['Measure distances or a bearing', 'To register the cable inspection, the surface vessel needs the robot’s position. A transponder replies after a known turnaround delay. Subtract this delay from the round-trip time, then multiply by half the documented sound speed for a straight reciprocal path. Long-baseline (LBL) positioning combines ranges to widely separated surveyed beacons. In a horizontal plane at known depth, ranges define circles. Seek their common intersection or a best fit when they disagree. Short-baseline (SBL) systems measure travel-time differences between receivers separated across a platform. Ultra-short-baseline (USBL) systems use a compact array to estimate bearing and elevation along with range.'],
    ['Propagate the geometry of error', math`An angular error $\sigma_\theta$ in radians gives a small-angle lateral uncertainty of about $r\sigma_\theta$ metres at slant range $r$ metres. Vessel attitude, head alignment and beacon geometry all matter. A cluster of beacons in one direction gives poorer constraints across the line of sight than widely spread beacons. A shared speed or timing bias can move several range measurements together.`],
  ],
  examples: [
    ['Place the Kestrel Bay inspection robot', 'A transponder replies after 20 ms and the total delay is 0.420 s. Subtract 0.020 s and use 1500 m/s: the slant range is 1500 × 0.400 / 2 = 300 m. A bearing uncertainty of 0.2° is 0.00349 radians, giving about 1.05 m of lateral uncertainty from angle alone for a nearly horizontal sightline. Range uncertainty contributes only its horizontal projection to horizontal position. Report the vessel attitude and speed profile used in the fix.'],
    ['Check a long-baseline fix in a level test area', 'Place three beacons at east–north coordinates (0, 0), (10, 0) and (0, 10) m. The measured ranges are 5 m, √65 m and √45 m. The first two range circles meet at (3, 4) and (3, −4) m. The point north of the baseline is √(3² + (4 − 10)²) = √45 m from the third beacon, matching the observation.'],
  ],
  practice: [['At the same 0.2° bearing uncertainty, how large is the angular lateral uncertainty at 600 m?', '600 × (0.2π/180) ≈ 2.09 m. Doubling range doubles this part of the error.']],
  check: ['Which term should be removed from the elapsed time before computing travel distance?', ['The observed phase of the received tone.', 'Known transponder turnaround delay.', 'The chart water level in metres.'], 1, 'Time spent waiting for the reply is not time spent travelling through water.'],
  sources: [s.s5a('H1.5')],
});

const robotics = lesson({
  id: 'acoustic-communication-and-robotics', title: 'Acoustic communication and robotics',
  prerequisites: ['adcp-current-profiling', 'acoustic-positioning'],
  summary: 'Budget the delay of an acoustic link and combine navigation updates on a robot.',
  concepts: [
    ['Choose a link that tolerates delay', 'A Kestrel Bay robot sends a short status message back to the vessel. In water the message travels at the sound speed, about 1500 m/s in this case. Higher frequencies can offer more usable bandwidth over short links but absorb more strongly over long paths. Reflected copies can overlap symbols and motion can shift tones. A modem can use longer symbols, guard intervals or equalisation to handle delayed copies. Keep application deadlines consistent with the path and modem data rate.'],
    ['Carry position between fixes', 'An autonomous underwater vehicle (AUV) navigates between surface or acoustic position updates. A Doppler velocity log (DVL) estimates its velocity relative to the seabed using bottom returns. Integrating velocity gives change in position, with error accumulating over time. An ultra-short-baseline (USBL) position update can bound that drift when it is available. Gliders and passive recorders may store large data sets locally and transmit short summaries.'],
  ],
  examples: [['Send a status message across the bay', 'At 900 m and 1500 m/s, sound takes 0.60 s each way. A reply that starts 0.20 s after receipt cannot arrive sooner than 1.40 s after the original pulse, before message duration, decoding and any retries. If velocity integration drifts by 0.02 m/s along track for 60 s between fixes, the resulting position error is 1.2 m.']],
  practice: [['For a 3 km link at 1500 m/s, what is the propagation-only round trip? What else would affect a reply deadline?', 'The round-trip distance is 6000 m and the travel time is 4 s. Include packet duration, processing and turnaround, and any guard time or retries allowed by the application.']],
  check: ['What does combining a Doppler velocity log with acoustic position updates provide?', ['Velocity through a position outage and intermittent fixes to constrain drift.', 'Continuous perfect absolute positions.', 'Measurements that need no coordinate frame.'], 0, 'Integrating measured velocity carries the estimate between fixes, with drift bounded by suitable external updates.'],
  sources: [s.s5a('H1.5'), s.oceanExplorer],
});

export const mapping = [mappingOpening, single, swath, sideScan];
export const platforms = [platformsOpening, current, positioning, robotics];
