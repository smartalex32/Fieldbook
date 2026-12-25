import { concept, lesson, practice, reading, s, scored, tutorial, worked } from './lesson.js';

const math = String.raw;
const formation = tutorial('formation');

export const sideLooking = [
  reading({
    id: 'why-image-with-radar',
    title: 'Why image Earth with radar?',
    summary: 'Build a picture of a cloud-covered flood plain from echoes in two directions.',
    outcome: 'Explain how side-looking radar places echoes across and along an image.',
    intuition: 'A flood plain lies under clouds after sunset. A camera that relies on sunlight has little to work with. A radar sends its own radio pulses and records the echoes.',
    figureAfter: 'Keep the two image directions separate',
    conceptFigures: {
      'Bring the light with you': 'radar-through-cloud',
      'Use the moving platform as part of the instrument': 'places-and-phases',
    },
    concepts: [
      concept('Bring the light with you', 'An active sensor sends energy and records the part that returns. Many radar wavelengths pass through clouds well enough to image the ground at night or in overcast conditions.\n\nA calm pool can reflect most of the pulse away from the instrument, leaving a dark patch. Darkness alone has several possible causes.'),
      concept('Keep the two image directions separate', 'The radar looks out to one side. An echo from nearby ground returns earlier than one from farther away. The distance along that ray is slant range.\n\nAs the sensor travels, its path defines the other image direction, called azimuth. The strip it images across the path is the swath.'),
      concept('Use the moving platform as part of the instrument', 'Synthetic aperture radar (SAR) combines echoes collected along the flight path. It keeps the strength of the received wave and its phase, the position in the wave cycle.\n\nTogether they let the processor sharpen the image along the flight path.'),
    ],
    relevance: 'Refresh how an echo measures distance in [Pulse-echo ranging](#course/radar/pulse-echo).',
    sources: [s.nasa, s.nisar],
  }),
  reading({
    id: 'complex-pixels-amplitude-phase',
    title: 'A pixel is a complex number',
    summary: 'Distinguish the strength of an echo from the position in its wave cycle.',
    outcome: 'Explain what brightness preserves and what retaining phase adds.',
    prerequisites: ['why-image-with-radar'],
    intuition: 'Two arrows have the same length and point in opposite directions. They have the same brightness if you square their lengths, yet they cancel if you add them.',
    figureAfter: 'Length and direction carry different information',
    conceptFigures: {
      'One echo travels the distance twice': 'there-and-back',
      'Comparisons cancel shared phase': 'conjugate-compare',
    },
    concepts: [
      concept('Length and direction carry different information', math`A complex pixel $s$ is an arrow in a plane. Its amplitude $|s|$ is the length, and its phase $\phi$ is the angle in radians.

The intensity $I=|s|^2$ is the squared amplitude. It is a power measure. An amplitude of two gives intensity four at any angle in this simple unitless example.`),
      concept('One echo travels the distance twice', math`For one reflector, the path phase is $\phi=-4\pi R/\lambda$ up to whole turns and a constant reference. Here $\phi$ is in radians, $R$ is slant range in metres and $\lambda$ is the carrier wavelength in metres.

The factor of two beyond a single cycle comes from the outward and return paths. The negative sign sets the convention for a received wave that lags the transmitted reference.`),
      concept('Comparisons cancel shared phase', 'A pixel usually contains echoes from several small reflectors, so its phase can vary rapidly from one pixel to the next.\n\nWhen two passes see the same set of reflectors, comparing their arrows can cancel the shared part.\n\nThe complex conjugate reflects an arrow across the real axis and reverses its angle. Multiplying one arrow by the conjugate of another therefore subtracts their angles.'),
    ],
    relevance: 'Refresh [complex samples and phasors](#course/radar/iq-phasors-spectra) or [wave phase](#course/rf-electromagnetic-engineering/waves-and-phase).',
    sources: [formation, s.insar],
  }),
  lesson({
    id: 'side-looking-geometry',
    title: 'Slant range, ground range and incidence',
    summary: 'Use delay and viewing angles to locate echoes on flat ground or a spherical Earth.',
    outcome: 'Distinguish slant range, ground range, look angle and incidence in a radar product.',
    intuition: 'An echo arrives 5.8 milliseconds after transmission. The delay tells you how far the pulse travelled. A map needs the distance along the surface.',
    prerequisites: ['why-image-with-radar', 'complex-pixels-amplitude-phase'],
    figureAfter: 'Measure the two angles at different ends',
    conceptFigures: {
      'From delay to distance': 'delay-to-distance',
      'From the ray to a map distance': 'flat-and-curved',
    },
    concepts: [
      concept('From delay to distance', math`The earliest return in a side-looking swath comes from near range and the latest from far range. The direction straight below the platform is nadir.

For a radar with a shared transmitter and receiver, the slant range is $R=c\tau/2$. Here $R$ is in metres, $c=299{,}792{,}458$ m/s is light speed in vacuum and $\tau$ is the round-trip delay in seconds.`),
      concept('Measure the two angles at different ends', math`The look angle $\theta_l$ is measured from nadir at the sensor. The incidence angle $\theta_i$ is measured from the outward normal at the ground. Both are in degrees here.

A flat reference surface gives equal angles. On a sphere the ground normal tilts away from the platform vertical, so incidence is larger. A hillside adds its own tilt to the local incidence.`),
      concept('From the ray to a map distance', math`On flat ground, an altitude $H$ in metres gives $R=H/\cos\theta_l$ and a ground range $G=H\tan\theta_l$, both in metres.

On a sphere of radius $r_e$ in metres, intersection geometry gives $\sin\theta_i=(1+H/r_e)\sin\theta_l$. The arc from nadir is $G=r_e(\theta_i-\theta_l)$, with the angle difference converted to radians for this calculation.

A ray above the horizon has no intersection. A practical processor uses an Earth ellipsoid and terrain heights.`),
    ],
    example: worked('A Sentinel-1 geometry estimate', 'At 693 km altitude and 35° look, use a radius of 6,371 km. The sine of incidence is (1 + 693/6,371) × sin 35° = 0.636, giving 39.49°. The surface arc is about 499 km. The straight-line distance from the platform to that intersection is about 870 km, which gives a 5.80 ms round-trip delay. The flat estimate is 846 km.'),
    lab: 'geometry',
    labPrompt: 'Start at a 35° look angle and compare the two angles. Then move towards the horizon. Watch the round-Earth range pull away from the flat estimate until the ray misses Earth.',
    questions: [practice('A low flight at 1.2 km altitude looks 30° from nadir over a flat estuary. Estimate the slant and ground ranges.', 'Divide 1.2 km by cos 30° to get 1.39 km along the ray. Multiply 1.2 km by tan 30° to get 0.69 km along the ground. Incidence is also 30° under the flat-ground assumption.')],
    sources: [s.nasa, s.mission, s.handbook],
  }),
  lesson({
    id: 'range-resolution-and-sampling',
    title: 'Range resolution and pixel spacing',
    summary: 'Estimate how far apart two reflectors must be and compare that distance with pixel spacing.',
    outcome: 'Calculate ideal slant and ground range resolution and explain oversampling.',
    intuition: 'A radar product has pixels spaced 10 metres apart. Two features 15 metres apart still merge into a single bright patch.',
    prerequisites: ['side-looking-geometry'],
    relevance: 'Refresh [pulse compression](#course/radar/sampling-pulse-compression) and [image sampling](#course/computer-vision-image-processing/sampling-and-quantization).',
    figureAfter: 'Project onto the ground',
    conceptFigures: {
      'Bandwidth sets the width of the response': 'merged-pulses',
      'Sampling sets the distance between grid cells': 'samples-on-response',
    },
    concepts: [
      concept('Bandwidth sets the width of the response', math`Pulse compression compares an echo with the known transmitted sweep. A wider sweep gives a narrower response in time.

The ideal slant-range resolution is $\delta_r=c/(2B)$, where $\delta_r$ is in metres, $c$ is light speed in metres per second and $B$ is processed bandwidth in hertz.

Windowing, which weights the spectrum, changes the actual width and the sidelobes, which are smaller peaks beside the main one.`),
      concept('Project onto the ground', math`On level ground, a small displacement across track changes slant range by its length times the sine of incidence. Thus $\delta_g=\delta_r/\sin\theta_i$, where $\delta_g$ and $\delta_r$ are ground and slant resolution in metres and $\theta_i$ is incidence.

At small incidence angles, ground resolution becomes coarser. At nadir this local formula cannot separate opposite sides of the track.`),
      concept('Sampling sets the distance between grid cells', 'Pixel spacing is the interval between stored samples. Resolution describes what the instrument and processor can separate.\n\nOversampling puts several grid samples across one response and can make a map smoother. It cannot recover detail removed by the pulse response, filtering or averaging. Along-track resolution has its own limit.'),
    ],
    example: worked('An Interferometric Wide Swath range look', 'A 14.1 MHz processed range look gives 299,792,458 ÷ (2 × 14.1 million) = 10.63 m in slant range. At 32.9° incidence, divide by sin 32.9° to get 19.57 m on level ground. The published first sub-swath Ground Range Detected resolution is about 20.4 m across track. Its 10 m spacing describes the delivered grid.'),
    lab: 'geometry',
    labOptions: { initialView: 'resolution' },
    labPrompt: 'The two posts are 15 m apart and merge into one peak. Raise the bandwidth until two peaks appear. Then lower the look angle and watch the same slant step cover more ground.',
    questions: [practice('At 30° incidence, what ground resolution would 30 MHz provide in the ideal model? Would storing 5 m pixels double the resolving power?', '299,792,458 ÷ (2 × 30 million) gives 5.0 m slant. Divide by 0.5 for 10 m ground resolution. A 5 m grid stores two intervals across that nominal response and leaves the physical resolving power unchanged.')],
    sources: [formation, s.products],
  }),
];

