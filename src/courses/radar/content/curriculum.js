import { foundationsIntroductions } from './introductions/foundations.js';
import { engineeringIntroductions } from './introductions/engineering.js';
import { applicationIntroductions } from './introductions/applications.js';
import { radarBasics } from './assessments.js';
import { applications } from './applications.js';
import { course } from './course.js';
import { technology } from './technology.js';
import { unitOrientation } from './unit-orientation.js';
import { specialistEngineering } from './specialist/engineering.js';
import { specialistEnvironment } from './specialist/environment.js';
import { specialistImaging } from './specialist/imaging.js';
import { specialistTransportation } from './specialist/transportation.js';

const introductoryLessons = [
  {
    id: 'what-is-radar',
    title: 'What is radar?',
    summary: 'Start with a rain cloud and a simple question about where it is. Follow a radio signal out and part of it back.',
    figureAfter: 'Send, receive, measure',
    lab: 'overview',
    labOptions: { introductory: true },
    labPrompt: 'Choose stages 1 to 5 in order and follow the signal from the antenna to the rain and back to the display. Then move the rain to 20 km and compare the delay.',
    intuition: 'Shine a torch into fog at night. You see the fog because it sends some of your own light back to you. A weather radar sees rain in much the same way, with radio waves in place of light.',
    conceptFigures: { 'A way to measure from a distance': 'range-ring', 'A radio wave and its echo': 'drops-scatter' },
    concepts: [
      {
        title: 'A way to measure from a distance',
        text: 'Radar stands for radio detection and ranging. Detection asks whether there is evidence of something in the area being observed. Range is the distance from the radar to it. A weather radar, for example, can look for rain and estimate how far away it is.' +
          "\n\nRange alone does not locate the rain on a map. Imagine a ring ten kilometres from the instrument. Each point on that ring is at the same range. A direction measurement narrows the possibilities. Modern radar may also estimate how quickly the rain moves along that direction, but those are separate measurements.",
      },
      {
        title: 'A radio wave and its echo',
        text: 'A radio wave is a kind of electromagnetic wave, part of the same family as visible light. You cannot hear it like a sound. An ordinary echo gives a useful analogy. When you clap facing a wall, some sound returns to you. In a radar, an object or raindrop can send a small part of an incoming radio wave back toward the instrument. That returning signal is a radar echo.' +
          "\n\nThink of the wave as delivering a small amount of energy to each drop. The drops scatter that energy in several directions. Even a large storm can send only a tiny fraction of the transmitted power back to the antenna. A weak echo can therefore be entirely consistent with an object being present.",
      },
      {
        title: 'Send, receive, measure',
        text: 'A transmitter produces a radio signal. An antenna sends it out and can also collect a returning signal. A receiver makes the weak echo measurable. A processor analyses the echo to estimate a property such as distance. A display can then show that estimate as a mark or coloured patch.' +
          '\n\nThe transmitter, receiver, and processor carry out different jobs. A receiver only reports how strong the signal is from moment to moment. It does not know what produced it. The processor compares many of these readings and makes an estimate. The picture you see is the end of that process, and its colours or symbols must be read using the legend.',
      },
    ],
    questions: [
      {
        prompt: 'A weather radar shows a patch of rain after dark. Where did the signal that made the patch come from?',
        answer: 'The radar supplied its own outgoing radio signal. Some of that signal was scattered back by precipitation, and the radar turned the received echoes into a map. It did not need sunlight to see the rain.',
      },
      {
        prompt: 'A weather radar receives an echo. What question does detection answer?',
        answer: 'Detection asks whether the return gives evidence of something producing it.',
      },
      {
        prompt: 'A weather radar receives an echo. What question does range answer?',
        answer: 'Range asks how far away the reflector is from the radar.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.1 Functional Architecture & Signal Flow (pp. 20–22)' },
      {
        label: 'NOAA National Severe Storms Laboratory · Thunderstorm Detection',
        url: 'https://www.nssl.noaa.gov/education/svrwx101/thunderstorms/detection/',
      },
    ],
  },
  {
    id: 'how-an-echo-measures-distance',
    title: 'How an echo measures distance',
    summary: 'Learn what a radar times, why the echo makes a round trip, and what a later echo can tell you.',
    outcome: 'Estimate range from round-trip time and describe the assumption about the transmitter and receiver.',
    minutes: 10,
    prerequisites: ['what-is-radar'],
    intuition: 'Imagine timing a clap and its echo. The time on the stopwatch includes travel to the wall and back. A pulse radar uses the same timing idea with radio waves.',
    figureAfter: 'Out and back',
    labModelNote: 'The chart uses a clear air path, one ideal reflector and one pulse.',
    takeaways: 'In the colocated geometry, use half the total travel distance. At about 300 metres per microsecond, 1 microsecond of round-trip time represents about 150 metres of range.',
    related: ['from-echo-to-display', 'pulse-echo'],
    lab: 'pulse',
    labPrompt: 'The reflector starts at 30 km. Press play and watch when the echo arrives in the timing chart. Then set Target range to 80 km, play again and compare the two delays.',
    conceptFigures: { 'A pulse is a short burst': 'pulse-stopwatch', 'Radio waves travel fast': 'microsecond-ruler' },
    labOptions: { view: 'flight' },
    concepts: [
      {
        title: 'A pulse is a short burst',
        text: 'In a simple pulse radar, the transmitter sends a short burst of radio energy and the receiver listens for echoes. The radar knows when the burst left. The time from sending it to receiving its echo is the echo delay.' +
          "\n\nThink of the transmit trigger as the zero mark of an electronic stopwatch. Echoes from several objects can arrive after a single trigger. Their arrival times are separate measurements even though the same outgoing burst produced them. In practice the stopwatch also sees a small delay inside the hardware, which calibration removes.",
      },
      {
        title: 'Out and back',
        text: 'Imagine an object 300 metres from a radar that sends and receives from the same place. The wave travels 300 metres to the object and another 300 metres back. The delay therefore describes 600 metres of travel. Halve the total travel distance to get the range. \\[R = \\frac{c\\tau}{2}\\] Here \\(R\\) is range, \\(c\\) is the speed of the radio wave, and \\(\\tau\\) (tau) is the round-trip echo delay. The symbol \\(\\tau\\) is a Greek letter often used for a delay.' +
          '\n\nThe formula assumes the transmitter and receiver are at almost the same place. If they are far apart, the two legs can have different lengths. The same timer still measures total path travel, but dividing by two would no longer give the distance from either station to the reflector.',
      },
      {
        title: 'Radio waves travel fast',
        text: 'Radio waves in air move at close to 300 metres per microsecond. A microsecond is one millionth of a second. In this simplified example, an echo that takes two microseconds has travelled about 600 metres in total, so the object is about 300 metres away.' +
          '\n\nA delay interval of 1 microsecond corresponds to about 150 metres of range because the wave has to cover both legs during that interval. So a clock error of even 0.1 microsecond would move all reported ranges by about 15 metres. Fast propagation makes small timing errors visible as meaningful distance errors.',
      },
    ],
    questions: [
      {
        prompt: 'Two buoys return echoes from the same burst. One echo arrives after two microseconds and the other after four. Which buoy is farther away?',
        answer: 'The second buoy is farther away. Both waves travel at the same speed, so the echo that takes twice as long has gone twice as far in each direction. The ranges are about 300 and 600 metres.',
      },
      {
        prompt: 'The radio wave traveled 1,200 metres between transmission and reception. What range should the display report in this example?',
        answer: 'About 600 metres. The outgoing and returning paths are each half the total distance.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.4 Pulse Timing, Range & Resolution (pp. 26–27)' },
    ],
  },
  {
    id: 'from-echo-to-display',
    prerequisites: ['how-an-echo-measures-distance'],
    title: 'From an echo to a display',
    summary: 'Read a radar mark as a measurement of distance and direction. Learn what it can tell you about the observed scene.',
    lab: 'scopes',
    labPrompt: 'The beam points at 032° and collects two echoes. Move Look bearing to 053° and then to 075°. Watch which marks fill in and what this direction receives.',
    intuition: 'Stand in a dark field and sweep a narrow torch beam around you. You learn what is out there from where the beam is pointing when something lights up, and from how far away it seems. A radar map is built in the same way.',
    figureAfter: 'A plan view is a map from above',
    conceptFigures: {
      'Distance and direction describe location': 'look-direction',
      'A mark represents evidence': 'hill-shadow',
    },
    labOptions: { simple: true },
    concepts: [
      {
        title: 'Distance and direction describe location',
        text: 'Range alone tells you how far away an echo came from. A rain shower five kilometres away could be north, south, east, or west. A directional antenna can look mainly one way at a time. Its pointing direction when the echo is recorded gives a direction estimate called a bearing.' +
          '\n\nBearings on a north-up map are usually measured clockwise from north. For example, 090° is east and 180° is south. The pointing direction is typically an estimate because a real antenna illuminates a spread of angles. Later lessons explain how wide that spread is and how precisely a direction can be found inside it.',
      },
      {
        title: 'A plan view is a map from above',
        text: 'A plan view plots echoes as if you were looking down at the scene. Position on the map shows estimated distance and direction. Many displays also use colour to represent a quantity such as the strength of the returned signal. Read the legend to identify what the colours mean.' +
          '\n\nThe displayed distance can be measured along the line of sight, called slant range, or along the ground, called ground range. A nearby hill or a tall storm can make those distances differ. Look for these labels before using the map to compare two products.',
      },
      {
        title: 'A mark represents evidence',
        text: 'A mark comes from a measured return. Rain, terrain, and other surfaces can all make echoes. Noise means unwanted variation in the measurement, and it can hide weak echoes. A blank patch on a display means the instrument has reported no return there under the chosen settings. That alone cannot establish what is present.' +
          '\n\nStart by checking what the radar could observe. A hill can hide a lower object behind it, and a wide colour scale can hide a weak return. Conversely, a building can give a perfectly real echo that is irrelevant to the question you are asking. A visible mark and a confident interpretation are two different things.',
      },
    ],
    questions: [
      {
        prompt: 'Two echoes have the same range, one north of the radar and one east of it. Will they appear at the same place on a plan view?',
        answer: 'They sit the same distance from the radar but in different directions. The north echo goes above the radar position on a north-up display, and the east echo goes to its right.',
      },
      {
        prompt: 'You see a bright mark on a radar map. What should you check before deciding that it represents a strong echo?',
        answer: 'Read the display legend. Brightness or color may represent received strength, an estimate of movement, or another quantity.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.1 Functional Architecture & Signal Flow (pp. 20–22)' },
      {
        label: 'NOAA National Severe Storms Laboratory · Thunderstorm Detection',
        url: 'https://www.nssl.noaa.gov/education/svrwx101/thunderstorms/detection/',
      },
    ],
  },
];

