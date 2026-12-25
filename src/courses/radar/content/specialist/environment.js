const hydrology = {
  id: 'weather-radar-hydrology',
  prerequisites: ['weather-radar', 'horizons-and-medium-effects'],
  title: 'Weather scans, dealiasing & rainfall estimation',
  summary: 'Follow a volume scan from reflectivity and Doppler samples to a rainfall estimate with quality flags.',
  intuition: 'To know how much water is in a river tomorrow, someone has to know how much rain fell on the hills today. A radar covers all the hills at once. But it measures drops in the air, sometimes kilometres above the ground, and the water that matters is on the ground.',
  conceptFigures: {
    'Volume coverage is a schedule': 'rain-scan-schedule',
    'Resolve folds before interpreting wind': 'rain-speed-candidates',
    'Estimate the rainfall rate': 'rain-same-echo',
  },
  lab: 'weather-radar-hydrology',
  labPrompt: 'Rain of 10 mm/h falls everywhere. At 60 km the radar gets it right. Move the town out to 160 km, where the beam passes through melting snow, and the estimate is about three times too high. At 200 km the beam is above the rain and the estimate is far too low. Then return to 60 km and change the rain rule.',
  concepts: [
    {
      title: 'Volume coverage is a schedule',
      text: 'A volume coverage pattern (VCP) is the list of tilts that a weather radar visits, and the order in which it does so. Returning often to the lowest tilt helps with dangers near the ground. More tilts show how deep a storm is, but they take longer. So one “picture” of a storm is made of pieces with different times.\n\n' +
        'Far from the radar, even the lowest tilt looks high above the ground, and hills can hide part of it.\n\n' +
        'A system for quantitative precipitation estimation (QPE), which means putting a number on rainfall, combines neighbouring radars and picks the most suitable height for each place. It should mark the places where the view was poor.',
    },
    {
      title: 'Resolve folds before interpreting wind',
      text: 'Suppose a radar can tell speeds apart only between −25 and +25 m/s. Every value then stands for a whole family that repeats every 50 m/s. A reading of −20 could be −20, +30 or −70 m/s.\n\n' +
        'Choosing the right member is called velocity dealiasing. The evidence comes from neighbouring patches, from the scan before or from a second pulse rate that repeats at a different interval.\n\n' +
        'Assuming that wind changes smoothly usually works. At a real, sharp boundary between two winds it can smooth away exactly what matters. So mark every corrected value. Folding in range is a separate problem, about which pulse an echo belongs to.',
    },
    {
      title: 'Estimate the rainfall rate',
      text: 'The usual rule is \\(Z = aR^b\\). \\(Z\\) is the reflectivity factor in \\(\\mathrm{mm^6/m^3}\\), \\(R\\) is the rain rate in mm/h, and \\(a\\) and \\(b\\) are chosen for the kind of rain. With \\(a = 200\\) and \\(b = 1.6\\), an echo of 40 dBZ, which is \\(Z = 10^4\\), means about 11.5 mm/h. For another mixture of drops, the same echo can stand for twice as much.\n\n' +
        'Melting snowflakes are large and wet, so they reflect strongly. Where the beam passes through them, the rule gives too much rain.\n\n' +
        'Dual polarization helps. The rate at which the phase difference between the two waves grows along the beam, \\(K_{DP}\\), responds to heavy rain and is not affected by a loss of signal strength. Compare the total with rain gauges over the same hours, and remember that a gauge samples a small circle and the radar a large volume of air.',
    },
  ],
  questions: [
    { prompt: 'At constant 11.5 mm/h, what accumulation would you expect over 15 minutes?', answer: 'Multiply the rate by 0.25 h to obtain about 2.9 mm. A real accumulation integrates a changing field and should retain coverage and quality information.' },
    { prompt: 'A radar product shows a bright ring around the site, but surface gauges do not show a matching ring of heavy rain. What would you check?', answer: 'Compare beam height with the melting layer and inspect dual-polarization variables and adjacent elevations. A ring where the beam intersects the melting layer can be a bright band rather than surface rainfall.' },
  ],
  sources: [
    { label: 'NOAA JetStream · Volume Coverage Patterns', url: 'https://www.noaa.gov/jetstream/vcp_max' },
    { label: 'NOAA NSSL · Multi-Radar/Multi-Sensor System', url: 'https://www.nssl.noaa.gov/projects/mrms/' },
    { label: 'NOAA NSSL · Dual-Polarized Radar', url: 'https://www.nssl.noaa.gov/tools/radar/dualpol/' },
  ],
};

