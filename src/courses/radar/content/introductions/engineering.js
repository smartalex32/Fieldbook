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
    intuition: 'Shut your eyes and someone calls your name. You can tell roughly which side the voice came from, partly because the sound reaches one ear a moment before the other. A row of antennas works out direction from the same kind of small difference.',
    conceptFigures: {
      'A row of listeners': 'array-slanted-crest',
      'Adding waves depends on timing': 'array-shift-and-add',
      'Position gives phase its meaning': 'array-channel-calibration',
    },
    intro: true,
    questions: [],
    minutes: 6,
    prerequisites: ['where-an-antenna-looks', 'phase-as-a-place-in-a-cycle'],
    concepts: [
      { title: 'A row of listeners', text: 'When a row of people stands straight across the path of a rolling wave, the crest reaches their feet together. Turn the row at an angle and the same crest reaches one person before the next. A row of antenna elements sees a similar progression in an arriving radio wave. Each element has its own position and its own measured signal.' },
      { title: 'Adding waves depends on timing', text: 'Two crests arriving together add. A crest arriving with a trough can partly cancel. A digital array keeps the separate measurements as numbers.\n\n' +
                                                   'Its processor can shift the timing or phase of each contribution before adding them, so that returns from a chosen direction line up. Phase is the place reached within one cycle of the wave. Combining channels this way to select a direction is called beamforming.' },
      { title: 'Position gives phase its meaning', text: 'A channel is one antenna element together with its own receiver. Differences between channels can come from the electronics as well as the incoming wave. Calibration measures those channel differences against a reference, so that they can be taken away.\n\n' +
                                                     'The same need to know position and phase recurs in imaging, where a moving instrument may record the same patch of ground from several places.' },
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
    intuition: 'Two friends agree to meet “at seven”. One turns up in the morning and the other in the evening. Neither was careless. They never settled which seven they meant. The parts of a radar can miss each other in the same way.',
    conceptFigures: {
      'Parts share a job': 'system-units-mix-up',
      'The intended service sets the requirement': 'system-two-limits',
      'Some influences come from outside': 'system-shared-air',
    },
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['inside-a-radar-radio', 'from-echo-to-display'],
    concepts: [
      { title: 'Parts share a job', text: 'A radar can have a working antenna, receiver and display and still put a mark in the wrong place. Suppose a receiver measures time in millionths of a second, and a processor reads the same numbers as seconds. Each part does exactly what it was designed to do. The error lies in the agreement between them.\n\n' +
                                      'Such an agreement is called an interface. It covers units, timing and what each value means.' },
      { title: 'The intended service sets the requirement', text: 'A requirement states what a system must deliver, and under which conditions. A position report may need both a stated accuracy and a limit on its age. A careful estimate that arrives long after the scene has changed can meet the first and miss the second.\n\n' +
                                                              'Systems engineering starts from the person who uses the report. It turns their needs into properties of the whole instrument that somebody can check.' },
      { title: 'Some influences come from outside', text: 'Radars share the radio spectrum, the range of radio frequencies, with other equipment. A signal from a neighbouring service may reach the receiver together with the wanted echo.\n\n' +
                                                      'Coexistence means that services sharing the same air can all still do their work. When conditions change, the requirements have to say what still counts as a trustworthy report.' },
    ],
    sources: [{ label: 'NASA · Systems Engineering Handbook, chapters 4 and 6, system design and technical management', url: 'https://www.nasa.gov/reference/systems-engineering-handbook/' }],
  },
  {
    id: 'what-evidence-can-a-model-give',
    title: 'What can a model tell us about a radar?',
    summary: 'A simulation supplies observations whose origin is known. A physical measurement supplies evidence about how closely the model resembles the world.',
    intuition: 'A model railway can show whether two trains will meet at a junction. It cannot tell you that the real track floods in spring, unless somebody built that in. A radar simulation is useful in the same way, and silent in the same way.',
    conceptFigures: {
      'Making a known scene': 'model-known-scene',
      'Checking the calculation and checking the description': 'model-two-checks',
      'Why repeated trials help': 'model-shared-omission',
    },
    intro: true,
    questions: [],
    minutes: 5,
    prerequisites: ['what-makes-the-instrument-a-system'],
    concepts: [
      { title: 'Making a known scene', text: 'A model is a description that keeps some features of the world and leaves others out. An echo simulation starts from choices, such as how far away a reflector stands. It then produces the signal that those choices predict.\n\n' +
                                         'The simulated distance is known because the author put it there. So when an output looks wrong, you can trace it back through the calculation.' },
      { title: 'Checking the calculation and checking the description', text: 'Two different questions need two different checks.\n\n' +
                                                                          'Verification asks whether the program carries out the stated rules. Validation asks how well those rules describe the real world, for a particular use.\n\n' +
                                                                          'A program can compute exactly the delay its author specified and still disagree with a surveyed reflector. That happens if the real instrument has a delay that the author left out.' },
      { title: 'Why repeated trials help', text: 'A simulation can vary the noise and repeat one scene many times. The repeats show how widely the results spread, as far as the model knows.\n\n' +
                                             'They cannot show what the model leaves out. If a delay is missing, it is missing from every repeat. A separate measurement can reveal an error that all the simulated trials share.' },
    ],
    sources: [{ label: 'NIST IR 8298 · A Summary of Industrial Verification, Validation, and Uncertainty Quantification Procedures, sections 2–3', url: 'https://nvlpubs.nist.gov/nistpubs/ir/2020/NIST.IR.8298.pdf' }],
  },
  {
    id: 'what-an-acceptance-review-decides',
    title: 'What does an acceptance review decide?',
    summary: 'A review connects an intended use, a specific requirement and the observations that bear on it.',
    intuition: 'A driving test does not say that someone will never have an accident. It says that this person, on this day, met these conditions. An acceptance review of a radar makes the same kind of statement, with the same kind of limits.',
    conceptFigures: {
      'A claim with boundaries': 'review-claim-boundary',
      'What makes a record reviewable': 'review-matched-records',
      'What an open finding means': 'review-three-findings',
    },
    intro: true,
    questions: [],
    minutes: 4,
    prerequisites: ['what-makes-the-instrument-a-system', 'what-evidence-can-a-model-give'],
    concepts: [
      { title: 'A claim with boundaries', text: 'Acceptance is a decision. It says that a particular version of an instrument meets agreed conditions for a stated use.\n\n' +
                                            '“The ranges agree in clear weather out to 10 km” is a narrower claim than “the radar works”. Its boundaries tell a reviewer which evidence belongs in the decision, and what the decision does not cover.' },
      { title: 'What makes a record reviewable', text: 'A measurement record states the scene, the time, the settings of the instrument and the quantity it reported. A reference record states what an independent instrument or a survey found for that same quantity.\n\n' +
                                                   'The two have to stay connected. Then a second reader can follow an agreement, or trace a disagreement, without relying on anybody’s memory of the test.' },
      { title: 'What an open finding means', text: 'If both readings exist and differ by more than the agreed tolerance, there is evidence that the requirement was not met. If the reference reading is missing, nobody knows whether they agree.\n\n' +
                                               'Those are different findings. A review keeps them apart. The first calls for a repair, and the second for a measurement.' },
    ],
    sources: [{ label: 'NASA · Systems Engineering Handbook, chapter 5, Product Realization', url: 'https://www.nasa.gov/reference/5-0-product-realization/' }],
  },
];
