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
    intro: true,
    questions: [],
    minutes: 5,
    illustration: false,
    prerequisites: ['architecture-viewing-geometry', 'where-an-antenna-looks'],
    concepts: [
      { title: 'An image made of measurements', text: 'A radar image consists of small picture elements, or pixels. To form it, a processor assigns returns to positions using their travel times and information about the antenna’s location and motion. A grey shade can represent the strength of the wave returned from the surface represented by a pixel. The shade has no necessary connection with the colour of that surface in daylight.' },
      { title: 'Which way did the wave scatter?', text: 'A smooth stretch of water viewed from the side can send much of the energy away from the antenna and appear dark. A rougher surface can scatter some energy back and appear brighter. The brightness depends on roughness compared with the wavelength and on the angle of view. The same ground can therefore look different from different directions.' },
      { title: 'Distance to the instrument and position on a map', text: 'A measured travel time describes a path that may run diagonally down to the terrain. A map locates a point on the ground. Turning the first into the second requires the position of the sensor and a description of the terrain height. On a steep slope, parts of the terrain can even hide other parts from view.' },
    ],
    sources: [{ label: 'NASA NISAR · Get to Know SAR, image formation and interpretation', url: 'https://science.nasa.gov/mission/nisar/get-to-know-sar/' }],
  },
  {
    id: 'what-a-buried-boundary-returns',
    title: 'What produces an echo underground?',
    summary: 'A boundary between different materials can return a wave. Its arrival time depends on the wave speed throughout the ground above it.',
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['how-an-echo-measures-distance', 'what-travels-in-a-radio-wave'],
    figureAfter: 'Time below the surface',
    concepts: [
      { title: 'A change in material', text: 'A ground-penetrating radar sends radio waves into soil, rock or another material. Where the electrical properties change, part of the travelling wave can return toward the surface. A boundary between layers can give a return even when both layers are solid and the boundary has no visible gap.' },
      { title: 'Time below the surface', text: 'Radio waves generally travel more slowly in soil than in air. Water content can change how quickly they travel, and electrical conductivity can drain energy from the travelling wave. A return measured after a given time could come from a shallower boundary in slow material or a deeper one in fast material. Converting time into depth calls for an estimate of the speed along the path.' },
      { title: 'A section assembled while moving', text: 'A single record shows returned signal against time. Placing records side by side as an antenna moves builds a section through the survey line. Across the page is position along that line. Down the page is increasing echo time until a speed model is used to label depths.' },
    ],
    sources: [{ label: 'US Environmental Protection Agency · Ground Penetrating Radar (GPR), theory and data interpretation', url: 'https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr' }],
  },
  {
    id: 'how-a-radar-observation-becomes-a-public-record',
    title: 'How does a radar observation become a public record?',
    summary: 'An instrument, an operator’s account and a preserved set of measurements tell different parts of radar’s history.',
    intro: true,
    questions: [],
    minutes: 4,
    illustration: false,
    prerequisites: ['from-echo-to-display'],
    concepts: [
      { title: 'A fleeting mark and a lasting account', text: 'A radar display shows a representation of what the instrument received. An operator looking at it may note where a mark appeared and at what time. Later readers can examine that written observation after the display has changed. Its wording and timing tell them something about what the operator could see.' },
      { title: 'What survives changes what can be learned', text: 'A preserved antenna shows something of the equipment available to its users. A photograph of a display preserves one view with its settings. A series of original measurements can support a new interpretation if its times, units and instrument settings are known. The history of a measurement includes who made and kept each of these records.' },
      { title: 'From an instrument to a service', text: 'A public weather service needs an instrument, a way to pass observations on, people who interpret them, and someone ready to receive the result. Research laboratories kept and developed knowledge about making and interpreting radio measurements across generations of equipment. This wider history helps explain how a measurement made at one site became information shared across a region.' },
    ],
    sources: [
      { label: 'MIT Research Laboratory of Electronics · History', url: 'https://www.rle.mit.edu/about/history/' },
      { label: 'NOAA National Severe Storms Laboratory · NSSL History', url: 'https://www.nssl.noaa.gov/about/history/' },
    ],
  },
];