export const aperture = [
  reading({
    id: 'why-a-real-antenna-blurs',
    title: 'Why a real antenna blurs along the track',
    summary: 'Connect the width of a radar beam with the distance it illuminates.',
    outcome: 'Explain why a physical antenna alone gives coarse along-track detail from orbit.',
    intuition: 'A 12.3 metre radar antenna can illuminate several kilometres of ground along the flight path. Several hills can return echoes while the beam is over them together.',
    figureAfter: 'A narrow beam still covers a wide patch',
    conceptFigures: {
      'Keep the record as the beam moves': 'many-views',
    },
    concepts: [
      concept('A narrow beam still covers a wide patch', math`The physical antenna is the real aperture. For a narrow beam its width is roughly $\lambda/L_a$ radians, where $\lambda$ is wavelength and $L_a$ is along-track antenna length, both in metres.

Multiplying the beamwidth by slant range gives the approximate along-track footprint. The same beam covers more ground as range increases.`),
      concept('Keep the record as the beam moves', 'A longer physical antenna narrows the beam, but orbiting instruments have limits on what they can carry. The motion of the radar offers another route. Each location along the flight path gives a slightly different view of the same feature.\n\nCombining the wave measurements across those locations lets the processor distinguish features much closer together than the beamwidth alone would allow.'),
    ],
    sources: [formation, s.nisar, s.mission],
  }),
  lesson({
    id: 'phase-history-and-doppler',
    title: 'Phase history and the synthetic aperture',
    summary: 'Follow one reflector through range, phase and the focused sum.',
    outcome: 'Predict how aperture length and phase alignment affect the point response.',
    intuition: 'A corner reflector, made of metal plates that send a pulse straight back, stands beside a wetland. It stays still. Its echo changes phase as the aircraft moves from approaching it to passing it.',
    prerequisites: ['why-a-real-antenna-blurs', 'complex-pixels-amplitude-phase'],
    relevance: 'For closing speed and frequency shift, see [Doppler and pulse rate](#course/radar/doppler-prf-tradeoff).',
    figureAfter: 'Range has a minimum at closest approach',
    conceptFigures: {
      'Doppler follows the slope of that history': 'doppler-line',
      'Rotate each echo before adding it': 'align-then-add',
    },
    concepts: [
      concept('Range has a minimum at closest approach', math`For a straight track and a stationary ground point, $R(t)=\sqrt{R_0^2+(vt)^2}$. Here $R(t)$ and closest slant range $R_0$ are in metres, $v$ is platform speed in metres per second and $t$ is time from closest approach in seconds.

This curved range history gives a predictable phase history through the two-way path.`),
      concept('Doppler follows the slope of that history', 'Doppler shift is a change in observed frequency. The path shortens on approach, so the received frequency is higher. It is then lower on departure.\n\nThe Doppler bandwidth is the span of this shift while the point is in the beam. The pattern records the point’s along-track position.'),
      concept('Rotate each echo before adding it', math`Coherent integration adds complex echoes after removing the predicted phase for the image point being tested. The correct prediction makes their arrows point together.

A wrong position leaves an angle pattern that cancels part of the sum. Adding magnitudes alone discards those cancellations.

In stripmap, the simplest way to work, the beam keeps pointing the same way and images one long strip. For an ideal stripmap beam, $L_s\approx\lambda R/L_a$. The synthetic aperture length $L_s$, wavelength $\lambda$, slant range $R$ and antenna length $L_a$ are all in metres.`),
    ],
    example: worked('A beam footprint at orbital range', 'Use wavelength 0.05547 m, slant range 850,000 m and antenna length 12.3 m. The footprint is 0.05547 × 850,000 ÷ 12.3 = 3,833 m. At 7,510 m/s, the sensor spends about 0.51 s traversing that span. Each pulse in that span adds another view to the phase history.'),
    lab: 'aperture',
    labPrompt: 'Move the place tested away from zero and watch the arrows curl until they cancel. Return it to zero. Then use less of the path and see the focused peak widen.',
    questions: [practice('Two corrected echoes both have amplitude one. What does their coherent sum look like when aligned? What changes if one has a phase error of half a turn?', 'Aligned arrows add to amplitude two. Turning one by π radians reverses it, so the amplitude sum falls to zero. Adding the magnitudes would give two in either case.')],
    sources: [formation, s.nisar],
  }),
  lesson({
    id: 'azimuth-resolution-and-prf',
    title: 'Azimuth resolution and pulse rate',
    summary: 'Estimate the ideal along-track resolution and the timing limits that constrain swath.',
    outcome: 'Calculate a stripmap pulse-rate bound and explain its cost in range.',
    intuition: 'A short antenna sees a ground point for longer, which helps focus it. The processor must then track a wider spread of received frequencies.',
    prerequisites: ['phase-history-and-doppler'],
    figureAfter: 'The longer record makes the peak narrow',
    conceptFigures: {
      'Sample the Doppler band': 'folded-doppler',
      'Leave time for range echoes': 'range-window',
    },
    concepts: [
      concept('The longer record makes the peak narrow', math`Broadside means that the beam points at right angles to the flight path. For ideal broadside stripmap with the whole illuminated record, $\delta_{az}\approx \lambda R/(2L_s)\approx L_a/2$. Here $\delta_{az}$ is along-track resolution and $\lambda$, $R$, $L_s$ and $L_a$ are wavelength, slant range, synthetic aperture length and antenna length, all in metres.

Substituting $L_s\approx\lambda R/L_a$ cancels range. The delivered resolution changes in burst modes, which share the observing time between several strips. It also changes with weighting, which counts some samples less than others.`),
      concept('Sample the Doppler band', math`Pulse repetition frequency (PRF) is the number of transmitted pulses per second. In the same stripmap approximation, $\mathrm{PRF}\gtrsim 2v/L_a$. Here PRF is in hertz, $v$ is platform speed in metres per second and $L_a$ is antenna length in metres.

Sampling below this Doppler span folds frequencies onto one another and can create azimuth ambiguities, or misplaced echoes.`),
      concept('Leave time for range echoes', math`One pulse interval spans a slant-range window $W_r=c/(2\,\mathrm{PRF})$. Here $W_r$ is in metres and $c$ is light speed in metres per second.

Echoes from intervals a whole window apart can overlap. A space radar receives returns several pulse intervals after transmission, so the formula bounds the unambiguous window, while transmit and nadir echoes constrain the useful part.

It does not specify absolute orbital range or map swath.`),
    ],
    example: worked('Check both limits at orbital speed', 'At 7,510 m/s with a 12.3 m antenna, the ideal resolution is 6.15 m. The minimum pulse rate is about 2 × 7,510 ÷ 12.3 = 1,221 Hz. At that rate the window is 122.8 km of slant range. Raising the rate helps Doppler sampling but shrinks that window.'),
    lab: 'aperture',
    labOptions: { initialView: 'timing' },
    labPrompt: 'Lower the pulse rate until the ends of the line fold over. Raise the rate until no part of the line is false, then shorten the antenna and see why it needs more pulses. Compare the range window each time.',
    questions: [practice('At 200 m/s with a 2 m along-track antenna, would a 150 Hz pulse rate cover the ideal Doppler span?', 'The ideal bound is 2 × 200 ÷ 2 = 200 Hz. A 150 Hz pulse rate is below that threshold and can fold the Doppler band. The slant window at 200 Hz is about 749 km before transmit and other timing limits.')],
    sources: [formation, s.nisar],
  }),
  lesson({
    id: 'image-formation-and-focusing',
    title: 'From raw echoes to a focused image',
    summary: 'Align a return in range and phase, then diagnose a broadened point response.',
    outcome: 'Trace the main steps from pulse measurements to a focused complex image.',
    intuition: 'One stationary reflector appears in several successive pulse records. In a long record it also crosses delay bins. Adding a fixed delay column can lose much of its return.',
    prerequisites: ['azimuth-resolution-and-prf'],
    relevance: 'Refresh [spectra from finite records](#course/digital-signal-processing/a-spectrum-from-a-short-record) before using the frequency-domain description.',
    figureAfter: 'Compress in range and follow the delay',
    conceptFigures: {
      'Match the phase history in azimuth': 'raw-to-point',
      'Read the point response': 'sidelobes-weighting',
    },
    lab: 'focusing',
    labOptions: { initialError: 80 },
    labPrompt: 'Turn “Follow the curved delay” off and see how much of the echo is missed. Turn it back on. Then set the edge phase error to zero, raise it to 180° and compare the width and height of the peak.',
    concepts: [
      concept('Compress in range and follow the delay', 'Range compression correlates each pulse record with the transmitted sweep. The result separates echoes by delay.\n\nRange cell migration happens when a reflector’s changing distance moves it across delay cells. Correcting the migration gathers its energy along its whole path.'),
      concept('Match the phase history in azimuth', 'Azimuth compression combines the gathered returns with the predicted phase removed.\n\nBackprojection predicts delay and phase at each image location and sums its corrected samples. A range-Doppler processor transforms along-track data to frequency, corrects range migration there and applies an azimuth filter. Both need a geometry and timing model.'),
      concept('Read the point response', 'The impulse response is the image of one isolated point. Its main peak has finite width and smaller neighbouring peaks, called sidelobes.\n\nWeighting the samples can lower those sidelobes at the cost of a wider main peak.\n\nUnmodelled motion, timing or orbit errors can leave a residual phase pattern that broadens or shifts the response. Autofocus estimates some residual phase errors from the image data.'),
    ],
    example: worked('Follow a moving delay bin', 'Suppose the same reflector shifts from bin 232 at the aperture edge to bin 230 at the centre and back to 232 at the other edge. Follow bins 232, 230 and 232 for these three pulses, interpolate when a predicted delay falls between bins, then remove each predicted phase before summing. A constant-bin sum at 230 would pick up the centre echo but miss the edges of this three-pulse illustration.'),
    questions: [practice('The range-compressed echo follows the correct delay trajectory but the azimuth impulse response broadens. Which model error would you investigate?', 'Check residual azimuth phase, for example a platform motion or timing error. A correct range-bin trajectory can still be wrong by a fraction of a wavelength, enough to spoil coherent addition.')],
    knowledgeCheck: { id: 'focusing-check', title: 'Check the focusing chain', questions: [
      scored('migration', 'image-formation-and-focusing', 'Which step follows a reflector that moves across delay bins during one aperture?', ['Phase unwrapping across dates', 'Range cell migration correction', 'Radiometric terrain normalisation'], 1, 'This correction follows its trajectory through the pulse-delay records before coherent combination.'),
    ] },
    sources: [formation, s.processor],
  }),
];