const ocean = {
  id: 'hf-ocean-current-radar',
  prerequisites: ['wind-profilers-scatterometers'],
  title: 'HF surface waves & ocean-current maps',
  summary: 'Tell the motion of surface ripples apart from the ocean current carrying them. Use views from two coastal stations to estimate the direction and speed of that current.',
  intuition: 'Watch someone walk along a moving walkway at an airport. Their speed past you is their walking speed plus the speed of the belt. If you know how fast they walk, you can work out how fast the belt runs. Here the walker is a wave and the belt is the ocean current.',
  conceptFigures: {
    'Two distinct ways to reach past the horizon': 'ocean-two-paths',
    'Bragg peaks move with the water': 'ocean-two-peaks',
    'A second view helps most when it looks in a different direction': 'ocean-crossing-views',
  },
  lab: 'hf-ocean-current-radar',
  labPrompt: 'Both stations measure with an error of 5 cm/s. With their views 35° apart, the ellipse is long and thin, and the current is uncertain by almost 12 cm/s one way. Set the angle to 90° and the ellipse becomes a circle. Then try 5° and find the direction that neither station can see well.',
  concepts: [
    {
      title: 'Two distinct ways to reach past the horizon',
      text: 'High frequency (HF) means 3 to 30 MHz, with waves of about 100 to 10 m. Such waves can pass the horizon in two quite different ways.\n\n' +
        'A surface wave follows the sea, because salt water conducts electricity. Coastal stations use it to map currents. Its reach depends on the frequency, the salt content and the shape of the coast.\n\n' +
        'A skywave goes up and is bent back to Earth by the ionosphere, a layer of electrically charged air high above the weather. Research networks such as SuperDARN use HF echoes from the ionosphere itself to study how that layer moves. They measure the upper atmosphere, while the coastal station measures the water. Draw the path first, before you read any distance.',
    },
    {
      title: 'Bragg peaks move with the water',
      text: 'Sea waves half as long as the radio wave return the strongest echo. Some travel towards the station and some away, so the spectrum shows two peaks, one on each side of zero. They are there even when the water has no current at all.\n\n' +
        'A current carries both sets of waves along and moves both peaks by the same amount. At 12 MHz the radio wave is about 25 m long. A current of 0.50 m/s along the line of sight then adds a shift of \\(2 \\times 0.50/25 = 0.040\\) Hz.\n\n' +
        'So the shift of the pair is what matters, not the position of either peak. Say which sign means “towards” before you turn it into a direction.',
    },
    {
      title: 'A second view helps most when it looks in a different direction',
      text: 'One station measures only the part of the current that points towards or away from it. A second station, looking from another place, measures a different part. Together they can give the full current, its speed and its direction.\n\n' +
        'This works best when the two views cross at a right angle. If they are nearly parallel, both stations see almost the same part, and a small error becomes a large one across the view. The same happens if they look at each other from opposite sides.\n\n' +
        'A map of arrows is therefore not equally reliable everywhere. Publish the crossing angle or a quality mark with it, and check some arrows against a buoy or a drifting float.',
    },
  ],
  questions: [
    { prompt: 'Both Bragg peaks shift by +0.040 Hz from their no-current values at 12 MHz. What radial current magnitude is consistent with that shift?', answer: 'The radio wavelength is about 25 m, so the shift corresponds to 25 × 0.040 / 2 = 0.50 m/s. Use the station convention to convert the sign to toward or away.' },
    { prompt: 'A map is formed from two good radial measurements with bearings only 5° apart. Which direction remains least certain?', answer: 'The component roughly perpendicular to their common line of sight. Both instruments constrain nearly the same projection, so small radial errors can produce a large cross-look error.' },
  ],
  sources: [
    { label: 'NOAA IOOS · National Surface Current Mapping Plan, Appendix A', url: 'https://cdn.ioos.noaa.gov/media/2017/12/national_surface_current_plan.pdf#page=41' },
    { label: 'Virginia Tech · SuperDARN ionospheric radar research', url: 'https://vt.superdarn.org/' },
  ],
};

