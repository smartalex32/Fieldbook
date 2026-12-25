export const applicationIntroductions = [
  {
    id: 'what-is-inside-a-weather-echo',
    title: 'What is inside a weather echo?',
    summary: 'An observation can represent a collection of moving drops or waves spread over a region.',
    intuition: 'Look at a swarm of bees from far away and you see one dark cloud, not each bee. You can say how dense the cloud is and which way it drifts. A weather radar sees rain in the same way, as one combined echo from a great many drops.',
    conceptFigures: {
      'A patch of air has depth': 'weather-echo-volume',
      'Brightness and motion describe different properties': 'weather-bright-or-fast',
      'What is moving at the sea surface?': 'weather-waves-on-current',
    },
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['where-an-antenna-looks', 'from-echo-to-display'],
    concepts: [
      { title: 'A patch of air has depth', text: 'A weather radar sends a short pulse into a beam that has some width. The echoes that arrive during one short listening interval come from a small span of distances. The width of the beam and that span together pick out a volume of air.\n\n' +
                                             'Many drops or pieces of ice can lie inside it. One coloured patch on the map stands for all of them together.' },
      { title: 'Brightness and motion describe different properties', text: 'Reflectivity says how strongly the contents of that volume scatter energy back. It sets the colour on a rain map.\n\n' +
                                                                        'Motion is measured separately, from changes between one pulse and the next. It covers only the part of the motion towards or away from the radar.\n\n' +
                                                                        'Falling rain in moving air affects both measurements. But a bright echo by itself says little about which way the air is moving.' },
      { title: 'What is moving at the sea surface?', text: 'Over the ocean, a radio wave can scatter from a regular pattern of surface waves. Two motions are mixed in that echo. The waves travel through the water, and the current carries the water along.\n\n' +
                                                       'To find the current along the viewing direction, the known speed of the waves has to be taken away. The echo describes whatever scattered it, and that is the pattern of waves.' },
    ],
    sources: [
      { label: 'World Meteorological Organization · Guide to Instruments and Methods of Observation, chapter 9, Radar Measurements', url: 'https://www.weather.gov/media/epz/mesonet/CWOP-WMO8.pdf#page=531' },
      { label: 'NOAA Integrated Ocean Observing System · High Frequency Radar', url: 'https://ioos.noaa.gov/project/hf-radar/' },
    ],
  },
  {
    id: 'what-a-traffic-display-knows',
    title: 'Where does a traffic symbol come from?',
    summary: 'A reflected signal, a message from a vehicle and a predicted track can each supply a different part of one symbol.',
    intuition: 'You see a friend across a crowded square, and a moment later your phone shows a message: “I am by the fountain.” Now you know where your friend is in two ways, and each could be wrong for its own reasons. A traffic display mixes such sources in one symbol.',
    conceptFigures: {
      'Two ways information arrives': 'traffic-echo-or-reply',
      'A symbol can outlive its last measurement': 'traffic-predicted-symbol',
      'Whose motion is shown?': 'traffic-whose-motion',
    },
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['what-is-a-radar-track'],
    concepts: [
      { title: 'Two ways information arrives', text: 'An aircraft or a ship scatters radio waves whether or not its own radio works. The echo is evidence of where it is.\n\n' +
                                                 'It may also carry a transponder. That is a radio which answers a request with a coded signal. The answer can contain an identity code or the height that the aircraft reports.\n\n' +
                                                 'So the position of a symbol and the label beside it can come from two different sources.' },
      { title: 'A symbol can outlive its last measurement', text: 'The measurements on a display were made at different times. Between two of them, a tracker can place the symbol where it expects the vehicle to be now.\n\n' +
                                                              'That place is a prediction. A time stamp, or the age of the track, says how long ago the last measurement was made. Without it, nobody can tell which part of the picture was observed.' },
      { title: 'Whose motion is shown?', text: 'A radar on the shore stands still, so it shows how things move over the ground or the sea. A radar on a ship moves with the ship. Seen from its bridge, even a harbour wall seems to come closer.\n\n' +
                                           'A reference frame says what is treated as standing still. Always ask for it before you read a motion from a display.' },
    ],
    sources: [
      { label: 'Federal Aviation Administration · Airport Surveillance Radar (ASR-11), primary and secondary radar', url: 'https://www.faa.gov/air_traffic/technology/asr-11' },
      { label: 'Federal Aviation Administration · Airport Surface Detection Equipment, Model X, sensor data and display', url: 'https://www.faa.gov/air_traffic/technology/asde-x' },
    ],
  },
  {
    id: 'how-a-surface-becomes-a-radar-image',
    title: 'How does a surface become a radar image?',
    summary: 'A radar image arranges echoes by location. Brightness records one property of an echo and depends on the viewing direction.',
    intuition: 'Shine a torch across a dark street after rain. The puddles look black, because their light goes on without you, while the rough road looks bright. A radar image is lit in the same way, from the side and by the radar itself.',
    conceptFigures: {
      'An image made of measurements': 'surface-pixels',
      'Which way did the wave scatter?': 'surface-smooth-rough',
      'Distance to the instrument and position on a map': 'surface-slanted-path',
    },
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['architecture-viewing-geometry', 'where-an-antenna-looks'],
    concepts: [
      { title: 'An image made of measurements', text: 'A radar image consists of small squares called pixels. A computer builds it from echoes. It uses their travel times and the known path of the antenna to decide where each echo belongs.\n\n' +
                                                  'The grey shade of a pixel usually shows how strong the echo from that place was. It has nothing to do with the colour that you would see by daylight.' },
      { title: 'Which way did the wave scatter?', text: 'The radar looks at the ground from the side. Smooth water reflects the wave onwards, away from the antenna, so it looks dark. A rough surface scatters some of the wave back and looks brighter.\n\n' +
                                                    'What counts as rough depends on the wavelength. The angle of view matters too. The same field can look different from another direction.' },
      { title: 'Distance to the instrument and position on a map', text: 'The travel time gives the length of a slanted path from the sensor down to the ground. A map needs a position on the ground instead.\n\n' +
                                                                     'To get from one to the other, you need to know where the sensor was and how high the land is. On steep land this matters a great deal. A mountain can even hide what lies behind it.' },
    ],
    sources: [{ label: 'NASA NISAR · Get to Know SAR, image formation and interpretation', url: 'https://science.nasa.gov/mission/nisar/get-to-know-sar/' }],
  },
  {
    id: 'what-a-buried-boundary-returns',
    title: 'What produces an echo underground?',
    summary: 'A boundary between different materials can return a wave. Its arrival time depends on the wave speed throughout the ground above it.',
    intuition: 'Knock along a wall and the sound changes where a beam runs behind it. You notice a change of material, not the beam itself. A radar on the ground listens for such changes below the surface.',
    conceptFigures: {
      'A change in material': 'buried-boundary',
      'Time below the surface': 'buried-slow-or-fast',
      'A section assembled while moving': 'buried-section',
    },
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['how-an-echo-measures-distance', 'what-travels-in-a-radio-wave'],
    concepts: [
      { title: 'A change in material', text: 'A ground-penetrating radar sends radio waves into soil, rock or concrete. Where the electrical properties change, part of the wave turns back towards the surface. The rest goes on.\n\n' +
                                         'No gap is needed for this. Two solid layers that touch, such as dry sand on wet clay, are enough.' },
      { title: 'Time below the surface', text: 'Radio waves travel more slowly in soil than in air, and water in the soil slows them further. Soil that conducts electricity also uses up their energy.\n\n' +
                                           'The radar measures only a time. An echo after that time may come from a shallow boundary in slow ground or from a deep one in fast ground. To name a depth, you need the speed.' },
      { title: 'A section assembled while moving', text: 'At one place, the radar records a single trace, which is the echo against time. Then the antenna moves on and records the next one.\n\n' +
                                                     'Placed side by side, the traces form a picture of the ground below the line. Across the page is the position on the line. Down the page is time. It becomes depth only when a speed has been chosen.' },
    ],
    sources: [{ label: 'US Environmental Protection Agency · Ground Penetrating Radar (GPR), theory and data interpretation', url: 'https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr' }],
  },
  {
    id: 'how-a-radar-observation-becomes-a-public-record',
    title: 'How does a radar observation become a public record?',
    summary: 'An instrument, an operator’s account and a preserved set of measurements tell different parts of radar’s history.',
    intuition: 'You see a shooting star and it is gone. If you write down the time and the direction, somebody can use your note a hundred years later. They cannot see the star, only what you wrote. Early radar history works in the same way.',
    conceptFigures: {
      'A fleeting mark and a lasting account': 'record-mark-and-note',
      'What survives changes what can be learned': 'record-what-survives',
      'From an instrument to a service': 'record-service-chain',
    },
    intro: true,
    questions: [],
    minutes: 4,
    prerequisites: ['from-echo-to-display'],
    concepts: [
      { title: 'A fleeting mark and a lasting account', text: 'A radar display shows what the instrument receives at that moment. Then the picture changes. An operator could note where a mark appeared and when.\n\n' +
                                                          'A reader can still study that note long after the display went dark. Its wording and its time tell something about what the operator could see.' },
      { title: 'What survives changes what can be learned', text: 'A preserved antenna shows what equipment people had. A photograph of a display keeps one view, with the settings of that moment.\n\n' +
                                                              'A series of original measurements can do more. Somebody can analyse it again with new methods, if the times, units and settings are known.\n\n' +
                                                              'So always ask who made a record, who kept it and why.' },
      { title: 'From an instrument to a service', text: 'A public weather service needs more than a radar. Somebody has to pass the observations on, somebody has to interpret them, and somebody must be ready to use the result.\n\n' +
                                                    'Research laboratories kept the knowledge of how to make and read radio measurements, and they passed it on through several generations of equipment. In this way a measurement made at one place became information shared by a whole region.' },
    ],
    sources: [
      { label: 'MIT Research Laboratory of Electronics · History', url: 'https://www.rle.mit.edu/about/history/' },
      { label: 'NOAA National Severe Storms Laboratory · NSSL History', url: 'https://www.nssl.noaa.gov/about/history/' },
    ],
  },
];
