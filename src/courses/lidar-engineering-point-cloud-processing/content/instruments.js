import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const scanners = [
  reading({
    id: 'how-scanners-sweep', title: 'How scanners sweep',
    summary: 'Follow the beam across the track and the platform along it.',
    intuition: 'Water a lawn while walking and you swing the hose from side to side. Your walk covers the length and the swing covers the width. An aircraft over Wren Hollow does the same with a beam of light. A fixed beam would measure only a thin line, so the scanner swings it sideways while the plane flies on.',
    figureAfter: 'Angle sweeps a strip across the ground',
    conceptFigures: { 'Motion gives the strip a second direction': 'lines-and-gaps' },
    concepts: [
      concept('Angle sweeps a strip across the ground', '**Nadir** is the direction straight down. The scan angle measures how far a beam points away from nadir. The field of view is the full angular span.\n\nOn flat ground, height and scan angle form a right triangle. The ground offset equals height times the tangent of the angle.'),
      concept('Motion gives the strip a second direction', 'The **swath** is the ground strip swept by a pass. Across-track spacing runs sideways, while along-track spacing runs in the flight direction.\n\nA scanner can cover the same swath with different gaps depending on how quickly the mirror and aircraft move.\n\nSpacing matters when the bank is narrower than a gap in the pattern.'),
    ],
    sources: [s.noaa101, s.wehr, s.baltsavias],
  }),
  practice({
    id: 'mechanical-and-solid-state-scanners', title: 'Scanner mechanisms',
    summary: 'Connect beam steering and detector layout to sampling patterns and coverage gaps.',
    intuition: 'A child colouring in a page can scribble to and fro, draw neat lines one way, or go round in loops. Each fills the page but leaves gaps in different places. Scanners differ in the same way. Two instruments at Wren Hollow send the same number of pulses, yet one leaves larger gaps at the edge of its strip because its beam swings to and fro.',
    figureAfter: 'Moving optics draw different paths',
    conceptFigures: { 'Small or solid-state steering changes the design trade-off': 'small-steering', 'Read geometry before trusting the point count': 'edge-gaps' },
    prerequisites: ['how-scanners-sweep'],
    concepts: [
      concept('Moving optics draw different paths', 'The way the beam is turned decides the pattern on the ground:\n- An **oscillating mirror** swings to and fro and draws a zigzag. It slows down to turn at each edge, so pulses can bunch up there.\n- A **rotating polygon** is a drum of mirrors. Each face draws one line, always in the same direction.\n- A **Palmer scanner** spins a tilted beam. It draws overlapping ellipses as the aircraft moves.\n- A **spinning multi-beam scanner** has several beams at fixed up-and-down angles. As it turns all the way round, they draw rings.'),
      concept('Small or solid-state steering changes the design trade-off', 'A micro-electromechanical system (MEMS) tilts a tiny, light mirror. Risley prisms are two wedges of glass that bend the beam as they turn. An optical phased array has many small emitters. Small delays between them make their light add up in one chosen direction.\n\nFlash lidar lights an area at once and receives ranges at multiple detector pixels. Its energy is shared among all the pixels, so each one gets less light. It can record a range image, a grid whose entries are distances.'),
      concept('Read geometry before trusting the point count', 'Uniform angular steps are wider in metres at larger distances.\n\nOscillating sweeps meet at one edge and leave a longer gap before the next pair. If the scanner moves while it builds up one picture, the picture comes out skewed.\n\nMatch the actual arrangement of samples to the smallest feature the job needs.'),
    ],
    examples: [example('Compare two scan rates', 'At 60 mirror cycles per second an oscillating mirror has 120 sweeps per second. An aircraft at 60 m/s advances 0.50 m per sweep. A polygon delivering 60 sweeps per second advances 1.00 m per sweep. These averages leave out edge timing and unusable portions of a scan.')],
    lab: 'footprint',
    labPrompt: 'For the swinging mirror, compare the gaps between rows in the two close-ups. At the edge two sweeps land almost on top of each other, so the gap is 1 m there and 0.5 m in the middle. Then choose the spinning polygon. Which scanner keeps the same gap everywhere? Last, choose the Palmer scanner. Where does it crowd its points?',
    labModelNote: 'The ground is flat, the speed is steady and every pulse returns. The density is an average over the whole strip, so the two squares can hold more or fewer pulses than it suggests. The mirror turns at a steady rate here. A real one slows at each edge and puts extra pulses there.',
    questions: [
      question('An oscillating mirror runs at 40 cycles/s. How many lines does it draw in one second?', 'Two sweeps per cycle give 80 lines/s.'),
      question('Why can a flash lidar have shorter useful range for the same emitted energy per frame?', 'It spreads the energy across many directions at once. Each detector pixel can receive fewer photons for a given target.'),
    ],
    sources: [s.shan, s.wehr, s.noaa101],
  }),
  practice({
    id: 'airborne-footprint-and-density', title: 'Plan swath, spacing and density',
    summary: 'Calculate mean pulse density and check footprint size and gaps before specifying an airborne survey.',
    intuition: 'A sower who scatters the same handful of seed over a wider strip gets the seeds farther apart. An aircraft has a fixed number of pulses to spend each second. Fly higher, faster or swing the beam wider, and the pulses are spread over more ground. The Wren Hollow flight must cover a wide valley and still place enough points on a low bank.',
    figureAfter: 'Find the strip width and beam patch',
    conceptFigures: { 'Divide pulses by area swept per second': 'pulses-per-area', 'Screen density and verify the other survey checks': 'density-classes' },
    prerequisites: ['mechanical-and-solid-state-scanners', 'light-on-the-way'],
    concepts: [
      concept('Find the strip width and beam patch', math`On flat ground, $W=2H\tan(\Theta/2)$, where $W$ is swath width in metres, $H$ is height above ground in metres and $\Theta$ is the full angle.

At scan angle $\theta$ from nadir, slant range is $R=H/\cos\theta$. A beam with full divergence $\gamma$ in radians makes an ellipse about $R\gamma$ metres along track by $R\gamma/\cos\theta$ metres across track.

This small-divergence approximation assumes flat ground.`),
      concept('Divide pulses by area swept per second', math`Single-pass mean density is $f_p/(Wv)$, with pulse repetition frequency $f_p$ in pulses per second and ground speed $v$ in metres per second.

The nominal spacing, a typical distance between pulses in metres, is one divided by the square root of the density.

For $f_s$ mirror cycles per second the zigzag sweeps twice per cycle, so mean along-track spacing is $v/(2f_s)$. Mean across-track spacing is swath width divided by pulses per sweep.

Overlap adds passes, while hidden ground and missed echoes take samples away.`),
      concept('Screen density and verify the other survey checks', 'The U.S. Geological Survey (USGS) Lidar Base Specification sorts surveys into quality levels (QL), with QL0 the most demanding. It lists at least 8 pulses per square metre for QL0 and QL1, 2 for QL2 and 0.5 for QL3. Count pulses rather than every return. QL1 and QL2 both allow at most 0.10 m vertical root-mean-square error (RMSE).\n\nDensity alone screens one requirement. Check its spatial distribution, relative agreement, absolute accuracy and product requirements before assigning a QL.'),
    ],
    examples: [example('Screen a Wren Hollow pass', 'At 1,200 m with ±20° scan, width is 2 × 1,200 × tan(20°) ≈ 873.5 m. At 400,000 pulses/s and 60 m/s, density is 400,000/(873.5 × 60) ≈ 7.63 pulses/m². That meets the QL2 density criterion. A 0.25 mrad beam is 0.30 m wide at nadir and about 0.319 × 0.340 m at 20°. Examine usable ground coverage over the bank separately.')],
    lab: 'footprint', labOptions: { initialPlatform: 'airborne' },
    labPrompt: 'Raise the flying height from 1200 m to 2400 m. The strip becomes twice as wide, the density halves and each patch of light doubles in width. Slow down to 40 m/s. Is that enough to bring the density back above 7 pulses per square metre? Then narrow the scan angle until it is.',
    labModelNote: 'The ground is flat, the speed is steady and every pulse returns. The scanner sends 400,000 pulses a second at every setting. Real scanners may need to slow down when they fly higher.',
    questions: [
      question('What is the swath at 500 m above flat ground with a full scan angle of 60°?', '2 × 500 m × tan(30°) ≈ 577 m.'),
      question('Two tiles measure 8.5 pulses/m² and 0.13 m non-vegetated vertical root-mean-square error (RMSE). Do those checks meet QL1?', 'The density meets its 8 pulses/m² threshold. The 0.13 m root-mean-square error exceeds the 0.10 m limit, so the checks do not establish QL1.'),
    ],
    sources: [s.baltsavias, s.usgs, s.lbs],
  }),
  practice({
    id: 'terrestrial-mobile-and-space', title: 'Tripods, vehicles, drones and satellites',
    summary: 'Choose a platform from its sampling geometry, access and trajectory needs.',
    intuition: 'To know a house well you might look at it from the street, from a drone and from a hill. Each view shows something that the others miss. A tripod can scan the face of a wall at Wren Hollow that an aircraft cannot see from above, while the aircraft covers the valley in an hour.',
    figureAfter: 'Tripod spacing grows away from the scanner',
    conceptFigures: { 'Mobile systems rely on the trajectory': 'one-sided-view', 'A satellite can profile along tracks': 'tracks-from-space' },
    prerequisites: ['airborne-footprint-and-density', 'phase-and-fmcw-ranging'],
    concepts: [
      concept('Tripod spacing grows away from the scanner', 'Terrestrial laser scanning (TLS) measures from a fixed station. With a small angular step in radians, spacing on a front-facing surface is approximately range times the angular step.\n\nParts hidden behind other things are called occlusions. Set up the tripod in several places to fill them in. Then line the scans up with each other, using the parts they share or survey targets.'),
      concept('Mobile systems rely on the trajectory', 'Road vehicles and uncrewed aircraft carry a moving sensor. Laser scanning from an uncrewed aircraft, or drone, (ULS) can fly low and slow, increasing sampling density over a small area.\n\nRoad-facing instruments view walls or poles from one side. Buildings can obstruct satellite positioning.\n\nThe **trajectory** is the record of where the sensor was and how it was tilted at each moment. Errors in it often matter as much as errors in range.'),
      concept('A satellite can profile along tracks', 'NASA’s Ice, Cloud, and land Elevation Satellite-2 (ICESat-2) uses green 532 nm light and counts photons along six ground tracks arranged in three pairs. The Global Ecosystem Dynamics Investigation (GEDI) uses 1064 nm full waveforms from the International Space Station. Its footprints, about 25 m wide, show how leaves and branches are spread between the ground and the treetops.\n\nBoth sample along tracks, leaving gaps between tracks.'),
    ],
    examples: [example('Pick stations for the wall', 'A 0.04° tripod angle step is 0.000698 rad. It gives about 0.014 m spacing at 20 m and 0.070 m at 100 m on front-facing stone. For a 3 cm spacing target, keep that beam within roughly 0.03/0.000698 = 43 m. Add a second station to see the back of the buttress.')],
    lab: 'footprint', labOptions: { initialPlatform: 'drone' },
    labPrompt: 'Compare the drone with the aircraft. Read the width of the strip in metres, the density and the size of the squares. Which one would you choose for a narrow ditch, and which for a whole county?',
    labModelNote: 'The ground is flat, the speed is steady and every pulse returns. The settings are examples of each kind of carrier, not a product’s.',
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
    intuition: '“The shop is ten steps to your left” is useful only if I know where you are standing and which way you face. A scanner also reports what it sees from its own point of view. The Wren Hollow aircraft rolls in the wind, so “straight down” for the scanner keeps changing. To put a point on the map we need to know where the scanner was and how it was turned.',
    figureAfter: 'A frame gives numbers a home',
    conceptFigures: { 'Measure how the equipment fits together': 'lever-and-boresight', 'Use the pose at the measurement time': 'right-moment' },
    concepts: [
      concept('A frame gives numbers a home', 'A coordinate frame fixes an origin and positive axes. The scanner frame starts at the ranging instrument. The body frame is attached to the aircraft and its inertial measurement unit (IMU).\n\nA navigation or map frame describes positions on or near Earth.\n\nA **rotation matrix** is a small table of numbers. It turns coordinates along one set of axes into coordinates along another.'),
      concept('Measure how the equipment fits together', 'The **lever arm** is the distance and direction from the point that the navigation unit tracks to the scanner. The **boresight** is the small fixed twist between the scanner’s axes and the aircraft’s axes.\n\nA navigation solution supplies the changing body attitude. Keep the lever arm’s origin and axes with its values.'),
      concept('Use the pose at the measurement time', 'A **pose** is a position together with an attitude, the way something is tilted and turned. A global navigation satellite system (GNSS) and inertial sensors can supply a series of poses along the flight.\n\nEach return needs the pose at its own instant. Work it out from the recorded poses before and after, using one shared clock. At 60 m/s even a 10 ms time error can assign a position about 0.6 m away along the track.'),
    ],
    sources: [s.noaa101, s.wehr, s.shan],
  }),
  practice({
    id: 'direct-georeferencing', title: 'Georeference a single return',
    relevance: 'Optional refresher · [Coordinate Systems · Coordinates and frames](#course/coordinate-systems-transformations/coordinates-and-frames).',
    summary: 'Rotate the beam into aircraft axes, add the lever arm and map the point at the pulse time.',
    intuition: 'To tell a friend where a dropped key lies, you might say: I am at the gate, I am facing north, and the key is three steps ahead and one to the right. Put these together and the key has a place on the map. One lidar return works the same way. We take the beam, turn it the way the aircraft was turned, and add where the aircraft was.',
    figureAfter: 'Add offsets in the axes where they are expressed',
    conceptFigures: { 'Write the beam as a vector': 'beam-as-vector', 'Interpolate a timed trajectory': 'between-poses' },
    prerequisites: ['from-range-to-map-coordinates'],
    concepts: [
      concept('Write the beam as a vector', 'A **vector** is an arrow with a length and a direction, written as one number for each axis. A unit vector has length 1. Multiply the range by the unit vector that points from the sensor to the target.\n\nFor a beam tilted 30° towards scanner +x from down, the scanner vector has x equal to range times sin(30°) and z equal to minus range times cos(30°).\n\nUse the axis convention declared for the instrument.'),
      concept('Add offsets in the axes where they are expressed', math`Use $\mathbf{x}_m=\mathbf{x}_{\mathrm{GNSS}}+\mathbf R_b^m(\mathbf R_s^b\mathbf r_s+\mathbf a_b)$. Read it from the inside out.

$\mathbf r_s$ is the arrow from the scanner to the return, in scanner axes. $\mathbf R_s^b$ rotates it into body axes, where $\mathbf a_b$ is the lever arm from trajectory reference to scanner. $\mathbf R_b^m$ rotates that sum into map axes. $\mathbf{x}_{\mathrm{GNSS}}$ is the trajectory reference position and $\mathbf{x}_m$ is the return position in map axes.

Vectors are in metres and rotation matrices are dimensionless. GNSS stands for global navigation satellite system. The position and attitude must refer to the same point that the lever arm is measured from.`),
      concept('Interpolate a timed trajectory', 'The trajectory is worked out after the flight from satellite and motion-sensor records. Each moment can then use measurements from both before and after it.\n\nCheck that every device used the same clock and the same units. GPS time, kept by the Global Positioning System, has run 18 seconds ahead of civil time since 2017. Civil time has had leap seconds added and GPS time has not. At 60 m/s, mixing the two would misplace a point by about 1 km.\n\nA lag can also introduce angular error when the platform turns.'),
    ],
    examples: [example('Place one synthetic ground return', 'In local east, north, up axes with a Wren Hollow benchmark as height zero, the trajectory reference is (100,200,80) m. Scanner and body axes align. A downward 79 m return gives (0,0,−79) m. The body lever arm is (1,0,−1) m, giving (1,0,−80) m. A +90° yaw turns that into (0,1,−80) m in map axes. Add the reference to get (100,201,0) m.')],
    lab: 'georeference',
    labPrompt: 'The aircraft rolls by 6°, but the software ignores it. How far off is the point? Turn on the measured roll and the error disappears. Then make the clock 20 ms late. In which direction does the point move now?',
    labModelNote: 'The ground is flat, the wings tilt but the nose stays level, and the scanner sits at the aircraft’s reference point. Real georeferencing also uses pitch, heading, the lever arm and the boresight.',
    questions: [
      question('In the worked setup, what map point would result with zero body yaw?', 'The rotated body offset remains (1,0,−80) m. Add the reference position to get (101,200,0) m.'),
      question('At 50 m/s, what along-track offset can a 4 ms time error cause under straight constant motion?', 'Multiply 50 m/s × 0.004 s = 0.20 m. Its sign depends on the direction of the time error.'),
    ],
    sources: [s.wehr, s.shan, s.noaa101],
  }),
  reading({
    id: 'statistics-for-error-budgets', title: 'Statistics for error budgets',
    summary: 'Connect bias, scatter, root-mean-square error and independent variance terms.',
    intuition: 'A watch that runs five minutes fast is easy to correct: take off five minutes. A watch that is sometimes fast and sometimes slow is harder to deal with. Height checks at Wren Hollow show both kinds of error at once, a steady offset shared by all the readings and a small scatter that changes each time.',
    figureAfter: 'Separate offset from variation',
    conceptFigures: { 'Add independent error variances': 'three-four-five', 'State the distribution behind an interval': 'ninety-five' },
    prerequisites: ['accuracy-precision-resolution'],
    concepts: [
      concept('Separate offset from variation', 'A residual is the measured value minus the reference. The average residual, with plus and minus signs kept, estimates the bias. To get the standard deviation, subtract the average from each residual, square the results, average them and take the square root. The **variance** is the same number before the square root is taken.\n\nRoot-mean-square error (RMSE) uses the original residuals. Its square equals the variance plus the bias squared.\n\nWith only a few readings, many people divide by one less than the number of readings when they average the squares.'),
      concept('Add independent error variances', 'Errors are **independent** when one tells you nothing about the other. If two independent errors, each averaging zero, have standard deviations 3 cm and 4 cm, add their squares and take the square root to get 5 cm. This is root-sum-square.\n\nShared errors can move together or cancel, so they need an extra term, called covariance, which measures how much they move together. Keep a systematic offset as its own signed quantity.'),
      concept('State the distribution behind an interval', 'A normal error follows a bell-shaped curve. If that curve is centred on zero, about 95% of values fall within 1.96 standard deviations of zero. A standard deviation is the unit of scatter. This 95% interval describes individual errors under a model.\n\nA confidence interval for an estimated mean is a different calculation.'),
    ],
    sources: [s.usgs, s.lbs],
  }),
  practice({
    id: 'boresight-and-strip-adjustment', title: 'Calibrate boresight and adjust strips',
    summary: 'Use opposite looks and independent targets to separate angular misalignment from a range offset.',
    intuition: 'Hang a picture slightly crooked and one corner is too high while the other is too low. A scanner fixed slightly crooked in its aircraft does this to a whole strip of ground. Passes over the same flat Wren Hollow road show one end too high and the other too low. That pattern points to a small twist, not to a wrong range.',
    figureAfter: 'A small roll error tilts the strip',
    conceptFigures: { 'Collect observations that isolate parameters': 'crossing-passes', 'Review both overlap structure and its size': 'residual-patterns' },
    prerequisites: ['direct-georeferencing', 'statistics-for-error-budgets'],
    concepts: [
      concept('A small roll error tilts the strip', math`Roll is a tilt to the left or right. For a small roll error $\delta$ in radians, the height shift is about $\Delta z\approx R\delta\sin\theta$. $\Delta z$ and slant range $R$ are in metres. Scan angle $\theta$ is signed from nadir, positive to one side.

Opposite looks give opposite shifts on flat ground. A fixed timing or range offset tends to produce the same sign in height on both sides.

Pitch, a tilt of the nose up or down, moves returns along the track. It shows up on slopes and walls.`),
      concept('Collect observations that isolate parameters', 'Fly strips that cross each other, and fly the same line in both directions, over both flat and sloping ground. Each pass then sees one shared surface in a different way. Together they give enough evidence to work out the offsets and angles at once.\n\nStrip adjustment estimates remaining relative alignment corrections. Reserve independent survey targets to test absolute height after adjustment.'),
      concept('Review both overlap structure and its size', 'Compute the vertical root-mean-square difference (RMSD), the typical height gap between two strips, where they overlap.\n\nPlot residuals against scan angle, time and heading. A single average can hide a tilt, because high and low sides cancel. And a low overlap RMSD alone cannot test a height bias shared by every pass.'),
    ],
    examples: [example('Recognise a roll signature', 'At 1,000 m height above ground and ±20° look, slant range is 1,064.18 m. A +0.2 mrad roll gives 1,064.18 × 0.0002 × sin(20°) ≈ +0.073 m to one side and −0.073 m to the other. A nadir point has zero first-order height effect from the roll.')],
    lab: 'uncertainty', labOptions: { initialRoll: 0.2 },
    labPrompt: 'Drag the scan angle from +20° to −20°. The shift from the roll error changes sign, but the scatter stays the same size. Then set the roll error to 0. Which of the two has gone, and which would remain after a perfect calibration?',
    labModelNote: 'The formulas hold for small errors over flat ground. Pitch, heading and scale errors are left out.',
    questions: [
      question('What happens to the first-order roll height error at nadir on flat ground?', 'The sine of 0° is zero, so its first-order vertical component vanishes. A horizontal shift can remain.'),
      question('Overlap differences improve after adjustment. Which observations should establish absolute vertical accuracy?', 'Use surveyed check points that did not constrain the adjustment, in the same height reference as the lidar.'),
    ],
    sources: [s.wehr, s.baltsavias, s.usgs, s.lbs],
  }),
  practice({
    id: 'error-budgets-and-uncertainty', title: 'Build an error budget',
    summary: 'Propagate range and pointing scatter and compare the result with independent accuracy evidence.',
    intuition: 'When money is short, it pays to look at the largest bill first. Trimming a small one hardly helps. An error budget lists what each part of the system adds to the final height error, so that effort goes to the largest item. The Wren Hollow team wants to know which would help more: flying lower or measuring the aircraft’s tilt better.',
    figureAfter: 'Combine independent scatter along the chosen axis',
    conceptFigures: { 'Pointing error grows with distance': 'longer-stick', 'Check the real product': 'sideways-on-a-slope' },
    prerequisites: ['boresight-and-strip-adjustment'],
    concepts: [
      concept('Pointing error grows with distance', math`A small angular error rotates a beam tip by about $R\sigma_\theta$ metres, with $R$ in metres and angular standard deviation $\sigma_\theta$ in radians. At off-nadir angle $\theta$, its vertical component has magnitude $R\sigma_\theta|\sin\theta|$.

Range scatter of standard deviation $\sigma_R$ metres contributes $\sigma_R|\cos\theta|$ vertically.

At nadir the pointing term goes mainly across track.`),
      concept('Combine independent scatter along the chosen axis', math`For small independent errors on flat ground, square each part, add the squares and take the square root: $\sigma_z=\sqrt{(\sigma_R\cos\theta)^2+(R\sigma_\theta\sin\theta)^2+\sigma_{\mathrm{GNSS},z}^2}$. The result $\sigma_z$ and vertical global navigation satellite system (GNSS) term $\sigma_{\mathrm{GNSS},z}$ are in metres.

For the sideways error, swap sine and cosine and use the horizontal GNSS error if it is known. Treat a fixed boresight error separately.

If two errors tend to move together, this simple sum is not enough and their covariance has to be added.`),
      concept('Check the real product', 'A horizontal offset on a slope creates a height discrepancy when comparing at the wrong horizontal location.\n\nUnder canopy, classification or interpolation errors can dominate. Compare the predicted scatter with independent checkpoints and overlap data.\n\nThe U.S. Geological Survey quality-level guide uses measured vertical root-mean-square error (RMSE) against a reference. The model output provides a planning comparison.'),
    ],
    examples: [example('Budget one off-nadir point', math`For height 1,000 m and angle 20°, R ≈ 1,064.18 m. With $\sigma_R=0.02$ m, angular σ = 0.2 mrad and GNSS vertical σ = 0.03 m, the vertical terms are 0.0188, 0.0728 and 0.0300 m. Their squared sum is about 0.00655 m², giving 0.081 m. If the angle is zero, the result drops to √(0.02² + 0.03²) = 0.0361 m.`)],
    lab: 'uncertainty',
    labPrompt: 'At 1000 m and 20°, pointing is the largest part. Raise the height to 2000 m and see which bar grows. Then set the scan angle to 0°. The pointing bar drops to nothing. Why?',
    labModelNote: 'The formulas hold for small, independent errors over flat ground. On a slope, sideways errors add to the height error as well.',
    questions: [
      question('At 1,500 m slant range, how far does a 0.1 mrad angle error move the beam tip before projection?', '1,500 m × 0.0001 rad = 0.15 m, for a small angle.'),
      question('Can a model predicting 0.08 m vertical scatter establish a 0.10 m absolute accuracy requirement?', 'It suggests a feasible error budget. Independent check points are needed to measure absolute error including bias and unmodelled effects.'),
    ],
    sources: [s.baltsavias, s.usgs, s.lbs],
  }),
];
