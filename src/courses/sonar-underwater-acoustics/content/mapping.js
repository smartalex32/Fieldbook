import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

const mappingOpening = introduction({
  id: 'seafloor-mapping-systems-introduction', title: 'Three ways to observe the seabed',
  summary: 'Choose among depth along a line, a strip of depth points and a seabed image.',
  intuition: 'You can explore a dark room by tapping one spot at a time with a stick, by sweeping a rake across the floor, or by shining a torch from the side and looking at the shadows. Surveyors do all three with sound.',
  figureAfter: 'The required product determines the tool',
  conceptFigures: { 'Observe first, reconstruct second': 'time-speed-angle' },
  preparation: 'Bring the two-way travel-time conversion and the distinction between beam angle from vertical and grazing angle from horizontal.',
  concepts: [
    ['The required product determines the tool', 'At Kestrel Bay the crew checks the middle of the approach channel, maps its cross section and images a wreck nearby. Each job has its own tool.\n- A single beam gives depths along the vessel’s path.\n- A multibeam system spreads sound and receives returns across a strip, called a swath.\n- Side-scan builds an image from the return strength to either side.'],
    ['Observe first, reconstruct second', 'All three can supply echo times. Depth, map coordinates and image position come from combining time with sound speed and sensor geometry.\n\nThe lessons use the same channel to show where the three products answer different questions.'],
  ],
  sources: [s.oceanExplorer, s.s5a('H2.2–H2.5')],
});