export const products = [
  reading({
    id: 'choosing-an-imaging-mode',
    title: 'Choosing an imaging mode',
    summary: 'Connect beam steering and time spent on an area with image coverage and detail.',
    outcome: 'Explain why a wide flood plain and a small dam can call for different acquisition modes.',
    intuition: 'One team needs a continuous image across a broad flood plain. Another wants detail around a small dam. The sensor has limited time to spend looking at each place.',
    figureAfter: 'Steer to trade coverage for detail',
    conceptFigures: {
      'Keep looking to one side': 'stripmap-strip',
    },
    concepts: [
      concept('Keep looking to one side', 'In stripmap the beam stays pointed in much the same direction as the platform moves. Each place enters and then leaves the beam. This gives a continuous strip and a predictable time over each location.'),
      concept('Steer to trade coverage for detail', 'Spotlight steering keeps a small area in view longer, improving along-track detail.\n\nScanSAR, or scanning synthetic aperture radar, switches among neighbouring strips to cover more ground. Each strip gets shorter bursts of echoes, giving less along-track detail.\n\nTerrain Observation by Progressive Scans (TOPS) also steers along the track within each burst to make the image response more uniform.'),
    ],
    sources: [formation, s.mission],
  }),
  lesson({
    id: 'stripmap-spotlight-wide-swath',
    title: 'Stripmap, spotlight and wide-swath modes',
    summary: 'Compare single-look mode specifications with the resolution of delivered products.',
    outcome: 'Choose an acquisition mode for a specified area and explain the resulting trade-off.',
    intuition: 'A flood extends 210 km across track, and several unmapped pockets are separated by less than 30 metres along track. Coverage and detail both matter.',
    prerequisites: ['choosing-an-imaging-mode', 'azimuth-resolution-and-prf'],
    figureAfter: 'Make more or fewer views of one place',
    conceptFigures: {
      'TOPS controls the changing response within a burst': 'tops-sweep',
      'Read the mode numbers with their conditions': 'mode-sizes',
    },
    lab: 'modes',
    labPrompt: 'Raise the number of strips from one to four. Watch the time on one place shrink as the swath grows. Then switch to spotlight and compare the peak along the track.',
    concepts: [
      concept('Make more or fewer views of one place', 'A stripmap record is limited by the beam crossing time. Spotlight steering lengthens that record over a small area.\n\nA burst mode divides the observing time among sub-swaths, the adjacent strips that form the full swath. With shorter records, neighbouring features are harder to separate along track.'),
      concept('TOPS controls the changing response within a burst', 'Terrain Observation by Progressive Scans (TOPS) sweeps the beam in azimuth during each burst. This reduces brightness variations at burst edges.\n\nThe rapid phase change across a burst also makes interferometry sensitive to small alignment errors. Use matching bursts and precise alignment for phase comparison.'),
      concept('Read the mode numbers with their conditions', 'The Sentinel-1 mission quotes nominal single-look ground-range × along-track values. Delivered detected products can be coarser after averaging.\n\n| Sentinel-1 mode | Nominal swath | Nominal single-look resolution |\n| --- | ---: | ---: |\n| Stripmap (SM) | 80 km | 5 × 5 m |\n| Interferometric Wide Swath (IW) | 250 km | 5 × 20 m |\n| Extra Wide Swath (EW) | 410 km | 20 × 40 m |\n\nA fourth mode, Wave, takes small separate scenes over the ocean. Sentinel-1 does not offer a spotlight mode. These values describe acquisition design. Check the Level-1 product table for the delivered resolution and grid spacing.'),
    ],
    example: worked('Choose one mode for the 210 km flood plain', 'Stripmap covers just 80 km across track. Both wide-swath modes can cover 210 km. Choose Interferometric Wide Swath if an appropriate acquisition is available, because its nominal along-track resolution is 20 m compared with 40 m for Extra Wide Swath. Check the actual footprint and Level-1 product before promising coverage or detectability.'),
    questions: [practice('Why would a 10 m product grid fail to make every 10 m channel visible in wide-swath data?', 'The grid can oversample a wider response. Along-track bursts and detected-product averaging limit detail independently of grid spacing. A channel narrower than the response can change brightness without being separately resolved.')],
    sources: [s.mission, s.products, formation],
  }),
  lesson({
    id: 'slc-grd-products-and-metadata',
    title: 'SLC and GRD products and their metadata',
    summary: 'Choose a complex or detected product and decode a real Sentinel-1 name.',
    outcome: 'Identify product level, mode, polarisation and acquisition time in the flood case.',
    intuition: 'The same Sentinel-1 pass is available as a larger complex image and as a detected image. A flood-extent analyst and a phase analyst need different files.',
    prerequisites: ['stripmap-spotlight-wide-swath', 'range-resolution-and-sampling'],
    figureAfter: 'Choose the level and pixel representation',
    conceptFigures: {
      'Decode the real flood granule': 'granule-name',
    },
    concepts: [
      concept('Choose the level and pixel representation', 'Level-0 contains instrument data before focusing.\n\nLevel-1 Single Look Complex (SLC) keeps complex amplitude and phase on a slant-range and azimuth-time grid with geolocation annotations.\n\nLevel-1 Ground Range Detected (GRD) keeps the strength and drops the phase. It averages intensity looks and projects samples into ground range on a reference ellipsoid using the product’s height annotation. It still needs terrain correction for precise map comparison.\n\nLevel-2 products estimate a geophysical quantity, such as ocean wind.'),
      concept('Use the package as well as the pixels', 'The Standard Archive Format for Europe (SAFE) package includes measurement rasters, which are images stored as grids of values, and annotation files. Calibration and noise vectors give position-dependent factors and noise estimates.\n\nOrbit state vectors give platform position and velocity at stated times. Geolocation points connect the image to Earth coordinates. A map workflow still needs an orbit model and terrain heights.'),
      concept('Decode the real flood granule', 'The prefix S1A_IW_GRDH_1SDV gives Sentinel-1A, Interferometric Wide Swath, high-resolution Ground Range Detected, Level-1 standard, dual vertical transmit with VV and VH channels.\n\nV means vertical and H horizontal, with transmit listed first.\n\nTwo UTC timestamps give start and stop in Coordinated Universal Time. Then come the absolute orbit number, the datatake identifier and a four-character product identifier. The absolute orbit number counts every orbit since launch. A datatake is one unbroken stretch of recording. Its identifier is hexadecimal, a way of counting that uses the digits 0 to 9 and the letters A to F.\n\nThe metadata adds two facts. The pass is ascending, which means that the satellite was flying from south to north. The relative orbit, also called the track, says which of the 175 orbits in the repeat cycle this was.'),
      concept('Keep the licence and source with the result', 'Copernicus Sentinel data are free, full and open. Credit unchanged material as “Copernicus Sentinel data 2023” and derived material as “Contains modified Copernicus Sentinel data 2023”.\n\nKeep the product identifier and processing record alongside that notice.\n\nA browse image offers a quick look at the scene footprint and broad patterns. Use calibrated measurement data for quantitative change.'),
    ],
    example: worked('Identify the after-event image', 'For **S1A_IW_GRDH_1SDV_20230523T170654_20230523T170719_048664_05DA5B_0063**, sensing began on 23 May 2023 at 17:06:54 UTC and ended at 17:07:19. Absolute orbit 48,664 gives relative orbit 117 for Sentinel-1A: subtract 73, take the remainder after division by 175, then add one. The satellite repeats the same 175 orbits every 12 days, and 73 is a fixed offset for Sentinel-1A. Datatake is 05DA5B and the four-character identifier is 0063. The catalogue confirms ascending and VV+VH.'),
    questions: [practice('You have the GRD file and want a repeat-pass phase difference. Can a terrain correction recover its phase?', 'Use the matching Single Look Complex pair and align their bursts. GRD detection discarded the complex angles. Terrain correction relocates measurements on a map and has no phase to retrieve.')],
    sources: [s.products, s.processor, s.asf, s.legal],
  }),
];
