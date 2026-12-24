import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const ranging = [
  reading({
    id: 'what-lidar-measures',
    title: 'What a lidar measures',
    summary: 'Follow the measurements that locate a ground return under a forest canopy.',
    intuition: 'Shout across a valley and time the echo, and you know how far away the far side is. Lidar does this with flashes of light, hundreds of thousands of times a second. In this course a survey team uses it in Wren Hollow, an invented wooded valley, to trace a low earth bank hidden under the trees. A photograph would show mostly leaves, but some thin beams of light slip through the gaps and reach the ground.',
    figureAfter: 'Direction and position tell us where',
    conceptFigures: { 'Time tells us distance': 'out-and-back', 'A point cloud contains observations': 'leaves-and-gaps' },
    concepts: [
      concept('Time tells us distance', 'Lidar is short for light detection and ranging. It uses light to measure distance. A pulsed instrument sends a brief flash and listens for reflected light. A **return** is an echo that the instrument detects.\n\nThe **range** is the one-way distance along the beam. The light travels out and back, so half the path length gives the range.\n\nIn air the speed is close to 300 million metres per second, or about 0.30 m per nanosecond. A nanosecond is one billionth of a second.'),
      concept('Direction and position tell us where', 'A scanner records where the beam pointed. An aircraft also records its position with a global navigation satellite system (GNSS), such as GPS. Its **attitude** is the way it is tilted and turned. An inertial measurement unit (IMU), a box of motion sensors, helps to measure that.\n\nThe survey combines range, direction, position and attitude at the time of each pulse to locate its returns.'),
      concept('A point cloud contains observations', 'The survey stores many located returns as a **point cloud**. Each point can carry extra information, such as echo strength and time.\n\nThe canopy is the layer of leaves and branches. A canopy return samples part of a patch lit by the beam. The beam can miss the ground entirely, and an empty patch of ground points tells us to check coverage.'),
    ],
    sources: [s.noaa, s.noaa101],
  }),
  practice({
    id: 'pulsed-time-of-flight',
    title: 'Time a pulse there and back',
    summary: 'Convert a round-trip delay to range and check when echoes can be assigned to the wrong pulse.',
    intuition: 'Count the seconds between lightning and thunder and you can work out how far off the storm is. A pulsed lidar does the same with its own flash and its own echo, but light is so quick that the clock has to count in billionths of a second. At Wren Hollow, a test target stands across a clearing. The team wants one tick of the clock to be worth no more than 5 cm of range.',
    figureAfter: 'Divide the light path by two',
    conceptFigures: { 'Translate a clock step into a distance step': 'clock-step', 'A later pulse can be sent before the first echo arrives': 'wrong-pulse' },
    prerequisites: ['what-lidar-measures'],
    concepts: [
      concept('Divide the light path by two', math`A receiver times the echo against the emitted pulse. Use $R=c\Delta t/2$, where $R$ is slant range, the straight-line distance along the beam, in metres, $c=299\,792\,458$ m/s is the vacuum speed of light and $\Delta t$ is round-trip time in seconds. A microsecond is $10^{-6}$ s.

We approximate air by vacuum here. For precision work, document the propagation speed and remove fixed electronic delay using a known target.`),
      concept('Translate a clock step into a distance step', math`A 5 cm step needs a delay increment of $2(0.05\,\mathrm m)/c=0.334$ ns. This is the size of a **range bin**, the smallest step in range that the clock can report.

A returning pulse can broaden or shift, so an instrument can report in small steps and still be wrong by far more. A steady timing error of this kind is called a **bias**.`),
      concept('A later pulse can be sent before the first echo arrives', math`Pulse repetition frequency (PRF) is the number of pulses sent per second. If all pulses look alike, the receiver matches each echo with the latest pulse sent. This is right only out to $R_{\max}=c/(2f_p)$, where $R_{\max}$ is the ambiguity interval in metres and $f_p$ is PRF in hertz, or pulses per second.

A target farther away than that is reported too close, by a whole number of intervals. We say that its range has folded.

Survey systems can distinguish pulses by using timing patterns or by knowing roughly what range to expect. A higher PRF can give more samples while making that assignment harder.`),
    ],
    examples: [example('Convert the clearing echo', 'A 4.00 μs delay gives 299,792,458 m/s × 0.00000400 s ÷ 2 = 599.585 m. At 400 kHz the period is 2.5 μs and the interval is 374.741 m. A receiver using only delay within the current period would see 1.5 μs and report 224.844 m.')],
    lab: 'ranging',
    labPrompt: 'The wall is 600 m away. Drag the round trip from 0% to 100% and follow flash 1 out and back. Then raise the rate to 400 kHz. Flash 2 now leaves before the first echo is back. What distance does the scanner report, and why?',
    labModelNote: 'The lab ignores the slight slowing of light in air and lets only one flash reach the wall at full strength. Real scanners can recover the right flash by changing the gaps between flashes or by comparing nearby points.',
    questions: [
      question('A reflector returns a pulse after 200 ns. What is its approximate range in air?', 'Light travels about 0.30 m per ns. The full path is 60 m, so the one-way range is 30 m.'),
      question('At 300 kHz, can a simple periodic instrument assign a 700 m echo using its within-period time alone?', 'The interval is about 300 million ÷ (2 × 300,000) = 500 m. A 700 m echo folds to about 200 m, so it needs other information.'),
    ],
    sources: [s.noaa101, s.wehr, s.baltsavias],
  }),
  practice({
    id: 'phase-and-fmcw-ranging',
    relevance: 'Optional refresher · [Radar · IQ, phasors and spectra](#course/radar/iq-phasors-spectra).',
    title: 'Range from phase and from frequency',
    summary: 'Resolve phase wraps with a coarse distance and estimate range from a swept optical frequency.',
    intuition: 'The minute hand of a clock tells you the minutes very well but not which hour it is. You need the hour hand for that. A phase scanner has the same problem: it measures a small part of a cycle finely, and a rougher second reading tells it how many whole cycles to add. At Wren Hollow, a tripod scanner uses this to measure a wall about 50 m away.',
    figureAfter: 'A phase reading gives a fraction of a cycle',
    conceptFigures: { 'Choose the wrap with a second scale': 'two-rulers', 'A swept laser turns delay into a beat': 'sweep-beat' },
    prerequisites: ['pulsed-time-of-flight'],
    concepts: [
      concept('A phase reading gives a fraction of a cycle', math`Phase says where a repeating signal lies within one cycle. A half cycle is 180° or $\pi$ radians.

If the outgoing beam brightness repeats at $f_m$ hertz, the returning pattern lags. Convert the fractional lag to range as $R=c\varphi/(4\pi f_m)$, where $\varphi$ is the measured lag in radians and $R$ is in metres. The measured phase repeats after $2\pi$ radians, so the range is known only within an interval of $c/(2f_m)$ metres. Going past the end and starting again is called a **wrap**.

A 1° lag error at 30 MHz corresponds to about 14 mm of range error within the chosen wrap.`),
      concept('Choose the wrap with a second scale', 'The **modulation frequency** is how often the brightness repeats each second. A low one gives a long distance interval but a coarse range reading. A high modulation frequency gives a shorter interval with a finer readout for the same phase error.\n\nAdd whole fine intervals to the fine reading until it is as close as possible to the coarse one. A coarse error larger than half the fine interval can select the wrong wrap.'),
      concept('A swept laser turns delay into a beat', math`Frequency-modulated continuous-wave (FMCW) lidar changes the frequency of the light itself smoothly over time. This is called a sweep.

Mix a delayed echo with the current outgoing wave. Their difference frequency, called a beat, is $f_b=2RS/c$ for a stationary target and a linear sweep. The beat $f_b$ is in hertz, $R$ in metres and the sweep slope $S$ in hertz per second.

A sweep spanning bandwidth $B$ hertz can at best separate two targets about $c/(2B)$ metres apart.

A target moving towards or away from the scanner also shifts the frequency. This is the Doppler effect. Sweeping up and then down helps to tell range from motion.`),
    ],
    examples: [example('Unwrap the wall and compare a sweep', 'At 30 MHz the fine interval is about 5.00 m. A 108° lag gives 108/360 × 5.00 = 1.50 m. A coarse estimate of 51 m selects 10 intervals, giving 51.50 m. A separate stationary linear sweep of 1 GHz over 1 ms has slope 10¹² Hz/s, so a 51.50 m wall gives about 344 kHz beat and 0.150 m ideal range separation.')],
    lab: 'ranging', labOptions: { initialMode: 'phase', initialRange: 51.5 },
    labPrompt: 'Raise the fine wave from 30 to 100 MHz. The rings move closer together, and each reading becomes finer. Then raise the phase noise to 1.5°. Watch some readings jump to the wrong ring. Switch the method to the frequency sweep and widen the sweep until two surfaces 0.5 m apart show two peaks.',
    labModelNote: 'The slow wave is fixed at 1 MHz and both waves get the same phase noise. In the sweep, the delay is drawn hundreds of times too long, the two surfaces are equally strong, and the laser’s own frequency noise is left out.',
    questions: [
      question('A fine phase reading represents 2 m within a 5 m interval. A coarse estimate gives 18 m. Which fine candidate is nearest?', 'The candidates around 18 m are 17 m and 22 m. Their gaps are 1 m and 4 m, so pick 17 m.'),
      question('A stationary scene is swept over 2 GHz instead of 1 GHz. What happens to ideal FMCW range separation?', 'Divide light speed by twice the bandwidth. Doubling bandwidth halves the separation to about 0.075 m.'),
    ],
    sources: [s.wehr, s.shan],
  }),
  practice({
    id: 'light-on-the-way',
    relevance: 'Optional refresher · [EO/IR · Radiometric quantities](#course/electro-optical-infrared-engineering/radiometric-quantities).',
    title: 'Beam, reflection and atmosphere',
    summary: 'Predict how footprint, reflectance and atmospheric loss affect a lidar echo.',
    intuition: 'Shine a torch at a wall and walk backwards. The bright spot grows and becomes dimmer, and in fog it dims faster still. A white wall also looks brighter than a dark one. A lidar beam behaves in the same way. That is why echoes near the edge of a pass over Wren Hollow, where the beam travels farther, come back weaker than those from straight below.',
    figureAfter: 'A beam lights a patch',
    conceptFigures: { 'Surfaces send light back differently': 'three-surfaces', 'The path takes power away twice': 'power-with-range' },
    prerequisites: ['pulsed-time-of-flight'],
    concepts: [
      concept('A beam lights a patch', math`Beam divergence $\gamma$ is the full angle at which the beam spreads, in radians. The footprint is the area lit on the target. For small angles and a surface perpendicular to the beam, its diameter $D_f$ in metres is about $R\gamma$, where range $R$ is in metres. One milliradian is 0.001 rad.

A sloping surface stretches the patch along the tilt direction.`),
      concept('Surfaces send light back differently', 'Optical power is light energy per second, in watts. Reflectance is the fraction of the arriving light that a surface sends back.\n\nSurfaces differ in where they send it:\n- A **diffuse** surface, such as dry stone, scatters light widely. The ideal case is called Lambertian. Its echo weakens with the cosine of the angle between the beam and the surface normal, the line at right angles to the surface.\n- A **specular** surface, such as still water, sends light mainly in one mirror direction.\n- A **retroreflector**, such as a road sign, sends light back towards its source.\n\nLidar colours are named by their wavelength in nanometres (nm), or billionths of a metre.\n\nNear-infrared 905, 1064 and 1550 nm systems, all invisible to the eye, need different detectors and see different amounts of sunlight. Green 532 nm light can travel through clear water.\n\nEye-safety classification depends on the complete instrument and operating conditions.'),
      concept('The path takes power away twice', math`Haze, dust and rain absorb and scatter some of the light. The fraction that survives one trip is $e^{-\alpha R}$, called the Beer–Lambert law. The extinction coefficient $\alpha$, in inverse metres, says how quickly the air takes light away, and $R$ is range in metres.

Take a diffuse surface that fills the whole footprint and faces the beam, with the laser and receiver side by side. A simple model of the echo is $P_r=P_t\eta\rho A_r e^{-2\alpha R}/(\pi R^2)$. $P_t$ and $P_r$ are peak powers in watts, $\eta$ is optical efficiency, $\rho$ is diffuse reflectance and $A_r$ is receiving aperture area in square metres.

Small targets that intercept only part of the beam and non-diffuse surfaces need other models.`),
    ],
    examples: [example('Compare two edge distances', 'A 0.5 mrad beam lights a 0.25 m diameter patch at 500 m and a 0.50 m patch at 1,000 m. The extended-target range factor at 1,000 m is (500/1,000)² = 0.25 of its first value. With extinction 0.2 per km the extra 1 km of round-trip path adds a factor exp(−0.2) ≈ 0.819. The farther echo has about 20% of the power.')],
    lab: 'signal',
    labPrompt: 'Move the wall from 500 m to 1000 m. The echo falls to about a fifth. Put it back to 500 m, then raise the haze to 1.0 per km. The echo falls to less than half. After which of these two changes does the receiver still count nearly every echo?',
    labModelNote: 'The surface is matt, fills the whole patch of light and faces the beam. The light leaves with 30 W at its peak and is caught by an 8 cm lens. These are teaching values, not a product’s.',
    questions: [
      question('What footprint diameter does a 0.4 mrad beam produce at 750 m on a perpendicular surface?', 'Convert to 0.0004 rad and multiply by 750 m to get 0.30 m.'),
      question('At a fixed range in this extended-target model, what happens if aperture diameter doubles?', 'Aperture area grows with diameter squared. The echo power increases by a factor of four if the other factors stay fixed.'),
    ],
    sources: [s.noaa, s.baltsavias, s.waveform],
  }),
  practice({
    id: 'receivers-and-detection',
    title: 'Detect a faint echo',
    summary: 'Choose a threshold and explain how receiver noise and saturation shape detected ranges.',
    intuition: 'Listening for a quiet knock at the door in a noisy room, you must decide how loud a sound has to be before you get up. Set the bar low and you answer noises that were nothing. Set it high and you miss the knock. A lidar receiver makes this choice for every echo. A road survey at Wren Hollow needs the faint echoes from dark wet asphalt in bright sunlight.',
    figureAfter: 'Choose a threshold with both errors in view',
    conceptFigures: { 'Convert photons into an electrical signal': 'three-detectors', 'Timing depends on the shape of the echo': 'range-walk' },
    prerequisites: ['light-on-the-way'],
    concepts: [
      concept('Convert photons into an electrical signal', 'Light arrives in tiny packets called photons. A detector turns them into an electrical signal:\n- A positive–intrinsic–negative (PIN) photodiode gives a small current when it absorbs photons.\n- An avalanche photodiode (APD) multiplies that charge inside the device.\n- A single-photon avalanche diode (SPAD) gives one full-size pulse for a single photon, then needs time to recover.\n\nEven steady light does not deliver exactly the same number of photons each time. This is called shot noise. Sunlight adds background photons, and the detector and electronics add noise even in darkness.'),
      concept('Choose a threshold with both errors in view', 'A detector can mark an echo when a sample crosses a threshold above background.\n\nA high threshold reduces **false alarms**, which are noise mistaken for an echo, but also misses weak returns.\n\nNoise readings often follow a bell-shaped, or Gaussian, curve. The standard deviation, written σ, says how wide that curve is. With this noise, a threshold three standard deviations above the average lets in about 0.135% of samples that hold only noise.\n\nThe chance of a false alarm across many independent samples is larger than the chance for one sample.'),
      concept('Timing depends on the shape of the echo', 'A strong pulse crosses a fixed threshold earlier on its rising edge than a weak pulse with the same arrival time. That shift in estimated time is range walk.\n\nConstant-fraction timing uses the crossing at a fixed fraction of pulse height to reduce the effect when shapes are similar.\n\nDynamic range is the span of signal levels that can be measured. Saturation cuts off the tops of the largest echoes, which can spoil peak height and timing.'),
    ],
    examples: [example('Test the weak surface', 'With noise standard deviation 2 nW, a 3σ threshold is 6 nW above the mean. An 8 nW mean echo sits 2 nW, or one standard deviation, above it. In the lab’s single Gaussian sample model, about 84% of those echo samples exceed the threshold. Raising the threshold to 8 nW leaves about half.')],
    lab: 'signal', labOptions: { initialRange: 800 },
    labPrompt: 'The echo from 800 m is only a little above the threshold. Raise the threshold from 3 to 5 noise spreads. False alarms almost vanish, and so do most echoes. Then put it back and lower the reflected light to 10%, as for wet asphalt.',
    labModelNote: 'Each reading is a single sample with bell-shaped noise of 2 nW. Real receivers combine many samples, and the noise of a strong echo is larger.',
    questions: [
      question('Noise has standard deviation 1.5 nW. What amplitude threshold is four standard deviations above its mean?', '4 × 1.5 nW = 6 nW above the mean.'),
      question('The same plate returns a weaker pulse without moving. Why might its fixed-threshold range increase?', 'The weaker rising edge crosses the threshold later. A larger measured delay maps to larger estimated range.'),
    ],
    sources: [s.noaa101, s.shan, s.waveform],
  }),
];