const single = lesson({
  id: 'single-beam-echo-sounding', title: 'Single-beam echo sounding',
  summary: 'Interpret a single sounding and check the return with a fixed-distance bar.',
  intuition: 'Lower a stone on a string from a boat until it touches the bottom. If the string has stretched, every depth is wrong. Hold the stone at a marked depth first and you can check the string. A bar check does this for an echo sounder.',
  figureAfter: 'Relate the return to a patch',
  conceptFigures: { 'Check draft and sound speed': ['add-the-draft', 'bar-check-patterns'] },
  lab: 'echo-reconstruction', labOptions: { initialMethod: 'threshold' },
  labPrompt: 'The lab opens with the first threshold crossing, and it picks the fish at 8 m. Remove the fish and the pick moves to the bed. Put them back and choose the best fit of the pulse. It finds the bed as well. Then set the assumed speed to 1450 m/s. The echo stays where it was, but the reported depth falls to 19.36 m.',
  labModelNote: 'The bed is flat and hard. On a slope or over soft mud several echoes would compete.',
  prerequisites: [mappingOpening.id], 
  concepts: [
    ['Relate the return to a patch', 'A sound beam lights up a patch of seabed and not a point. The sounder records the echo envelope, the strength of the received signal through time.\n\nA flat bottom near the middle of the beam returns an echo near the vertical range. On a slope a stronger or nearer patch can trigger the detector first, so keep the full envelope where possible.\n\nA split-beam system compares signals in sectors of the receiving array to estimate direction within a beam.'],
    ['Check draft and sound speed', 'The clock starts at the transducer and not at the surface. Draft at the head is the distance from the surface to the transducer. Add it to depth below the head to get depth below the surface in a still-water vertical example.\n\nIn a bar check, lower a reflector to known distances beneath the transducer and compare its echo ranges. A constant offset suggests a timing or reference offset. A difference that grows with range suggests a sound-speed error, because a wrong speed stretches every distance by the same share.\n\nIn soft sediment a high and a low frequency can return from different layers. Say which layer your depth refers to.'],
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
  intuition: 'Hold a comb above a table and spread its teeth like a fan. The middle teeth point straight down and touch close together. The outer ones reach far to the side and touch far apart. A multibeam fan covers the seabed in the same uneven way.',
  figureAfter: 'Convert range and angle to position',
  conceptFigures: { 'Use the speed at the head and through the water': 'smile-and-frown' },
  lab: 'swath-refraction',
  labPrompt: 'The same wrong speed is used for aiming and for depth, so the middle comes out too deep and the edges too shallow. Choose “Wrong speed at the head only”. The middle is now right and the edges are 0.34 m wrong. Widen the fan to 65° and the edge error more than doubles.',
  labModelNote: 'Each error is shown alone, and its size is compared with the vertical limit only. A real survey must show all errors together. The head is 1 m under water, so a 20 m bed is 19 m below it.',
  
  
  concepts: [
    ['Convert range and angle to position', math`The Kestrel Bay multibeam measures an echo time on each receive beam. Time gives a length and the beam gives a direction. Together they give a point on the bed.

For straight paths in constant speed, a slant range $r$ metres and angle $\phi$ from vertical give depth below the head $z=r\cos\phi$ and cross-track offset $x=r\sin\phi$. Over a flat floor, a symmetric fan of half-angle $\phi_{\max}$ covers width $W=2z\tan\phi_{\max}$.

Equal angular spacing gives wider ground spacing at the edges. Outer footprints also stretch because the beam meets the floor at an angle.`],
    ['Use the speed at the head and through the water', 'Sound speed matters twice. The speed at the array, the row of elements, helps turn delays into beam angles. The profile below the array is used to trace paths and relate travel time to position.\n\nThe wrong steering speed changes the true beam angle. The wrong profile changes the reconstructed path and travel-time scale. These errors can create a symmetric smile or frown on an otherwise flat bottom. The sides then curl up like a smile or droop like a frown.\n\nEach beam also needs a time. Amplitude detection uses the shape of the returned envelope. Phase detection compares two halves of the array and finds the moment when the echo comes from the exact middle of the beam. It works better for the slanted outer beams.'],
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
  intuition: 'Late in the day a small stone casts a long shadow. If you know how high the Sun stands, the shadow tells you how tall the stone is. A side-scan sonar is a low Sun made of sound.',
  figureAfter: 'Project the slant range',
  conceptFigures: { 'Project the slant range': ['slant-to-ground', 'wreck-in-the-image'], 'Report what the image supports': 'wider-far-away' },
  lab: 'side-scan-shadow',
  labPrompt: 'The lab opens on the wreck: 12 m of altitude, 18 m away, 3 m tall. The shadow is 6 m long. Lower the towfish to 6 m and the shadow grows to 18 m, so the wreck stands out better. Raise it to 30 m and only 2 m of shadow is left. Then move the wreck to 35 m and watch the shadow grow again.',
  labModelNote: 'The bed is flat, rays are straight and the wreck is a thin upright wall. The speckle is invented. Real shadows have soft edges.',
  
  
  concepts: [
    ['Project the slant range', math`The crew tows a side-looking instrument past the Kestrel Bay wreck. The instrument is called a towfish. Its image stacks echo strengths from successive pings along the tow line.

Backscatter is sound scattered back towards the receiver. Bright regions can mark hard, rough or directly facing surfaces. Dark areas can mark weak scattering or a shadow.

For a flat bed and a straight path, towfish altitude $H$ and slant range $r$ give ground range $x=\sqrt{r^2-H^2}$, all in metres.

If an object casts a shadow of ground length $L_s$ ending at $x_e$, similar triangles give height $h=HL_s/x_e$. The shadow starts at ground range $x_e-L_s$ in this model. Measure along the same cross-track line.`],
    ['Report what the image supports', 'The image is sharp in one direction for one reason and in the other direction for another. Across the track, detail depends on the pulse. Along-track detail depends on beamwidth, range and spacing between pings, so it gets worse far from the towfish.\n\nSynthetic aperture sonar combines echoes from successive positions as if they came from one very long array. That keeps the detail fine far away.\n\nFor geology, compensate for range and incidence angle and compare backscatter with samples or other ground evidence. An image alone gives no depths. Use multibeam or other depth measurements that are lined up with the image to map heights.'],
  ],
  examples: [['Read the Kestrel Bay wreck shadow', 'At 12 m altitude an echo at 20 m slant range plots at √(400 − 144) = 16 m ground range. In a nearby image row a shadow starts 18 m from track and ends at 24 m. Its length is 6 m, so under the flat-bed model the object stands 12 × 6 / 24 = 3 m high. State that estimate separately from the surveyed least depth.']],
  practice: [['A towfish at 8 m altitude records a shadow with length 5 m and end ground range 20 m. Estimate object height.', 'Use 8 × 5 / 20 = 2 m. Sloping seabed or uncertain altitude would change the result.']],
  check: ['Two patches have the same brightness. What additional evidence is useful before assigning them the same material?', ['A colour scale with more labels.', 'Incidence angle, range corrections and samples.', 'Only the frequency of the tow vessel’s engine.'], 1, 'Brightness depends on geometry and roughness as well as material.'],
  sources: [s.s5a('H2.3, H2.5 and H4.3'), s.oceanExplorer],
});

const platformsOpening = introduction({
  id: 'currents-positioning-and-platforms-introduction', title: 'Measure moving water and moving instruments',
  summary: 'Connect a pitch change, a timed reply and a position update to the survey.',
  intuition: 'From a bridge you can judge a river’s speed by watching leaves drift past. A current profiler does the same with specks in the water, and it listens instead of looking.',
  figureAfter: 'A beam observes one direction',
  conceptFigures: { 'A moving instrument needs its own reference': 'reply-finds-the-robot' },
  preparation: 'Recall that Doppler measures motion along the path and echoes measure two-way travel time.',
  concepts: [
    ['A beam observes one direction', 'At the channel entrance, suspended particles drift with the water. Their echoes change frequency.\n\nSeveral tilted beams observe different directions, so a current profiler can estimate the sideways flow as well as vertical motion.'],
    ['A moving instrument needs its own reference', 'Survey robots use sound to exchange messages and measure distances to beacons, which are fixed sound sources at known places.\n\nA timed reply, a bearing and knowledge of where the beacon is can update the robot’s position. Each observation has a frame, a time and an uncertainty.'],
  ],
  sources: [s.s5a('H1.5 and H5.5'), s.mit2011('lecture 17')],
});

const current = lesson({
  id: 'adcp-current-profiling', title: 'Measuring currents with an ADCP',
  minutes: 20,
  relevance: 'Optional refresher on map and sensor axes before the two-beam solution. [Put measurements in the same frame](#course/sensor-fusion-state-estimation/frames-and-transforms).',
  summary: 'Invert opposing Doppler beams to find current and use agreement between pairs as a check.',
  intuition: 'Sit in a train and look ahead through one eye and behind through the other. Trees ahead come closer while trees behind move away at the same speed. Compare the two views and you know how fast you travel. Opposing beams compare the water in this way.',
  figureAfter: 'Combine opposing beams',
  conceptFigures: { 'Locate the sample volume': ['depth-cells', 'pairs-disagree'] },
  lab: 'current-profile',
  labPrompt: 'The current flows towards 60°, and each beam reads its own share. Turn the current to 90° and all of it is east. Turn it to 0° and the east and west beams read nothing. Now set the change from west to east to +0.04. The two beams meet different water, and the error velocity is no longer zero.',
  labModelNote: 'The head is fixed and level and works at 600 kHz. Water near the head and near the bed is left out.',
  prerequisites: [platformsOpening.id], 
  
  concepts: [
    ['Combine opposing beams', math`An acoustic Doppler current profiler (ADCP) estimates the velocity of scatterers, small particles and plankton that drift with the flow. An anchored head measures the flow past a fixed place. Oceanographers call this an Eulerian measurement.

One beam feels only motion towards or away from it. A four-beam Janus arrangement uses two opposing pairs. Janus was a Roman god with two faces.

For a pair tilted by $\phi$ degrees from vertical in the east–west plane, radial speeds $b_1,b_2$ are positive away from the head. Write $b_1=u\sin\phi+w\cos\phi$ and $b_2=-u\sin\phi+w\cos\phi$, with eastward speed $u$ and downward speed $w$ in m/s.

Subtract and divide by $2\sin\phi$ to get $u$. Add and divide by $2\cos\phi$ to get $w$. The sideways parts cancel in the sum, and the up-and-down parts cancel in the difference. The other pair supplies northward speed and a second vertical estimate.`],
    ['Locate the sample volume', 'The profiler groups returns into depth cells from echo delays and the beam geometry. A later echo comes from a deeper cell.\n\nTwo zones are unreliable. It ignores the first echoes during the blanking interval while the transducer recovers. Close to the bottom, side-lobe returns can contaminate samples.\n\nError velocity compares the two vertical estimates. A difference can flag flow variation across the beam footprints or a bad beam.\n\nA moving profiler also needs motion and heading corrections to express currents in map coordinates.'],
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
  intuition: 'A friend phones to say they are 5 km from the church, 8 km from the station and 7 km from the lake. Draw three circles on a map and they cross at one place. Sound beacons find a robot in the same way.',
  figureAfter: 'Measure distances or a bearing',
  conceptFigures: { 'Measure distances or a bearing': ['reply-delay', 'small-head-bearing'], 'Propagate the geometry of error': ['angle-error-grows', 'beacon-spread'] },
  concepts: [
    ['Measure distances or a bearing', 'To register the cable inspection, the surface vessel needs the robot’s position. Satellite signals do not pass through seawater, so the crew uses sound.\n\nA transponder replies after a known turnaround delay. Subtract this delay from the round-trip time, then multiply by half the documented sound speed for a straight reciprocal path.\n\nThree arrangements are common.\n- Long-baseline (LBL) positioning combines ranges to widely separated surveyed beacons. In a horizontal plane at known depth, ranges define circles. Seek their common intersection or a best fit when they disagree.\n- Short-baseline (SBL) systems measure travel-time differences between receivers separated across a platform.\n- Ultra-short-baseline (USBL) systems use a compact array to estimate bearing and elevation along with range.'],
    ['Propagate the geometry of error', math`A small error in direction matters more at a long distance. An angular error $\sigma_\theta$ in radians gives a small-angle lateral uncertainty of about $r\sigma_\theta$ metres at slant range $r$ metres. Vessel attitude, head alignment and beacon geometry all matter.

The layout of the beacons matters too. A cluster of beacons in one direction gives poorer constraints across the line of sight than widely spread beacons.

A shared speed or timing bias can move several range measurements together.`],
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
  intuition: 'Astronauts on the Moon hear an answer from Earth after a pause, because radio needs time for the trip. Sound under water is about 200,000 times slower than radio in space. A robot two kilometres away is already as slow to answer as the Moon.',
  figureAfter: 'Choose a link that tolerates delay',
  conceptFigures: { 'Choose a link that tolerates delay': 'late-copies', 'Carry position between fixes': 'drift-and-fix' },
  concepts: [
    ['Choose a link that tolerates delay', 'A Kestrel Bay robot sends a short status message back to the vessel. In water the message travels at the sound speed, about 1500 m/s in this case. The wait is part of the design.\n\nHigher frequencies can offer more usable bandwidth over short links but absorb more strongly over long paths. Bandwidth limits how much data fits into a second.\n\nA message is sent as a row of short sounds called symbols. Reflected copies arrive late and can overlap the next symbol, and motion can shift tones. A modem, the device that turns data into sound and back, can use longer symbols or guard intervals, which are quiet gaps. It can also estimate the echoes and remove them, which is called equalisation.\n\nKeep application deadlines consistent with the path and modem data rate.'],
    ['Carry position between fixes', 'An autonomous underwater vehicle (AUV) navigates between surface or acoustic position updates, called fixes. A Doppler velocity log (DVL) estimates its velocity relative to the seabed using bottom returns.\n\nAdding up velocity over time gives the change in position. A small error in velocity adds up as well, with error accumulating over time. An ultra-short-baseline (USBL) position update can remove that drift when it is available.\n\nGliders and passive recorders may store large data sets locally and transmit short summaries.'],
  ],
  examples: [['Send a status message across the bay', 'At 900 m and 1500 m/s, sound takes 0.60 s each way. A reply that starts 0.20 s after receipt cannot arrive sooner than 1.40 s after the original pulse, before message duration, decoding and any retries. If velocity integration drifts by 0.02 m/s along track for 60 s between fixes, the resulting position error is 1.2 m.']],
  practice: [['For a 3 km link at 1500 m/s, what is the propagation-only round trip? What else would affect a reply deadline?', 'The round-trip distance is 6000 m and the travel time is 4 s. Include packet duration, processing and turnaround, and any guard time or retries allowed by the application.']],
  check: ['What does combining a Doppler velocity log with acoustic position updates provide?', ['Velocity through a position outage and intermittent fixes to constrain drift.', 'Continuous perfect absolute positions.', 'Measurements that need no coordinate frame.'], 0, 'Integrating measured velocity carries the estimate between fixes, with drift bounded by suitable external updates.'],
  sources: [s.s5a('H1.5'), s.oceanExplorer],
});

export const mapping = [mappingOpening, single, swath, sideScan];
export const platforms = [platformsOpening, current, positioning, robotics];
