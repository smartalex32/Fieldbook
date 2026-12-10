import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const scanners = [
  reading({
    id: 'how-scanners-sweep', title: 'How scanners sweep',
    summary: 'Follow the beam across the track and the platform along it.',
    intuition: 'An aircraft makes one pass across Wren Hollow. A fixed beam would sample only a narrow path. Turning the beam sideways as the plane moves samples a wider strip.',
    concepts: [
      concept('Angle sweeps a strip across the ground', 'Nadir is straight down. The scan angle measures how far a beam points away from nadir. The field of view is the full angular span. On flat ground, height and scan angle form a right triangle. The ground offset equals height times the tangent of the angle.'),
      concept('Motion gives the strip a second direction', 'The swath is the ground strip swept by a pass. Across-track spacing runs sideways, while along-track spacing runs in the flight direction. A scanner can cover the same swath with different gaps depending on how quickly the mirror and aircraft move. Spacing matters when the bank is narrower than a gap in the pattern.'),
    ],
    sources: [s.noaa101, s.wehr, s.baltsavias],
  }),
  practice({
    id: 'mechanical-and-solid-state-scanners', title: 'Scanner mechanisms',
    summary: 'Connect beam steering and detector layout to sampling patterns and coverage gaps.',
    prerequisites: ['how-scanners-sweep'], illustration: true,
    intuition: 'The team compares two instruments with the same pulse rate. One has noticeably larger gaps at the edge of its swath because its beam alternates sweep direction.',
    concepts: [
      concept('Moving optics draw different paths', 'An oscillating mirror sweeps back and forth, making a zigzag. Its slower turning near the edge can bunch pulses. A rotating polygon uses successive mirror faces to draw lines in one direction. A Palmer scanner turns an inclined beam to trace overlapping ellipses as the aircraft moves. A spinning multi-beam scanner combines fixed elevation channels with azimuth rotation to draw rings.'),
      concept('Small or solid-state steering changes the design trade-off', 'A micro-electromechanical system (MEMS) can tilt a tiny mirror with low moving mass. Risley prisms steer by rotating two wedge prisms. An optical phased array alters phase across emitters to steer by interference. Flash lidar lights an area at once and receives ranges at multiple detector pixels. It trades energy per pixel against coverage and can record a range image, a grid whose entries are distances.'),
      concept('Read geometry before trusting the point count', 'Uniform angular steps are wider in metres at larger distances. Oscillating sweeps meet at one edge and leave a longer gap before the next pair. Motion can skew a frame captured over time. Match the actual arrangement of samples to the smallest feature the job needs.'),
    ],
    examples: [example('Compare two scan rates', 'At 60 mirror cycles per second an oscillating mirror has 120 sweeps per second. An aircraft at 60 m/s advances 0.50 m per sweep. A polygon delivering 60 sweeps per second advances 1.00 m per sweep. These averages leave out edge timing and unusable portions of a scan.')],
    lab: 'footprint',
    labPrompt: 'Switch from the oscillating mirror to the rotating polygon, then to the Palmer scanner. Compare the pattern and the spacing readouts at the same speed.',
    questions: [
      question('An oscillating mirror runs at 40 cycles/s. How many lines does it draw in one second?', 'Two sweeps per cycle give 80 lines/s.'),
      question('Why can a flash lidar have shorter useful range for the same emitted energy per frame?', 'It spreads the energy across many directions at once. Each detector pixel can receive fewer photons for a given target.'),
    ],
    sources: [s.shan, s.wehr, s.noaa101],
  }),
  practice({
    id: 'airborne-footprint-and-density', title: 'Plan swath, spacing and density',
    summary: 'Calculate mean pulse density and check footprint size and gaps before specifying an airborne survey.',
    prerequisites: ['mechanical-and-solid-state-scanners', 'light-on-the-way'],
    intuition: 'The Wren Hollow aircraft must cover a wide valley and still sample its low bank. Widening the swath covers more ground per pass but spreads each second’s pulses over more area.',
    concepts: [
      concept('Find the strip width and beam patch', math`On flat ground, $W=2H\tan(\Theta/2)$, where $W$ is swath width in metres, $H$ is height above ground in metres and $\Theta$ is the full angle. At scan angle $\theta$ from nadir, slant range is $R=H/\cos\theta$. A beam with full divergence $\gamma$ in radians makes an ellipse about $R\gamma$ metres along track by $R\gamma/\cos\theta$ metres across track. This small-divergence approximation assumes flat ground.`),
      concept('Divide pulses by area swept per second', math`Single-pass mean density is $f_p/(Wv)$, with pulse repetition frequency $f_p$ in pulses per second and ground speed $v$ in metres per second. Reciprocal square root of density gives nominal spacing in metres. For $f_s$ mirror cycles per second the zigzag sweeps twice per cycle, so mean along-track spacing is $v/(2f_s)$. Mean across-track spacing is swath width divided by pulses per sweep. Overlap adds passes, while shadowing and missed echoes reduce usable samples.`),
      concept('Screen density and verify the other survey checks', 'The U.S. Geological Survey (USGS) Lidar Base Specification lists at least 8 pulses/m² for quality levels (QL) 0 and 1, 2 for QL2 and 0.5 for QL3. Count pulses rather than every return. Density alone screens one requirement. Check its spatial distribution, relative agreement, absolute accuracy and product requirements before assigning a QL.'),
    ],
    examples: [example('Screen a Wren Hollow pass', 'At 1,200 m with ±20° scan, width is 2 × 1,200 × tan(20°) ≈ 873.5 m. At 400,000 pulses/s and 60 m/s, density is 400,000/(873.5 × 60) ≈ 7.63 pulses/m². That meets the QL2 density criterion. A 0.25 mrad beam is 0.30 m wide at nadir and about 0.319 × 0.340 m at 20°. Examine usable ground coverage over the bank separately.')],
    lab: 'footprint', labOptions: { initialPlatform: 'airborne' },
    labPrompt: 'Start with the Wren Hollow aircraft. Raise altitude and compare mean pulse density. Compare the off-nadir footprint with the dashed nadir circle.',
    questions: [
      question('What is the swath at 500 m above flat ground with a full scan angle of 60°?', '2 × 500 m × tan(30°) ≈ 577 m.'),
      question('Two tiles measure 8.5 pulses/m² and 0.13 m non-vegetated vertical root-mean-square error (RMSE). Do those checks meet QL1?', 'The density meets its 8 pulses/m² threshold. The 0.13 m root-mean-square error exceeds the 0.10 m limit, so the checks do not establish QL1.'),
    ],
    sources: [s.baltsavias, s.usgs, s.lbs],
  }),
  practice({
    id: 'terrestrial-mobile-and-space', title: 'Tripods, vehicles, drones and satellites',
    summary: 'Choose a platform from its sampling geometry, access and trajectory needs.',
    prerequisites: ['airborne-footprint-and-density', 'phase-and-fmcw-ranging'],
    intuition: 'A tripod can measure the face of a wall under trees. An aircraft samples terrain from above, but the same wall can be hidden from its beam.',
    concepts: [
      concept('Tripod spacing grows away from the scanner', 'Terrestrial laser scanning (TLS) measures from a fixed station. With a small angular step in radians, spacing on a front-facing surface is approximately range times the angular step. Use multiple stations to fill occlusions. Register their scans in one frame using overlap or survey targets.'),
      concept('Mobile systems rely on the trajectory', 'Road vehicles and uncrewed aircraft carry a moving sensor. Uncrewed laser scanning (ULS) can fly low and slow, increasing sampling density over a small area. Road-facing instruments view walls or poles from one side. Buildings can obstruct satellite positioning. Time alignment and attitude often matter as much as nominal range precision.'),
      concept('A satellite can profile along tracks', 'NASA’s Ice, Cloud, and land Elevation Satellite-2 (ICESat-2) uses green 532 nm light and counts photons along six ground tracks arranged in three pairs. The Global Ecosystem Dynamics Investigation (GEDI) uses 1064 nm full waveforms from the International Space Station. Its roughly 25 m footprints describe vertical forest structure. Both sample along tracks, leaving gaps between tracks.'),
    ],
    examples: [example('Pick stations for the wall', 'A 0.04° tripod angle step is 0.000698 rad. It gives about 0.014 m spacing at 20 m and 0.070 m at 100 m on front-facing stone. For a 3 cm spacing target, keep that beam within roughly 0.03/0.000698 = 43 m. Add a second station to see the back of the buttress.')],
    lab: 'footprint', labOptions: { initialPlatform: 'drone' },
    labPrompt: 'Compare the drone and crewed-aircraft presets. Use the fixed model assumptions to explain which produces a wider swath and which produces a smaller ground footprint.',
    questions: [
      question('What spacing would a 1 mrad step give on a front-facing wall 30 m away?', '30 m × 0.001 rad = 0.030 m.'),
      question('A spaceborne footprint is about 25 m wide. Can its vertical echo locate either edge of a 1 m earthwork?', 'The waveform summarises the lit patch. It can describe vertical structure across that patch, but cannot locate 1 m edges within it.'),
    ],
    sources: [s.noaa101, s.icesat, s.gedi, s.shan],
  }),
];