const militaryContextLessons = [
  {
    id: 'radar-in-military-history',
    title: 'Radar in military history',
    summary: 'Read World War II radar as a history of instruments, operators, and the movement of ideas into peacetime research.',
    intuition: 'A friend writes to you every few days during a journey. Between two letters you do not know where they are. Years later, with all the letters in front of you, the gaps look smaller than they did at the time.',
    conceptFigures: {
      'An early-warning record': 'history-three-sources',
      'The measurement and its interpretation': 'history-steps',
      'After the war': 'history-after-the-war',
    },
    lab: 'radar-in-military-history',
    labPrompt: 'This log is invented. At 12 minutes the newest entry is 4 minutes old and says 61 km. For the people in the room the object could be anywhere from 37 to 85 km away. Switch to Historian, later. The entry at 19 minutes is now known as well, and the range shrinks to 37 to 62 km. Then switch back to In the room, then, and move the time. When is the most unknown? It is at 18 minutes, just before the next entry: 120 km, against 12 km for the historian.',
    concepts: [
      {
        title: 'An early-warning record',
        text: 'During the Second World War, Britain used a network of radar stations called Chain Home. Museums keep parts of those stations.\n\n' +
          'A surviving part shows how the equipment was built and used. A dated log shows what an operator reported and when. An account written years later explains the setting. Each is evidence of a different kind, and none replaces the others.',
      },
      {
        title: 'The measurement and its interpretation',
        text: 'An echo was only the start. An operator had to read the display, judge it and write something down. The entry therefore mixes the measurement, the rules for reporting and a human judgement.\n\n' +
          'A historian compares the log with other records from the same time. The aim is to find out what those people could know at that moment, and not what we know today.\n\n' +
          'Look for notes about the time and about doubt. A later story can explain an entry. It cannot add detail that was never recorded.',
      },
      {
        title: 'After the war',
        text: 'In the United States, the wartime Radiation Laboratory at the Massachusetts Institute of Technology (MIT) worked on microwave radar. In 1946 MIT founded its Research Laboratory of Electronics as a successor. Experience from the war moved into peacetime research.\n\n' +
          'The Radiation Laboratory also published a series of books on microwave engineering, which other researchers could use.\n\n' +
          'Weather radar and radar for observing the Earth need the same skills, such as stable timing. When you compare instruments, ask which skill was carried over and what was new.',
      },
    ],
    questions: [
      {
        prompt: 'An exhibit contains a display tube and an operator log. Which source is better evidence for what the operator reported on a particular day?',
        answer: 'A dated operator log records what someone reported. The display tube is evidence about the equipment available to the operator. Together they help explain the conditions under which the report was made.',
      },
    ],
    sources: [
      {
        label: 'Science Museum · Flight gallery, Chain Home transmitter exhibit',
        url: 'https://www.sciencemuseum.org.uk/sites/default/files/2025-11/Flight-Large%20Print%20Book%202%20of%203-DIGITAL.pdf#page=68',
      },
      {
        label: 'MIT Research Laboratory of Electronics · History',
        url: 'https://www.rle.mit.edu/about/history/',
      },
    ],
  },
  {
    id: 'military-weather-and-flight-safety',
    prerequisites: ['weather-radar', 'radar-in-military-history'],
    title: 'Military weather support & public forecasts',
    summary: 'See how the U.S. Air Force Reserve’s Hurricane Hunters and civilian forecasters combine observations of tropical storms.',
    intuition: 'To describe a swimming pool you could photograph it from the side, or drop a thermometer in and read it on the way down. The photograph covers everything but has no temperatures. The thermometer is exact, but only along one line. Storm crews use both.',
    conceptFigures: {
      'Military support for a public service': 'storm-to-forecast',
      'Radar observes echoes across a scene': 'storm-banked-aircraft',
      'Direct measurements complement radar maps': 'storm-line-or-volume',
    },
    lab: 'weather',
    labPrompt: 'Choose Reflectivity and find the strongest shower, about 80 km to the north-west. Then choose Velocity and read whether the drops there come closer or go away. Finally list what neither view tells you, such as the air pressure in the storm. For that, an instrument has to be there, at a known place and time.',
    concepts: [
      {
        title: 'Military support for a public service',
        text: 'The 53rd Weather Reconnaissance Squadron of the U.S. Air Force Reserve flies into tropical storms. Its crews are known as Hurricane Hunters. They send their measurements to the National Hurricane Center, which makes forecasts for the public.\n\n' +
          'The Center combines them with data from satellites, buoys and other sources. This works only if all of them state place, height and time in the same way.\n\n' +
          'It must also stay clear which values were measured in the storm and which were calculated by a model.',
      },
      {
        title: 'Radar observes echoes across a scene',
        text: 'The crews use the weather radar of the aircraft to see where rain is strong around them. The strength of an echo and its motion are two different things, and other instruments add what the radar cannot measure.\n\n' +
          'The aircraft moves, climbs and tilts. Without correction, one side of the beam looks lower and the other higher when it banks in a turn. The same place on the display then belongs to a different height. Many weather radars keep the antenna level by themselves, but only up to a certain tilt.\n\n' +
          'So check the position of the aircraft first. Only then call a change on the display a change in the storm.',
      },
      {
        title: 'Direct measurements complement radar maps',
        text: 'A dropsonde is a small tube with sensors that falls on a parachute. On the way down it measures pressure, temperature, humidity and wind, and sends the values to the aircraft.\n\n' +
          'It measures along one line, at known times and places. A radar value is an average over a large volume of air. If the two differ, neither has to be wrong, because the storm is not the same everywhere.\n\n' +
          'Together they give what one alone cannot: a wide view, and exact values at some points in it.',
      },
    ],
    questions: [
      {
        prompt: 'What radar product shows a forecaster where the strongest precipitation echoes were measured?',
        answer: 'A reflectivity display locates the strongest precipitation backscatter.',
      },
      {
        prompt: 'What instrument can give a forecaster the air pressure at a specific point sampled by a dropsonde?',
        answer: 'The dropsonde\'s direct pressure sensor gives air pressure at the point and time the sonde passed through.',
      },
    ],
    sources: [
      {
        label: 'NOAA · Who are the Hurricane Hunters?',
        url: 'https://www.aoml.noaa.gov/hrd/tcfaq/E11.html?print=yes',
      },
      {
        label: 'NOAA National Severe Storms Laboratory · Thunderstorm Detection',
        url: 'https://www.nssl.noaa.gov/education/svrwx101/thunderstorms/detection/',
      },
    ],
  },
];