export const returns = [
  reading({
    id: 'from-echo-to-returns',
    title: 'From one echo to several returns',
    summary: 'Read a forest echo as a mixture of reflections within one beam footprint.',
    intuition: 'Drop a handful of gravel through a tree and you hear it rattle on the leaves, then on the branches, then on the ground. One lidar pulse in a wood does something similar. A single Wren Hollow pulse touches leaves, lower branches and a patch of soil, and enough light comes back from each layer to leave its own bump in the record.',
    figureAfter: 'The waveform keeps time and strength',
    conceptFigures: { 'Returns summarise the trace': 'trace-or-list', 'Describe the evidence before judging the survey': 'three-questions' },
    concepts: [
      concept('The waveform keeps time and strength', 'A **waveform** is the recorded echo strength as it changes with time. Nearer vegetation can make an early bump and the ground a later one.\n\nGaps between leaves let some light reach lower layers. A dense canopy can block the beam, leaving no ground echo.'),
      concept('Returns summarise the trace', 'A discrete-return instrument stores only the echoes it picks out, as a range and a few other values for each.\n\nThe first detected return may be a leaf. The last can still be vegetation if no ground echo is strong enough.\n\nA full-waveform instrument stores samples of the trace so it can be interpreted again.'),
      concept('Describe the evidence before judging the survey', 'The width of an echo affects whether nearby layers can be told apart.\n\nRepeated observations tell us how much readings scatter. Survey control, a set of points measured carefully by another method, gives us a separate reference for judging whether mapped heights are close to their true values.'),
    ],
    sources: [s.noaa101, s.waveform],
  }),
  practice({
    id: 'multiple-and-full-waveform-returns',
    title: 'Split a waveform into returns',
    summary: 'Read peaks, pulse width and receiver recovery before assigning return numbers.',
    intuition: 'Clap once in a hall and you hear separate echoes from the near and far walls. Clap in a small room and they blur into one. Echoes of light blur too when two layers are close together or the pulse is long. A low shrub in Wren Hollow stands only just above the earth bank, so a wide pulse can turn the two echoes into one.',
    figureAfter: 'Each layer contributes a shifted pulse shape',
    conceptFigures: { 'Pulse width sets a useful separation scale': 'merge-or-split', 'Keep the pulse identity with its returns': 'three-from-one' },
    prerequisites: ['from-echo-to-returns', 'pulsed-time-of-flight'],
    concepts: [
      concept('Each layer contributes a shifted pulse shape', 'A simple waveform model adds a copy of the outgoing pulse for each reflective layer. Depth sets how late the copy is. The layer’s reflectance and area set its height, or amplitude. Adding shifted copies in this way is called convolution.\n\n**Gaussian decomposition** works backwards. It fits smooth bell-shaped bumps to the trace and reports their centre time, width and amplitude.\n\nA broad echo can come from a sloping or rough target as well as from a broad pulse.'),
      concept('Pulse width sets a useful separation scale', math`Two layers can be told apart only when they are far enough apart, roughly $\Delta R\gtrsim c\tau/2$. The sign ≳ means “about this much or more”. $\Delta R$ is the distance between layers along the beam in metres, $\tau$ is pulse width at half the peak height in seconds, and $c$ is light speed in metres per second.

With weak echoes, unequal amplitudes or receiver dead time, two peaks can remain unresolved even above that scale. Dead time is the interval during which a detector cannot register a second response.`),
      concept('Keep the pulse identity with its returns', 'Return number gives a detection’s order in one pulse. Number of returns gives that pulse’s recorded total. A three-return pulse provides three points and counts as one pulse when working out pulse density, the number of pulses per square metre.\n\nReturn order can help select ground candidates, alongside height and nearby samples.'),
    ],
    examples: [example('Compare shrub and ground echoes', 'A 4 ns pulse gives a separation scale of 0.30 m/ns × 4 ns ÷ 2 = 0.60 m. For a shrub 0.45 m above ground in a vertical beam, the echoes are only 3 ns apart. A peak finder can see one broad bump. A 1.20 m separation gives 8 ns, which has more room for two peaks if receiver recovery allows it.')],
    lab: 'returns',
    labPrompt: 'Lower the undergrowth from 4 m towards the ground. At what height do its bump and the ground’s become one? Put it back at 4 m and lengthen the rest after a return to 40 ns. Now the ground is missed. Which layers would the point cloud show?',
    labModelNote: 'Three thin layers with fixed strengths stand in for the tree. Real leaves spread each bump, and less light is left for each lower layer.',
    questions: [
      question('What is the ideal separation scale for a 7 ns pulse?', '0.30 m/ns × 7 ns ÷ 2 ≈ 1.05 m along the beam.'),
      question('Ten transmitted pulses give three recorded returns each. How many pulses do these observations represent?', 'Ten pulses produced thirty returns. Count each pulse once for pulse density.'),
    ],
    sources: [s.waveform, s.las],
  }),
  practice({
    id: 'accuracy-precision-resolution',
    relevance: 'Optional refresher · [Probability & Statistics · Variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty).',
    title: 'Accuracy, precision and resolution',
    summary: 'Use repeat observations and independent reference heights to separate bias, scatter and sample spacing.',
    intuition: 'A bathroom scale that always reads 2 kg too much will give you the same wrong answer every morning. It is steady, but it is not right. Lidar heights can do the same. Several passes over a surveyed pad at Wren Hollow agree closely with each other, yet their average can still sit above the true height.',
    figureAfter: 'Compare repeated readings with a reference',
    conceptFigures: { 'Name what has to be resolved': 'resolve-what', 'Report the comparison used in each statistic': 'overlap-and-check' },
    prerequisites: ['multiple-and-full-waveform-returns'],
    concepts: [
      concept('Compare repeated readings with a reference', '**Accuracy** is how closely readings agree with a trusted reference. **Precision** is how closely repeated readings agree with each other.\n\nA **residual** is the measured value minus the reference value. Three numbers sum up a set of residuals:\n- The **bias** is their average, keeping the plus and minus signs. It is a shift shared by all readings.\n- The **standard deviation** describes how far readings scatter around their own average.\n- The **root-mean-square error (RMSE)** squares each residual, averages the squares and takes the square root. It includes both bias and scatter.\n\nSquaring makes large errors count more and stops plus and minus errors from cancelling out.'),
      concept('Name what has to be resolved', 'Range resolution is the ability to separate targets along the same beam. Range bin width is the spacing between possible digital range values. Point spacing is the separation between neighbouring sample locations.\n\nRepeated readings of one surface can scatter by less than the distance needed to distinguish two echoes.'),
      concept('Report the comparison used in each statistic', 'The U.S. Geological Survey (USGS) Lidar Base Specification reports relative vertical agreement as root-mean-square difference (RMSD) on smooth surfaces and where swaths, the strips covered by each pass, overlap.\n\nAbsolute vertical RMSE compares the heights with independent check points on the ground. Two strips can agree and share a common height bias. For quality level (QL) 2, the listed limits are 0.06 m smooth-surface RMSD, 0.08 m swath overlap RMSD and 0.10 m absolute vertical RMSE for the applicable check.'),
    ],
    examples: [example('Find a precise but biased survey', 'Residuals of +0.08, +0.10 and +0.12 m give a bias of +0.10 m. The population scatter is √[(0.02² + 0² + 0.02²)/3] = 0.016 m. RMSE against the reference is √[(0.08² + 0.10² + 0.12²)/3] = 0.101 m. The scatter is small while the absolute error is near 0.10 m.')],
    lab: 'repeats',
    labPrompt: 'Set the random timing error to 0. All 40 readings agree, and all are 3 cm wrong. Then set the clock offset to 0 and raise the random error to 240 ps. The average is nearly right, but the readings scatter. Which of these faults would averaging cure?',
    labModelNote: 'The noise is bell-shaped and each reading is independent. The same 40 random numbers are used at every setting, so that changes come only from the sliders. An offset of 200 ps is about 3 cm of range.',
    questions: [
      question('Residuals are +0.04 m and −0.04 m. What are the mean error and RMSE?', 'Mean error is 0 m. Both squared errors are 0.0016 m², giving RMSE 0.04 m.'),
      question('Two overlapping strips agree to within 0.02 m but both are 0.20 m high at check points. Which error does overlap expose?', 'Overlap measures relative strip disagreement. Independent check points expose the shared absolute bias.'),
    ],
    sources: [s.usgs, s.lbs, s.baltsavias],
  }),
  practice({
    id: 'intensity-and-radiometric-calibration',
    title: 'Make intensity comparable',
    summary: 'Correct a simplified range effect and name what remains before interpreting recorded intensity.',
    intuition: 'The same white shirt looks bright in the noon sun and grey at dusk. The shirt did not change, only the light. In the same way, one Wren Hollow stone gives a weaker reading in a more distant strip. The recorded echo strength, called intensity, depends on how the measurement was made as well as on the stone.',
    figureAfter: 'Undo one geometric effect at a time',
    conceptFigures: { 'Start with comparable acquisition settings': 'angle-matters', 'Check with stable targets': 'match-on-panel' },
    prerequisites: ['light-on-the-way', 'accuracy-precision-resolution'],
    concepts: [
      concept('Start with comparable acquisition settings', 'Many things besides the surface can change intensity. Among them are the range, the tilt of the surface, haze in the air, and gain, which is how much the receiver amplifies the signal. The **incidence angle** is the angle between the beam and a line at right angles to the surface. It is zero when the surface faces the beam. A dry diffuse panel, a wet leaf and a smooth water surface can respond very differently when that angle changes.\n\nUse common gain settings or record how they differ.'),
      concept('Undo one geometric effect at a time', math`For a rough surface that fills the beam, with the same tilt and gain and clear air, correct for range with $I_n=I(R/R_{\mathrm{ref}})^2$. $I$ and $I_n$ are raw and range-normalised intensity in the same instrument units, and $R$ and $R_{\mathrm{ref}}$ are measured and reference range in metres.

An ideal diffuse cosine correction can further divide by the cosine of incidence angle. It breaks down when the beam only skims the surface, and it does not suit mirror-like surfaces.`),
      concept('Check with stable targets', 'Relative radiometric calibration matches readings across passes or sensors using common stable targets.\n\nAbsolute calibration relates the corrected response to known reflectance using calibrated panels and a declared model.\n\nKeep the raw values and a record of each correction, so a later analyst can trace differences back to their source.'),
    ],
    examples: [example('Normalise the darker reading', 'A panel gives 80 counts at 200 m. To compare at a 100 m reference, multiply by (200/100)² = 4 to get 320 counts. If the near strip also gives 320 counts under comparable incidence and gain, range alone explains this example.')],
    lab: 'intensity',
    labPrompt: 'The second pass is twice as far away, and every echo is weaker. Turn on the correction for distance. The panel and the dry stone match again, but the wet stone does not. Then set the angle to 60° and find out which correction brings the first two back.',
    labModelNote: 'The surfaces are matt, haze is left out, and wetting the stone cuts its echo to 40%. That share is a teaching value.',
    questions: [
      question('A diffuse target gives 90 counts at 150 m. What is its range-normalised intensity at 100 m?', '90 × (150/100)² = 202.5 counts under the simplified model.'),
      question('Two range-normalised passes still differ where the surface is wet. What should you inspect before calling it a reflectance change?', 'Compare incidence, gain, saturation and atmospheric conditions, and check a common reference target. Wetting can also change the angular response.'),
    ],
    sources: [s.waveform, s.las],
  }),
];