export const calibration = [
  reading({
    id: 'from-range-to-map-coordinates', title: 'From range to map coordinates',
    summary: 'Name the frames, calibration and timing needed before a return can enter a map.',
    intuition: 'The aircraft rolls as it turns into the wind. The scanner’s view changes relative to the ground even when its mirror points straight down in the aircraft.',
    concepts: [
      concept('A frame gives numbers a home', 'A coordinate frame fixes an origin and positive axes. The scanner frame starts at the ranging instrument. The body frame is attached to the aircraft and its inertial measurement unit (IMU). A navigation or map frame describes positions on or near Earth. A rotation matrix changes how the same direction is expressed along these axes.'),
      concept('Measure how the equipment fits together', 'The lever arm is the displacement from the trajectory reference point to the scanner origin. Boresight is the fixed rotation between scanner and body axes. A navigation solution supplies the changing body attitude. Keep the lever arm’s origin and axes with its values.'),
      concept('Use the pose at the measurement time', 'A pose combines position and attitude. A global navigation satellite system (GNSS) and inertial sensors can supply a series of poses along the flight. Interpolate the pose for each return’s acquisition time using a common clock. At 60 m/s even a 10 ms time error can assign a position about 0.6 m away along the track.'),
    ],
    sources: [s.noaa101, s.wehr, s.shan],
  }),
  practice({
    id: 'direct-georeferencing', title: 'Georeference a single return',
    relevance: 'Optional refresher · [Coordinate Systems · Coordinates and frames](#course/coordinate-systems-transformations/coordinates-and-frames).',
    summary: 'Rotate the beam into aircraft axes, add the lever arm and map the point at the pulse time.',
    prerequisites: ['from-range-to-map-coordinates'], illustration: true,
    intuition: 'A pulse is timed and its look direction is known. The map point still needs the scanner position and the body attitude at that instant.',
    concepts: [
      concept('Write the beam as a vector', 'Multiply the range by a unit vector pointing from sensor to target. For a beam tilted 30° towards scanner +x from down, the scanner vector has x equal to range times sin(30°) and z equal to minus range times cos(30°). Use the axis convention declared for the instrument.'),
      concept('Add offsets in the axes where they are expressed', math`Use $\mathbf{x}_m=\mathbf{x}_{\mathrm{GNSS}}+\mathbf R_b^m(\mathbf R_s^b\mathbf r_s+\mathbf a_b)$. $\mathbf r_s$ is the return displacement in scanner axes. $\mathbf R_s^b$ rotates it into body axes, where $\mathbf a_b$ is the lever arm from trajectory reference to scanner. $\mathbf R_b^m$ rotates that sum into map axes. $\mathbf{x}_{\mathrm{GNSS}}$ is the trajectory reference position and $\mathbf{x}_m$ is the return position in map axes. Vectors are in metres and rotation matrices are dimensionless. Here GNSS stands for global navigation satellite system, and the preprocessing must bring the antenna and attitude solution to the same reference used by the lever arm.`),
      concept('Interpolate a timed trajectory', 'A smoothed best estimate of trajectory combines satellite and inertial observations, often using measurements both before and after an instant. Confirm time tags, leap-second handling where applicable, coordinate units and interpolation rules. A lag can also introduce angular error when the platform turns.'),
    ],
    examples: [example('Place one synthetic ground return', 'In local east, north, up axes with a Wren Hollow benchmark as height zero, the trajectory reference is (100,200,80) m. Scanner and body axes align. A downward 79 m return gives (0,0,−79) m. The body lever arm is (1,0,−1) m, giving (1,0,−80) m. A +90° yaw turns that into (0,1,−80) m in map axes. Add the reference to get (100,201,0) m.')],
    questions: [
      question('In the worked setup, what map point would result with zero body yaw?', 'The rotated body offset remains (1,0,−80) m. Add the reference position to get (101,200,0) m.'),
      question('At 50 m/s, what along-track offset can a 4 ms time error cause under straight constant motion?', 'Multiply 50 m/s × 0.004 s = 0.20 m. Its sign depends on the direction of the time error.'),
    ],
    sources: [s.wehr, s.shan, s.noaa101],
  }),
  reading({
    id: 'statistics-for-error-budgets', title: 'Statistics for error budgets',
    summary: 'Connect bias, scatter, root-mean-square error and independent variance terms.',
    prerequisites: ['accuracy-precision-resolution'],
    intuition: 'Imagine repeated height checks split into an offset shared by all readings and a small noisy part that changes each time.',
    concepts: [
      concept('Separate offset from variation', 'The mean signed residual estimates bias. Subtract the mean from each residual and take the square root of the mean of the squared results to describe the population standard deviation. Root-mean-square error (RMSE) uses the original residuals. With the same population denominator, its square equals variance plus squared bias. A sample estimate of variance may use one fewer degree of freedom.'),
      concept('Add independent error variances', 'If independent zero-mean errors have standard deviations 3 cm and 4 cm, add their squares and take the square root to get 5 cm. This is root-sum-square. Shared errors can move together or cancel, requiring a covariance term. Keep a systematic offset as its own signed quantity.'),
      concept('State the distribution behind an interval', 'For a centred normal error, about 95% of values fall within 1.96 standard deviations of zero. A standard deviation is the unit of scatter. This 95% interval describes individual errors under a model. A confidence interval for an estimated mean is a different calculation.'),
    ],
    sources: [s.usgs, s.lbs],
  }),
  practice({
    id: 'boresight-and-strip-adjustment', title: 'Calibrate boresight and adjust strips',
    summary: 'Use opposite looks and independent targets to separate angular misalignment from a range offset.',
    prerequisites: ['direct-georeferencing', 'statistics-for-error-budgets'],
    intuition: 'Passes over the same flat road show one end of a cross-track profile above the other. That sign pattern points to a rotation error.',
    concepts: [
      concept('A small roll error tilts the strip', math`For a body roll error $\delta$ in radians with the sign convention of this lesson, the first-order height shift is $\Delta z\approx R\delta\sin\theta$. $\Delta z$ and slant range $R$ are in metres. Scan angle $\theta$ is signed from nadir, positive to one side. Opposite looks give opposite shifts on flat ground. A fixed timing or range offset tends to produce the same sign in height on both sides. Pitch can move returns along track and shows up on slopes or vertical features.`),
      concept('Collect observations that isolate parameters', 'Cross strips and reciprocal headings over flat and sloping areas give different views of a shared surface. Solve jointly for offsets and angles where the geometry makes them observable. Strip adjustment estimates remaining relative alignment corrections. Reserve independent survey targets to test absolute height after adjustment.'),
      concept('Review both overlap structure and its size', 'Compute vertical root-mean-square difference (RMSD) on agreed overlap surfaces. Plot residuals against scan angle, time and heading. A single average can hide systematic tilts, and a low overlap RMSD alone cannot test a height bias shared by every pass.'),
    ],
    examples: [example('Recognise a roll signature', 'At 1,000 m height above ground and ±20° look, slant range is 1,064.18 m. A +0.2 mrad roll gives 1,064.18 × 0.0002 × sin(20°) ≈ +0.073 m to one side and −0.073 m to the other. A nadir point has zero first-order height effect from the roll.')],
    lab: 'uncertainty', labOptions: { initialRoll: 0.2 },
    labPrompt: 'Move scan angle from +20° to −20°. Compare signed roll bias and the unsigned random vertical uncertainty.',
    questions: [
      question('What happens to the first-order roll height error at nadir on flat ground?', 'The sine of 0° is zero, so its first-order vertical component vanishes. A horizontal shift can remain.'),
      question('Overlap differences improve after adjustment. Which observations should establish absolute vertical accuracy?', 'Use surveyed check points that did not constrain the adjustment, in the same height reference as the lidar.'),
    ],
    sources: [s.wehr, s.baltsavias, s.usgs, s.lbs],
  }),
  practice({
    id: 'error-budgets-and-uncertainty', title: 'Build an error budget',
    summary: 'Propagate range and pointing scatter and compare the result with independent accuracy evidence.',
    prerequisites: ['boresight-and-strip-adjustment'],
    intuition: 'The mapping team needs to know whether lowering the aircraft or improving its attitude measurement would help the bank survey more.',
    concepts: [
      concept('Pointing error grows with distance', math`A small angular error rotates a beam tip by about $R\sigma_\theta$ metres, with $R$ in metres and angular standard deviation $\sigma_\theta$ in radians. At off-nadir angle $\theta$, its vertical component has magnitude $R\sigma_\theta|\sin\theta|$. Range scatter of standard deviation $\sigma_R$ metres contributes $\sigma_R|\cos\theta|$ vertically. At nadir the pointing term goes mainly across track.`),
      concept('Combine independent scatter along the chosen axis', math`For small independent errors in this flat-ground cross-track model, $\sigma_z=\sqrt{(\sigma_R\cos\theta)^2+(R\sigma_\theta\sin\theta)^2+\sigma_{\mathrm{GNSS},z}^2}$. The result $\sigma_z$ and vertical global navigation satellite system (GNSS) term $\sigma_{\mathrm{GNSS},z}$ are in metres. Swap sine and cosine for the cross-track components and add the relevant horizontal GNSS variance if known. Treat a fixed boresight error separately. For correlated inputs, use the full covariance and retain its cross terms.`),
      concept('Check the real product', 'A horizontal offset on a slope creates a height discrepancy when comparing at the wrong horizontal location. Under canopy, classification or interpolation errors can dominate. Compare the predicted scatter with independent checkpoints and overlap data. The U.S. Geological Survey quality-level guide uses measured vertical root-mean-square error (RMSE) against a reference. The model output provides a planning comparison.'),
    ],
    examples: [example('Budget one off-nadir point', math`For height 1,000 m and angle 20°, R ≈ 1,064.18 m. With $\sigma_R=0.02$ m, angular σ = 0.2 mrad and GNSS vertical σ = 0.03 m, the vertical terms are 0.0188, 0.0728 and 0.0300 m. Their squared sum is about 0.00655 m², giving 0.081 m. If the angle is zero, the result drops to √(0.02² + 0.03²) = 0.0361 m.`)],
    lab: 'uncertainty',
    labPrompt: 'Increase the altitude with angular scatter fixed and compare the vertical terms. Return the scan to nadir and observe which term drops to zero.',
    questions: [
      question('At 1,500 m slant range, how far does a 0.1 mrad angle error move the beam tip before projection?', '1,500 m × 0.0001 rad = 0.15 m, for a small angle.'),
      question('Can a model predicting 0.08 m vertical scatter establish a 0.10 m absolute accuracy requirement?', 'It suggests a feasible error budget. Independent check points are needed to measure absolute error including bias and unmodelled effects.'),
    ],
    sources: [s.baltsavias, s.usgs, s.lbs],
  }),
];