const atmosphere = {
  id: 'atmospheric-research-radars',
  prerequisites: ['wind-profilers-scatterometers'],
  title: 'Wind profilers, RASS & cloud research radar',
  summary: 'Compare three ways to measure air and clouds. See how readings from instruments at the same site help explain what each one sees.',
  intuition: 'If you throw a ball up inside a rising lift, someone on the stairs sees it go faster than you threw it. To learn how hard you threw, they need the speed of the lift. A radar that times sound in rising air has the same problem.',
  conceptFigures: {
    'MST radar is a clear-air observer': 'research-separate-parcels',
    'RASS observes acoustic speed': 'research-warm-or-rising',
    'Cloud radar follows particles through height and time': 'research-cloud-profile',
  },
  lab: 'atmospheric-research-radars',
  labPrompt: 'The air is at 10 °C, but it also rises at 1 m/s. The radar times the sound and reports 11.7 °C. Switch on Take the wind away and the error disappears. Then switch it off, set the air to sink at 2 m/s and predict the sign of the error before you look.',
  concepts: [
    {
      title: 'MST radar is a clear-air observer',
      text: 'MST stands for mesosphere, stratosphere and troposphere, the layers of air from the ground up to about 90 km. An MST radar is a large wind profiler. It hears the faint echoes of clear air at long radio wavelengths.\n\n' +
        'An upright beam measures vertical motion. Slanting beams add the horizontal wind. High up, those beams are far apart, so they sample different parcels of air. The result assumes that the wind changes little between them.\n\n' +
        'Rain and radio interference can produce echoes too. Report the heights, the volume and the time covered together with the wind.',
    },
    {
      title: 'RASS observes acoustic speed',
      text: 'A radio acoustic sounding system (RASS) sends sound upwards and follows it with radar. The radar sees how fast the sound moves past the ground.\n\n' +
        'That speed has two parts: the speed of sound in the air, which depends on temperature, and the vertical motion of the air. Near 10 °C, one metre per second of rising air looks like about 1.7 °C of extra warmth. A separate wind measurement is needed to take it away.\n\n' +
        'The result is the virtual temperature. That is the temperature dry air would need to have the same density as the moist air at the same pressure. Compare it with a weather balloon only after matching the heights, and remember that the balloon drifts.',
    },
    {
      title: 'Cloud radar follows particles through height and time',
      text: 'A cloud radar uses waves of a few millimetres and looks straight up. Droplets and ice crystals far too small for a rain radar send back an echo. The speed it measures is the fall of the particles plus the motion of the air.\n\n' +
        'Large drops dominate the echo, so a little drizzle can hide the cloud droplets around it. Rain also weakens the wave, and layers above may disappear. The satellite CloudSat carried a cloud radar that looked down from orbit, so its weak spots were in different places.\n\n' +
        'Instruments at one site complete each other. A laser that measures the height of the cloud base, called a ceilometer, sees where the cloud begins. The radar sees through it. Together they separate cloud from drizzle or insects.',
    },
  ],
  questions: [
    { prompt: 'A vertical cloud-radar gate reports 1 m/s downward motion. Can you conclude the air is descending at 1 m/s?', answer: 'No. The observed particles can be falling relative to the air and their reflectivity weights the estimate. Use the spectrum and independent measurements to separate the air and particle contributions where possible.' },
    { prompt: 'What extra measurement helps interpret a RASS temperature retrieval during strong vertical flow?', answer: 'A colocated wind measurement for the relevant component. The acoustic disturbance speed observed from the ground includes the moving air, so its thermal contribution cannot be isolated reliably otherwise.' },
  ],
  sources: [
    { label: 'NOAA Physical Sciences Laboratory · Wind profilers and RASS', url: 'https://psl.noaa.gov/psd3/boundary/MstToga/profiler_description.html' },
    { label: 'U.S. Department of Energy ARM · Ka-band ARM Zenith Radar handbook', url: 'https://www.arm.gov/publications/tech_reports/handbooks/kazr_handbook.pdf' },
    { label: 'NASA Goddard · CloudSat mission', url: 'https://earth.gsfc.nasa.gov/climate/missions/cloudsat' },
    { label: 'U.S. Department of Energy ARM · KAZRARSCL cloud profile product', url: 'https://armgov.svcs.arm.gov/capabilities/vaps/kazrarscl' },
  ],
};

