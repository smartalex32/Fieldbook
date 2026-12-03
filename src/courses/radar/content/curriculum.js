import { applications } from './applications.js';
import { course } from './course.js';
import { technology } from './technology.js';

const introductoryLessons = [
  {
    id: 'what-is-radar',
    title: 'What is radar?',
    summary: 'Start with a rain cloud and a simple question about where it is. Follow a radio signal out and part of it back.',
    lab: 'overview',
    labOptions: { introductory: true },
    labPrompt: 'Select each stage to follow the signal from the antenna to the rain cloud and back to the display.',
    concepts: [
      {
        title: 'A way to measure from a distance',
        text: 'Radar stands for radio detection and ranging. Detection asks whether there is evidence of something in the area being observed. Range is the distance from the radar to it. A weather radar, for example, can look for rain and estimate how far away it is.',
      },
      {
        title: 'A radio wave and its echo',
        text: 'A radio wave is a kind of electromagnetic wave, part of the same family as visible light. You cannot hear it like a sound. An ordinary echo gives a useful analogy. When you clap facing a wall, some sound returns to you. In a radar, an object or raindrop can send a small part of an incoming radio wave back toward the instrument. That returning signal is a radar echo.',
      },
      {
        title: 'Send, receive, measure',
        text: 'A transmitter produces a radio signal. An antenna sends it out and can also collect a returning signal. A receiver makes the weak echo measurable. The instrument analyzes the echo to estimate a property such as distance. A display can then show that estimate as a mark or colored patch.',
      },
    ],
    questions: [
      {
        prompt: 'A weather radar shows a patch of rain after dark. Where did the signal that made the patch come from?',
        answer: 'The radar supplied its own outgoing radio signal. Some of that signal was scattered back by precipitation, and the radar turned the received echoes into a map. It did not need sunlight to see the rain.',
      },
      {
        prompt: 'The receiver records part of the signal returning. Which question does detection answer, and which question does range answer?',
        answer: 'Detection asks whether there is evidence of something producing the return. Range asks how far it is from the radar.',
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
    lab: 'pulse',
    labPrompt: 'Set Target range to 30 km and then to 80 km. Keep the other controls at their defaults and compare when the received echo appears in the timing chart.',
    concepts: [
      {
        title: 'A pulse is a short burst',
        text: 'In a simple pulse radar, the transmitter sends a short burst of radio energy and the receiver listens for echoes. The radar knows when the burst left. The time from sending it to receiving its echo is the echo delay.',
      },
      {
        title: 'Out and back',
        text: 'Imagine an object 300 metres from a radar that sends and receives from the same place. The wave travels 300 metres to the object and another 300 metres back. The delay therefore describes 600 metres of travel. Halve the total travel distance to get the range. \\[R = \\frac{c\\tau}{2}\\] Here \\(R\\) is range, \\(c\\) is the speed of the radio wave, and \\(\\tau\\) (tau) is the round-trip echo delay.',
      },
      {
        title: 'Radio waves travel fast',
        text: 'Radio waves in air move at close to 300 metres per microsecond. A microsecond is one millionth of a second. In this simplified example, an echo that takes two microseconds has traveled about 600 metres in total, so the object is about 300 metres away.',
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
    title: 'From an echo to a display',
    summary: 'Read a radar mark as a measurement of distance and direction. Learn what it can tell you about the observed scene.',
    lab: 'scopes',
    labPrompt: 'Start with the plan view, which looks down from above. Move the Look bearing control and watch which echoes the selected direction includes.',
    concepts: [
      {
        title: 'Distance and direction describe location',
        text: 'Range alone tells you how far away an echo came from. A rain shower five kilometres away could be north, south, east, or west. A directional antenna can look mainly one way at a time. Its pointing direction when the echo is recorded gives a direction estimate called a bearing.',
      },
      {
        title: 'A plan view is a map from above',
        text: 'A plan view plots echoes as if you were looking down at the scene. Position on the map shows estimated distance and direction. Many displays also use color to represent a quantity such as the strength of the returned signal. Read the legend to identify what the colors mean.',
      },
      {
        title: 'A mark represents evidence',
        text: 'A mark comes from a measured return. Rain, terrain, and other surfaces can all make echoes. Noise means unwanted variation in the measurement, and it can hide weak echoes. A blank patch on a display means the instrument has reported no return there under the chosen settings. That alone cannot establish what is present.',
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
    lab: 'overview',
    labPrompt: 'Follow the generic measurement chain and identify which stages a museum display or an archived report could document.',
    concepts: [
      {
        title: 'An early-warning record',
        text: 'Britain used its Chain Home radar network during World War II. Museum exhibits preserve components from those stations. A surviving instrument, a dated operator record, and a later account offer different kinds of evidence about how a system was used.',
      },
      {
        title: 'The measurement and its interpretation',
        text: 'A received echo was only one part of a historical record. An operator had to read an instrument and record what the display indicated. A historian can compare that report with other records to understand what the people involved could know at the time.',
      },
      {
        title: 'After the war',
        text: 'The wartime MIT Radiation Laboratory concentrated on microwave radar. MIT established its Research Laboratory of Electronics in 1946 as a successor, carrying wartime research experience into a peacetime university laboratory.',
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
    title: 'Military weather support & public forecasts',
    summary: 'See how the U.S. Air Force Reserve’s Hurricane Hunters and civilian forecasters combine observations of tropical storms.',
    lab: 'weather',
    labPrompt: 'Switch between the reflectivity and radial-velocity displays. Identify which quantity each view represents before comparing the colors.',
    concepts: [
      {
        title: 'Military support for a public service',
        text: 'The U.S. Air Force Reserve’s 53rd Weather Reconnaissance Squadron collects storm observations for the National Hurricane Center. The center uses these data alongside other measurements to develop forecasts for the public.',
      },
      {
        title: 'Radar observes echoes across a scene',
        text: 'Crews use airborne weather radar to see where precipitation returns are concentrated around the aircraft. Echo strength and radial motion describe different properties. Forecasters also use other instruments because estimating the properties of a storm takes more than one type of observation.',
      },
      {
        title: 'Direct measurements complement radar maps',
        text: 'A dropsonde is an instrument that measures atmospheric properties as it descends. It can report air pressure, temperature, and other properties along its path. A weather-radar display provides a broad view of measurable echoes, while direct measurements can characterize the air at particular points.',
      },
    ],
    questions: [
      {
        prompt: 'A forecaster wants to see where the strongest precipitation echoes are and know the air pressure at a measured point. Which observations answer those questions?',
        answer: 'A reflectivity display shows where stronger precipitation echoes were measured. A direct pressure sensor such as one on a dropsonde supplies air pressure at the point and time it passed through.',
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
  ...introductoryLessons,
  ...course.foundations,
  ...course.advanced,
  ...technology,
  ...applications,
  ...militaryContextLessons,
].map(lesson => [lesson.id, lesson]));

function unit(id, title, lessonIds) {
  const lessons = lessonIds.map(lessonId => {
    const lesson = lessonById.get(lessonId);
    if (!lesson) throw new Error('Unknown curriculum lesson: ' + lessonId);
    return lesson;
  });

  return { id, title, lessons };
}

export const curriculum = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'From the first echo to the radar receiver',
    units: [
      unit('radar-basics', 'How radar works', [
        'what-is-radar',
        'how-an-echo-measures-distance',
        'from-echo-to-display',
        'pulse-echo',
        'architecture-viewing-geometry',
      ]),
      unit('waves-and-propagation', 'Radio waves & propagation', [
        'radar-history-and-bands',
        'waves-polarization-farfield',
        'multipath-terrain-weather',
        'horizons-and-medium-effects',
      ]),
      unit('signals-and-measurements', 'Signals, range & motion', [
        'decibels-model-ledgers',
        'radar-range-equation',
        'iq-phasors-spectra',
        'doppler-prf-tradeoff',
      ]),
      unit('antennas-and-beams', 'Antennas & beams', [
        'antenna-aperture-patterns',
        'civilian-antenna-families',
        'phased-arrays-scanning',
      ]),
      unit('radar-hardware', 'Transmitters & receivers', [
        'transmitters-tr-isolation',
        'rf-transmitter-families',
        'transmission-lines-waveguides',
        'rf-subassemblies',
        'receiver-noise-calibration',
        'receiver-architectures',
        'radar-bench-measurement',
      ]),
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced Techniques',
    description: 'Waveform processing, detection, imaging, and verification',
    units: [
      unit('waveforms-and-processing', 'Waveforms & processing', [
        'radar-principle-families',
        'sampling-pulse-compression',
        'ambiguity-and-stretch',
        'range-doppler-mti',
        'pulsed-coverage-and-revisit',
        'radar-plot-processing',
        'fmcw-chirp-sequence',
      ]),
      unit('echoes-and-detection', 'Echo signatures & detection', [
        'rcs-micro-doppler',
        'clutter-statistics-attribution',
        'frequency-diversity',
        'detection-roc-fluctuation',
        'cfar-detector-evaluation',
        'detection-models-and-clutter-edges',
      ]),
      unit('tracking-and-displays', 'Tracking & displays', [
        'tracking-models-kalman',
        'gating-association-lifecycle',
        'estimation-accuracy-and-models',
        'radar-display-formats',
      ]),
      unit('arrays-and-imaging', 'Digital arrays & imaging', [
        'digital-beamforming-adaptive',
        'mimo-virtual-apertures',
        'sar-coherent-imaging',
      ]),
      unit('systems-engineering', 'Radar systems engineering', [
        'rf-coexistence-assurance',
        'requirements-trade-budgets',
        'interfaces-lifecycle-safety',
        'software-contracts-realtime',
        'pipeline-testing-hmi',
      ]),
      unit('validation-and-evidence', 'Validation & evidence', [
        'echo-synthesis-monte-carlo',
        'uncertainty-discrepancy-hil',
        'research-claims-reproduction',
        'ablations-scientific-reporting',
      ]),
      unit('radar-capstone', 'Engineering capstone', [
        'capstone-echo-chain',
        'capstone-acceptance-review',
      ]),
    ],
  },
  {
    id: 'applications',
    title: 'Applications',
    description: 'Weather, transportation, Earth science, and military history',
    units: [
      unit('weather-and-environment', 'Weather & oceans', [
        'civil-radar-landscape',
        'weather-radar',
        'wind-profilers-scatterometers',
      ]),
      unit('traffic-and-navigation', 'Transportation & navigation', [
        'air-traffic-surveillance',
        'marine-navigation-radar',
        'automotive-industrial',
        'coexistence-safety',
      ]),
      unit('earth-observation', 'Earth observation & subsurface sensing', [
        'sar-earth-observation',
        'radar-altimetry',
        'ground-penetrating-radar',
      ]),
      unit('military-history-and-public-service', 'Military history & public service', [
        'radar-in-military-history',
        'military-weather-and-flight-safety',
      ]),
    ],
  },
];
