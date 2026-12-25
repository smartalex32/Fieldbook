const radarLectures = 'https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems';

export const foundationsIntroductions = [
  {
    id: 'listening-for-an-echo',
    title: 'Where does a radar echo come from?',
    summary: 'A radar sends out a radio wave. What reaches its antenna on the return journey carries information about something at a distance.',
    intro: true,
    questions: [],
    minutes: 4,
    intuition: 'Call out in a tunnel and your own voice comes back a moment later. You made the sound, so you know when it started. A radar does the same with a radio wave.',
    figureAfter: 'An echo made of radio waves',
    conceptFigures: { 'Something comes back': 'clap-and-echo', 'Why supply the original signal?': 'known-start' },
    concepts: [
      { title: 'Something comes back', text: 'A handclap in an empty hall can be heard twice. First comes the clap itself. Later comes sound that travelled to a wall and back. One clap was enough for both sounds. The delay tells us that the sound had somewhere to travel.' },
      { title: 'An echo made of radio waves', text: 'Radar works with radio waves, relatives of visible light. An antenna sends a wave out into the surroundings. When the wave meets something solid or wet, some of its energy scatters, which means it is sent off in many directions. The small share that travels back to the antenna is the echo.' +
          '\n\nA distant object can produce one without carrying any equipment of its own.' },
      { title: 'Why supply the original signal?', text: 'The instrument knows what it sent and when it left. That gives it a starting point for interpreting the faint signal that comes back. A longer wait can mean a longer journey. This ability to learn about something without touching it is called remote sensing.' },
    ],
    sources: [{ label: 'NASA Jet Propulsion Laboratory · What is imaging radar?', url: 'https://airsar.jpl.nasa.gov/documents/genairsar/radar.html' }],
  },
  {
    id: 'what-travels-in-a-radio-wave',
    title: 'What travels in a radio wave?',
    summary: 'Frequency describes a rhythm in time. Wavelength describes the same rhythm spread out in space.',
    intro: true,
    questions: [],
    minutes: 6,
    prerequisites: ['what-is-radar'],
    figureAfter: 'A snapshot and a stopwatch',
    intuition: 'Drop a stone into a pond and rings spread out. The water does not travel with them. It only moves up and down as each ring passes. A radio wave is also a moving pattern.',
    conceptFigures: {
      'A disturbance can travel': 'leaf-on-a-ripple',
      'The orientation of a wave': 'wave-orientation',
      'The path matters too': 'path-changes-echo',
    },
    concepts: [
      { title: 'A disturbance can travel', text: 'A ripple moves across a pond while a floating leaf bobs near one spot. A radio wave also carries a changing pattern, although it needs no water or air.' +
          '\n\nWhat varies is an electric field and an accompanying magnetic field. A field is an influence that has a strength and a direction at every place. The changing electric field pushes the electric charges in a receiving antenna to and fro, and the receiver measures that movement.' },
      { title: 'A snapshot and a stopwatch', text: 'In a snapshot of a repeating wave, the distance from one crest to the next is its wavelength.' +
          '\n\nAt one fixed point, the time between passing crests is the period. Frequency counts how many complete cycles pass that point each second. One cycle per second is one hertz (Hz). A gigahertz (GHz) is one thousand million hertz, and many radars work at a few gigahertz.' +
          '\n\nAt the same travel speed, more cycles per second means less distance between successive crests.' },
      { title: 'The orientation of a wave', text: 'A wave travelling straight ahead can have an electric field that swings up and down, or one that swings from side to side. These are two examples of linear polarization, which means that the field keeps to one line. A receiving antenna can respond differently to these orientations even when the wave travels in exactly the same direction.' },
      { title: 'The path matters too', text: 'Propagation means travel from place to place. Along the way some energy spreads out, some may be absorbed, and a surface may redirect some of the wave. The same reflector can therefore produce different echoes when the path to it changes.' +
          '\n\nA frequency band is simply a named range of frequencies.' },
    ],
    sources: [
      { label: 'NASA Science · Anatomy of an Electromagnetic Wave', url: 'https://science.nasa.gov/ems/02_anatomy/' },
      { label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lecture 3, Propagation Effects', url: radarLectures },
    ],
  },
  {
    id: 'how-echo-strength-is-described',
    title: 'How do we describe the strength of an echo?',
    summary: 'Follow the difference between an amount of power and a comparison of two powers before meeting decibels.',
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['how-an-echo-measures-distance'],
    intuition: 'A tap can fill a glass quickly or slowly. The amount of water may be the same, but the flow is different. Power is the flow of energy.',
    figureAfter: 'A ratio describes a change of scale',
    conceptFigures: { 'How much arrives each second': 'power-is-a-rate', 'Why a logarithm appears': 'tenfold-steps' },
    concepts: [
      { title: 'How much arrives each second', text: 'Energy can arrive quickly in a short burst or slowly over a longer interval. Power tells us the rate of that delivery. A watt is one joule of energy per second.' +
          '\n\nEcho delay tells us how long the journey took. Received power describes a different feature of the same return.' },
      { title: 'A ratio describes a change of scale', text: 'An amplifier makes a signal larger. Its power gain compares the output power with the input power. “Twice as much” is a gain ratio. It says nothing about the power in watts unless the input power is known.' +
          '\n\nA sequence of amplifiers applies these factors one after another.' },
      { title: 'Why a logarithm appears', text: 'Counting zeros becomes awkward when the transmitted signal and the echo differ by many factors of ten. A base-ten logarithm counts steps of tenfold change. A ratio of ten takes one such step, and a ratio of a hundred takes two.' +
          '\n\nThe decibel, written dB, gives ten units to each such step for a power ratio. This lets a long chain of multiplying factors be written as a sum.' },
    ],
    sources: [{ label: 'NIST · Guide to the SI, chapter 8, logarithmic quantities and units', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-8' }],
  },
  {
    id: 'phase-as-a-place-in-a-cycle',
    title: 'Phase is a place in a repeating cycle',
    summary: 'An echo can keep its strength while its timing shifts by part of a cycle. Two numbers preserve that distinction.',
    intro: true,
    questions: [],
    minutes: 6,
    prerequisites: ['what-travels-in-a-radio-wave'],
    figureAfter: 'A hand on a clock face',
    intuition: 'Two people walk in step and then one of them starts half a step late. They move at the same speed, but they are at different points of the stride. That difference is a phase.',
    conceptFigures: { 'Two numbers describe the hand': 'two-readings', 'A sequence reveals a change': 'slow-drift' },
    concepts: [
      { title: 'A hand on a clock face', text: 'Picture a hand turning once for every cycle of a wave. Its position around the dial represents phase, the place reached within the cycle. A quarter turn represents a quarter of a cycle.' +
          '\n\nTwo hands turning at the same rate can keep different positions. Their difference in angle describes how much one wave leads or lags the other.' },
      { title: 'Two numbers describe the hand', text: 'A mark directly above the centre and one directly below it both have zero sideways displacement. Their vertical displacements have opposite signs. Keeping both the sideways and vertical readings preserves this distinction.' +
          '\n\nRadar receivers can keep a corresponding pair of readings, called in-phase and quadrature, or I and Q. The pair locates the tip of an imaginary arrow. Its length describes amplitude and its angle describes phase relative to the receiver’s reference.' },
      { title: 'A sequence reveals a change', text: 'A single dial reading gives a position within one turn. A succession of readings can show a slow drift around the dial. In radar, a changing round-trip distance can cause just such a drift between echoes. The next lesson puts these pairs onto a graph and examines rotation between samples.' },
    ],
    sources: [{ label: 'Analog Devices · RF-to-Bits Solution Offers Precise Phase and Magnitude Data for Material Analysis', url: 'https://www.analog.com/en/resources/analog-dialogue/articles/rf-to-bits-solution.html' }],
  },
  {
    id: 'where-an-antenna-looks',
    title: 'Where does an antenna look?',
    summary: 'The same wave can give different readings at different pointing angles. A beam describes this preference for some directions.',
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['from-echo-to-display', 'what-travels-in-a-radio-wave'],
    figureAfter: 'A beam has width',
    intuition: 'Cup your hands behind your ears and sounds in front of you become clearer than sounds to the side. An antenna also listens better in some directions than in others.',
    conceptFigures: { 'A directional response': 'antenna-pattern', 'What the opening contributes': 'opening-adds' },
    concepts: [
      { title: 'A directional response', text: 'An antenna turns an electrical signal into a travelling radio wave, and turns an arriving wave back into a signal. Its shape and size can make it much more sensitive in one direction than in another.' +
          '\n\nAn antenna pattern is a drawing of that response against angle. A beam is a region of relatively strong response around a favoured direction.' },
      { title: 'A beam has width', text: 'A torch held near a wall lights a small patch. Farther away, the same cone of light covers a wider patch. A radar beam likewise covers a range of directions.' +
          '\n\nTwo patches at different distances can span the same angle yet have very different widths in metres. Real antenna sensitivity usually falls gradually away from the centre.' },
      { title: 'What the opening contributes', text: 'An aperture is the opening, the region across which the antenna collects or launches a wave. Energy from different parts of that region combines.' +
          '\n\nWhen the aperture is many wavelengths wide, a small change in direction can change how those contributions line up. That is how a broad physical opening can produce a narrow angular beam.' },
    ],
    sources: [{ label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lecture 6, Radar Antennas', url: radarLectures }],
  },
  {
    id: 'inside-a-radar-radio',
    title: 'Inside a radar radio',
    summary: 'Trace the two jobs of a radio front end, producing a strong outgoing signal and preserving a faint return.',
    intro: true,
    questions: [],
    minutes: 6,
    prerequisites: ['what-is-radar', 'how-echo-strength-is-described'],
    figureAfter: 'Generating and collecting a wave',
    intuition: 'Shout across a valley and then hold your breath to hear the reply. A radar has the same two jobs, first loud and then very quiet, often with a single antenna for both.',
    conceptFigures: { 'Selecting and preserving': 'filter-and-amplify', 'Sharing an antenna': 'shared-antenna' },
    concepts: [
      { title: 'Generating and collecting a wave', text: 'An oscillator produces a repeating electrical signal. The transmitter gives the outgoing signal its intended shape and power and feeds it to the antenna.' +
          '\n\nOn reception the antenna turns a small part of the incoming wave into an electrical signal. The receiver has to preserve changes in that signal which can be far smaller than the transmitted signal.' },
      { title: 'Selecting and preserving', text: 'A filter favours a chosen range of frequencies. An amplifier increases the size of the electrical signal. A converter can then make a series of numerical readings for a computer.' +
          '\n\nIncreasing the size of a signal also increases disturbances already mixed with it. The quality of the early stages therefore affects what later processing can recover.' },
      { title: 'Sharing an antenna', text: 'Some pulsed radars use one antenna for both jobs. During transmission, a switch or other device keeps much of the outgoing power away from the sensitive receiver. Isolation describes how effectively the paths stay apart.' +
          '\n\nAfter transmitting, the receiver may need time to return to full sensitivity.' },
    ],
    sources: [{ label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lecture 10, Transmitters and Receivers', url: radarLectures }],
  },
];