const planetary = {
  id: 'planetary-delay-doppler-radar',
  prerequisites: ['range-doppler-mti', 'architecture-viewing-geometry'],
  title: 'Planetary radar & delay–Doppler images',
  summary: 'Read astronomical radar data as delay and line-of-sight motion, then understand how observation models yield shape.',
  intuition: 'Imagine a spinning ball in the dark that you know only by touch and by the wind from its surface. You learn which parts are near and which parts move towards you, but not left or right. Radar learns about an asteroid in this strange way.',
  conceptFigures: {
    'Radar provides a different observation from optical astrometry': 'planet-two-measurements',
    'An image in delay and Doppler has unfamiliar geometry': ['planet-delay-doppler', 'planet-turning'],
    'Case study: Toutatis': 'planet-model-loop',
  },
  lab: 'planetary-delay-doppler-radar',
  labPrompt: 'Two bright spots lie equally far north and south of the equator, and you look at the equator. Both have the same distance and the same speed, so the radar shows one spot. Turn the asteroid and they still move together. Then move your view 20° north. The northern spot is now nearer, and the two separate.',
  concepts: [
    {
      title: 'Radar provides a different observation from optical astrometry',
      text: 'A telescope shows where an asteroid stands against the stars. That is a direction. Measuring such directions exactly is called astrometry, and optical astrometry does it with light. It tells how the asteroid moves across the sky, in the plane of the sky, but not how far away it is. A radar measures how long the signal takes and how its frequency shifts. These give the distance and the speed along the line of sight. An orbit can be worked out much better from both together.\n\n' +
        'A round trip of 2 seconds means a distance of about 300,000 km, not quite as far as the Moon. For asteroids the trip takes much longer. The Earth and the asteroid both move in the meantime, so the times of sending and receiving are recorded separately.',
    },
    {
      title: 'An image in delay and Doppler has unfamiliar geometry',
      text: 'The image has distance on one axis and speed on the other. All points at the same distance fall into the same row. As the body turns, one side comes towards us and the other goes away, so points with the same speed along the line of sight fall into the same column.\n\n' +
        'Two different places on the surface can share both values. They then fall on one pixel. The picture may look like a photograph, but it is not a view of the asteroid from the front.\n\n' +
        'The rotation helps. A feature moves through the image along a path that depends on where it sits. A computer fits a shape, an axis and a rotation to many images together. The result should also say which parts are well known and which are not.',
    },
    {
      title: 'Case study: Toutatis',
      text: 'The antenna at Goldstone in California recorded series of images of the asteroid Toutatis. Together with other observations they showed its three-dimensional shape and its unusual, tumbling rotation. The archive also lists the ranges and widths of the echoes, so others can repeat the analysis.\n\n' +
        'Be careful with the word “resolution” in such work. The size of a pixel, the precision of the distance and the finest detail of the shape model are three different things. Ask which one a claim is about, and what had to be assumed.',
    },
  ],
  questions: [
    { prompt: 'Two asteroid surface points have equal delay and equal radial speed. Can a single delay–Doppler image separate their echoes?', answer: 'The two points occupy the same image cell if they are unresolved in both quantities. Different rotational views can give additional constraints when their delay or velocity projections separate.' },
    { prompt: 'Why can a radar observation improve an orbit based mostly on optical images?', answer: 'Travel time and Doppler constrain line-of-sight range and motion, complementing the plane-of-sky angular information available from optical astrometry.' },
  ],
  sources: [
    { label: 'NASA JPL · Small-Body Radar Astrometry', url: 'https://ssd.jpl.nasa.gov/sb/radar.html' },
    { label: 'NASA JPL · Radar observations and models of 4179 Toutatis', url: 'https://echo.jpl.nasa.gov/asteroids/4179_Toutatis/toutatis.html' },
  ],
};

export const specialistEnvironment = [hydrology, ocean, atmosphere, planetary];
