const radarLectures = 'https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems';

export const engineeringIntroductions = [
  {
    id: 'what-a-waveform-tells-the-receiver',
    title: 'What is a waveform?',
    summary: 'The shape of the outgoing signal gives the receiver something recognisable to look for in the echo.',
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['what-travels-in-a-radio-wave', 'how-an-echo-measures-distance'],
    intuition: 'If you clap in a tunnel you can time the echo. If you hum steadily you cannot, because the echo of the hum sounds like the hum itself.',
    figureAfter: 'A drawing against time',
    conceptFigures: {
      'A feature that can be recognised twice': 'recognise-twice',
      'Processing means comparing records': 'slide-to-match',
    },
    concepts: [
      { title: 'A drawing against time', text: 'A waveform describes how a signal changes with time at a particular point. A signal may continue at a steady frequency, arrive in short bursts called pulses, or change frequency during a burst.' +
          '\n\nThe rapid underlying oscillation is the carrier. A slower rise and fall in its amplitude gives the burst its outline, called the envelope.' },
      { title: 'A feature that can be recognised twice', text: 'A short burst has a beginning the receiver can recognise when it returns. A continuous, unchanging tone has no distinctive beginning in the middle of its transmission. Many possible delays would leave the same part of the cycle visible.' +
          '\n\nA sweep, also called a chirp, changes frequency in a known sequence and gives successive parts of the transmission different frequencies.' },
      { title: 'Processing means comparing records', text: 'The receiver records a sequence of samples, individual readings taken at known times. A processor can compare this record with a copy of the transmitted pattern and look for a time shift that brings the two into line. The structure in the original signal determines which shifts can be told apart.' },
    ],
    sources: [{ label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lectures 1 and 5, basic radar and pulse compression', url: radarLectures }],
  },
  {
    id: 'two-time-scales-in-an-echo-record',
    title: 'Why a pulse record has two time scales',
    summary: 'Read one row of samples as a listening interval, then follow the same place in successive rows.',
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['what-a-waveform-tells-the-receiver', 'iq-phasors-spectra'],
    figureAfter: 'The same delay on successive pulses',
    intuition: 'A teacher marks attendance on one row per day and one column per pupil. Reading along a row or down a column answers different questions. A radar record works the same way.',
    conceptFigures: { 'One listening interval': 'one-row-of-samples', 'Which differences survive': 'turning-column' },
    concepts: [
      { title: 'One listening interval', text: 'Imagine a page with a new row for every transmitted pulse. The first entry in a row is taken just after that pulse, the next a little later, and so on.' +
          '\n\nReading across a row follows time since transmission. Echoes farther along this row had longer journeys, provided they all came from the same pulse.' },
      { title: 'The same delay on successive pulses', text: 'Reading down one column follows the same delay after successive transmissions. The strength or phase can change down the column even if the echo stays in roughly the same range interval.' +
          '\n\nTiming within one pulse record is called fast time. Timing from one pulse to the next is called slow time. Both are ordinary time, indexed in different ways.' },
      { title: 'Which differences survive', text: 'The width and shape of an echo influence whether two returns can be separated along a row. The number of rows and the time between them influence which pulse-to-pulse changes can be seen. This is why the same record can tell us about both range and motion.' },
    ],
    sources: [{ label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lecture 8, Pulse Doppler Techniques', url: radarLectures }],
  },
  {
    id: 'what-counts-as-an-echo',
    title: 'What counts as an echo worth reporting?',
    summary: 'Scattering produces signals, while a detector makes a decision in the presence of noise and other echoes.',
    intro: true,
    questions: [],
    minutes: 6,
    prerequisites: ['how-echo-strength-is-described', 'what-a-waveform-tells-the-receiver'],
    intuition: 'At a noisy party you hear many sounds, and only some are your name. Sometimes you turn round for nothing, and sometimes you miss a call. A detector makes the same two mistakes.',
    figureAfter: 'A surface sends energy in many directions',
    conceptFigures: {
      'Real echoes can be background': 'echo-clutter-noise',
      'A decision has two ways to be wrong': 'two-mistakes',
    },
    concepts: [
      { title: 'A surface sends energy in many directions', text: 'An echo depends on what the wave met and which way that surface faced. A smooth sheet seen face-on can return much more energy to the antenna than the same sheet seen at a slant.' +
          '\n\nMaterial, wavelength and viewing angle all influence how bright the return appears. This pattern of behaviour is part of an echo signature.' },
      { title: 'Real echoes can be background', text: 'When rain is the subject of an observation, returns from raindrops are useful. A nearby building may also return a strong, real echo. Unwanted echoes from the scene are called clutter.' +
          '\n\nNoise is the random variation added to the measurement, including variation from the electronics. A weak return can disappear among either kind of background.' },
      { title: 'A decision has two ways to be wrong', text: 'A detector compares a measured quantity with a decision level, or threshold. Random variation can carry a background reading above it, producing a false alarm. A useful echo can fall below it, producing a miss.' +
          '\n\nWith the same readings, raising the threshold can reduce false alarms and leave more real echoes unreported. Judging a detector therefore requires knowing which observations actually contained the phenomenon of interest.' },
    ],
    sources: [
      { label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lectures 4 and 5, radar cross section and detection', url: radarLectures },
      { label: 'NASA NISAR · Get to Know SAR, interpreting radar images', url: 'https://science.nasa.gov/mission/nisar/get-to-know-sar/' },
    ],
  },
  {
    id: 'what-is-a-radar-track',
    title: 'What is a radar track?',
    summary: 'A return has a time and a place. A track is a changing estimate that connects observations over time.',
    intro: true,
    questions: [],
    minutes: 6,
    prerequisites: ['from-echo-to-display', 'what-counts-as-an-echo'],
    figureAfter: 'A position between observations',
    intuition: 'You see a cyclist pass behind a row of houses and look at the gap where they should appear next. You keep a position and a speed in mind, not only the last sight. A radar track does the same.',
    conceptFigures: {
      'A mark has no memory': 'marks-or-track',
      'How much confidence belongs to a point?': 'spread-in-a-gap',
    },
    concepts: [
      { title: 'A mark has no memory', text: 'Each sweep of a radar reports positions at particular times. The next sweep may give a mark close to the last one. Nothing in the mark itself says that it came from the same boat.' +
          '\n\nThe instrument has to decide which marks belong together. Linking a new reading to an existing track is called association.' },
      { title: 'A position between observations', text: 'A tracker keeps a short description of each object, called its state. The state usually holds a position and a velocity.' +
          '\n\nFrom the last state, the tracker works out where the object should be a little later. This is the prediction. It can continue for a while when readings are missing.' +
          '\n\nWhen a new reading arrives, the tracker compares it with the prediction. The difference shows how the track should be corrected.' },
      { title: 'How much confidence belongs to a point?', text: 'No position is exact. Around each point there is a region in which the object may really be. A noisy reading has a large region.' +
          '\n\nThe region of a prediction grows with time, because the object could have changed its speed or course. After a few scans without a reading it can be wide. A new reading makes it smaller again.' +
          '\n\nA tracking filter uses both regions to decide how far to move from the prediction toward the reading.' },
    ],
    sources: [{ label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lecture 9, Tracking and Parameter Estimation', url: radarLectures }],
  },
  {
    id: 'how-several-antennas-listen-together',
    title: 'How can several antennas listen together?',
    summary: 'A wave reaches neighbouring antennas at slightly different times. Preserving those differences keeps information about direction.',
    intro: true,
    questions: [],
    minutes: 6,
    illustration: false,
    prerequisites: ['where-an-antenna-looks', 'phase-as-a-place-in-a-cycle'],
    concepts: [
      { title: 'A row of listeners', text: 'When a row of people stands straight across the path of a rolling wave, the crest reaches their feet together. Turn the row at an angle and the same crest reaches one person before the next. A row of antenna elements sees a similar progression in an arriving radio wave. Each element has its own position and its own measured signal.' },
      { title: 'Adding waves depends on timing', text: 'Two crests arriving together add. A crest arriving with a trough can partly cancel. A digital array keeps the separate measurements as numbers. Its processor can shift the timing or phase of each contribution before adding them, so that returns from a chosen direction line up. Combining channels this way to select a direction is called beamforming.' },
      { title: 'Position gives phase its meaning', text: 'Differences between channels can come from the electronics as well as the incoming wave. Calibration measures those channel differences against a reference. The same need to know position and phase recurs in imaging, where a moving instrument may record the same patch of ground from several places.' },
    ],
    sources: [
      { label: 'MIT Lincoln Laboratory · Introduction to Radar Systems, lecture 6, Radar Antennas', url: radarLectures },
      { label: 'NASA NISAR · SweepSAR, the phased-array feed', url: 'https://science.nasa.gov/mission/nisar/sweepsar/' },
    ],
  },
  {
    id: 'what-makes-the-instrument-a-system',
    title: 'What makes a radar a system?',
    summary: 'The antenna, receiver, computer and display have to agree on what a measurement means and when it was made.',
    intro: true,
    questions: [],
    minutes: 5,
    illustration: false,
    prerequisites: ['inside-a-radar-radio', 'from-echo-to-display'],
    concepts: [
      { title: 'Parts share a job', text: 'A radar can have a working antenna, receiver and display yet still put a mark in the wrong place. Suppose a receiver measures time in millionths of a second and a processor reads the same numbers as seconds. Each part can behave exactly as designed. The error lies in the agreement between them. Such an agreement, including units, timing and what values mean, is an interface.' },
      { title: 'The intended service sets the requirement', text: 'A requirement states what a system must deliver and under which conditions. A position report may need both a stated accuracy and a limit on its age. A careful estimate delivered long after a scene has changed might meet one requirement and miss the other. Systems engineering connects the needs of the person using the report to checkable properties of the instrument as a whole.' },
      { title: 'Some influences come from outside', text: 'Radars share the radio spectrum with other equipment. A signal arriving from a neighbouring service may reach the receiver along with the desired echo. Coexistence describes the ability of services to operate acceptably in that shared environment. The requirements have to say what counts as a trustworthy report when conditions change.' },
    ],
    sources: [{ label: 'NASA · Systems Engineering Handbook, chapters 4 and 6, system design and technical management', url: 'https://www.nasa.gov/reference/systems-engineering-handbook/' }],
  },
  {
    id: 'what-evidence-can-a-model-give',
    title: 'What can a model tell us about a radar?',
    summary: 'A simulation supplies observations whose origin is known. A physical measurement supplies evidence about how closely the model resembles the world.',
    intro: true,
    questions: [],
    minutes: 5,
    illustration: false,
    prerequisites: ['what-makes-the-instrument-a-system'],
    concepts: [
      { title: 'Making a known scene', text: 'A model is a description that keeps some features of the world and leaves others out. An echo simulation takes choices such as a reflector’s distance and produces the signal those choices predict. The simulated distance is known because the author put it there. That makes it possible to trace a surprising output back through the calculations.' },
      { title: 'Checking the calculation and checking the description', text: 'Verification of a model implementation asks whether the program carries out the stated rules. Validation asks how well those rules describe real behaviour for a particular use. A program can calculate exactly the delay its author specified and still disagree with a surveyed reflector if an important delay inside the real instrument was omitted.' },
      { title: 'Why repeated trials help', text: 'A simulation can vary noise and repeat the same scene many times. Those repetitions show the spread of outcomes allowed by the model. Repeating a calculation with the same omitted delay will preserve that omission. A separate measurement can reveal a disagreement the simulated trials all share.' },
    ],
    sources: [{ label: 'NIST IR 8298 · A Summary of Industrial Verification, Validation, and Uncertainty Quantification Procedures, sections 2–3', url: 'https://nvlpubs.nist.gov/nistpubs/ir/2020/NIST.IR.8298.pdf' }],
  },
  {
    id: 'what-an-acceptance-review-decides',
    title: 'What does an acceptance review decide?',
    summary: 'A review connects an intended use, a specific requirement and the observations that bear on it.',
    intro: true,
    questions: [],
    minutes: 4,
    illustration: false,
    prerequisites: ['what-makes-the-instrument-a-system', 'what-evidence-can-a-model-give'],
    concepts: [
      { title: 'A claim with boundaries', text: 'Acceptance is a decision that a particular version of an instrument meets agreed conditions for a stated use. A claim about range agreement under clear conditions has a narrower scope than a claim about all weather and every display setting. Those boundaries tell a reviewer what evidence belongs in the decision.' },
      { title: 'What makes a record reviewable', text: 'A measurement record can identify the scene, the time, the instrument settings and the quantity reported. A reference record says what an independent instrument or survey established about that same quantity. Keeping these records connected lets a second reader understand an agreement or trace a disagreement without depending on someone’s memory of the test.' },
      { title: 'What an open finding means', text: 'If the reference measurement is missing, agreement with it remains unknown. If both readings exist and disagree beyond the allowed tolerance, there is evidence of a failed requirement. A review preserves that distinction so the next investigation starts with the question still open.' },
    ],
    sources: [{ label: 'NASA · Systems Engineering Handbook, chapter 5, Product Realization', url: 'https://www.nasa.gov/reference/5-0-product-realization/' }],
  },
];