const lessonById = new Map([
  ...foundationsIntroductions,
  ...engineeringIntroductions,
  ...applicationIntroductions,
  ...introductoryLessons,
  ...course.foundations,
  ...course.advanced,
  ...technology,
  ...applications,
  ...militaryContextLessons,
  ...specialistEngineering,
  ...specialistEnvironment,
  ...specialistImaging,
  ...specialistTransportation,
].map(lesson => [lesson.id, lesson]));

function unit(id, title, lessonIds) {
  const lessons = lessonIds.map(lessonId => {
    const lesson = lessonById.get(lessonId);
    if (!lesson) throw new Error('Unknown curriculum lesson: ' + lessonId);
    const orientation = unitOrientation[lessonId];
    return orientation ? { ...orientation, ...lesson } : lesson;
  });

  return { id, title, lessons, ...(id === 'radar-basics' && { assessment: radarBasics }) };
}

export const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'From the first echo to the radar receiver',
    units: [
      unit('radar-basics', 'How radar works', [
        'listening-for-an-echo',
        'what-is-radar',
        'how-an-echo-measures-distance',
        'from-echo-to-display',
        'pulse-echo',
        'architecture-viewing-geometry',
      ]),
      unit('waves-and-propagation', 'Radio waves & propagation', [
        'what-travels-in-a-radio-wave',
        'radar-history-and-bands',
        'waves-polarization-farfield',
        'multipath-terrain-weather',
        'horizons-and-medium-effects',
      ]),
      unit('signals-and-measurements', 'Signals, range & motion', [
        'how-echo-strength-is-described',
        'decibels-model-ledgers',
        'radar-range-equation',
        'phase-as-a-place-in-a-cycle',
        'iq-phasors-spectra',
        'doppler-prf-tradeoff',
      ]),
      unit('antennas-and-beams', 'Antennas & beams', [
        'where-an-antenna-looks',
        'antenna-aperture-patterns',
        'civilian-antenna-families',
        'phased-arrays-scanning',
        'reflector-shaping-and-radomes',
      ]),
      unit('radar-hardware', 'Transmitters & receivers', [
        'inside-a-radar-radio',
        'transmitters-tr-isolation',
        'rf-transmitter-families',
        'transmission-lines-waveguides',
        'rf-subassemblies',
        'receiver-noise-calibration',
        'receiver-architectures',
        'radar-bench-measurement',
        'waveguide-modes-and-rf-devices',
        'low-power-radar-metrology-lab',
      ]),
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced Techniques',
    description: 'Waveform processing, detection, imaging, and verification',
    units: [
      unit('waveforms-and-processing', 'Waveforms & processing', [
        'what-a-waveform-tells-the-receiver',
        'radar-principle-families',
        'two-time-scales-in-an-echo-record',
        'sampling-pulse-compression',
        'ambiguity-and-stretch',
        'range-doppler-mti',
        'pulsed-coverage-and-revisit',
        'radar-plot-processing',
        'fmcw-chirp-sequence',
      ]),
      unit('echoes-and-detection', 'Echo signatures & detection', [
        'what-counts-as-an-echo',
        'rcs-micro-doppler',
        'clutter-statistics-attribution',
        'frequency-diversity',
        'detection-roc-fluctuation',
        'cfar-detector-evaluation',
        'detection-models-and-clutter-edges',
      ]),
      unit('tracking-and-displays', 'Tracking & displays', [
        'what-is-a-radar-track',
        'tracking-models-kalman',
        'gating-association-lifecycle',
        'estimation-accuracy-and-models',
        'radar-display-formats',
      ]),
      unit('arrays-and-imaging', 'Digital arrays & imaging', [
        'how-several-antennas-listen-together',
        'digital-beamforming-adaptive',
        'moving-platform-clutter',
        'mimo-virtual-apertures',
        'sar-coherent-imaging',
      ]),
      unit('systems-engineering', 'Radar systems engineering', [
        'what-makes-the-instrument-a-system',
        'rf-coexistence-assurance',
        'spectrum-coordination-and-scheduling',
        'requirements-trade-budgets',
        'interfaces-lifecycle-safety',
        'software-contracts-realtime',
        'pipeline-testing-hmi',
      ]),
      unit('validation-and-evidence', 'Validation & evidence', [
        'what-evidence-can-a-model-give',
        'echo-synthesis-monte-carlo',
        'uncertainty-discrepancy-hil',
        'research-claims-reproduction',
        'ablations-scientific-reporting',
      ]),
      unit('radar-capstone', 'Engineering capstone', [
        'what-an-acceptance-review-decides',
        'capstone-echo-chain',
        'capstone-acceptance-review',
      ]),
    ],
  },
  {
    id: 'applications',
    title: 'Applications',
    description: 'Weather, transportation, Earth science, and instrument case studies',
    units: [
      unit('weather-and-environment', 'Weather & oceans', [
        'what-is-inside-a-weather-echo',
        'civil-radar-landscape',
        'weather-radar',
        'wind-profilers-scatterometers',
        'weather-radar-hydrology',
        'hf-ocean-current-radar',
        'atmospheric-research-radars',
      ]),
      unit('traffic-and-navigation', 'Transportation & navigation', [
        'what-a-traffic-display-knows',
        'air-traffic-surveillance',
        'marine-navigation-radar',
        'automotive-industrial',
        'coexistence-safety',
        'airport-weather-and-surface-radar',
        'marine-arpa-relative-motion',
        'automotive-mimo-and-perception',
        'mmwave-presence-and-privacy',
      ]),
      unit('earth-observation', 'Earth, subsurface & planetary sensing', [
        'how-a-surface-becomes-a-radar-image',
        'sar-earth-observation',
        'radar-altimetry',
        'what-a-buried-boundary-returns',
        'ground-penetrating-radar',
        'spaceborne-sar-polarimetry-products',
        'insar-phase-and-deformation',
        'gpr-infrastructure-survey',
        'civilian-passive-bistatic-radar',
        'planetary-delay-doppler-radar',
      ]),
      unit('military-history-and-public-service', 'Radar history & public service', [
        'how-a-radar-observation-becomes-a-public-record',
        'radar-in-military-history',
        'military-weather-and-flight-safety',
        'civil-radar-instrument-case-studies',
      ]),
    ],
  },
];
